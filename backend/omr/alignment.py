import cv2
import numpy as np
import pymupdf
import os
from typing import Tuple, Optional, List, Dict, Any

WARPED_WIDTH = 1600
WARPED_HEIGHT = 2156
PADDING = 80
GRID_WIDTH = WARPED_WIDTH - 2 * PADDING   # 1440
GRID_HEIGHT = WARPED_HEIGHT - 2 * PADDING # 1996

DST_CORNERS = np.float32([
    [PADDING, PADDING],                         # TL
    [PADDING + GRID_WIDTH, PADDING],            # TR
    [PADDING, PADDING + GRID_HEIGHT],           # BL
    [PADDING + GRID_WIDTH, PADDING + GRID_HEIGHT] # BR
])

def render_pdf_page_to_image(pdf_path: str, page_num: int = 0, dpi: int = 300) -> np.ndarray:
    """Render a single page of PDF into a BGR numpy image at specified DPI."""
    doc = pymupdf.open(pdf_path)
    if page_num < 0 or page_num >= len(doc):
        raise ValueError(f"Page {page_num} out of bounds (0 to {len(doc)-1})")
    
    page = doc[page_num]
    zoom = dpi / 72.0
    mat = pymupdf.Matrix(zoom, zoom)
    pix = page.get_pixmap(matrix=mat, alpha=False)
    
    # Convert pixmap to numpy BGR image
    img = np.frombuffer(pix.samples, dtype=np.uint8).reshape(pix.height, pix.width, pix.n)
    if pix.n == 4:
        img = cv2.cvtColor(img, cv2.COLOR_RGBA2BGR)
    elif pix.n == 3:
        img = cv2.cvtColor(img, cv2.COLOR_RGB2BGR)
    elif pix.n == 1:
        img = cv2.cvtColor(img, cv2.COLOR_GRAY2BGR)
        
    doc.close()
    return img

def order_points(pts: np.ndarray) -> np.ndarray:
    """Order 4 points: [top-left, top-right, bottom-left, bottom-right]"""
    rect = np.zeros((4, 2), dtype="float32")
    s = pts.sum(axis=1)
    rect[0] = pts[np.argmin(s)] # TL
    rect[3] = pts[np.argmax(s)] # BR

    diff = np.diff(pts, axis=1)
    rect[1] = pts[np.argmin(diff)] # TR
    rect[2] = pts[np.argmax(diff)] # BL
    return rect

def find_corner_markers(image: np.ndarray) -> Tuple[bool, Optional[np.ndarray], Dict[str, Any]]:
    """
    Finds the 4 black square corner alignment markers on the ZipGrade sheet.
    Returns: (success, corner_points_ordered, debug_info)
    """
    if len(image.shape) == 3:
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    else:
        gray = image.copy()
        
    h, w = gray.shape
    total_area = h * w
    
    # Preprocessing: blur slightly and binary threshold
    blurred = cv2.GaussianBlur(gray, (5, 5), 0)
    
    # We test multiple thresholding methods to handle varied lighting, phone photos, and backlit monitors
    threshold_methods = [
        lambda g: cv2.adaptiveThreshold(g, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY_INV, 31, 8),
        lambda g: cv2.threshold(g, 0, 255, cv2.THRESH_BINARY_INV | cv2.THRESH_OTSU)[1],
        lambda g: cv2.threshold(g, 80, 255, cv2.THRESH_BINARY_INV)[1],
        lambda g: cv2.threshold(g, 125, 255, cv2.THRESH_BINARY_INV)[1],
        lambda g: cv2.adaptiveThreshold(g, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY_INV, 41, 15),
    ]

    for th_func in threshold_methods:
        thresh = th_func(blurred)
        contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

        candidates = []
        for c in contours:
            area = cv2.contourArea(c)
            # Alignment squares are typically between 0.012% and 0.8% of total image area
            if 0.00012 * total_area < area < 0.008 * total_area:
                peri = cv2.arcLength(c, True)
                approx = cv2.approxPolyDP(c, 0.06 * peri, True)
                if 4 <= len(approx) <= 8:
                    x, y, bw, bh = cv2.boundingRect(c)
                    if bw < 6 or bh < 6:
                        continue
                    aspect_ratio = float(bw) / float(bh)
                    if 0.65 <= aspect_ratio <= 1.45:
                        extent = area / float(bw * bh)
                        if extent > 0.62:
                            candidates.append({
                                'center': np.array([x + bw / 2.0, y + bh / 2.0]),
                                'area': area,
                                'bbox': (x, y, bw, bh)
                            })

        if len(candidates) >= 4:
            # Partition around candidate cloud midpoint (handles sheets not centered in full frame)
            xs_c = [c['center'][0] for c in candidates]
            ys_c = [c['center'][1] for c in candidates]
            mid_x = (min(xs_c) + max(xs_c)) / 2.0
            mid_y = (min(ys_c) + max(ys_c)) / 2.0

            tl_cands = [c for c in candidates if c['center'][0] < mid_x and c['center'][1] < mid_y]
            tr_cands = [c for c in candidates if c['center'][0] >= mid_x and c['center'][1] < mid_y]
            bl_cands = [c for c in candidates if c['center'][0] < mid_x and c['center'][1] >= mid_y]
            br_cands = [c for c in candidates if c['center'][0] >= mid_x and c['center'][1] >= mid_y]

            if tl_cands and tr_cands and bl_cands and br_cands:
                # Try matching similar-sized squares first, or outermost corners
                best_rect = None
                best_err = float('inf')
                for ctl in tl_cands:
                    for ctr in tr_cands:
                        for cbl in bl_cands:
                            for cbr in br_cands:
                                tl, tr, bl, br = ctl['center'], ctr['center'], cbl['center'], cbr['center']
                                w_top = np.linalg.norm(tr - tl)
                                w_bot = np.linalg.norm(br - bl)
                                h_left = np.linalg.norm(bl - tl)
                                h_right = np.linalg.norm(br - tr)
                                if min(w_top, w_bot, h_left, h_right) < 40:
                                    continue
                                width_ratio = min(w_top, w_bot) / max(w_top, w_bot)
                                height_ratio = min(h_left, h_right) / max(h_left, h_right)
                                aspect = (h_left + h_right) / (w_top + w_bot)
                                areas = [ctl['area'], ctr['area'], cbl['area'], cbr['area']]
                                area_ratio = min(areas) / max(areas)
                                # Ensure top/bottom edges and left/right edges are roughly parallel (reject random taskbar/icon hits)
                                v_top = tr - tl
                                v_bot = br - bl
                                v_left = bl - tl
                                v_right = br - tr
                                cos_tb = float(np.dot(v_top, v_bot)) / (w_top * w_bot + 1e-6)
                                cos_lr = float(np.dot(v_left, v_right)) / (h_left * h_right + 1e-6)
                                # Sheet edges must be roughly horizontal/vertical (not a 45-deg diamond of bubbles)
                                horiz_ok = abs(float(tl[1] - tr[1])) < 0.28 * w_top and abs(float(bl[1] - br[1])) < 0.28 * w_bot
                                vert_ok = abs(float(tl[0] - bl[0])) < 0.28 * h_left and abs(float(tr[0] - br[0])) < 0.28 * h_right
                                if (
                                    width_ratio > 0.78
                                    and height_ratio > 0.78
                                    and 1.12 <= aspect <= 1.60
                                    and area_ratio > 0.40
                                    and cos_tb > 0.94
                                    and cos_lr > 0.94
                                    and horiz_ok
                                    and vert_ok
                                ):
                                    # Prefer large outer sheet frame over small internal bubble rectangles
                                    err = abs(aspect - 1.35) + (1.0 - width_ratio) + (1.0 - height_ratio) - 0.8 * (w_top / float(w))
                                    if err < best_err:
                                        best_err = err
                                        best_rect = (np.float32([tl, tr, bl, br]), aspect)

                if best_rect is not None:
                    pts, aspect = best_rect
                    return True, pts, {"method": "quadrant_best", "candidates_count": len(candidates), "aspect": float(aspect)}

    return False, None, {"method": "failed", "candidates_count": 0}

