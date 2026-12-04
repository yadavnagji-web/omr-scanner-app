import os
import sys

# Ensure backend directory is in sys.path regardless of execution CWD
_BACKEND_DIR = os.path.dirname(os.path.abspath(__file__))
if _BACKEND_DIR not in sys.path:
    sys.path.insert(0, _BACKEND_DIR)

import io
import uuid
import json
import asyncio
import cv2
import numpy as np
import pymupdf
from typing import Optional, Dict, Any, List
from fastapi import FastAPI, Request, UploadFile, File, Form, BackgroundTasks, HTTPException, Query, Response, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import StreamingResponse, JSONResponse, FileResponse
from pydantic import BaseModel

from database.db import (
    init_db,
    get_db_connection,
    get_default_exam,
    get_exam_by_id,
    resolve_exam_for_owner,
    get_classes_for_owner,
    create_class_for_owner,
    delete_class_for_owner,
    get_answer_key,
    save_answer_key,
    clear_answer_key
)
from omr.detector import process_omr_sheet, load_template
from omr.alignment import find_corner_markers
from omr.scoring import calculate_score, render_result_overlay
from omr.synthetic_test import generate_synthetic_sheet, generate_bulk_test_pdf
from exports.excel_export import generate_results_excel
from exports.csv_export import generate_results_csv
from exports.pdf_export import generate_student_pdf_report
from services.google_sheets import (
    get_google_sheet_status,
    sync_students_from_sheet,
    get_student_by_roll,
    get_all_sheet_students,
    save_student_marks_to_sheet,
    push_all_rankings_to_google_sheet,
    set_apps_script_url,
    CREDENTIALS_PATH,
    DEFAULT_SHEET_ID
)
from services.ranking_and_reports import (
    generate_level_rankings,
    generate_certificate_pdf,
    refresh_certificate_template,
    set_certificate_slide_url,
    get_active_slide_info,
    rebuild_topper_pdf_from_db
)
from services.auth import (
    verify_user_login,
    register_user,
    recover_email_by_mobile,
    reset_user_password,
    list_all_registered_users,
    get_user_by_email,
    create_access_token,
    require_user,
    require_admin,
    ADMIN_EMAIL,
    DEFAULT_SLIDE_ID,
    extract_sheet_id
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOADS_DIR = os.path.join(BASE_DIR, "uploads")
ALIGNED_DIR = os.path.join(UPLOADS_DIR, "aligned")
OVERLAY_DIR = os.path.join(UPLOADS_DIR, "overlays")
PAGES_DIR = os.path.join(UPLOADS_DIR, "pages")

os.makedirs(UPLOADS_DIR, exist_ok=True)
os.makedirs(ALIGNED_DIR, exist_ok=True)
os.makedirs(OVERLAY_DIR, exist_ok=True)
os.makedirs(PAGES_DIR, exist_ok=True)

# Initialize database
init_db()

app = FastAPI(title="OMR Sheet Reader API", version="2.0.0")

# Mount static files for images
app.mount("/uploads", StaticFiles(directory=UPLOADS_DIR), name="uploads")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Active background batch tasks registry
BATCH_PROGRESS: Dict[str, Dict[str, Any]] = {}

# -------------------------------------------------------------
# HELPER FUNCTIONS
# -------------------------------------------------------------
def get_current_settings(owner_email: Optional[str] = None):
    clean_email = (owner_email or "").strip().lower()
    exam = get_default_exam(clean_email) or {}
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT key, value FROM settings")
    settings_rows = cursor.fetchall()
    conn.close()
    
    thresholds = {
        "emptyThreshold": 0.18,
        "filledThreshold": 0.40,
        "ambiguousThreshold": 0.28,
        "confidenceThreshold": 70.0
    }
    raw_map = {row["key"]: row["value"] for row in settings_rows}
    for k in list(thresholds.keys()):
        val = raw_map.get(f"{clean_email}::{k}") if clean_email else None
        if val is None:
            val = raw_map.get(k)
        if val is not None:
            try:
                thresholds[k] = float(val)
            except ValueError:
                pass
                
    return {
        "marks_correct": exam.get("marks_correct", 1.0),
        "negative_marks": exam.get("negative_marks", 0.0),
        "blank_marks": exam.get("blank_marks", 0.0),
        "pass_percentage": exam.get("pass_percentage", 40.0),
        "total_questions": exam.get("total_questions", 100),
        "thresholds": thresholds
    }

# -------------------------------------------------------------
# API ROUTES
# -------------------------------------------------------------

@app.get("/api/health")
def health():
    return {"status": "ok", "app": "OMR Sheet Scanner API", "template": "ClassGrade100QuestionV2"}

@app.get("/api/template")
def get_template_info():
    template = load_template()
    return {
        "templateName": template.get("templateName"),
        "title": template.get("title"),
        "questionCount": template.get("questionCount"),
        "options": template.get("options"),
        "studentIdDigits": template.get("studentIdDigits"),
        "aspectRatio": template.get("aspectRatio"),
        "thresholds": template.get("thresholds"),
        "questionCoordinates": template.get("questionCoordinates"),
        "studentId": template.get("studentId"),
        "keyField": template.get("keyField")
    }

@app.post("/api/upload")
async def upload_file(file: UploadFile = File(...), user: Dict[str, Any] = Depends(require_user)):
    """Uploads single PDF, bulk PDF, or image file and registers batch."""
    owner_email = user["email"]
    allowed_exts = (".pdf", ".jpg", ".jpeg", ".png")
    ext = os.path.splitext(file.filename.lower())[1]
    if ext not in allowed_exts:
        raise HTTPException(status_code=400, detail="Invalid file type. Only PDF, JPG, JPEG, and PNG are supported.")
        
    batch_id = str(uuid.uuid4())
    save_filename = f"{batch_id}{ext}"
    saved_path = os.path.join(UPLOADS_DIR, save_filename)
    
    content = await file.read()
    with open(saved_path, "wb") as f:
        f.write(content)
        
    # Count pages
    total_pages = 1
    if ext == ".pdf":
        try:
            doc = pymupdf.open(saved_path)
            total_pages = len(doc)
            doc.close()
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Failed to read PDF: {str(e)}")
            
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
    INSERT INTO batches (id, filename, file_path, total_pages, processed_pages, successful, needs_review, failed, status, owner_email)
    VALUES (?, ?, ?, ?, 0, 0, 0, 0, 'PENDING', ?)
    """, (batch_id, file.filename, saved_path, total_pages, owner_email))
    conn.commit()
    conn.close()
    
    BATCH_PROGRESS[batch_id] = {
        "id": batch_id,
        "filename": file.filename,
        "total_pages": total_pages,
        "processed_pages": 0,
        "successful": 0,
        "needs_review": 0,
        "failed": 0,
        "status": "PENDING"
    }

    return {
        "batch_id": batch_id,
        "filename": file.filename,
        "total_pages": total_pages,
        "file_url": f"/uploads/{save_filename}"
    }

class ProcessPageRequest(BaseModel):
    batch_id: str
    page_number: int = 1
    manual_corners: Optional[List[List[float]]] = None
    student_class: Optional[str] = None
    quiz_name: Optional[str] = None
    exam_id: int = 1

@app.post("/api/process-page")
def process_single_page(req: ProcessPageRequest, user: Dict[str, Any] = Depends(require_user)):
    """Processes one specific page of a batch."""
    owner_email = user["email"]
    sheet_id = user.get("sheet_id") or DEFAULT_SHEET_ID
    apps_script_url = user.get("apps_script_url") or ""

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM batches WHERE id = ? AND LOWER(COALESCE(owner_email, ?)) = LOWER(?)", (req.batch_id, ADMIN_EMAIL, owner_email))
    batch = cursor.fetchone()
    conn.close()
    
    if not batch:
        raise HTTPException(status_code=404, detail="Batch not found")
        
    file_path = batch["file_path"]
    page_idx = max(0, req.page_number - 1)
    exam = resolve_exam_for_owner(req.exam_id, owner_email)
    exam_id = exam["id"]
    
    settings = get_current_settings(owner_email)
    if exam:
        settings["total_questions"] = exam.get("total_questions", settings["total_questions"])
        settings["marks_correct"] = exam.get("marks_correct", exam.get("marks_per_right", settings["marks_correct"]))
        settings["negative_marks"] = exam.get("negative_marks", settings["negative_marks"])
        settings["pass_percentage"] = exam.get("pass_percentage", settings["pass_percentage"])
    answer_key = get_answer_key(exam_id)
    if not answer_key or len(answer_key) == 0:
        raise HTTPException(
            status_code=400,
            detail="कृपया पहले Answer Key दर्ज करें! बिना Answer Key के OMR शीट स्कैन नहीं की जा सकती।"
        )
    
    # Process OMR
    res = process_omr_sheet(
        file_path,
        page_num=page_idx,
        manual_corners=req.manual_corners,
        custom_thresholds=settings["thresholds"]
    )
    
    # Prepare image save paths
    page_id = f"{req.batch_id}_p{req.page_number}_{uuid.uuid4().hex[:6]}"
    aligned_rel_path = None
    overlay_rel_path = None
    
    if res["success"] and "warped_image" in res:
        aligned_fname = f"{page_id}_aligned.jpg"
        aligned_full_path = os.path.join(ALIGNED_DIR, aligned_fname)
        cv2.imwrite(aligned_full_path, res["warped_image"])
        aligned_rel_path = f"/uploads/aligned/{aligned_fname}"
        
        # Calculate scoring
        score_data = calculate_score(
            detected_answers=res["detected_answers"],
            answer_key=answer_key,
            marks_correct=settings["marks_correct"],
            negative_marks=settings["negative_marks"],
            blank_marks=settings["blank_marks"],
            pass_percentage=settings["pass_percentage"],
            total_questions=settings["total_questions"]
        )
        
        # Render visual overlay
        template = load_template()
        overlay_img = render_result_overlay(
            res["warped_image"],
            template["questionCoordinates"],
            score_data["question_evaluations"]
        )
        overlay_fname = f"{page_id}_overlay.jpg"
        overlay_full_path = os.path.join(OVERLAY_DIR, overlay_fname)
        cv2.imwrite(overlay_full_path, overlay_img)
        overlay_rel_path = f"/uploads/overlays/{overlay_fname}"
        
        student_id = res["student_id"] or f"STU-{req.page_number:03d}"
        sheet_stu = get_student_by_roll(student_id, auto_sync=True, sheet_id=sheet_id, owner_email=owner_email) if res["student_id"] else None
        header_name = (sheet_stu.get("name") if sheet_stu else None) or res["header_fields"].get("name") or f"Student {req.page_number}"
        header_class = (sheet_stu.get("level") if sheet_stu else None) or req.student_class or res["header_fields"].get("class") or "Default"
        quiz_name = req.quiz_name or res["header_fields"].get("quiz") or "Exam"

        sheet_save_res = None
        if res["student_id"]:
            sheet_save_res = save_student_marks_to_sheet(
                roll_no=student_id,
                marks=score_data["score"],
                correct=score_data["correct"],
                wrong=score_data["wrong"],
                percentage=score_data["percentage"],
                total_marks=score_data["total_marks"],
                sheet_id=sheet_id,
                owner_email=owner_email,
                apps_script_url=apps_script_url
            )
        
        # Save scan result to DB
        conn = get_db_connection()
        c = conn.cursor()
        c.execute("""
        INSERT INTO scan_results (
            batch_id, page_number, student_id, student_name, student_class, quiz_name,
            raw_image_path, aligned_image_path, total_questions, attempted, correct,
            wrong, blank, multiple, score, percentage, passed, status, error_message,
            detected_answers, confidences, manual_corrections, exam_id, owner_email
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            req.batch_id,
            req.page_number,
            student_id,
            header_name,
            header_class,
            quiz_name,
            overlay_rel_path,
            aligned_rel_path,
            settings["total_questions"],
            score_data["attempted"],
            score_data["correct"],
            score_data["wrong"],
            score_data["blank"],
            score_data["multiple"],
            score_data["score"],
            score_data["percentage"],
            1 if score_data["passed"] else 0,
            res["status"],
            res.get("error"),
            json.dumps(res["detected_answers"]),
            json.dumps(res["confidences"]),
            json.dumps({}),
            exam_id,
            owner_email
        ))
        res_id = c.lastrowid
        conn.commit()
        conn.close()
        
        return {
            "result_id": res_id,
            "success": True,
            "status": res["status"],
            "page_number": req.page_number,
            "student_id": student_id,
            "student_name": header_name,
            "student_class": header_class,
            "quiz_name": quiz_name,
            "aligned_image_url": aligned_rel_path,
            "overlay_image_url": overlay_rel_path,
            "score_data": score_data,
            "detected_answers": res["detected_answers"],
            "confidences": res["confidences"],
            "counts": res["counts"],
            "sheet_student": sheet_stu,
            "sheet_sync": sheet_save_res
        }
    else:
        # Sheet alignment failed
        # Render raw page image so user can see it for manual alignment
        raw_fname = f"{page_id}_raw.jpg"
        raw_path = os.path.join(PAGES_DIR, raw_fname)
        if file_path.lower().endswith(".pdf"):
            raw_img = pymupdf.open(file_path)[page_idx].get_pixmap(matrix=pymupdf.Matrix(1.5, 1.5))
            raw_img.save(raw_path)
        else:
            raw_cv = cv2.imread(file_path)
            cv2.imwrite(raw_path, raw_cv)
            
        raw_rel_path = f"/uploads/pages/{raw_fname}"
        return {
            "success": False,
            "status": "ALIGNMENT_FAILED",
            "page_number": req.page_number,
            "error": res.get("error", "Failed to detect sheet alignment markers."),
            "raw_image_url": raw_rel_path
        }

