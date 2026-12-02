import os
import io
import re
import urllib.request
from typing import Dict, Any, List, Optional
from collections import defaultdict
import pymupdf

from database.db import get_db_connection, get_setting, set_setting
from services.google_sheets import (
    get_all_sheet_students,
    push_all_rankings_to_google_sheet,
    DEFAULT_SHEET_ID
)

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CERT_TEMPLATE_PATH = os.path.join(BASE_DIR, "omr", "templates", "certificate_template.pdf")
DEFAULT_SLIDE_ID = os.environ.get("GOOGLE_SLIDE_ID", "1EsnoO0QFS9NFlE-K4Cudrqn--ANTtFzDf4uO26ELiWQ")
TOPPER_PDF_PATH = os.path.join(BASE_DIR, "uploads", "topper_list_all_levels.pdf")


def get_active_slide_id() -> str:
    return get_setting("slide_id", DEFAULT_SLIDE_ID) or DEFAULT_SLIDE_ID


def get_active_slide_info() -> Dict[str, Any]:
    sid = get_active_slide_id()
    return {
        "slide_id": sid,
        "slide_url": f"https://docs.google.com/presentation/d/{sid}/edit"
    }


def extract_slide_id(url_or_id: str) -> str:
    s = (url_or_id or "").strip()
    m = re.search(r"/presentation/d/([a-zA-Z0-9_-]+)", s)
    if m:
        return m.group(1)
    if re.match(r"^[a-zA-Z0-9_-]{20,}$", s):
        return s
    raise ValueError("कृपया मान्य Google Slide लिंक या ID दर्ज करें।")


def set_certificate_slide_url(url_or_id: str) -> Dict[str, Any]:
    sid = extract_slide_id(url_or_id)
    url = f"https://docs.google.com/presentation/d/{sid}/export?format=pdf"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=25) as resp:
        data = resp.read()
    if len(data) < 1000 or not data.startswith(b"%PDF"):
        raise ValueError("Google Slide को PDF के रूप में डाउनलोड नहीं किया जा सका। कृपया सुनिश्चित करें कि Slide लिंक 'Anyone with the link can view' है।")
    os.makedirs(os.path.dirname(CERT_TEMPLATE_PATH), exist_ok=True)
    with open(CERT_TEMPLATE_PATH, "wb") as f:
        f.write(data)
    set_setting("slide_id", sid)
    return {"updated": True, "slide_id": sid, "slide_url": f"https://docs.google.com/presentation/d/{sid}/edit", "size_bytes": len(data)}


def get_slide_pdf_path(slide_id: Optional[str] = None) -> str:
    sid = slide_id or get_active_slide_id()
    if sid == DEFAULT_SLIDE_ID and os.path.exists(CERT_TEMPLATE_PATH):
        return CERT_TEMPLATE_PATH
    return os.path.join(BASE_DIR, "omr", "templates", f"cert_{sid}.pdf")


def ensure_certificate_template(slide_id: Optional[str] = None) -> str:
    """Downloads the certificate PDF from Google Slides if missing locally."""
    sid = slide_id or get_active_slide_id()
    target_path = get_slide_pdf_path(sid)
    os.makedirs(os.path.dirname(target_path), exist_ok=True)
    if not os.path.exists(target_path) or os.path.getsize(target_path) < 1000:
        url = f"https://docs.google.com/presentation/d/{sid}/export?format=pdf"
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=20) as resp:
            with open(target_path, "wb") as f:
                f.write(resp.read())
    return target_path


def refresh_certificate_template(slide_id: Optional[str] = None) -> Dict[str, Any]:
    """Force re-downloads the latest design from active Google Slide."""
    sid = slide_id or get_active_slide_id()
    target_path = get_slide_pdf_path(sid)
    url = f"https://docs.google.com/presentation/d/{sid}/export?format=pdf"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = resp.read()
    os.makedirs(os.path.dirname(target_path), exist_ok=True)
    with open(target_path, "wb") as f:
        f.write(data)
    return {"refreshed": True, "slide_id": sid, "size_bytes": len(data)}