def check_and_correct_orientation(warped_img: np.ndarray) -> Tuple[np.ndarray, bool]:
    """
    Checks if the aligned sheet is upside-down (180 degrees).
    The ZipGrade sheet has the 9-column Student ID grid in the upper-left,
    and questions 1..20 start at y=0.40.
    In the bottom-left, questions 11..20 occupy y=0.53 to y=0.97.
    """
    gray = cv2.cvtColor(warped_img, cv2.COLOR_BGR2GRAY) if len(warped_img.shape) == 3 else warped_img
    
    # Sample Student ID region: norm_x ~ 0.17 to 0.43, norm_y ~ 0.10 to 0.35
    x0 = int(PADDING + 0.17 * GRID_WIDTH)
    x1 = int(PADDING + 0.43 * GRID_WIDTH)
    y0_top = int(PADDING + 0.10 * GRID_HEIGHT)
    y1_top = int(PADDING + 0.35 * GRID_HEIGHT)
    
    y0_bot = int(PADDING + 0.65 * GRID_HEIGHT)
    y1_bot = int(PADDING + 0.90 * GRID_HEIGHT)
    
    roi_top = gray[y0_top:y1_top, x0:x1]
    roi_bot = gray[y0_bot:y1_bot, x0:x1]
    
    # If upside down, the bottom ROI will have the dense grid of ID numbers
    # Count horizontal edges or grid features
    edges_top = cv2.Canny(roi_top, 50, 150)
    edges_bot = cv2.Canny(roi_bot, 50, 150)
    
    top_density = np.sum(edges_top > 0)
    bot_density = np.sum(edges_bot > 0)
    
    # In normal orientation, top has ID grid and header text
    is_upside_down = False
    if bot_density > top_density * 1.5:
        warped_img = cv2.rotate(warped_img, cv2.ROTATE_180)
        is_upside_down = True
        
    return warped_img, is_upside_down

def align_omr_sheet(
    image: np.ndarray,
    manual_corners: Optional[List[List[float]]] = None
) -> Tuple[bool, Optional[np.ndarray], Optional[np.ndarray], str]:
    """
    Aligns and warps the input sheet to standard normalized dimensions.
    Returns: (success, warped_image, corner_points_used, message)
    """
    if manual_corners is not None and len(manual_corners) == 4:
        pts = np.float32(manual_corners)
        pts = order_points(pts)
        M = cv2.getPerspectiveTransform(pts, DST_CORNERS)
        warped = cv2.warpPerspective(image, M, (WARPED_WIDTH, WARPED_HEIGHT))
        warped, _ = check_and_correct_orientation(warped)
        return True, warped, pts, "Aligned using manual corner coordinates"
        
    success, corners, debug = find_corner_markers(image)
    if not success:
        return False, None, None, "Failed to automatically detect 4 corner alignment markers. Please retry or use manual alignment."
        
    M = cv2.getPerspectiveTransform(corners, DST_CORNERS)
    warped = cv2.warpPerspective(image, M, (WARPED_WIDTH, WARPED_HEIGHT))
    warped, was_rotated = check_and_correct_orientation(warped)
    
    msg = "Sheet aligned successfully"
    if was_rotated:
        msg += " (180° rotation corrected)"
        
    return True, warped, corners, msg