def run_bulk_processing_task(
    batch_id: str,
    student_class: Optional[str] = None,
    quiz_name: Optional[str] = None,
    exam_id: int = 1,
    owner_email: str = ADMIN_EMAIL,
    sheet_id: Optional[str] = None,
    apps_script_url: str = ""
):
    """Background task for processing multi-page documents without blocking."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM batches WHERE id = ?", (batch_id,))
    batch = cursor.fetchone()
    conn.close()
    
    if not batch:
        return
        
    file_path = batch["file_path"]
    total_pages = batch["total_pages"]
    exam = resolve_exam_for_owner(exam_id, owner_email)
    exam_id = exam["id"]
    settings = get_current_settings(owner_email)
    if exam:
        settings["total_questions"] = exam.get("total_questions", settings["total_questions"])
        settings["marks_correct"] = exam.get("marks_correct", exam.get("marks_per_right", settings["marks_correct"]))
        settings["negative_marks"] = exam.get("negative_marks", settings["negative_marks"])
        settings["pass_percentage"] = exam.get("pass_percentage", settings["pass_percentage"])
    answer_key = get_answer_key(exam_id)
    template = load_template()
    
    BATCH_PROGRESS[batch_id] = {
        "id": batch_id,
        "total_pages": total_pages,
        "processed_pages": 0,
        "successful": 0,
        "needs_review": 0,
        "failed": 0,
        "status": "PROCESSING"
    }
    
    for page_num in range(1, total_pages + 1):
        try:
            res = process_omr_sheet(
                file_path,
                page_num=page_num - 1,
                custom_thresholds=settings["thresholds"]
            )
            
            page_id = f"{batch_id}_p{page_num}_{uuid.uuid4().hex[:6]}"
            
            if res["success"] and "warped_image" in res:
                aligned_fname = f"{page_id}_aligned.jpg"
                cv2.imwrite(os.path.join(ALIGNED_DIR, aligned_fname), res["warped_image"])
                aligned_rel = f"/uploads/aligned/{aligned_fname}"
                
                score_data = calculate_score(
                    detected_answers=res["detected_answers"],
                    answer_key=answer_key,
                    marks_correct=settings["marks_correct"],
                    negative_marks=settings["negative_marks"],
                    blank_marks=settings["blank_marks"],
                    pass_percentage=settings["pass_percentage"],
                    total_questions=settings["total_questions"]
                )
                
                overlay_img = render_result_overlay(
                    res["warped_image"],
                    template["questionCoordinates"],
                    score_data["question_evaluations"]
                )
                overlay_fname = f"{page_id}_overlay.jpg"
                cv2.imwrite(os.path.join(OVERLAY_DIR, overlay_fname), overlay_img)
                overlay_rel = f"/uploads/overlays/{overlay_fname}"
                
                student_id = res["student_id"] or f"STU-{page_num:03d}"
                sheet_stu = get_student_by_roll(student_id, auto_sync=False, sheet_id=sheet_id or DEFAULT_SHEET_ID, owner_email=owner_email) if res["student_id"] else None
                st_name = (sheet_stu.get("name") if sheet_stu else None) or res["header_fields"].get("name") or f"Student {page_num}"
                st_class = (sheet_stu.get("level") if sheet_stu else None) or student_class or res["header_fields"].get("class") or "-"
                quiz = quiz_name or res["header_fields"].get("quiz") or "Exam"

                if res["student_id"]:
                    save_student_marks_to_sheet(
                        roll_no=student_id,
                        marks=score_data["score"],
                        correct=score_data["correct"],
                        wrong=score_data["wrong"],
                        percentage=score_data["percentage"],
                        total_marks=score_data["total_marks"],
                        sheet_id=sheet_id or DEFAULT_SHEET_ID,
                        owner_email=owner_email,
                        apps_script_url=apps_script_url
                    )
                
                conn = get_db_connection()
                c = conn.cursor()
                c.execute("""
                INSERT INTO scan_results (
                    batch_id, page_number, student_id, student_name, student_class, quiz_name,
                    raw_image_path, aligned_image_path, total_questions, attempted, correct,
                    wrong, blank, multiple, score, percentage, passed, status, error_message,
                    detected_answers, confidences, manual_corrections, exam_id, owner_email
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    batch_id, page_num, student_id, st_name, st_class, quiz,
                    overlay_rel, aligned_rel, settings["total_questions"],
                    score_data["attempted"], score_data["correct"], score_data["wrong"],
                    score_data["blank"], score_data["multiple"], score_data["score"],
                    score_data["percentage"], 1 if score_data["passed"] else 0,
                    res["status"], None, json.dumps(res["detected_answers"]),
                    json.dumps(res["confidences"]), json.dumps({}), exam_id, owner_email
                ))
                conn.commit()
                conn.close()
                
                if res["status"] == "REVIEW":
                    BATCH_PROGRESS[batch_id]["needs_review"] += 1
                else:
                    BATCH_PROGRESS[batch_id]["successful"] += 1
            else:
                BATCH_PROGRESS[batch_id]["failed"] += 1
                conn = get_db_connection()
                c = conn.cursor()
                c.execute("""
                INSERT INTO scan_results (
                    batch_id, page_number, student_id, status, error_message, exam_id, owner_email
                ) VALUES (?, ?, ?, 'FAILED', ?, ?, ?)
                """, (batch_id, page_num, f"STU-{page_num:03d}", res.get("error", "Alignment failed"), exam_id, owner_email))
                conn.commit()
                conn.close()
        except Exception as e:
            BATCH_PROGRESS[batch_id]["failed"] += 1
            
        BATCH_PROGRESS[batch_id]["processed_pages"] = page_num
        
    BATCH_PROGRESS[batch_id]["status"] = "COMPLETED"
    
    # Update batches table
    conn = get_db_connection()
    c = conn.cursor()
    c.execute("""
    UPDATE batches SET
        processed_pages = ?, successful = ?, needs_review = ?, failed = ?, status = 'COMPLETED'
    WHERE id = ?
    """, (
        BATCH_PROGRESS[batch_id]["processed_pages"],
        BATCH_PROGRESS[batch_id]["successful"],
        BATCH_PROGRESS[batch_id]["needs_review"],
        BATCH_PROGRESS[batch_id]["failed"],
        batch_id
    ))
    conn.commit()
    conn.close()

