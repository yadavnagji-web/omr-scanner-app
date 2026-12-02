import os
import json
import cv2
import numpy as np
from typing import Dict, Any, Optional, List, Tuple

from omr.alignment import (
    align_omr_sheet,
    render_pdf_page_to_image,
    WARPED_WIDTH,
    WARPED_HEIGHT,
    PADDING,
    GRID_WIDTH,
    GRID_HEIGHT
)
from omr.bubble_reader import (
    analyze_bubble,
    evaluate_question,
    DEFAULT_EMPTY_THRESHOLD,
    DEFAULT_FILLED_THRESHOLD,
    DEFAULT_AMBIGUOUS_THRESHOLD
)
from omr.student_id import read_student_id
from omr.roll_reader import detect_printed_roll_no

TEMPLATE_PATH = os.path.join(os.path.dirname(__file__), "templates", "zipgrade100.json")

def load_template() -> Dict[str, Any]:
    with open(TEMPLATE_PATH, "r") as f:
        return json.load(f)

def run_header_ocr(warped_img: np.ndarray, header_boxes: Dict[str, Dict[str, float]]) -> Dict[str, str]:
    """
    Attempts OCR on Name, Class, Quiz boxes.
    Gracefully falls back to empty strings if tesseract is not configured.
    """
    results = {"name": "", "class": "", "quiz": ""}
    try:
        import pytesseract
        for field, box in header_boxes.items():
            x0 = int(PADDING + box["norm_x0"] * GRID_WIDTH)
            y0 = int(PADDING + box["norm_y0"] * GRID_HEIGHT)
            x1 = int(PADDING + box["norm_x1"] * GRID_WIDTH)
            y1 = int(PADDING + box["norm_y1"] * GRID_HEIGHT)
            
            roi = warped_img[max(0, y0):min(WARPED_HEIGHT, y1), max(0, x0):min(WARPED_WIDTH, x1)]
            if roi.size > 0:
                gray = cv2.cvtColor(roi, cv2.COLOR_BGR2GRAY) if len(roi.shape) == 3 else roi
                text = pytesseract.image_to_string(gray, config='--psm 7').strip()
                results[field] = text
    except Exception:
        # OCR is optional and not strictly required for bubble detection
        pass
    return results

