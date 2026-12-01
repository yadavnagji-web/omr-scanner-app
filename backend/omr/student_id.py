import cv2
import numpy as np
from typing import Dict, Any, Tuple
from omr.bubble_reader import analyze_bubble, DEFAULT_EMPTY_THRESHOLD, DEFAULT_FILLED_THRESHOLD

def read_student_id(
    gray_warped: np.ndarray,
    student_id_coords: Dict[str, Dict[str, list]],
    grid_width: int = 1440,
    grid_height: int = 1996,
    padding: int = 80,
    empty_thresh: float = DEFAULT_EMPTY_THRESHOLD,
    filled_thresh: float = DEFAULT_FILLED_THRESHOLD
) -> Dict[str, Any]:
    """
    Reads the Student ZipGrade ID columns directly from OMR bubbles (no OCR).
    student_id_coords format:
    {
       "0": {"0": [norm_x, norm_y], "1": [norm_x, norm_y], ... "9": [norm_x, norm_y]},
       "1": ...
    }
    """
    detected_digits = []
    column_details = []
    confidences = []
    
    col_keys = sorted(student_id_coords.keys(), key=lambda k: int(k))
    
    for col_key in col_keys:
        digit_bubbles = student_id_coords[col_key]
        metrics_by_digit = {}
        
        for digit_str, (nx, ny) in digit_bubbles.items():
            cx = int(padding + nx * grid_width)
            cy = int(padding + ny * grid_height)
            metrics = analyze_bubble(gray_warped, cx, cy, radius=14, mask_radius=10)
            metrics_by_digit[digit_str] = metrics
            
        sorted_digits = sorted(
            metrics_by_digit.items(),
            key=lambda it: it[1]["fill_score"],
            reverse=True
        )
        
        top_digit, top_metrics = sorted_digits[0]
        second_digit, second_metrics = sorted_digits[1]
        
        s1 = top_metrics["fill_score"]
        s2 = second_metrics["fill_score"]
        
        # Check filled count
        filled_digits = [d for d, m in sorted_digits if m["fill_score"] >= filled_thresh]
        
        if len(filled_digits) > 1:
            detected_digits.append("?")
            confidences.append(50.0)
            status = "MULTIPLE"
        elif s1 < empty_thresh:
            detected_digits.append("")
            confidences.append(95.0)
            status = "BLANK"
        elif s1 >= filled_thresh and s2 <= empty_thresh:
            detected_digits.append(top_digit)
            conf = min(99.0, 85.0 + (s1 - s2) * 20.0)
            confidences.append(conf)
            status = "VALID"
        else:
            # Ambiguous
            detected_digits.append(top_digit if s1 >= empty_thresh else "")
            confidences.append(60.0)
            status = "REVIEW"
            
        column_details.append({
            "column": int(col_key),
            "detected": detected_digits[-1],
            "status": status,
            "top_digit": top_digit,
            "top_score": s1,
            "second_score": s2
        })
        
    student_id_str = "".join(detected_digits).strip()
    avg_confidence = float(np.mean(confidences)) if confidences else 100.0
    
    return {
        "student_id": student_id_str,
        "confidence": round(avg_confidence, 1),
        "columns": column_details
    }