class BulkProcessRequest(BaseModel):
    batch_id: str
    student_class: Optional[str] = None
    quiz_name: Optional[str] = None
    exam_id: int = 1

@app.post("/api/process")
def start_bulk_process(req: BulkProcessRequest, bg_tasks: BackgroundTasks, user: Dict[str, Any] = Depends(require_user)):
    """Starts asynchronous background scan of all pages in the uploaded PDF."""
    owner_email = user["email"]
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM batches WHERE id = ? AND LOWER(COALESCE(owner_email, ?)) = LOWER(?)", (req.batch_id, ADMIN_EMAIL, owner_email))
    batch = cursor.fetchone()
    conn.close()
    
    if not batch:
        raise HTTPException(status_code=404, detail="Batch not found")
        
    exam = resolve_exam_for_owner(req.exam_id, owner_email)
    exam_id = exam["id"]
    answer_key = get_answer_key(exam_id)
    if not answer_key or len(answer_key) == 0:
        raise HTTPException(
            status_code=400,
            detail="कृपया पहले Answer Key दर्ज करें! बिना Answer Key के OMR शीट स्कैन नहीं की जा सकती।"
        )
        
    bg_tasks.add_task(
        run_bulk_processing_task,
        req.batch_id,
        req.student_class,
        req.quiz_name,
        exam_id,
        owner_email,
        user.get("sheet_id") or DEFAULT_SHEET_ID,
        user.get("apps_script_url") or ""
    )
    return {"message": "Bulk scan started in background", "batch_id": req.batch_id}

@app.get("/api/batches/{batch_id}/progress")
def get_batch_progress(batch_id: str, user: Dict[str, Any] = Depends(require_user)):
    owner_email = user["email"]
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM batches WHERE id = ? AND LOWER(COALESCE(owner_email, ?)) = LOWER(?)", (batch_id, ADMIN_EMAIL, owner_email))
    batch = cursor.fetchone()
    conn.close()
    
    if not batch:
        raise HTTPException(status_code=404, detail="Batch not found")
    if batch_id in BATCH_PROGRESS:
        return BATCH_PROGRESS[batch_id]
        
    return dict(batch)

@app.get("/api/results")
def list_results(
    batch_id: Optional[str] = None,
    status: Optional[str] = None,
    search: Optional[str] = None,
    exam_id: Optional[int] = None,
    user: Dict[str, Any] = Depends(require_user)
):
    """Retrieves scanned student results with filtering and search for the authenticated user."""
    owner_email = user["email"]
    conn = get_db_connection()
    cursor = conn.cursor()
    
    query = "SELECT * FROM scan_results WHERE LOWER(COALESCE(owner_email, ?)) = LOWER(?)"
    params: List[Any] = [ADMIN_EMAIL, owner_email]
    
    if batch_id:
        query += " AND batch_id = ?"
        params.append(batch_id)
    if status:
        query += " AND status = ?"
        params.append(status)
    if exam_id is not None:
        resolved_exam = resolve_exam_for_owner(exam_id, owner_email)
        query += " AND COALESCE(exam_id, ?) = ?"
        params.extend([resolved_exam["id"], resolved_exam["id"]])
    if search:
        query += " AND (student_id LIKE ? OR student_name LIKE ? OR student_class LIKE ?)"
        term = f"%{search}%"
        params.extend([term, term, term])
        
    query += " ORDER BY id DESC"
    cursor.execute(query, params)
    rows = cursor.fetchall()
    conn.close()
    
    results = []
    for r in rows:
        d = dict(r)
        if d.get("detected_answers"):
            try:
                d["detected_answers"] = json.loads(d["detected_answers"])
            except Exception:
                pass
        if d.get("confidences"):
            try:
                d["confidences"] = json.loads(d["confidences"])
            except Exception:
                pass
        if d.get("manual_corrections"):
            try:
                d["manual_corrections"] = json.loads(d["manual_corrections"])
            except Exception:
                pass
        results.append(d)
        
    return results

@app.get("/api/results/{result_id}")
def get_single_result(result_id: int, user: Dict[str, Any] = Depends(require_user)):
    owner_email = user["email"]
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM scan_results WHERE id = ? AND LOWER(COALESCE(owner_email, ?)) = LOWER(?)", (result_id, ADMIN_EMAIL, owner_email))
    row = cursor.fetchone()
    conn.close()
    
    if not row:
        raise HTTPException(status_code=404, detail="Result not found")
        
    d = dict(row)
    if d.get("detected_answers"):
        d["detected_answers"] = json.loads(d["detected_answers"])
    if d.get("confidences"):
        d["confidences"] = json.loads(d["confidences"])
    if d.get("manual_corrections"):
        d["manual_corrections"] = json.loads(d["manual_corrections"])
        
    exam = resolve_exam_for_owner(d.get("exam_id"), owner_email)
    answer_key = get_answer_key(exam["id"])
    settings = get_current_settings(owner_email)
    if exam:
        settings["marks_correct"] = exam.get("marks_correct", settings["marks_correct"])
        settings["negative_marks"] = exam.get("negative_marks", settings["negative_marks"])
        settings["pass_percentage"] = exam.get("pass_percentage", settings["pass_percentage"])
        settings["total_questions"] = exam.get("total_questions", settings["total_questions"])
    
    score_data = calculate_score(
        detected_answers=d.get("detected_answers", {}),
        answer_key=answer_key,
        marks_correct=settings["marks_correct"],
        negative_marks=settings["negative_marks"],
        blank_marks=settings["blank_marks"],
        pass_percentage=settings["pass_percentage"],
        total_questions=settings["total_questions"]
    )
    d["evaluations"] = score_data["question_evaluations"]
    return d

class ManualCorrectionRequest(BaseModel):
    corrections: Dict[str, str] # e.g. {"15": "C", "28": "A"}
    student_id: Optional[str] = None
    student_name: Optional[str] = None
    student_class: Optional[str] = None

@app.put("/api/results/{result_id}")
def update_result_manual_correction(result_id: int, req: ManualCorrectionRequest, user: Dict[str, Any] = Depends(require_user)):
    """
    Allows teacher to manually override detected bubble answers.
    Automatically recalculates score, percentage, and updates DB.
    """
    owner_email = user["email"]
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM scan_results WHERE id = ? AND LOWER(COALESCE(owner_email, ?)) = LOWER(?)", (result_id, ADMIN_EMAIL, owner_email))
    row = cursor.fetchone()
    
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="Result not found")
        
    detected = json.loads(row["detected_answers"]) if row["detected_answers"] else {}
    manual = json.loads(row["manual_corrections"]) if row["manual_corrections"] else {}
    
    # Apply corrections
    for q_str, new_ans in req.corrections.items():
        detected[q_str] = new_ans.upper()
        manual[q_str] = new_ans.upper()
        
    student_id = req.student_id or row["student_id"]
    student_name = req.student_name or row["student_name"]
    student_class = req.student_class or row["student_class"]
    
    exam = resolve_exam_for_owner(row["exam_id"], owner_email)
    settings = get_current_settings(owner_email)
    if exam:
        settings["marks_correct"] = exam.get("marks_correct", settings["marks_correct"])
        settings["negative_marks"] = exam.get("negative_marks", settings["negative_marks"])
        settings["pass_percentage"] = exam.get("pass_percentage", settings["pass_percentage"])
        settings["total_questions"] = exam.get("total_questions", settings["total_questions"])
    answer_key = get_answer_key(exam["id"])
    
    # Recalculate score
    score_data = calculate_score(
        detected_answers=detected,
        answer_key=answer_key,
        marks_correct=settings["marks_correct"],
        negative_marks=settings["negative_marks"],
        blank_marks=settings["blank_marks"],
        pass_percentage=settings["pass_percentage"],
        total_questions=settings["total_questions"]
    )
    
    cursor.execute("""
    UPDATE scan_results SET
        student_id = ?, student_name = ?, student_class = ?,
        detected_answers = ?, manual_corrections = ?,
        attempted = ?, correct = ?, wrong = ?, blank = ?, multiple = ?,
        score = ?, percentage = ?, passed = ?, status = 'SUCCESS'
    WHERE id = ?
    """, (
        student_id, student_name, student_class,
        json.dumps(detected), json.dumps(manual),
        score_data["attempted"], score_data["correct"], score_data["wrong"],
        score_data["blank"], score_data["multiple"], score_data["score"],
        score_data["percentage"], 1 if score_data["passed"] else 0,
        result_id
    ))
    conn.commit()
    conn.close()
    
    return {
        "success": True,
        "message": "Corrections saved and score recalculated successfully",
        "score_data": score_data
    }