def process_omr_sheet(
    image_or_path: Any,
    page_num: int = 0,
    manual_corners: Optional[List[List[float]]] = None,
    custom_thresholds: Optional[Dict[str, float]] = None,
    output_dir: Optional[str] = None,
    fast_mode: bool = False
) -> Dict[str, Any]:
    """
    Main OMR recognition pipeline for a single page/sheet.
    """
    template = load_template()
    thresh_cfg = template.get("thresholds", {})
    if custom_thresholds:
        thresh_cfg.update(custom_thresholds)
        
    empty_thresh = thresh_cfg.get("emptyThreshold", DEFAULT_EMPTY_THRESHOLD)
    filled_thresh = thresh_cfg.get("filledThreshold", DEFAULT_FILLED_THRESHOLD)
    ambiguous_thresh = thresh_cfg.get("ambiguousThreshold", DEFAULT_AMBIGUOUS_THRESHOLD)
    confidence_thresh = thresh_cfg.get("confidenceThreshold", 70.0)

    # Load or render image
    if isinstance(image_or_path, str):
        if image_or_path.lower().endswith(".pdf"):
            raw_img = render_pdf_page_to_image(image_or_path, page_num=page_num, dpi=300)
        else:
            raw_img = cv2.imread(image_or_path)
    elif isinstance(image_or_path, np.ndarray):
        raw_img = image_or_path.copy()
    else:
        raise ValueError("Unsupported input format for image_or_path")

    if raw_img is None:
        return {
            "success": False,
            "status": "FAILED",
            "error": "Failed to read image source."
        }

    # Alignment and perspective warp
    align_success, warped, corners, align_msg = align_omr_sheet(raw_img, manual_corners=manual_corners)
    
    if not align_success or warped is None:
        return {
            "success": False,
            "status": "ALIGNMENT_FAILED",
            "error": align_msg,
            "corners": None,
            "raw_shape": list(raw_img.shape)
        }

    gray_warped = cv2.cvtColor(warped, cv2.COLOR_BGR2GRAY)

    # 1. Read Student ID (Bubble ID first in <2ms; Printed Roll No OCR / QR if bubble ID empty)
    student_id_coords = template["studentId"]
    id_result = read_student_id(
        gray_warped,
        student_id_coords,
        GRID_WIDTH,
        GRID_HEIGHT,
        PADDING,
        empty_thresh,
        filled_thresh
    )
    if fast_mode and id_result.get("student_id"):
        printed_roll = {"roll_no": "", "method": "BUBBLE_ID", "raw_text": "", "confidence": id_result["confidence"]}
    else:
        printed_roll = detect_printed_roll_no(warped, PADDING, GRID_WIDTH, GRID_HEIGHT)
    final_student_id = id_result["student_id"] if (fast_mode and id_result.get("student_id")) else (printed_roll["roll_no"] if printed_roll.get("roll_no") else id_result["student_id"])
    final_id_conf = id_result["confidence"] if (fast_mode and id_result.get("student_id")) else (printed_roll["confidence"] if printed_roll.get("roll_no") else id_result["confidence"])
    id_method = "BUBBLE_ID" if (fast_mode and id_result.get("student_id")) else (printed_roll["method"] if printed_roll.get("roll_no") else "BUBBLE_ID")

    # 2. Read Key column (if marked on sheet)
    key_coords = template.get("keyField", {})
    key_metrics = {}
    for opt, (nx, ny) in key_coords.items():
        cx = int(PADDING + nx * GRID_WIDTH)
        cy = int(PADDING + ny * GRID_HEIGHT)
        key_metrics[opt] = analyze_bubble(gray_warped, cx, cy)
    detected_key_eval = evaluate_question(key_metrics, empty_thresh, filled_thresh, ambiguous_thresh)
    sheet_key_letter = detected_key_eval["answer"] if detected_key_eval["status"] == "VALID" else None

    # 3. Read Question bubbles (1..100)
    questions_coords = template["questionCoordinates"]
    detected_answers = {}
    question_confidences = {}
    question_details = {}
    needs_review_count = 0
    blank_count = 0
    multiple_count = 0
    valid_count = 0

    for q_num in range(1, template["questionCount"] + 1):
        q_str = str(q_num)
        if q_str not in questions_coords:
            continue
            
        opt_coords = questions_coords[q_str]
        opt_metrics = {}
        for opt, (nx, ny) in opt_coords.items():
            cx = int(PADDING + nx * GRID_WIDTH)
            cy = int(PADDING + ny * GRID_HEIGHT)
            opt_metrics[opt] = analyze_bubble(gray_warped, cx, cy)
            
        eval_res = evaluate_question(opt_metrics, empty_thresh, filled_thresh, ambiguous_thresh)
        ans = eval_res["answer"]
        conf = eval_res["confidence"]
        
        detected_answers[q_str] = ans
        question_confidences[q_str] = conf
        question_details[q_str] = {
            "answer": ans,
            "confidence": conf,
            "status": eval_res["status"],
            "review_needed": eval_res["review_needed"] or (conf < confidence_thresh),
            "options": {
                opt: {
                    "fill_score": m["fill_score"],
                    "dark_ratio": m["dark_ratio"],
                    "norm_coords": opt_coords[opt]
                }
                for opt, m in opt_metrics.items()
            }
        }
        
        if eval_res["status"] == "BLANK":
            blank_count += 1
        elif eval_res["status"] == "MULTIPLE":
            multiple_count += 1
        elif eval_res["status"] == "REVIEW" or conf < confidence_thresh:
            needs_review_count += 1
        else:
            valid_count += 1

    # 4. Optional OCR for headers (skip in fast live-camera mode to keep <300ms latency)
    header_fields = {"name": "", "class": "", "quiz": ""} if fast_mode else run_header_ocr(warped, template.get("headerFields", {}))

    overall_status = "SUCCESS"
    if needs_review_count > 0:
        overall_status = "REVIEW"

    return {
        "success": True,
        "status": overall_status,
        "alignment_message": align_msg,
        "corners": corners.tolist() if corners is not None else None,
        "student_id": final_student_id,
        "student_id_confidence": final_id_conf,
        "student_id_method": id_method,
        "printed_roll_raw": printed_roll.get("raw_text", ""),
        "sheet_key_code": sheet_key_letter,
        "header_fields": header_fields,
        "total_questions": template["questionCount"],
        "detected_answers": detected_answers,
        "confidences": question_confidences,
        "question_details": question_details,
        "counts": {
            "valid": valid_count,
            "blank": blank_count,
            "multiple": multiple_count,
            "review": needs_review_count
        },
        "warped_image": warped
    }