def generate_level_rankings(
    sheet_id: str = DEFAULT_SHEET_ID,
    owner_email: str = "yadavyuva57@gmail.com",
    apps_script_url: Optional[str] = None
) -> Dict[str, Any]:
    """
    Computes Dense Ranking (1, 1, 2, 2, 3...) separately for each Level.
    """
    owner = (owner_email or "yadavyuva57@gmail.com").strip().lower()
    students = get_all_sheet_students(owner_email=owner)
    scored = [s for s in students if s.get("marks") is not None]
    if not scored:
        raise ValueError("Google Sheet में अभी किसी भी छात्र के अंक (Marks) दर्ज नहीं हैं, इसलिए Topper List नहीं बनाई जा सकती। कृपया पहले OMR शीट स्कैन करें।")

    by_level: Dict[str, List[Dict[str, Any]]] = defaultdict(list)
    for s in scored:
        lvl = (s.get("level") or "DEFAULT").strip()
        by_level[lvl].append(s)

    conn = get_db_connection()
    c = conn.cursor()

    toppers_by_level: Dict[str, List[Dict[str, Any]]] = {}
    ranked_all: List[Dict[str, Any]] = []

    for lvl in sorted(by_level.keys()):
        lvl_students = sorted(
            by_level[lvl],
            key=lambda x: (
                -float(x["marks"]),
                -(int(x["correct"]) if x.get("correct") is not None else 0),
                str(x["roll_no"])
            )
        )

        current_rank = 0
        prev_marks = None
        lvl_toppers = []

        for s in lvl_students:
            m = round(float(s["marks"]), 4)
            if prev_marks is None or m < prev_marks:
                current_rank += 1
                prev_marks = m
            s["rank"] = current_rank

            c.execute("UPDATE sheet_students SET rank = ? WHERE owner_email = ? AND roll_no = ?", (current_rank, owner, s["roll_no"]))
            ranked_all.append(s)

            if current_rank in (1, 2, 3):
                lvl_toppers.append(s)

        toppers_by_level[lvl] = lvl_toppers

    conn.commit()
    conn.close()

    push_res = push_all_rankings_to_google_sheet(ranked_all, sheet_id=sheet_id, owner_email=owner, apps_script_url=apps_script_url)
    safe_owner = re.sub(r"[^a-zA-Z0-9]", "_", owner)
    pdf_fname = "topper_list_all_levels.pdf" if owner == "yadavyuva57@gmail.com" else f"topper_list_{safe_owner}.pdf"
    pdf_out = os.path.join(BASE_DIR, "uploads", pdf_fname)
    generate_topper_list_pdf(toppers_by_level, pdf_out)

    return {
        "total_ranked": len(ranked_all),
        "levels_count": len(by_level),
        "toppers_by_level": toppers_by_level,
        "google_sheet_sync": push_res,
        "topper_pdf_url": f"/uploads/{pdf_fname}"
    }


def rebuild_topper_pdf_from_db(owner_email: str = "yadavyuva57@gmail.com") -> Dict[str, Any]:
    """Rebuilds Topper List PDF from current DB ranks after edit/delete."""
    owner = (owner_email or "yadavyuva57@gmail.com").strip().lower()
    students = get_all_sheet_students(owner_email=owner)
    toppers_by_level: Dict[str, List[Dict[str, Any]]] = defaultdict(list)
    for s in students:
        if s.get("marks") is not None and s.get("rank") in (1, 2, 3):
            lvl = (s.get("level") or "DEFAULT").strip()
            toppers_by_level[lvl].append(s)

    for lvl in toppers_by_level:
        toppers_by_level[lvl].sort(key=lambda x: (int(x["rank"]), -float(x["marks"])))

    safe_owner = re.sub(r"[^a-zA-Z0-9]", "_", owner)
    pdf_fname = "topper_list_all_levels.pdf" if owner == "yadavyuva57@gmail.com" else f"topper_list_{safe_owner}.pdf"
    pdf_out = os.path.join(BASE_DIR, "uploads", pdf_fname)

    if toppers_by_level:
        generate_topper_list_pdf(dict(toppers_by_level), pdf_out)
        return {"has_toppers": True, "topper_pdf_url": f"/uploads/{pdf_fname}"}
    else:
        if os.path.exists(pdf_out):
            os.remove(pdf_out)
        return {"has_toppers": False, "topper_pdf_url": None}


