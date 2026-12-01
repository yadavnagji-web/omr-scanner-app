import cv2
import numpy as np
from typing import Dict, Any, Optional, List

def calculate_score(
    detected_answers: Dict[str, str],
    answer_key: Dict[str, str],
    marks_correct: float = 1.0,
    negative_marks: float = 0.0,
    blank_marks: float = 0.0,
    pass_percentage: float = 40.0,
    total_questions: int = 100
) -> Dict[str, Any]:
    """
    Computes score, percentage, attempted, correct, wrong, blank, multiple counts.
    """
    correct_count = 0
    wrong_count = 0
    blank_count = 0
    multiple_count = 0
    attempted_count = 0
    
    question_evaluations = {}

    for q_num in range(1, total_questions + 1):
        q_str = str(q_num)
        student_ans = detected_answers.get(q_str, "BLANK")
        correct_ans = answer_key.get(q_str, "").upper()
        
        is_attempted = student_ans not in ("BLANK", "", None)
        if is_attempted:
            attempted_count += 1
            
        status = "UNGRADED"
        marks_earned = 0.0
        
        if student_ans == "BLANK" or not student_ans:
            blank_count += 1
            status = "BLANK"
            marks_earned = blank_marks
        elif student_ans == "MULTIPLE":
            multiple_count += 1
            status = "MULTIPLE"
            marks_earned = -abs(negative_marks) if negative_marks else 0.0
        elif not correct_ans:
            # No answer key defined for this question
            status = "UNGRADED"
        elif student_ans == correct_ans:
            correct_count += 1
            status = "CORRECT"
            marks_earned = marks_correct
        else:
            wrong_count += 1
            status = "WRONG"
            marks_earned = -abs(negative_marks) if negative_marks else 0.0
            
        question_evaluations[q_str] = {
            "question": q_num,
            "student_answer": student_ans,
            "correct_answer": correct_ans,
            "status": status,
            "marks": marks_earned
        }
        
    total_score = (
        (correct_count * marks_correct)
        - (wrong_count * abs(negative_marks))
        - (multiple_count * abs(negative_marks))
        + (blank_count * blank_marks)
    )
    # Clamp lowest score to 0 or leave negative depending on policy
    max_possible = round(total_questions * marks_correct, 2)
    percentage = (total_score / max_possible * 100.0) if max_possible > 0 else 0.0
    percentage = max(0.0, min(100.0, round(percentage, 2)))
    
    passed = percentage >= pass_percentage

    return {
        "total_questions": total_questions,
        "total_marks": max_possible,
        "attempted": attempted_count,
        "correct": correct_count,
        "wrong": wrong_count,
        "blank": blank_count,
        "multiple": multiple_count,
        "score": round(total_score, 2),
        "percentage": percentage,
        "passed": passed,
        "question_evaluations": question_evaluations
    }

def render_result_overlay(
    warped_img: np.ndarray,
    question_coords: Dict[str, Dict[str, list]],
    question_evaluations: Dict[str, Dict[str, Any]],
    padding: int = 80,
    grid_width: int = 1440,
    grid_height: int = 1996
) -> np.ndarray:
    """
    Renders visual overlay on a copy of the warped image:
    Green = correct, Red = wrong, Yellow = review, Gray = blank
    """
    overlay_img = warped_img.copy()
    
    # Colors (BGR)
    COLOR_CORRECT = (46, 204, 113)  # Bright green
    COLOR_WRONG = (41, 41, 231)     # Red
    COLOR_KEY = (0, 165, 255)       # Orange for expected answer
    COLOR_BLANK = (160, 160, 160)   # Gray
    
    for q_str, q_info in question_evaluations.items():
        if q_str not in question_coords:
            continue
            
        opts = question_coords[q_str]
        status = q_info["status"]
        student_ans = q_info["student_answer"]
        correct_ans = q_info["correct_answer"]
        
        # Highlight student's selected bubble
        if student_ans in opts:
            nx, ny = opts[student_ans]
            cx = int(padding + nx * grid_width)
            cy = int(padding + ny * grid_height)
            
            if status == "CORRECT":
                cv2.circle(overlay_img, (cx, cy), 18, COLOR_CORRECT, 3)
            elif status == "WRONG":
                cv2.circle(overlay_img, (cx, cy), 18, COLOR_WRONG, 3)
                # Draw small 'X'
                cv2.line(overlay_img, (cx - 7, cy - 7), (cx + 7, cy + 7), COLOR_WRONG, 2)
                cv2.line(overlay_img, (cx - 7, cy + 7), (cx + 7, cy - 7), COLOR_WRONG, 2)
                
        # If wrong, also highlight the correct answer bubble with orange outline
        if status == "WRONG" and correct_ans in opts:
            nx, ny = opts[correct_ans]
            cx = int(padding + nx * grid_width)
            cy = int(padding + ny * grid_height)
            cv2.circle(overlay_img, (cx, cy), 18, COLOR_KEY, 3)
            
    return overlay_img
