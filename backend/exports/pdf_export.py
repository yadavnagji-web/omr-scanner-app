import io
import json
from typing import Dict, Any, List
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle

def generate_student_pdf_report(
    student_result: Dict[str, Any],
    answer_key: Dict[str, str],
    total_questions: int = 100
) -> io.BytesIO:
    """
    Generates a printable PDF report for an individual student.
    """
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter, rightMargin=36, leftMargin=36, topMargin=36, bottomMargin=36)
    
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        'TitleStyle',
        parent=styles['Heading1'],
        fontSize=18,
        leading=22,
        textColor=colors.HexColor('#1E3A8A'),
        alignment=1 # Center
    )
    subtitle_style = ParagraphStyle(
        'SubtitleStyle',
        parent=styles['Normal'],
        fontSize=10,
        textColor=colors.HexColor('#6B7280'),
        alignment=1
    )
    meta_label = ParagraphStyle('MetaLabel', fontName='Helvetica-Bold', fontSize=10, textColor=colors.HexColor('#374151'))
    meta_val = ParagraphStyle('MetaVal', fontName='Helvetica', fontSize=10, textColor=colors.HexColor('#111827'))

    elements = []

    # Title Banner
    elements.append(Paragraph("OMR EVALUATION & PERFORMANCE REPORT", title_style))
    elements.append(Paragraph("ClassGrade 100-Question Standard Evaluation Sheet", subtitle_style))
    elements.append(Spacer(1, 14))

    # Student Info Table
    sid = student_result.get("student_id", "N/A")
    sname = student_result.get("student_name", "Student")
    sclass = student_result.get("student_class", "-")
    quiz = student_result.get("quiz_name", "General Exam")
    
    score = student_result.get("score", 0.0)
    pct = student_result.get("percentage", 0.0)
    passed = student_result.get("passed", False)
    status_str = "PASSED" if passed else "FAILED"
    status_color = colors.HexColor('#10B981') if passed else colors.HexColor('#EF4444')

    info_data = [
        [
            Paragraph("Student Name:", meta_label), Paragraph(str(sname), meta_val),
            Paragraph("Student ID:", meta_label), Paragraph(str(sid), meta_val)
        ],
        [
            Paragraph("Class / Section:", meta_label), Paragraph(str(sclass), meta_val),
            Paragraph("Quiz / Subject:", meta_label), Paragraph(str(quiz), meta_val)
        ],
        [
            Paragraph("Score Obtained:", meta_label), Paragraph(f"<b>{score} / {total_questions}</b>", meta_val),
            Paragraph("Percentage / Status:", meta_label), Paragraph(f"<b>{pct:.1f}% ({status_str})</b>", meta_val)
        ]
    ]
    
    info_table = Table(info_data, colWidths=[110, 155, 110, 165])
    info_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#F8FAFC')),
        ('BOX', (0, 0), (-1, -1), 1, colors.HexColor('#CBD5E1')),
        ('INNERGRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#E2E8F0')),
        ('TOPPADDING', (0, 0), (-1, -1), 5),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
    ]))
    elements.append(info_table)
    elements.append(Spacer(1, 14))

    # Summary Metrics Row
    correct = student_result.get("correct", 0)
    wrong = student_result.get("wrong", 0)
    blank = student_result.get("blank", 0)
    multiple = student_result.get("multiple", 0)

    summary_data = [
        ["Total Questions", "Attempted", "Correct", "Wrong", "Blank", "Multiple"],
        [str(total_questions), str(student_result.get("attempted", 0)), str(correct), str(wrong), str(blank), str(multiple)]
    ]
    summary_table = Table(summary_data, colWidths=[90, 90, 90, 90, 90, 90])
    summary_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1E3A8A')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
        ('TOPPADDING', (0, 0), (-1, -1), 4),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#CBD5E1')),
    ]))
    elements.append(summary_table)
    elements.append(Spacer(1, 14))

    # Question Breakdown Table (4 columns of 25 questions each)
    detected = student_result.get("detected_answers", {})
    if isinstance(detected, str):
        detected = json.loads(detected)

    q_table_data = []
    # Header: [Q, Ans, Key, Mark] repeated 4 times for questions 1..25, 26..50, 51..75, 76..100
    q_table_headers = ["Q", "Ans", "Key", "✓"] * 4
    q_table_data.append(q_table_headers)

    for i in range(25):
        row = []
        for col_block in range(4):
            q_num = col_block * 25 + i + 1
            q_str = str(q_num)
            stud_ans = detected.get(q_str, "-")
            key_ans = answer_key.get(q_str, "-")
            
            if stud_ans in ("BLANK", ""):
                mark = "-"
            elif stud_ans == key_ans:
                mark = "✓"
            else:
                mark = "✗"
                
            row.extend([str(q_num), stud_ans[:4], key_ans, mark])
        q_table_data.append(row)

    col_w = [25, 38, 32, 25] * 4
    q_table = Table(q_table_data, colWidths=col_w)
    
    t_style = [
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#3B82F6')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 7),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#E2E8F0')),
        ('TOPPADDING', (0, 0), (-1, -1), 2),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 2),
    ]

    # Color code rows
    for r_idx in range(1, 26):
        for c_blk in range(4):
            mark_col = c_blk * 4 + 3
            val = q_table_data[r_idx][mark_col]
            if val == "✓":
                t_style.append(('BACKGROUND', (c_blk * 4, r_idx), (c_blk * 4 + 3, r_idx), colors.HexColor('#ECFDF5')))
            elif val == "✗":
                t_style.append(('BACKGROUND', (c_blk * 4, r_idx), (c_blk * 4 + 3, r_idx), colors.HexColor('#FEF2F2')))

    q_table.setStyle(TableStyle(t_style))
    elements.append(q_table)

    doc.build(elements)
    buffer.seek(0)
    return buffer