@app.delete("/api/results/{result_id}")
def delete_result(result_id: int, user: Dict[str, Any] = Depends(require_user)):
    owner_email = user["email"]
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM scan_results WHERE id = ? AND LOWER(COALESCE(owner_email, ?)) = LOWER(?)", (result_id, ADMIN_EMAIL, owner_email))
    conn.commit()
    conn.close()
    return {"success": True, "message": "Result deleted"}

@app.delete("/api/results")
def clear_all_results(user: Dict[str, Any] = Depends(require_user)):
    owner_email = user["email"]
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM scan_results WHERE LOWER(COALESCE(owner_email, ?)) = LOWER(?)", (ADMIN_EMAIL, owner_email))
    cursor.execute("SELECT id FROM batches WHERE LOWER(COALESCE(owner_email, ?)) = LOWER(?)", (ADMIN_EMAIL, owner_email))
    for b in cursor.fetchall():
        BATCH_PROGRESS.pop(b["id"], None)
    cursor.execute("DELETE FROM batches WHERE LOWER(COALESCE(owner_email, ?)) = LOWER(?)", (ADMIN_EMAIL, owner_email))
    conn.commit()
    conn.close()
    return {"success": True, "message": "All results and batches cleared"}

# -------------------------------------------------------------
# ANSWER KEY ENDPOINTS
# -------------------------------------------------------------

@app.get("/api/classes")
def api_get_classes(user: Dict[str, Any] = Depends(require_user)):
    classes = get_classes_for_owner(user["email"])
    if not classes:
        created = create_class_for_owner(user["email"], "Class 1 (Default)")
        classes = [created]
    return {"classes": classes}


class CreateClassReq(BaseModel):
    title: str
    total_questions: int = 100
    marks_correct: float = 3.0
    negative_marks: float = 1.0
    pass_percentage: float = 36.0


@app.post("/api/classes")
def api_create_class(req: CreateClassReq, user: Dict[str, Any] = Depends(require_user)):
    if not req.title.strip():
        raise HTTPException(status_code=400, detail="कृपया Class का नाम लिखें।")
    cls = create_class_for_owner(
        owner_email=user["email"],
        title=req.title,
        total_questions=req.total_questions,
        marks_correct=req.marks_correct,
        negative_marks=req.negative_marks,
        pass_percentage=req.pass_percentage
    )
    return {"success": True, "class": cls}


@app.delete("/api/classes/{class_id}")
def api_delete_class(class_id: int, user: Dict[str, Any] = Depends(require_user)):
    try:
        ok = delete_class_for_owner(class_id, user["email"])
        if not ok:
            raise HTTPException(status_code=404, detail="Class not found")
        return {"success": True}
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))


@app.get("/api/answer-key")
def get_current_answer_key(exam_id: int = 1, user: Dict[str, Any] = Depends(require_user)):
    exam = resolve_exam_for_owner(exam_id, user["email"])
    eid = exam["id"]
    key = get_answer_key(eid)
    return {"exam_id": eid, "answer_key": key, "total_set": len(key)}

class AnswerKeyPayload(BaseModel):
    answers: Dict[str, str] # {"1": "A", "2": "C", ...}
    exam_id: int = 1

@app.post("/api/answer-key")
def update_answer_key(payload: AnswerKeyPayload, user: Dict[str, Any] = Depends(require_user)):
    owner_email = user["email"]
    exam = resolve_exam_for_owner(payload.exam_id, owner_email)
    eid = exam["id"]
    save_answer_key(payload.answers, exam_id=eid)
    
    # Recalculate scores for all scanned results in DB for this owner & exam_id
    settings = get_current_settings(owner_email)
    if exam:
        settings["marks_correct"] = exam.get("marks_correct", settings["marks_correct"])
        settings["negative_marks"] = exam.get("negative_marks", settings["negative_marks"])
        settings["pass_percentage"] = exam.get("pass_percentage", settings["pass_percentage"])
        settings["total_questions"] = exam.get("total_questions", settings["total_questions"])

    updated_key = get_answer_key(eid)
    
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT id, detected_answers FROM scan_results WHERE detected_answers IS NOT NULL AND LOWER(COALESCE(owner_email, ?)) = LOWER(?) AND (exam_id = ? OR exam_id IS NULL)",
        (ADMIN_EMAIL, owner_email, eid)
    )
    rows = cursor.fetchall()
    
    for r in rows:
        try:
            det = json.loads(r["detected_answers"])
            sc = calculate_score(
                detected_answers=det,
                answer_key=updated_key,
                marks_correct=settings["marks_correct"],
                negative_marks=settings["negative_marks"],
                blank_marks=settings["blank_marks"],
                pass_percentage=settings["pass_percentage"],
                total_questions=settings["total_questions"]
            )
            cursor.execute("""
            UPDATE scan_results SET
                attempted = ?, correct = ?, wrong = ?, blank = ?, multiple = ?,
                score = ?, percentage = ?, passed = ?
            WHERE id = ?
            """, (
                sc["attempted"], sc["correct"], sc["wrong"], sc["blank"], sc["multiple"],
                sc["score"], sc["percentage"], 1 if sc["passed"] else 0, r["id"]
            ))
        except Exception:
            pass
            
    conn.commit()
    conn.close()
    
    return {"success": True, "exam_id": eid, "total_set": len(updated_key), "message": "Answer key saved and all scores updated!"}

@app.post("/api/answer-key/clear")
def clear_key(exam_id: int = 1, user: Dict[str, Any] = Depends(require_user)):
    exam = resolve_exam_for_owner(exam_id, user["email"])
    clear_answer_key(exam["id"])
    return {"success": True, "message": "Answer key cleared"}

@app.post("/api/answer-key/import-csv")
async def import_answer_key_csv(file: UploadFile = File(...), exam_id: int = 1, user: Dict[str, Any] = Depends(require_user)):
    """Imports answer key from CSV (Question,Answer)."""
    exam = resolve_exam_for_owner(exam_id, user["email"])
    content = await file.read()
    text = content.decode("utf-8")
    key_dict = {}
    import csv
    reader = csv.reader(io.StringIO(text))
    for row in reader:
        if len(row) >= 2:
            q_part = row[0].strip().replace("Q", "").replace("q", "")
            ans_part = row[1].strip().upper()
            if q_part.isdigit() and ans_part in ("A", "B", "C", "D", "E"):
                key_dict[q_part] = ans_part
                
    if not key_dict:
        raise HTTPException(status_code=400, detail="No valid answers found in CSV. Expected format: Question,Answer")
        
    save_answer_key(key_dict, exam_id=exam["id"])
    return {"success": True, "imported_count": len(key_dict), "answer_key": key_dict}

@app.post("/api/answer-key/upload-sheet")
@app.post("/api/answer-key/upload-sheet/")
async def upload_answer_key_sheet(file: UploadFile = File(...), exam_id: int = 1, user: Dict[str, Any] = Depends(require_user)):
    """Uploads a master filled OMR sheet (PDF or image) to automatically scan and set the answer key."""
    owner_email = user["email"]
    exam = resolve_exam_for_owner(exam_id, owner_email)
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in [".pdf", ".jpg", ".jpeg", ".png"]:
        raise HTTPException(status_code=400, detail="Only PDF and Image files (JPG, PNG) are supported")
        
    temp_filename = f"key_sheet_{uuid.uuid4().hex[:8]}{ext}"
    saved_path = os.path.join(UPLOADS_DIR, temp_filename)
    
    with open(saved_path, "wb") as f:
        content = await file.read()
        f.write(content)
        
    settings = get_current_settings(owner_email)
    res = process_omr_sheet(saved_path, page_num=0, custom_thresholds=settings["thresholds"])
    
    if not res.get("success"):
        raise HTTPException(status_code=400, detail=f"Failed to scan answer sheet: {res.get('error', 'Corner markers not detected')}")
        
    raw_detected = res.get("detected_answers", {})
    key_dict = {}
    for q_str, ans in raw_detected.items():
        if ans in ("A", "B", "C", "D", "E"):
            key_dict[str(q_str)] = ans
            
    if not key_dict:
        raise HTTPException(status_code=400, detail="No marked bubbles found on this OMR sheet.")
        
    eid = exam["id"]
    save_answer_key(key_dict, exam_id=eid)
    
    # Recalculate scores for existing scan results belonging to this user and exam
    updated_key = get_answer_key(eid)
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT id, detected_answers FROM scan_results WHERE detected_answers IS NOT NULL AND LOWER(COALESCE(owner_email, ?)) = LOWER(?) AND (exam_id = ? OR exam_id IS NULL)",
        (ADMIN_EMAIL, owner_email, eid)
    )
    rows = cursor.fetchall()
    for r in rows:
        try:
            det = json.loads(r["detected_answers"])
            sc = calculate_score(
                detected_answers=det,
                answer_key=updated_key,
                marks_correct=settings["marks_correct"],
                negative_marks=settings["negative_marks"],
                blank_marks=settings["blank_marks"],
                pass_percentage=settings["pass_percentage"],
                total_questions=settings["total_questions"]
            )
            cursor.execute("""
            UPDATE scan_results SET
                attempted = ?, correct = ?, wrong = ?, blank = ?, multiple = ?,
                score = ?, percentage = ?, passed = ?
            WHERE id = ?
            """, (
                sc["attempted"], sc["correct"], sc["wrong"], sc["blank"], sc["multiple"],
                sc["score"], sc["percentage"], 1 if sc["passed"] else 0, r["id"]
            ))
        except Exception:
            pass
    conn.commit()
    conn.close()
    
    return {
        "success": True,
        "message": f"Master OMR sheet scanned! {len(key_dict)} answers detected and saved to Answer Key.",
        "detected_count": len(key_dict),
        "answer_key": key_dict
    }

