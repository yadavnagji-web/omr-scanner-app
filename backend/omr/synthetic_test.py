import os
import json
import random
import cv2
import numpy as np
import pymupdf
from typing import Dict, Any, List, Optional, Tuple

from omr.detector import load_template

TEMPLATE_IMG_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "template_preview_300dpi.png")

def get_base_template_image() -> np.ndarray:
    """Loads or renders base 300 DPI template image."""
    if os.path.exists(TEMPLATE_IMG_PATH):
        return cv2.imread(TEMPLATE_IMG_PATH)
    pdf_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "ZipGrade100QuestionV2.pdf")
    doc = pymupdf.open(pdf_path)
    page = doc[0]
    pix = page.get_pixmap(matrix=pymupdf.Matrix(300.0/72.0, 300.0/72.0), alpha=False)
    img = np.frombuffer(pix.samples, dtype=np.uint8).reshape(pix.height, pix.width, pix.n)
    if pix.n == 3:
        img = cv2.cvtColor(img, cv2.COLOR_RGB2BGR)
    cv2.imwrite(TEMPLATE_IMG_PATH, img)
    return img

def fill_bubble_realistically(
    img: np.ndarray,
    center_x: int,
    center_y: int,
    radius: int = 17,
    fill_intensity: int = 35,
    jitter: int = 1
):
    """
    Simulates realistic human pencil or pen filling on the local bubble ROI.
    """
    jx = center_x + random.randint(-jitter, jitter)
    jy = center_y + random.randint(-jitter, jitter)
    
    h, w = img.shape[:2]
    pad = radius + 4
    x0, x1 = max(0, jx - pad), min(w, jx + pad)
    y0, y1 = max(0, jy - pad), min(h, jy + pad)
    
    roi = img[y0:y1, x0:x1]
    roi_h, roi_w = roi.shape[:2]
    if roi_h == 0 or roi_w == 0:
        return
        
    mask = np.zeros((roi_h, roi_w), dtype=np.uint8)
    cv2.circle(mask, (jx - x0, jy - y0), radius, 255, -1)
    mask = cv2.GaussianBlur(mask, (3, 3), 0)
    
    alpha = (mask.astype(float) / 255.0)[:, :, np.newaxis]
    color = np.array([fill_intensity, fill_intensity, fill_intensity], dtype=np.uint8)
    noise = np.random.randint(-15, 15, roi.shape, dtype=np.int16)
    fill_layer = np.clip(color.astype(np.int16) + noise, 0, 255).astype(np.uint8)
    
    roi[:] = (alpha * fill_layer + (1.0 - alpha) * roi).astype(np.uint8)