def generate_topper_list_pdf(toppers_by_level: Dict[str, List[Dict[str, Any]]], out_path: str) -> str:
    """Generates a print-ready A4 PDF of Level-wise Rank 1 to 3 toppers (including all ties)."""
    os.makedirs(os.path.dirname(out_path), exist_ok=True)

    sections_html = ""
    for lvl, toppers in toppers_by_level.items():
        rows_html = ""
        for t in toppers:
            rank = t.get("rank", "-")
            badge_bg = "#fef3c7" if rank == 1 else ("#e2e8f0" if rank == 2 else "#ffedd5")
            badge_fg = "#92400e" if rank == 1 else ("#334155" if rank == 2 else "#9a3412")
            rows_html += f"""
            <tr>
                <td style="text-align:center; font-weight:bold; background:{badge_bg}; color:{badge_fg};">Rank {rank}</td>
                <td style="text-align:center; font-weight:bold;">{t.get('roll_no', '')}</td>
                <td style="font-weight:bold;">{t.get('name', '')}</td>
                <td>{t.get('father_name', '')}</td>
                <td>{t.get('village', '')}</td>
                <td style="text-align:center; font-weight:bold; color:#065f46;">{t.get('marks', 0)}</td>
                <td style="text-align:center;">{t.get('percentage', 0)}%</td>
            </tr>
            """
        if not rows_html:
            rows_html = "<tr><td colspan='7' style='text-align:center; color:#64748b;'>No scanned results for this level yet.</td></tr>"

        sections_html += f"""
        <div style="margin-bottom: 22px; page-break-inside: avoid;">
            <div style="background:#1e3a8a; color:#ffffff; padding:8px 14px; font-size:13px; font-weight:bold; border-radius:4px 4px 0 0;">
                {lvl} — Toppers (Rank 1 to 3)
            </div>
            <table style="width:100%; border-collapse:collapse; font-size:11px;">
                <thead>
                    <tr style="background:#f1f5f9; color:#0f172a;">
                        <th style="border:1px solid #cbd5e1; padding:6px; width:65px;">Rank</th>
                        <th style="border:1px solid #cbd5e1; padding:6px; width:70px;">Roll No</th>
                        <th style="border:1px solid #cbd5e1; padding:6px;">Student Name</th>
                        <th style="border:1px solid #cbd5e1; padding:6px;">Father Name</th>
                        <th style="border:1px solid #cbd5e1; padding:6px;">Village</th>
                        <th style="border:1px solid #cbd5e1; padding:6px; width:60px;">Marks</th>
                        <th style="border:1px solid #cbd5e1; padding:6px; width:60px;">%</th>
                    </tr>
                </thead>
                <tbody>
                    {rows_html}
                </tbody>
            </table>
        </div>
        """

    if not sections_html:
        sections_html = "<p style='text-align:center; color:#64748b; margin-top:40px;'>No ranked students found.</p>"

    html = f"""
    <html>
    <body style="font-family: sans-serif; color: #1e293b; margin: 24px;">
        <div style="text-align:center; border-bottom: 2px solid #1e3a8a; padding-bottom: 10px; margin-bottom: 20px;">
            <h1 style="margin:0; font-size:18px; color:#1e3a8a;">DR. B.R. AMBEDKAR YADAV YUVA SANGTHAN</h1>
            <h2 style="margin:4px 0 0 0; font-size:14px; color:#b91c1c;">LEVEL-WISE TOPPER LIST (RANK 1 TO 3)</h2>
        </div>
        {sections_html}
    </body>
    </html>
    """

    story = pymupdf.Story(html=html)
    writer = pymupdf.DocumentWriter(out_path)
    mediabox = pymupdf.paper_rect("a4")
    where = mediabox + (24, 24, -24, -24)
    more = True
    while more:
        dev = writer.begin_page(mediabox)
        more, _ = story.place(where)
        story.draw(dev, None)
        writer.end_page()
    writer.close()
    return out_path


