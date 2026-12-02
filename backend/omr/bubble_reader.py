import cv2
import numpy as np
from typing import Dict, Any, List, Tuple, Optional

# Defaults; will be overridden by template / runtime settings
DEFAULT_EMPTY_THRESHOLD = 0.18
DEFAULT_FILLED_THRESHOLD = 0.40
DEFAULT_AMBIGUOUS_THRESHOLD = 0.28
DEFAULT_CONFIDENCE_THRESHOLD = 70.0

def analyze_bubble(
    gray_img: np.ndarray,
    center_x: int,
    center_y: int,
    radius: int = 16,
    mask_radius: int = 12
) -> Dict[str, float]:
    """
    Analyzes a single bubble circle ROI in the grayscale warped image.
    Returns fill metrics: fill_score, dark_ratio, mean_val.
    """
    h, w = gray_img.shape
    x0 = max(0, center_x - radius)
    x1 = min(w, center_x + radius)
    y0 = max(0, center_y - radius)
    y1 = min(h, center_y + radius)
    
    roi = gray_img[y0:y1, x0:x1]
    roi_h, roi_w = roi.shape
    if roi_h == 0 or roi_w == 0:
        return {"fill_score": 0.0, "dark_ratio": 0.0, "mean_val": 255.0}
        
    mask = np.zeros((roi_h, roi_w), dtype=np.uint8)
    cv2.circle(mask, (center_x - x0, center_y - y0), mask_radius, 255, -1)
    
    total_mask_pixels = cv2.countNonZero(mask)
    if total_mask_pixels == 0:
        return {"fill_score": 0.0, "dark_ratio": 0.0, "mean_val": 255.0}
        
    mean_val = float(cv2.mean(roi, mask=mask)[0])
    
    # Adaptive threshold per bubble region to handle uneven illumination / shadows / backlit monitors
    bg_intensity = float(np.percentile(roi, 85))
    thresh_val = max(75.0, min(205.0, bg_intensity - 28.0))
    
    _, binary = cv2.threshold(roi, int(thresh_val), 255, cv2.THRESH_BINARY_INV)
    dark_pixels = cv2.countNonZero(cv2.bitwise_and(binary, binary, mask=mask))
    dark_ratio = float(dark_pixels) / float(total_mask_pixels)
    
    normalized_darkness = max(0.0, min(1.0, (255.0 - mean_val) / 255.0))
    fill_score = 0.75 * dark_ratio + 0.25 * normalized_darkness
    
    return {
        "fill_score": round(fill_score, 4),
        "dark_ratio": round(dark_ratio, 4),
        "mean_val": round(mean_val, 1)
    }

def evaluate_question(
    option_metrics: Dict[str, Dict[str, float]],
    empty_thresh: float = DEFAULT_EMPTY_THRESHOLD,
    filled_thresh: float = DEFAULT_FILLED_THRESHOLD,
    ambiguous_thresh: float = DEFAULT_AMBIGUOUS_THRESHOLD
) -> Dict[str, Any]:
    """
    Evaluates answers among options (e.g. A, B, C, D, E).
    Returns answer (A..E, BLANK, MULTIPLE), confidence (0..100), and review_needed flag.
    """
    sorted_opts = sorted(
        option_metrics.items(),
        key=lambda item: item[1]["fill_score"],
        reverse=True
    )
    
    best_opt, best_metrics = sorted_opts[0]
    second_opt, second_metrics = sorted_opts[1]
    
    s1 = best_metrics["fill_score"]
    s2 = second_metrics["fill_score"]
    
    # Check for multiple filled
    filled_opts = [opt for opt, m in sorted_opts if m["fill_score"] >= filled_thresh]
    
    if len(filled_opts) > 1:
        return {
            "answer": "MULTIPLE",
            "confidence": 92.0,
            "status": "MULTIPLE",
            "review_needed": False,
            "best_option": best_opt,
            "details": option_metrics
        }
        
    # Check for all blank
    if s1 < empty_thresh:
        return {
            "answer": "BLANK",
            "confidence": 98.0,
            "status": "BLANK",
            "review_needed": False,
            "best_option": None,
            "details": option_metrics
        }
        
    # Clear single answer
    if s1 >= filled_thresh and s2 <= empty_thresh:
        diff = s1 - s2
        conf = min(99.0, 85.0 + (diff * 20.0))
        return {
            "answer": best_opt,
            "confidence": round(conf, 1),
            "status": "VALID",
            "review_needed": False,
            "best_option": best_opt,
            "details": option_metrics
        }
        
    # Moderately clear fill (pencil, light pen, or monitor photo with clear relative gap)
    if (s1 >= filled_thresh and (s1 - s2) >= 0.18) or (s1 >= 0.22 and (s1 - s2) >= 0.12):
        conf = min(90.0, 72.0 + ((s1 - s2) * 25.0))
        return {
            "answer": best_opt,
            "confidence": round(conf, 1),
            "status": "VALID",
            "review_needed": False,
            "best_option": best_opt,
            "details": option_metrics
        }
        
    # Ambiguous / needs teacher review
    conf = max(35.0, min(68.0, 50.0 + ((s1 - s2) * 30.0)))
    return {
        "answer": best_opt if s1 >= ambiguous_thresh else "BLANK",
        "confidence": round(conf, 1),
        "status": "REVIEW",
        "review_needed": True,
        "best_option": best_opt,
        "details": option_metrics
    }