def generate_synthetic_sheet(
    student_id: str = "123456789",
    answers: Optional[Dict[str, str]] = None,
    test_mode: str = "normal", # 'normal', 'light_pencil', 'pen', 'double_marked', 'blank', 'skewed', 'rotated', 'phone_photo'
    rotation_angle: float = 0.0,
    output_path: Optional[str] = None
) -> Tuple[np.ndarray, Dict[str, str]]:
    """
    Generates a realistic synthetic OMR sheet from the official template.
    Returns (image, ground_truth_answers).
    """
    base_img = get_base_template_image()
    sheet_img = base_img.copy()
    template = load_template()
    
    # Template coordinate mapping for 300 DPI image:
    # Corner markers: TL=(303.5, 327.0), TR=(2309.0, 327.0), BL=(303.5, 3030.0), BR=(2309.0, 3030.0)
    TL_x, TL_y = 303.5, 327.0
    W_orig = 2309.0 - 303.5 # 2005.5
    H_orig = 3030.0 - 327.0 # 2703.0
    
    # Fill intensity based on mode
    if test_mode == "light_pencil":
        intensity = 110
        radius = 15
    elif test_mode == "pen":
        intensity = 15
        radius = 18
    else:
        intensity = 38
        radius = 17

    # 1. Fill Student ID bubbles
    id_coords = template["studentId"]
    padded_id = (student_id + "000000000")[:9]
    for col_idx, char in enumerate(padded_id):
        if char.isdigit():
            digit_str = char
            col_str = str(col_idx)
            if col_str in id_coords and digit_str in id_coords[col_str]:
                nx, ny = id_coords[col_str][digit_str]
                px = int(TL_x + nx * W_orig)
                py = int(TL_y + ny * H_orig)
                fill_bubble_realistically(sheet_img, px, py, radius=radius-1, fill_intensity=intensity)

    # 2. Fill Question bubbles
    q_coords = template["questionCoordinates"]
    ground_truth = {}
    options = ["A", "B", "C", "D", "E"]
    
    for q_num in range(1, 101):
        q_str = str(q_num)
        if q_str not in q_coords:
            continue
            
        if answers and q_str in answers:
            chosen = answers[q_str]
        elif test_mode == "blank":
            chosen = "BLANK"
        else:
            chosen = random.choice(options)
            
        ground_truth[q_str] = chosen
        
        if test_mode == "double_marked" and q_num in (5, 25, 60):
            # Fill 2 options
            for opt in ["A", "B"]:
                nx, ny = q_coords[q_str][opt]
                px = int(TL_x + nx * W_orig)
                py = int(TL_y + ny * H_orig)
                fill_bubble_realistically(sheet_img, px, py, radius=radius, fill_intensity=intensity)
            ground_truth[q_str] = "MULTIPLE"
        elif chosen in options:
            nx, ny = q_coords[q_str][chosen]
            px = int(TL_x + nx * W_orig)
            py = int(TL_y + ny * H_orig)
            fill_bubble_realistically(sheet_img, px, py, radius=radius, fill_intensity=intensity)

    # 3. Simulate camera angle / phone photograph / skew
    if test_mode in ("skewed", "phone_photo"):
        h, w = sheet_img.shape[:2]
        pts1 = np.float32([[0, 0], [w, 0], [0, h], [w, h]])
        pts2 = np.float32([
            [random.randint(20, 50), random.randint(20, 40)],
            [w - random.randint(30, 60), random.randint(10, 30)],
            [random.randint(10, 30), h - random.randint(20, 40)],
            [w - random.randint(20, 50), h - random.randint(10, 30)]
        ])
        M_skew = cv2.getPerspectiveTransform(pts1, pts2)
        sheet_img = cv2.warpPerspective(sheet_img, M_skew, (w, h), borderValue=(245, 245, 245))

    # 4. Rotation if requested
    if rotation_angle != 0.0 or test_mode == "rotated":
        angle = rotation_angle if rotation_angle != 0.0 else random.choice([3.5, -4.0, 180.0])
        h, w = sheet_img.shape[:2]
        center = (w // 2, h // 2)
        M_rot = cv2.getRotationMatrix2D(center, angle, 1.0)
        sheet_img = cv2.warpAffine(sheet_img, M_rot, (w, h), borderValue=(245, 245, 245))

    if output_path:
        os.makedirs(os.path.dirname(output_path), exist_ok=True)
        cv2.imwrite(output_path, sheet_img)

    return sheet_img, ground_truth

def generate_bulk_test_pdf(
    num_pages: int = 10,
    output_pdf_path: str = "d:/New Projects/uploads/synthetic_test_bulk.pdf",
    answer_key: Optional[Dict[str, str]] = None
) -> List[Dict[str, Any]]:
    """
    Generates a multi-page PDF with realistic student answer sheets.
    Returns list of ground truth results per page.
    """
    os.makedirs(os.path.dirname(output_pdf_path), exist_ok=True)
    doc = pymupdf.open()
    
    first_names = ["Aarav", "Priya", "Rahul", "Ananya", "Rohan", "Sneha", "Vikram", "Neha", "Aditya", "Pooja", "Amit", "Kavita"]
    classes = ["10-A", "10-B", "12-C", "9-A"]
    options = ["A", "B", "C", "D", "E"]
    
    # Generate default answer key if none provided
    if not answer_key:
        answer_key = {str(q): random.choice(options) for q in range(1, 101)}

    ground_truth_pages = []

    for page_idx in range(num_pages):
        student_id = f"{random.randint(100000000, 999999999)}"
        name = f"{random.choice(first_names)} Sharma"
        st_class = random.choice(classes)
        
        # Student answers: e.g. 75% match answer key, 15% other, 10% blank
        student_answers = {}
        for q in range(1, 101):
            q_str = str(q)
            roll = random.random()
            if roll < 0.75:
                student_answers[q_str] = answer_key[q_str]
            elif roll < 0.90:
                student_answers[q_str] = random.choice([o for o in options if o != answer_key[q_str]])
            else:
                student_answers[q_str] = "BLANK"

        mode = "normal"
        rot = 0.0
        if page_idx == 1:
            mode = "light_pencil"
        elif page_idx == 2:
            mode = "double_marked"
        elif page_idx == 3:
            rot = 2.0 # slight scan skew
        elif page_idx == 4:
            mode = "phone_photo"

        img, truth = generate_synthetic_sheet(
            student_id=student_id,
            answers=student_answers,
            test_mode=mode,
            rotation_angle=rot
        )
        
        # Encode image to JPEG memory buffer
        _, buf = cv2.imencode(".jpg", img, [cv2.IMWRITE_JPEG_QUALITY, 92])
        img_bytes = buf.tobytes()
        
        # Insert page into PDF (Letter size: 612 x 792 pts)
        img_doc = pymupdf.open("jpg", img_bytes)
        pdf_bytes = img_doc.convert_to_pdf()
        page_doc = pymupdf.open("pdf", pdf_bytes)
        doc.insert_pdf(page_doc)
        
        ground_truth_pages.append({
            "page_number": page_idx + 1,
            "student_id": student_id,
            "name": name,
            "class": st_class,
            "answers": truth,
            "mode": mode
        })

    doc.save(output_pdf_path)
    doc.close()
    return ground_truth_pages