def generate_certificate_pdf(student: Dict[str, Any], slide_id: Optional[str] = None) -> bytes:
    """
    Fills {Name}, {Father Name}, {Village}, {Rank}, {Marks}, {Perc}, {RollNo}
    into the Google Slide certificate template PDF and returns PDF bytes.
    """
    template_path = ensure_certificate_template(slide_id=slide_id)
    doc = pymupdf.open(template_path)
    if len(doc) > 1:
        doc.select([0])
    page = doc[0]

    marks_val = student.get("marks")
    total_val = student.get("total_marks") or 300.0
    if marks_val is not None:
        m_num = round(float(marks_val), 2)
        t_num = int(total_val) if float(total_val).is_integer() else round(float(total_val), 2)
        m_fmt = f"{int(m_num)}" if float(m_num).is_integer() else f"{m_num:.2f}"
        marks_str = f"{m_fmt}/{t_num}"
    else:
        marks_str = "-"
    perc_val = student.get("percentage")
    perc_str = f"{round(float(perc_val), 2):.2f}" if perc_val is not None else "-"
    rank_val = student.get("rank")
    rank_str = str(rank_val) if rank_val is not None else "-"

    replacements = {
        "{Name}": (str(student.get("name") or ""), 13, (0.05, 0.1, 0.4), pymupdf.TEXT_ALIGN_CENTER, 160),
        "{Father Name}": (str(student.get("father_name") or ""), 13, (0.05, 0.1, 0.4), pymupdf.TEXT_ALIGN_CENTER, 170),
        "{Village}": (str(student.get("village") or ""), 13, (0.05, 0.1, 0.4), pymupdf.TEXT_ALIGN_CENTER, 150),
        "{Rank}": (rank_str, 13, (0.7, 0.05, 0.05), pymupdf.TEXT_ALIGN_CENTER, 45),
        "{Perc}": (perc_str, 13, (0.05, 0.1, 0.4), pymupdf.TEXT_ALIGN_CENTER, 55),
        "{RollNo}": (str(student.get("roll_no") or ""), 12, (0.0, 0.0, 0.0), pymupdf.TEXT_ALIGN_LEFT, 90),
        "{Marks}": (marks_str, 18, (0.7, 0.05, 0.05), pymupdf.TEXT_ALIGN_CENTER, 90),
    }

    found_boxes = []
    for ph, (val, fsize, color, align, min_w) in replacements.items():
        rects = page.search_for(ph)
        if not rects:
            continue
        union_rect = rects[0]
        for r in rects[1:]:
            union_rect |= r
        found_boxes.append((union_rect, val, fsize, color, align, min_w))
        # Redact/cover the placeholder cleanly with white background
        pad_rect = pymupdf.Rect(union_rect.x0 - 2, union_rect.y0 - 2, union_rect.x1 + 2, union_rect.y1 + 2)
        page.add_redact_annot(pad_rect, fill=(1, 1, 1))

    page.apply_redactions()

    for union_rect, val, fsize, color, align, min_w in found_boxes:
        cx = (union_rect.x0 + union_rect.x1) / 2.0
        if align == pymupdf.TEXT_ALIGN_CENTER:
            half_w = max(union_rect.width / 2.0, min_w / 2.0)
            target_rect = pymupdf.Rect(cx - half_w, union_rect.y0 - 2, cx + half_w, union_rect.y1 + 6)
        else:
            target_rect = pymupdf.Rect(union_rect.x0, union_rect.y0 - 1, union_rect.x0 + min_w, union_rect.y1 + 6)

        page.insert_textbox(
            target_rect,
            val,
            fontsize=fsize,
            fontname="hebo",
            color=color,
            align=align
        )

    pdf_bytes = doc.tobytes(garbage=4, deflate=True)
    doc.close()
    return pdf_bytes
