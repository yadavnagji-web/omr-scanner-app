import re
import cv2
import numpy as np
from typing import Dict, Any, Optional

_OCR_ENGINE = None


def _get_ocr():
    global _OCR_ENGINE
    if _OCR_ENGINE is None:
        try:
            from rapidocr_onnxruntime import RapidOCR
            _OCR_ENGINE = RapidOCR()
        except Exception as e:
            print(f"[RollReader] RapidOCR init failed: {e}")
            _OCR_ENGINE = False
    return _OCR_ENGINE if _OCR_ENGINE else None


def detect_printed_roll_no(warped_img: np.ndarray, padding: int = 80, grid_w: int = 1440, grid_h: int = 1996) -> Dict[str, Any]:
    """
    Detects printed Roll No from the top-right header area of the aligned OMR sheet
    (e.g. 'Roll No: 1001') using RapidOCR, and also checks for any QR code.
    """
    h, w = warped_img.shape[:2]

    # 1. Check for QR code anywhere in header area first (if printed on future sheets)
    try:
        qr = cv2.QRCodeDetector()
        header_band = warped_img[0:min(h, int(padding + 0.12 * grid_h)), 0:w]
        val, _, _ = qr.detectAndDecode(header_band)
        if val:
            digits = re.findall(r"\d{3,10}", val)
            if digits:
                return {"roll_no": digits[0], "method": "QR_CODE", "raw_text": val, "confidence": 99.0}
    except Exception:
        pass

    # 2. Crop top-right Roll No region above Quiz box
    x0 = max(0, int(padding + 0.58 * grid_w))
    x1 = min(w, int(padding + 1.03 * grid_w))
    y0 = 0
    y1 = min(h, int(padding + 0.03 * grid_h))

    roi = warped_img[y0:y1, x0:x1]
    if roi.size == 0:
        return {"roll_no": "", "method": "NONE", "raw_text": "", "confidence": 0.0}

    # Upscale 2x & enhance contrast for sharp OCR
    roi_up = cv2.resize(roi, None, fx=2.0, fy=2.0, interpolation=cv2.INTER_CUBIC)

    ocr = _get_ocr()
    if ocr:
        try:
            result, _ = ocr(roi_up)
            if result:
                texts = [str(item[1]) for item in result]
                combined = " ".join(texts)
                # Look specifically for Roll No pattern first
                m = re.search(r"(?:roll\s*(?:no)?[:.\s-]*)(\d{3,10})", combined, re.IGNORECASE)
                if m:
                    return {"roll_no": m.group(1), "method": "PRINTED_OCR", "raw_text": combined, "confidence": 96.0}
                # Fallback: any 3-8 digit number in the top-right Roll No box
                nums = re.findall(r"\b(\d{3,8})\b", combined)
                if nums:
                    return {"roll_no": nums[-1], "method": "PRINTED_OCR_NUM", "raw_text": combined, "confidence": 90.0}
        except Exception as e:
            print(f"[RollReader] OCR error: {e}")

    return {"roll_no": "", "method": "NONE", "raw_text": "", "confidence": 0.0}
