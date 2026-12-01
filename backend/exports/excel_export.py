import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from typing import List, Dict, Any
import io

def generate_results_excel(
    results: List[Dict[str, Any]],
    answer_key: Dict[str, str],
    total_questions: int = 100
) -> io.BytesIO:
    """
    Generates an Excel workbook with two sheets:
    1. 'Student Results': Student details, individual Q1..Q100 answers, score, %
    2. 'Question Analysis': Item analysis with option frequencies, correct %, difficulty %
    """
    wb = openpyxl.Workbook()
    
    # Styles
    header_fill = PatternFill(start_color="1E3A8A", end_color="1E3A8A", fill_type="solid") # Dark Navy
    header_font = Font(name="Calibri", size=11, bold=True, color="FFFFFF")
    
    subhead_fill = PatternFill(start_color="3B82F6", end_color="3B82F6", fill_type="solid")
    subhead_font = Font(name="Calibri", size=10, bold=True, color="FFFFFF")
    
    correct_fill = PatternFill(start_color="D1FAE5", end_color="D1FAE5", fill_type="solid") # Light green
    wrong_fill = PatternFill(start_color="FEE2E2", end_color="FEE2E2", fill_type="solid")   # Light red
    blank_fill = PatternFill(start_color="F3F4F6", end_color="F3F4F6", fill_type="solid")   # Light gray
    
    border_thin = Border(
        left=Side(style='thin', color='E5E7EB'),
        right=Side(style='thin', color='E5E7EB'),
        top=Side(style='thin', color='E5E7EB'),
        bottom=Side(style='thin', color='E5E7EB')
    )
    center_align = Alignment(horizontal="center", vertical="center")
    
    # -------------------------------------------------------------
    # SHEET 1: Student Results
    # -------------------------------------------------------------
    ws1 = wb.active
    ws1.title = "Student Results"
    
    headers = ["#", "Student ID", "Name", "Class"]
    for q in range(1, total_questions + 1):
        headers.append(f"Q{q}")
    headers.extend(["Attempted", "Correct", "Wrong", "Blank", "Multiple", "Score", "Percentage (%)", "Status"])
    
    ws1.append(headers)
    for col_idx in range(1, len(headers) + 1):
        cell = ws1.cell(row=1, column=col_idx)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = center_align
        
    for idx, r in enumerate(results, 1):
        row_vals = [
            idx,
            r.get("student_id", ""),
            r.get("student_name", f"Student {idx}"),
            r.get("student_class", "-")
        ]
        
        detected = r.get("detected_answers", {})
        if isinstance(detected, str):
            import json
            detected = json.loads(detected)
            
        for q in range(1, total_questions + 1):
            row_vals.append(detected.get(str(q), "BLANK"))
            
        row_vals.extend([
            r.get("attempted", 0),
            r.get("correct", 0),
            r.get("wrong", 0),
            r.get("blank", 0),
            r.get("multiple", 0),
            r.get("score", 0.0),
            f"{r.get('percentage', 0.0):.1f}%",
            "PASS" if r.get("passed", False) else "FAIL"
        ])
        
        ws1.append(row_vals)
        current_row = idx + 1
        
        # Format question cells
        for q in range(1, total_questions + 1):
            q_col = 4 + q
            cell = ws1.cell(row=current_row, column=q_col)
            cell.alignment = center_align
            cell.border = border_thin
            ans = str(cell.value)
            key = answer_key.get(str(q), "").upper()
            
            if key and ans == key:
                cell.fill = correct_fill
            elif ans in ("BLANK", ""):
                cell.fill = blank_fill
            elif key and ans != key:
                cell.fill = wrong_fill

        # Format meta cells
        for c in range(1, 5):
            ws1.cell(row=current_row, column=c).border = border_thin
        for c in range(4 + total_questions + 1, len(headers) + 1):
            cell = ws1.cell(row=current_row, column=c)
            cell.border = border_thin
            cell.alignment = center_align

    # -------------------------------------------------------------
    # SHEET 2: Question-Wise Analysis
    # -------------------------------------------------------------
    ws2 = wb.create_sheet(title="Question Analysis")
    analysis_headers = [
        "Question", "Correct Key", "Option A", "Option B", "Option C", "Option D", "Option E",
        "Blank", "Multiple", "Total Responses", "Correct Count", "Correct %", "Difficulty Level"
    ]
    ws2.append(analysis_headers)
    for col_idx in range(1, len(analysis_headers) + 1):
        cell = ws2.cell(row=1, column=col_idx)
        cell.fill = subhead_fill
        cell.font = subhead_font
        cell.alignment = center_align

    total_students = len(results)
    for q in range(1, total_questions + 1):
        q_str = str(q)
        correct_key = answer_key.get(q_str, "-").upper()
        
        counts = {"A": 0, "B": 0, "C": 0, "D": 0, "E": 0, "BLANK": 0, "MULTIPLE": 0}
        for r in results:
            detected = r.get("detected_answers", {})
            if isinstance(detected, str):
                import json
                detected = json.loads(detected)
            ans = detected.get(q_str, "BLANK")
            if ans in counts:
                counts[ans] += 1
            else:
                counts["BLANK"] += 1
                
        correct_cnt = counts.get(correct_key, 0) if correct_key in counts else 0
        correct_pct = (correct_cnt / total_students * 100.0) if total_students > 0 else 0.0
        
        # Difficulty rating
        if correct_pct >= 75.0:
            diff = "Easy"
        elif correct_pct >= 40.0:
            diff = "Medium"
        else:
            diff = "Hard"

        ws2.append([
            f"Q{q}",
            correct_key,
            counts["A"],
            counts["B"],
            counts["C"],
            counts["D"],
            counts["E"],
            counts["BLANK"],
            counts["MULTIPLE"],
            total_students,
            correct_cnt,
            f"{correct_pct:.1f}%",
            diff
        ])
        
        row_num = q + 1
        for c in range(1, len(analysis_headers) + 1):
            cell = ws2.cell(row=row_num, column=c)
            cell.alignment = center_align
            cell.border = border_thin

    # Set column widths
    ws1.column_dimensions['B'].width = 15
    ws1.column_dimensions['C'].width = 20
    ws1.column_dimensions['D'].width = 10
    
    stream = io.BytesIO()
    wb.save(stream)
    stream.seek(0)
    return stream