# -------------------------------------------------------------
# SETTINGS ENDPOINTS
# -------------------------------------------------------------

class SettingsPayload(BaseModel):
    marks_correct: float = 1.0
    negative_marks: float = 0.0
    blank_marks: float = 0.0
    pass_percentage: float = 40.0
    empty_threshold: float = 0.18
    filled_threshold: float = 0.40
    ambiguous_threshold: float = 0.28
    confidence_threshold: float = 70.0

@app.get("/api/settings")
def get_settings(user: Dict[str, Any] = Depends(require_user)):
    return get_current_settings(user["email"])

@app.post("/api/settings")
def save_settings(payload: SettingsPayload, user: Dict[str, Any] = Depends(require_user)):
    owner_email = user["email"].strip().lower()
    default_exam = resolve_exam_for_owner(None, owner_email)
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
    UPDATE exams SET
        marks_correct = ?, negative_marks = ?, blank_marks = ?, pass_percentage = ?
    WHERE id = ? AND LOWER(COALESCE(owner_email, ?)) = LOWER(?)
    """, (payload.marks_correct, payload.negative_marks, payload.blank_marks, payload.pass_percentage, default_exam["id"], ADMIN_EMAIL, owner_email))
    
    # Save user-scoped thresholds
    threshold_pairs = [
        (f"{owner_email}::emptyThreshold", str(payload.empty_threshold)),
        (f"{owner_email}::filledThreshold", str(payload.filled_threshold)),
        (f"{owner_email}::ambiguousThreshold", str(payload.ambiguous_threshold)),
        (f"{owner_email}::confidenceThreshold", str(payload.confidence_threshold))
    ]
    for k, v in threshold_pairs:
        cursor.execute("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", (k, v))
        
    conn.commit()
    conn.close()
    return {"success": True, "message": "Settings updated successfully"}

# -------------------------------------------------------------
# EXPORT ENDPOINTS
# -------------------------------------------------------------

@app.get("/api/export/excel")
def export_excel(user: Dict[str, Any] = Depends(require_user)):
    owner_email = user["email"]
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT * FROM scan_results WHERE detected_answers IS NOT NULL AND LOWER(COALESCE(owner_email, ?)) = LOWER(?) ORDER BY id ASC",
        (ADMIN_EMAIL, owner_email)
    )
    results = [dict(r) for r in cursor.fetchall()]
    conn.close()
    
    default_exam = resolve_exam_for_owner(None, owner_email)
    answer_key = get_answer_key(default_exam["id"])
    excel_stream = generate_results_excel(results, answer_key, total_questions=default_exam.get("total_questions", 100))
    
    return Response(
        content=excel_stream.read(),
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": "attachment; filename=OMR_Scan_Results.xlsx"}
    )

@app.get("/api/export/csv")
def export_csv(user: Dict[str, Any] = Depends(require_user)):
    owner_email = user["email"]
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT * FROM scan_results WHERE detected_answers IS NOT NULL AND LOWER(COALESCE(owner_email, ?)) = LOWER(?) ORDER BY id ASC",
        (ADMIN_EMAIL, owner_email)
    )
    results = [dict(r) for r in cursor.fetchall()]
    conn.close()
    
    default_exam = resolve_exam_for_owner(None, owner_email)
    answer_key = get_answer_key(default_exam["id"])
    csv_text = generate_results_csv(results, answer_key, total_questions=default_exam.get("total_questions", 100))
    
    return Response(
        content=csv_text,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=OMR_Scan_Results.csv"}
    )

class SaveDialogRequest(BaseModel):
    type: str = "excel" # "excel" or "csv"

@app.post("/api/export/save-dialog")
def export_save_dialog(req: SaveDialogRequest, user: Dict[str, Any] = Depends(require_user)):
    """
    Prompts user with Windows native Save File Dialog and saves file to chosen disk location.
    Returns the full path of the saved file.
    """
    owner_email = user["email"]
    file_type = req.type.lower()
    default_name = "OMR_Scan_Results.xlsx" if file_type == "excel" else "OMR_Scan_Results.csv"
    ext = ".xlsx" if file_type == "excel" else ".csv"
    
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT * FROM scan_results WHERE detected_answers IS NOT NULL AND LOWER(COALESCE(owner_email, ?)) = LOWER(?) ORDER BY id ASC",
        (ADMIN_EMAIL, owner_email)
    )
    results = [dict(r) for r in cursor.fetchall()]
    conn.close()
    
    answer_key = get_answer_key(1)
    
    if file_type == "excel":
        stream = generate_results_excel(results, answer_key, total_questions=100)
        file_bytes = stream.read()
        ftypes = [("Excel Files (*.xlsx)", "*.xlsx"), ("All Files (*.*)", "*.*")]
    else:
        csv_text = generate_results_csv(results, answer_key, total_questions=100)
        file_bytes = csv_text.encode("utf-8")
        ftypes = [("CSV Files (*.csv)", "*.csv"), ("All Files (*.*)", "*.*")]
        
    try:
        import tkinter as tk
        from tkinter import filedialog
        root = tk.Tk()
        root.withdraw()
        root.attributes("-topmost", True)
        
        desktop_dir = os.path.join(os.environ.get("USERPROFILE", "C:\\"), "Desktop")
        chosen_path = filedialog.asksaveasfilename(
            parent=root,
            title="Save OMR Results As (फ़ाइल सेव करें)",
            initialdir=desktop_dir,
            initialfile=default_name,
            filetypes=ftypes,
            defaultextension=ext
        )
        root.destroy()
        
        if not chosen_path:
            return {"success": False, "cancelled": True}
            
        with open(chosen_path, "wb") as f:
            f.write(file_bytes)
            
        return {"success": True, "saved_path": chosen_path}
    except Exception as e:
        desktop_dir = os.path.join(os.environ.get("USERPROFILE", "C:\\"), "Desktop")
        chosen_path = os.path.join(desktop_dir, default_name)
        with open(chosen_path, "wb") as f:
            f.write(file_bytes)
        return {"success": True, "saved_path": chosen_path}

@app.get("/api/export/pdf/{result_id}")
def export_student_pdf(result_id: int, user: Dict[str, Any] = Depends(require_user)):
    owner_email = user["email"]
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT * FROM scan_results WHERE id = ? AND LOWER(COALESCE(owner_email, ?)) = LOWER(?)",
        (result_id, ADMIN_EMAIL, owner_email)
    )
    row = cursor.fetchone()
    conn.close()
    
    if not row:
        raise HTTPException(status_code=404, detail="Student result not found")
        
    exam = resolve_exam_for_owner(row["exam_id"], owner_email)
    answer_key = get_answer_key(exam["id"])
    pdf_stream = generate_student_pdf_report(dict(row), answer_key, total_questions=exam.get("total_questions", 100))
    
    sid = row["student_id"] or f"student_{result_id}"
    return Response(
        content=pdf_stream.read(),
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=Report_{sid}.pdf"}
    )

# -------------------------------------------------------------
# ANALYTICS & STATS ENDPOINT
# -------------------------------------------------------------

@app.get("/api/analytics")
def get_analytics(exam_id: Optional[int] = None, user: Dict[str, Any] = Depends(require_user)):
    owner_email = user["email"]
    exam = resolve_exam_for_owner(exam_id, owner_email)
    resolved_eid = exam["id"]
    conn = get_db_connection()
    cursor = conn.cursor()
    if exam_id is not None:
        cursor.execute(
            "SELECT * FROM scan_results WHERE detected_answers IS NOT NULL AND LOWER(COALESCE(owner_email, ?)) = LOWER(?) AND COALESCE(exam_id, ?) = ?",
            (ADMIN_EMAIL, owner_email, resolved_eid, resolved_eid)
        )
    else:
        cursor.execute(
            "SELECT * FROM scan_results WHERE detected_answers IS NOT NULL AND LOWER(COALESCE(owner_email, ?)) = LOWER(?)",
            (ADMIN_EMAIL, owner_email)
        )
    rows = [dict(r) for r in cursor.fetchall()]
    conn.close()
    
    total_students = len(rows)
    if total_students == 0:
        return {
            "total_students": 0,
            "average_score": 0.0,
            "highest_score": 0.0,
            "lowest_score": 0.0,
            "pass_percentage": 0.0,
            "needs_review_count": 0,
            "score_distribution": [],
            "question_stats": {}
        }
        
    scores = [r.get("score", 0.0) for r in rows]
    percentages = [r.get("percentage", 0.0) for r in rows]
    passed_cnt = sum(1 for r in rows if r.get("passed"))
    review_cnt = sum(1 for r in rows if r.get("status") == "REVIEW")
    
    # Histogram distribution (0-20, 21-40, 41-60, 61-80, 81-100)
    dist = [
        {"range": "0-20%", "count": sum(1 for p in percentages if 0 <= p <= 20)},
        {"range": "21-40%", "count": sum(1 for p in percentages if 20 < p <= 40)},
        {"range": "41-60%", "count": sum(1 for p in percentages if 40 < p <= 60)},
        {"range": "61-80%", "count": sum(1 for p in percentages if 60 < p <= 80)},
        {"range": "81-100%", "count": sum(1 for p in percentages if 80 < p <= 100)},
    ]
    
    # Question analysis
    answer_key = get_answer_key(resolved_eid)
    q_stats = {}
    for q in range(1, 101):
        q_str = str(q)
        correct_ans = answer_key.get(q_str, "").upper()
        counts = {"A": 0, "B": 0, "C": 0, "D": 0, "E": 0, "BLANK": 0, "MULTIPLE": 0}
        
        for r in rows:
            det = r.get("detected_answers")
            if isinstance(det, str):
                det = json.loads(det)
            ans = det.get(q_str, "BLANK")
            if ans in counts:
                counts[ans] += 1
            else:
                counts["BLANK"] += 1
                
        correct_cnt = counts.get(correct_ans, 0) if correct_ans else 0
        pct_correct = (correct_cnt / total_students * 100.0) if total_students > 0 else 0.0
        
        q_stats[q_str] = {
            "question": q,
            "correct_key": correct_ans,
            "counts": counts,
            "correct_count": correct_cnt,
            "correct_percentage": round(pct_correct, 1),
            "difficulty": "Easy" if pct_correct >= 75 else ("Medium" if pct_correct >= 40 else "Hard")
        }

    return {
        "total_students": total_students,
        "average_score": round(float(np.mean(scores)), 2),
        "highest_score": round(float(np.max(scores)), 2),
        "lowest_score": round(float(np.min(scores)), 2),
        "pass_percentage": round((passed_cnt / total_students * 100.0), 1),
        "needs_review_count": review_cnt,
        "score_distribution": dist,
        "question_stats": q_stats
    }

# -------------------------------------------------------------
# SYNTHETIC TEST GENERATOR ENDPOINT
# -------------------------------------------------------------

class TestGenerateRequest(BaseModel):
    mode: str = "bulk_pdf" # "single_sheet" or "bulk_pdf"
    student_count: int = 10
    test_type: str = "normal" # "normal", "light_pencil", "pen", "double_marked", "blank", "rotated", "skewed"

@app.post("/api/test/generate")
def generate_test_data(req: TestGenerateRequest, user: Dict[str, Any] = Depends(require_user)):
    """
    Programmatically creates realistic synthetic test sheets or multi-page PDF.
    """
    owner_email = user["email"]
    exam = resolve_exam_for_owner(None, owner_email)
    eid = exam["id"]
    answer_key = get_answer_key(eid)
    if not answer_key:
        # Default key
        options = ["A", "B", "C", "D", "E"]
        answer_key = {str(q): options[(q * 7 + 3) % 5] for q in range(1, 101)}
        save_answer_key(answer_key, eid)

    if req.mode == "bulk_pdf":
        bulk_path = os.path.join(UPLOADS_DIR, f"bulk_test_{req.student_count}_students.pdf")
        pages = generate_bulk_test_pdf(num_pages=req.student_count, output_pdf_path=bulk_path, answer_key=answer_key)
        
        # Register as a batch
        batch_id = str(uuid.uuid4())
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("""
        INSERT INTO batches (id, filename, file_path, total_pages, processed_pages, successful, needs_review, failed, status, owner_email)
        VALUES (?, ?, ?, ?, 0, 0, 0, 0, 'PENDING', ?)
        """, (batch_id, os.path.basename(bulk_path), bulk_path, req.student_count, owner_email))
        conn.commit()
        conn.close()
        
        return {
            "success": True,
            "mode": "bulk_pdf",
            "batch_id": batch_id,
            "total_pages": req.student_count,
            "file_url": f"/uploads/{os.path.basename(bulk_path)}",
            "message": f"Generated synthetic bulk PDF with {req.student_count} student sheets"
        }
    else:
        # Single sheet
        sheet_fname = f"synthetic_single_{req.test_type}.jpg"
        sheet_path = os.path.join(UPLOADS_DIR, sheet_fname)
        student_id = "987654321"
        img, truth = generate_synthetic_sheet(
            student_id=student_id,
            answers=answer_key,
            test_mode=req.test_type,
            output_path=sheet_path
        )
        batch_id = str(uuid.uuid4())
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("""
        INSERT INTO batches (id, filename, file_path, total_pages, processed_pages, successful, needs_review, failed, status, owner_email)
        VALUES (?, ?, ?, 1, 0, 0, 0, 0, 'PENDING', ?)
        """, (batch_id, sheet_fname, sheet_path, owner_email))
        conn.commit()
        conn.close()
        
        return {
            "success": True,
            "mode": "single_sheet",
            "batch_id": batch_id,
            "total_pages": 1,
            "file_url": f"/uploads/{sheet_fname}",
            "student_id": student_id
        }

# ==============================================================================
# GOOGLE SHEETS, MOBILE CAMERA AUTO-SCAN, RANKING & CERTIFICATE ENDPOINTS
# ==============================================================================

@app.get("/api/sheet/status")
def api_sheet_status(user: Dict[str, Any] = Depends(require_user)):
    sheet_id = user.get("sheet_id") or DEFAULT_SHEET_ID
    return get_google_sheet_status(sheet_id)


@app.post("/api/sheet/sync")
def api_sheet_sync(user: Dict[str, Any] = Depends(require_user)):
    try:
        sheet_id = user.get("sheet_id") or DEFAULT_SHEET_ID
        res = sync_students_from_sheet(sheet_id, owner_email=user["email"])
        return {"success": True, **res}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Google Sheet sync failed: {str(e)}")


@app.get("/api/sheet/students")
def api_sheet_students(refresh: bool = False, user: Dict[str, Any] = Depends(require_user)):
    owner_email = user["email"]
    sheet_id = user.get("sheet_id") or DEFAULT_SHEET_ID
    students = get_all_sheet_students(owner_email=owner_email)
    if refresh or not students:
        try:
            sync_students_from_sheet(sheet_id, owner_email=owner_email)
            students = get_all_sheet_students(owner_email=owner_email)
        except Exception:
            pass
    return {"students": students, "total": len(students)}


@app.get("/api/sheet/student/{roll_no}")
def api_sheet_student_by_roll(roll_no: str, user: Dict[str, Any] = Depends(require_user)):
    sheet_id = user.get("sheet_id") or DEFAULT_SHEET_ID
    stu = get_student_by_roll(roll_no, auto_sync=True, sheet_id=sheet_id, owner_email=user["email"])
    if not stu:
        raise HTTPException(status_code=404, detail=f"Roll No '{roll_no}' Google Sheet में नहीं मिला।")
    return {"success": True, "student": stu}


@app.post("/api/sheet/upload-credentials")
async def api_upload_credentials(file: UploadFile = File(...), _admin: Dict[str, Any] = Depends(require_admin)):
    content = await file.read()
    try:
        parsed = json.loads(content.decode("utf-8"))
        if "client_email" not in parsed or "private_key" not in parsed:
            raise ValueError("Invalid Service Account JSON")
        with open(CREDENTIALS_PATH, "wb") as f:
            f.write(content)
        return {"success": True, "service_account_email": parsed["client_email"]}
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid credentials.json: {str(e)}")


@app.post("/api/camera/check-frame")
async def api_camera_check_frame(file: UploadFile = File(...)):
    """
    Fast pre-flight check for mobile camera auto-focus & 4-corner marker detection.
    Used for hands-free auto-capture when OMR sheet is aligned and sharp.
    """
    raw_bytes = await file.read()
    nparr = np.frombuffer(raw_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    if img is None:
        return {"ready_to_capture": False, "reason": "Invalid frame", "sharpness": 0}

    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    sharpness = float(cv2.Laplacian(gray, cv2.CV_64F).var())
    found, corners, _ = find_corner_markers(img)

    ready = bool(found and corners is not None and sharpness >= 35.0)
    reason = "READY"
    if not found:
        reason = "4 काले कोने (Markers) फ्रेम में लाएं"
    elif sharpness < 35.0:
        reason = "कैमरा स्थिर रखें (Auto-focusing...)"

    return {
        "ready_to_capture": ready,
        "markers_found": bool(found),
        "sharpness": round(sharpness, 1),
        "reason": reason,
        "corners": corners.tolist() if corners is not None else None
    }


@app.post("/api/camera/scan-frame")
async def api_camera_scan_frame(
    bg_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    quiz_name: str = Form("GK EXAM 2026"),
    exam_id: int = Form(1),
    corners: Optional[str] = Form(None),
    user: Dict[str, Any] = Depends(require_user)
):
    """
    Captures mobile camera frame, evaluates OMR bubbles, detects printed Roll No,
    links with Google Sheet student record, and saves Marks directly to Google Sheet!
    """
    exam_id = exam_id or 1
    exam = get_exam_by_id(exam_id)
    answer_key = get_answer_key(exam_id)
    if not answer_key or len(answer_key) == 0:
        raise HTTPException(
            status_code=400,
            detail="कृपया पहले Answer Key दर्ज करें! बिना Answer Key के OMR शीट स्कैन नहीं की जा सकती।"
        )

    raw_bytes = await file.read()
    nparr = np.frombuffer(raw_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    if img is None:
        raise HTTPException(status_code=400, detail="Invalid camera image")

    settings = get_current_settings()
    if exam:
        settings["total_questions"] = exam.get("total_questions", settings["total_questions"])
        settings["marks_correct"] = exam.get("marks_per_right", settings["marks_correct"])
        settings["negative_marks"] = exam.get("negative_marks", settings["negative_marks"])
        settings["pass_percentage"] = exam.get("pass_percentage", settings["pass_percentage"])
    parsed_corners = None
    if corners:
        try:
            c_list = json.loads(corners)
            if isinstance(c_list, list) and len(c_list) == 4:
                parsed_corners = c_list
        except Exception:
            parsed_corners = None

    res = process_omr_sheet(img, manual_corners=parsed_corners, custom_thresholds=settings["thresholds"], fast_mode=True)
    if not res["success"] or "warped_image" not in res:
        return {
            "success": False,
            "status": "ALIGNMENT_FAILED",
            "error": res.get("error", "OMR के चारों कोने स्पष्ट नहीं दिखे। कृपया साफ रोशनी में पकड़ें।")
        }

    scan_id = f"cam_{uuid.uuid4().hex[:8]}"
    aligned_fname = f"{scan_id}_aligned.jpg"
    cv2.imwrite(os.path.join(ALIGNED_DIR, aligned_fname), res["warped_image"])
    aligned_rel = f"/uploads/aligned/{aligned_fname}"

    score_data = calculate_score(
        detected_answers=res["detected_answers"],
        answer_key=answer_key,
        marks_correct=settings["marks_correct"],
        negative_marks=settings["negative_marks"],
        blank_marks=settings["blank_marks"],
        pass_percentage=settings["pass_percentage"],
        total_questions=settings["total_questions"]
    )

    template = load_template()
    overlay_img = render_result_overlay(
        res["warped_image"],
        template["questionCoordinates"],
        score_data["question_evaluations"]
    )
    overlay_fname = f"{scan_id}_overlay.jpg"
    cv2.imwrite(os.path.join(OVERLAY_DIR, overlay_fname), overlay_img)
    overlay_rel = f"/uploads/overlays/{overlay_fname}"

    owner_email = user["email"]
    sheet_id = user.get("sheet_id") or DEFAULT_SHEET_ID
    apps_script_url = user.get("apps_script_url") or ""

    roll_no = (res.get("student_id") or "").strip()
    sheet_stu = get_student_by_roll(roll_no, auto_sync=False, sheet_id=sheet_id, owner_email=owner_email) if roll_no else None
    if roll_no and not sheet_stu and not get_all_sheet_students(owner_email=owner_email):
        sheet_stu = get_student_by_roll(roll_no, auto_sync=True, sheet_id=sheet_id, owner_email=owner_email)
    st_name = (sheet_stu.get("name") if sheet_stu else None) or res["header_fields"].get("name") or (f"Roll {roll_no}" if roll_no else "Unknown")
    st_level = (sheet_stu.get("level") if sheet_stu else None) or res["header_fields"].get("class") or "Default"

    # Save to local scan_results table
    conn = get_db_connection()
    c = conn.cursor()
    c.execute("""
    INSERT INTO scan_results (
        batch_id, page_number, student_id, student_name, student_class, quiz_name,
        raw_image_path, aligned_image_path, total_questions, attempted, correct,
        wrong, blank, multiple, score, percentage, passed, status, error_message,
        detected_answers, confidences, manual_corrections, exam_id, owner_email
    ) VALUES (?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, ?, ?)
    """, (
        "LIVE_CAMERA", roll_no or "UNKNOWN", st_name, st_level, quiz_name,
        overlay_rel, aligned_rel, settings["total_questions"],
        score_data["attempted"], score_data["correct"], score_data["wrong"],
        score_data["blank"], score_data["multiple"], score_data["score"],
        score_data["percentage"], 1 if score_data["passed"] else 0,
        res["status"], json.dumps(res["detected_answers"]),
        json.dumps(res["confidences"]), json.dumps({}), exam_id, owner_email
    ))
    result_id = c.lastrowid
    if roll_no and sheet_stu:
        c.execute("""
        UPDATE sheet_students
        SET total_marks = ?, marks = ?, correct = ?, wrong = ?, percentage = ?, scan_status = 'SCANNED', updated_at = CURRENT_TIMESTAMP
        WHERE owner_email = ? AND roll_no = ?
        """, (
            score_data["total_marks"], score_data["score"], score_data["correct"],
            score_data["wrong"], score_data["percentage"], owner_email, roll_no
        ))
    conn.commit()
    conn.close()

    if roll_no:
        bg_tasks.add_task(
            save_student_marks_to_sheet,
            roll_no=roll_no,
            marks=score_data["score"],
            correct=score_data["correct"],
            wrong=score_data["wrong"],
            percentage=score_data["percentage"],
            total_marks=score_data["total_marks"],
            sheet_id=sheet_id,
            owner_email=owner_email,
            apps_script_url=apps_script_url
        )

    return {
        "success": True,
        "result_id": result_id,
        "roll_no": roll_no,
        "id_method": res.get("student_id_method", "UNKNOWN"),
        "student": sheet_stu,
        "student_name": st_name,
        "level": st_level,
        "score_data": score_data,
        "overlay_image_url": overlay_rel,
        "aligned_image_url": aligned_rel,
        "saved_google_sheet": bool(roll_no and (apps_script_url or sheet_stu)),
        "saved_local": True
    }


@app.post("/api/results/generate-ranking")
def api_generate_ranking(user: Dict[str, Any] = Depends(require_user)):
    try:
        res = generate_level_rankings(
            user.get("sheet_id") or DEFAULT_SHEET_ID,
            owner_email=user["email"],
            apps_script_url=user.get("apps_script_url") or ""
        )
        return {"success": True, **res}
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Ranking generation failed: {str(e)}")


class SheetStudentUpdate(BaseModel):
    name: Optional[str] = None
    father_name: Optional[str] = None
    village: Optional[str] = None
    level: Optional[str] = None
    marks: Optional[float] = None
    total_marks: Optional[float] = None
    rank: Optional[int] = None


@app.put("/api/sheet/student/{roll_no}")
def api_update_sheet_student(roll_no: str, body: SheetStudentUpdate, user: Dict[str, Any] = Depends(require_user)):
    owner_email = user["email"]
    sheet_id = user.get("sheet_id") or DEFAULT_SHEET_ID
    apps_script_url = user.get("apps_script_url") or ""

    stu = get_student_by_roll(roll_no, auto_sync=False, sheet_id=sheet_id, owner_email=owner_email)
    if not stu:
        raise HTTPException(status_code=404, detail=f"Roll No '{roll_no}' नहीं मिला।")

    new_name = body.name if body.name is not None else stu.get("name")
    new_father = body.father_name if body.father_name is not None else stu.get("father_name")
    new_village = body.village if body.village is not None else stu.get("village")
    new_level = body.level if body.level is not None else stu.get("level")
    new_total = float(body.total_marks) if body.total_marks is not None else float(stu.get("total_marks") or 300.0)
    new_marks = round(float(body.marks), 2) if body.marks is not None else stu.get("marks")
    new_rank = body.rank if body.rank is not None else stu.get("rank")
    new_perc = round((float(new_marks) / new_total) * 100.0, 2) if (new_marks is not None and new_total > 0) else stu.get("percentage")
    new_status = "EDITED" if new_marks is not None else stu.get("scan_status", "PENDING")

    conn = get_db_connection()
    conn.execute("""
    UPDATE sheet_students
    SET name = ?, father_name = ?, village = ?, level = ?, total_marks = ?, marks = ?, percentage = ?, rank = ?, scan_status = ?, updated_at = CURRENT_TIMESTAMP
    WHERE roll_no = ? AND COALESCE(owner_email, ?) = ?
    """, (new_name, new_father, new_village, new_level, new_total, new_marks, new_perc, new_rank, new_status, str(roll_no).strip(), ADMIN_EMAIL, owner_email))
    conn.commit()
    conn.close()

    updated = get_student_by_roll(roll_no, auto_sync=False, sheet_id=sheet_id, owner_email=owner_email)
    if updated and new_marks is not None:
        push_all_rankings_to_google_sheet([updated], sheet_id, apps_script_url=apps_script_url)
    pdf_info = rebuild_topper_pdf_from_db(owner_email=owner_email)
    return {"success": True, "student": updated, **pdf_info}


@app.delete("/api/sheet/student/{roll_no}/result")
def api_delete_sheet_student_result(roll_no: str, user: Dict[str, Any] = Depends(require_user)):
    """Clears scanned marks & rank from Topper/Result list without disturbing registration data (A:M)."""
    owner_email = user["email"]
    sheet_id = user.get("sheet_id") or DEFAULT_SHEET_ID
    apps_script_url = user.get("apps_script_url") or ""

    stu = get_student_by_roll(roll_no, auto_sync=False, sheet_id=sheet_id, owner_email=owner_email)
    if not stu:
        raise HTTPException(status_code=404, detail=f"Roll No '{roll_no}' नहीं मिला।")

    conn = get_db_connection()
    conn.execute("""
    UPDATE sheet_students
    SET marks = NULL, correct = NULL, wrong = NULL, percentage = NULL, rank = NULL, scan_status = 'PENDING', synced_to_sheet = 0, updated_at = CURRENT_TIMESTAMP
    WHERE roll_no = ? AND COALESCE(owner_email, ?) = ?
    """, (str(roll_no).strip(), ADMIN_EMAIL, owner_email))
    conn.commit()
    conn.close()

    cleared = get_student_by_roll(roll_no, auto_sync=False, sheet_id=sheet_id, owner_email=owner_email)
    if cleared:
        push_all_rankings_to_google_sheet([cleared], sheet_id, apps_script_url=apps_script_url)
    pdf_info = rebuild_topper_pdf_from_db(owner_email=owner_email)
    return {"success": True, "roll_no": roll_no, **pdf_info}


@app.get("/api/certificate/{roll_no}")
def api_download_certificate(roll_no: str, u: str = ADMIN_EMAIL):
    owner = get_user_by_email(u) or get_user_by_email(ADMIN_EMAIL)
    owner_email = owner["email"] if owner else ADMIN_EMAIL
    sheet_id = (owner.get("sheet_id") if owner else None) or DEFAULT_SHEET_ID
    slide_id = (owner.get("slide_id") if owner else None) or DEFAULT_SLIDE_ID

    stu = get_student_by_roll(roll_no, auto_sync=True, sheet_id=sheet_id, owner_email=owner_email)
    if not stu:
        raise HTTPException(status_code=404, detail=f"Roll No '{roll_no}' not found.")
    try:
        pdf_bytes = generate_certificate_pdf(stu, slide_id=slide_id)
        return StreamingResponse(
            io.BytesIO(pdf_bytes),
            media_type="application/pdf",
            headers={
                "Content-Disposition": f'attachment; filename="Certificate_Roll_{roll_no}.pdf"'
            }
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Certificate generation error: {str(e)}")


@app.post("/api/certificate/refresh-template")
def api_refresh_certificate_template(user: Dict[str, Any] = Depends(require_user)):
    try:
        slide_id = user.get("slide_id") or DEFAULT_SLIDE_ID
        res = refresh_certificate_template(slide_id=slide_id)
        return {"success": True, **res}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to refresh Google Slide template: {str(e)}")


class SlideTemplateReq(BaseModel):
    slide_url: str


@app.get("/api/certificate/template-info")
def api_certificate_template_info(user: Dict[str, Any] = Depends(require_user)):
    if user.get("role") == "admin":
        return get_active_slide_info()
    slide_id = user.get("slide_id") or DEFAULT_SLIDE_ID
    return {
        "slide_id": slide_id,
        "slide_url": f"https://docs.google.com/presentation/d/{slide_id}/edit"
    }


@app.post("/api/certificate/set-template")
def api_set_certificate_template(req: SlideTemplateReq, _admin: Dict[str, Any] = Depends(require_admin)):
    try:
        res = set_certificate_slide_url(req.slide_url)
        conn = get_db_connection()
        conn.execute("UPDATE users SET slide_id = ? WHERE email = ?", (res["slide_id"], ADMIN_EMAIL))
        conn.commit()
        conn.close()
        return {"success": True, **res}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


class ManualSheetReq(BaseModel):
    sheet_url: str


@app.post("/api/sheet/set-manual-sheet")
def api_set_manual_sheet(req: ManualSheetReq, _admin: Dict[str, Any] = Depends(require_admin)):
    sheet_id = extract_sheet_id(req.sheet_url)
    if not sheet_id:
        raise HTTPException(status_code=400, detail="कृपया मान्य Google Sheet लिंक या ID दर्ज करें।")
    conn = get_db_connection()
    conn.execute("UPDATE users SET sheet_id = ? WHERE email = ?", (sheet_id, ADMIN_EMAIL))
    conn.commit()
    conn.close()
    return {"success": True, "sheet_id": sheet_id}


class AppsScriptReq(BaseModel):
    url: str


@app.post("/api/sheet/set-apps-script")
def api_set_apps_script(req: AppsScriptReq, user: Dict[str, Any] = Depends(require_user)):
    clean_url = req.url.strip()
    if not clean_url.startswith("https://script.google.com/"):
        raise HTTPException(status_code=400, detail="कृपया मान्य Google Apps Script Web App URL दर्ज करें।")
    conn = get_db_connection()
    conn.execute("UPDATE users SET apps_script_url = ? WHERE email = ?", (clean_url, user["email"]))
    conn.commit()
    conn.close()
    if user.get("role") == "admin":
        set_apps_script_url(clean_url)
    return {"success": True, "apps_script_url": clean_url}


class LoginRequest(BaseModel):
    email: str
    password: str


@app.post("/api/auth/login")
def api_auth_login(req: LoginRequest):
    user = verify_user_login(req.email, req.password)
    if not user:
        raise HTTPException(status_code=401, detail="गलत ईमेल आईडी या पासवर्ड। कृपया पुनः जांचें।")
    token = create_access_token(user["email"], user["role"])
    return {
        "success": True,
        "token": token,
        "email": user["email"],
        "name": user["name"],
        "role": user["role"],
        "sheet_id": user.get("sheet_id", ""),
        "slide_id": user.get("slide_id", "")
    }


class RegisterRequest(BaseModel):
    name: str
    email: str
    mobile: str
    password: str
    sheet_url: str
    slide_url: str = ""


@app.post("/api/auth/register")
def api_auth_register(req: RegisterRequest):
    try:
        user = register_user(
            name=req.name,
            email=req.email,
            mobile=req.mobile,
            password=req.password,
            sheet_url=req.sheet_url,
            slide_url=req.slide_url
        )
        token = create_access_token(user["email"], user["role"])
        return {"success": True, "token": token, **user}
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Registration failed: {str(e)}")


class ForgotEmailRequest(BaseModel):
    mobile: str


@app.post("/api/auth/forgot-email")
def api_auth_forgot_email(req: ForgotEmailRequest):
    matches = recover_email_by_mobile(req.mobile)
    if not matches:
        raise HTTPException(status_code=404, detail="इस मोबाइल नंबर से कोई रजिस्टर्ड अकाउंट नहीं मिला।")
    return {"success": True, "accounts": matches}


class ForgotPasswordRequest(BaseModel):
    email: str
    mobile: str
    new_password: str


@app.post("/api/auth/forgot-password")
def api_auth_forgot_password(req: ForgotPasswordRequest):
    if len(req.new_password or "") < 6:
        raise HTTPException(status_code=400, detail="नया पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।")
    ok = reset_user_password(req.email, req.mobile, req.new_password)
    if not ok:
        raise HTTPException(status_code=400, detail="ईमेल आईडी या मोबाइल नंबर मेल नहीं खाया (या एडमिन पासवर्ड रीसेट प्रतिबंधित है)।")
    return {"success": True, "message": "पासवर्ड सफलतापूर्वक बदल दिया गया है। अब आप नए पासवर्ड से लॉगिन कर सकते हैं।"}


@app.get("/api/auth/verify")
def api_auth_verify(user: Dict[str, Any] = Depends(require_user)):
    return {
        "authenticated": True,
        "email": user["email"],
        "name": user["name"],
        "role": user["role"],
        "sheet_id": user.get("sheet_id", ""),
        "slide_id": user.get("slide_id", "")
    }


@app.get("/api/admin/users")
def api_admin_list_users(_admin: Dict[str, Any] = Depends(require_admin)):
    users = list_all_registered_users()
    return {"success": True, "users": users, "total": len(users)}


@app.get("/api/public/result/{roll_no}")
def api_public_result(roll_no: str, u: str = ADMIN_EMAIL):
    """Public endpoint for Result & Certificate Portal link (embeddable on any website)."""
    owner = get_user_by_email(u) or get_user_by_email(ADMIN_EMAIL)
    owner_email = owner["email"] if owner else ADMIN_EMAIL
    sheet_id = (owner.get("sheet_id") if owner else None) or DEFAULT_SHEET_ID

    stu = get_student_by_roll(roll_no, auto_sync=True, sheet_id=sheet_id, owner_email=owner_email)
    if not stu:
        raise HTTPException(status_code=404, detail=f"Roll No '{roll_no}' नहीं मिला। कृपया सही रोल नंबर दर्ज करें।")
    settings = get_current_settings()
    default_total = round(settings["total_questions"] * settings["marks_correct"], 2)
    return {
        "success": True,
        "student": {
            "roll_no": stu.get("roll_no"),
            "name": stu.get("name"),
            "father_name": stu.get("father_name"),
            "village": stu.get("village"),
            "block": stu.get("block"),
            "level": stu.get("level"),
            "total_marks": stu.get("total_marks") or default_total,
            "marks": stu.get("marks"),
            "correct": stu.get("correct"),
            "wrong": stu.get("wrong"),
            "percentage": stu.get("percentage"),
            "rank": stu.get("rank"),
            "scan_status": stu.get("scan_status"),
        }
    }


# Mount frontend production dist if present
DIST_DIR = os.path.join(os.path.dirname(BASE_DIR), "dist")
if os.path.exists(DIST_DIR):
    app.mount("/", StaticFiles(directory=DIST_DIR, html=True), name="frontend")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
