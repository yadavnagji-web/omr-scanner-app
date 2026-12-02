import os
import io
import re
import csv
import json
import urllib.request
from typing import List, Dict, Any, Optional, Tuple
from datetime import datetime

import requests
from database.db import get_db_connection, get_setting, set_setting

DEFAULT_SHEET_ID = os.environ.get(
    "GOOGLE_SHEET_ID",
    "1Conl0mJSbflnwYQ0Rmc4ps-vMcbtSTpZzFAjguxemxY"
)
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CREDENTIALS_PATH = os.path.join(BASE_DIR, "credentials.json")


ADMIN_OWNER_EMAIL = os.environ.get("ADMIN_EMAIL", "yadavyuva57@gmail.com").strip().lower()


def init_sheet_tables():
    """Ensure local mirror table for Google Sheet students exists with multi-account isolation."""
    conn = get_db_connection()
    c = conn.cursor()
    c.execute("""
    CREATE TABLE IF NOT EXISTS sheet_students (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        owner_email TEXT DEFAULT 'yadavyuva57@gmail.com',
        roll_no TEXT NOT NULL,
        row_index INTEGER,
        timestamp TEXT,
        level TEXT,
        name TEXT,
        father_name TEXT,
        mother_name TEXT,
        dob TEXT,
        student_class TEXT,
        mobile TEXT,
        block TEXT,
        village TEXT,
        payment TEXT,
        aadhaar TEXT,
        total_marks REAL DEFAULT 300.0,
        marks REAL,
        correct INTEGER,
        wrong INTEGER,
        percentage REAL,
        rank INTEGER,
        scan_status TEXT DEFAULT 'PENDING',
        synced_to_sheet INTEGER DEFAULT 0,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(owner_email, roll_no)
    )
    """)
    # Check if old single-column PK schema exists (missing owner_email)
    c.execute("PRAGMA table_info(sheet_students)")
    cols = [r["name"] for r in c.fetchall()]
    if "owner_email" not in cols:
        c.execute("""
        CREATE TABLE sheet_students_v2 (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            owner_email TEXT DEFAULT 'yadavyuva57@gmail.com',
            roll_no TEXT NOT NULL,
            row_index INTEGER,
            timestamp TEXT,
            level TEXT,
            name TEXT,
            father_name TEXT,
            mother_name TEXT,
            dob TEXT,
            student_class TEXT,
            mobile TEXT,
            block TEXT,
            village TEXT,
            payment TEXT,
            aadhaar TEXT,
            total_marks REAL DEFAULT 300.0,
            marks REAL,
            correct INTEGER,
            wrong INTEGER,
            percentage REAL,
            rank INTEGER,
            scan_status TEXT DEFAULT 'PENDING',
            synced_to_sheet INTEGER DEFAULT 0,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(owner_email, roll_no)
        )
        """)
        c.execute("""
        INSERT INTO sheet_students_v2 (
            owner_email, roll_no, row_index, timestamp, level, name, father_name, mother_name,
            dob, student_class, mobile, block, village, payment, aadhaar,
            total_marks, marks, correct, wrong, percentage, rank, scan_status, synced_to_sheet, updated_at
        )
        SELECT
            ?, roll_no, row_index, timestamp, level, name, father_name, mother_name,
            dob, student_class, mobile, block, village, payment, aadhaar,
            COALESCE(total_marks, 300.0), marks, correct, wrong, percentage, rank, scan_status, synced_to_sheet, updated_at
        FROM sheet_students
        """, (ADMIN_OWNER_EMAIL,))
        c.execute("DROP TABLE sheet_students")
        c.execute("ALTER TABLE sheet_students_v2 RENAME TO sheet_students")
    conn.commit()
    conn.close()


init_sheet_tables()


def _get_gspread_client():
    """Returns authorized gspread client if credentials exist, else None."""
    try:
        import gspread
        from google.oauth2.service_account import Credentials

        scopes = [
            "https://www.googleapis.com/auth/spreadsheets",
            "https://www.googleapis.com/auth/drive"
        ]
        creds_json_env = os.environ.get("GOOGLE_CREDENTIALS_JSON")
        if creds_json_env:
            info = json.loads(creds_json_env)
            creds = Credentials.from_service_account_info(info, scopes=scopes)
            return gspread.authorize(creds)
        if os.path.exists(CREDENTIALS_PATH):
            creds = Credentials.from_service_account_file(CREDENTIALS_PATH, scopes=scopes)
            return gspread.authorize(creds)
    except Exception as e:
        print(f"[GoogleSheets] Auth warning: {e}")
    return None


def get_apps_script_url() -> Optional[str]:
    return os.environ.get("GOOGLE_APPS_SCRIPT_URL") or get_setting("apps_script_url")


def set_apps_script_url(url: str):
    set_setting("apps_script_url", url.strip())


def get_google_sheet_status(sheet_id: str = DEFAULT_SHEET_ID) -> Dict[str, Any]:
    """Checks whether read & write access to Google Sheet is active."""
    client = _get_gspread_client()
    apps_script_url = get_apps_script_url()
    has_creds = (client is not None) or bool(apps_script_url)
    service_email = None
    if os.path.exists(CREDENTIALS_PATH):
        try:
            with open(CREDENTIALS_PATH, "r", encoding="utf-8") as f:
                service_email = json.load(f).get("client_email")
        except Exception:
            pass
    elif os.environ.get("GOOGLE_CREDENTIALS_JSON"):
        try:
            service_email = json.loads(os.environ["GOOGLE_CREDENTIALS_JSON"]).get("client_email")
        except Exception:
            pass

    return {
        "sheet_id": sheet_id,
        "write_enabled": has_creds,
        "write_method": "SERVICE_ACCOUNT" if client else ("APPS_SCRIPT" if apps_script_url else "NONE"),
        "apps_script_url": apps_script_url or "",
        "service_account_email": service_email,
        "mode": "LIVE_READ_WRITE" if has_creds else "PUBLIC_READ_LOCAL_CACHE"
    }


def _looks_like_header(row: List[str]) -> bool:
    if not row or len(row) < 4:
        return False
    col1 = str(row[1]).strip().lower()
    col3 = str(row[3]).strip().lower()
    if col1.isdigit():
        return False
    if "roll" in col1 or "name" in col3 or str(row[2]).strip().lower() == "level":
        return True
    return False


def _parse_float(val: Any) -> Optional[float]:
    if val is None or str(val).strip() == "":
        return None
    try:
        return float(str(val).strip().replace("%", ""))
    except Exception:
        return None


def _parse_int(val: Any) -> Optional[int]:
    if val is None or str(val).strip() == "":
        return None
    try:
        return int(float(str(val).strip()))
    except Exception:
        return None


def fetch_sheet_rows(sheet_id: str = DEFAULT_SHEET_ID) -> Tuple[List[List[str]], str]:
    """Fetches raw rows from ALL tabs of a Google Sheet via gspread or public CSV fallback."""
    client = _get_gspread_client()
    if client:
        try:
            sh = client.open_by_key(sheet_id)
            all_rows: List[List[str]] = []
            for ws in sh.worksheets():
                ws_rows = ws.get_all_values()
                if not ws_rows:
                    continue
                # Skip config/settings tabs (e.g. KEY, VALUE, UPDATED_AT)
                if len(ws_rows[0]) < 4 and str(ws_rows[0][0]).strip().upper() == "KEY":
                    continue
                all_rows.extend(ws_rows)
            return all_rows, "gspread_all_tabs"
        except Exception as e:
            print(f"[GoogleSheets] gspread read failed, falling back to CSV: {e}")

    # Discover all tab GIDs from htmlview so multi-level tabs (Level 1, Level 2, Level 3...) are all synced
    gids: List[str] = ["0"]
    try:
        hv_url = f"https://docs.google.com/spreadsheets/d/{sheet_id}/htmlview"
        hv_req = urllib.request.Request(hv_url, headers={"User-Agent": "Mozilla/5.0"})
        hv_html = urllib.request.urlopen(hv_req, timeout=15).read().decode("utf-8", errors="ignore")
        for g in re.findall(r"gid=(\d+)", hv_html):
            if g not in gids:
                gids.append(g)
    except Exception:
        pass

    all_rows: List[List[str]] = []
    for gid in gids:
        try:
            csv_url = f"https://docs.google.com/spreadsheets/d/{sheet_id}/export?format=csv&gid={gid}"
            req = urllib.request.Request(csv_url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=15) as resp:
                raw = resp.read().decode("utf-8-sig")
            tab_rows = list(csv.reader(io.StringIO(raw)))
            if not tab_rows:
                continue
            if len(tab_rows[0]) < 4 and str(tab_rows[0][0]).strip().upper() == "KEY":
                continue
            # If subsequent tab has a header row, skip its header row
            if all_rows and _looks_like_header(tab_rows[0]):
                tab_rows = tab_rows[1:]
            all_rows.extend(tab_rows)
        except Exception:
            continue

    return all_rows, "public_csv_all_tabs"


def sync_students_from_sheet(sheet_id: str = DEFAULT_SHEET_ID, owner_email: str = ADMIN_OWNER_EMAIL) -> Dict[str, Any]:
    """Pulls all student rows from Google Sheet into local SQLite mirror for owner_email."""
    if not sheet_id:
        raise ValueError("इस अकाउंट के लिए कोई Google Sheet ID सेट नहीं है।")
    owner = (owner_email or ADMIN_OWNER_EMAIL).strip().lower()
    rows, source = fetch_sheet_rows(sheet_id)
    if not rows:
        return {"synced": 0, "source": source, "students": []}

    has_header = _looks_like_header(rows[0])
    start_idx = 1 if has_header else 0

    conn = get_db_connection()
    c = conn.cursor()
    count = 0

    for idx in range(start_idx, len(rows)):
        row = rows[idx]
        if len(row) < 4:
            continue
        roll_no = str(row[1]).strip()
        if not roll_no:
            continue

        padded = list(row) + [""] * max(0, 20 - len(row))
        sheet_row_num = idx + 1

        total_marks = _parse_float(padded[13]) or 300.0
        marks = _parse_float(padded[14])
        correct = _parse_int(padded[15])
        wrong = _parse_int(padded[16])
        percentage = _parse_float(padded[17])
        rank = _parse_int(padded[18])
        scan_status = padded[19].strip() if padded[19].strip() else ("SCANNED" if marks is not None else "PENDING")

        c.execute(
            "SELECT marks, correct, wrong, percentage, rank, scan_status FROM sheet_students WHERE owner_email = ? AND roll_no = ?",
            (owner, roll_no)
        )
        existing = c.fetchone()
        if existing and marks is None and existing["marks"] is not None:
            marks = existing["marks"]
            correct = existing["correct"]
            wrong = existing["wrong"]
            percentage = existing["percentage"]
            rank = existing["rank"]
            scan_status = existing["scan_status"]

        c.execute("""
        INSERT INTO sheet_students (
            owner_email, roll_no, row_index, timestamp, level, name, father_name, mother_name,
            dob, student_class, mobile, block, village, payment, aadhaar,
            total_marks, marks, correct, wrong, percentage, rank, scan_status, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
        ON CONFLICT(owner_email, roll_no) DO UPDATE SET
            row_index=excluded.row_index,
            timestamp=excluded.timestamp,
            level=excluded.level,
            name=excluded.name,
            father_name=excluded.father_name,
            mother_name=excluded.mother_name,
            dob=excluded.dob,
            student_class=excluded.student_class,
            mobile=excluded.mobile,
            block=excluded.block,
            village=excluded.village,
            payment=excluded.payment,
            aadhaar=excluded.aadhaar,
            marks=COALESCE(excluded.marks, sheet_students.marks),
            correct=COALESCE(excluded.correct, sheet_students.correct),
            wrong=COALESCE(excluded.wrong, sheet_students.wrong),
            percentage=COALESCE(excluded.percentage, sheet_students.percentage),
            rank=COALESCE(excluded.rank, sheet_students.rank),
            scan_status=CASE WHEN excluded.marks IS NOT NULL THEN excluded.scan_status ELSE sheet_students.scan_status END,
            updated_at=CURRENT_TIMESTAMP
        """, (
            owner, roll_no, sheet_row_num,
            padded[0].strip(), padded[2].strip(), padded[3].strip(),
            padded[4].strip(), padded[5].strip(), padded[6].strip(),
            padded[7].strip(), padded[8].strip(), padded[9].strip(),
            padded[10].strip(), padded[11].strip(), padded[12].strip(),
            total_marks, marks, correct, wrong, percentage, rank, scan_status
        ))
        count += 1

    conn.commit()
    conn.close()
    return {"synced": count, "source": source, "has_header": has_header}


def get_student_by_roll(
    roll_no: str,
    auto_sync: bool = True,
    sheet_id: str = DEFAULT_SHEET_ID,
    owner_email: str = ADMIN_OWNER_EMAIL
) -> Optional[Dict[str, Any]]:
    """Looks up a student by Roll No for owner_email."""
    clean_roll = str(roll_no).strip()
    owner = (owner_email or ADMIN_OWNER_EMAIL).strip().lower()
    if not clean_roll:
        return None

    conn = get_db_connection()
    c = conn.cursor()
    c.execute("SELECT * FROM sheet_students WHERE owner_email = ? AND roll_no = ?", (owner, clean_roll))
    row = c.fetchone()
    conn.close()

    if not row and auto_sync and sheet_id:
        try:
            sync_students_from_sheet(sheet_id, owner_email=owner)
            conn = get_db_connection()
            c = conn.cursor()
            c.execute("SELECT * FROM sheet_students WHERE owner_email = ? AND roll_no = ?", (owner, clean_roll))
            row = c.fetchone()
            conn.close()
        except Exception as e:
            print(f"[GoogleSheets] Auto-sync failed: {e}")

    return dict(row) if row else None


def get_all_sheet_students(owner_email: str = ADMIN_OWNER_EMAIL) -> List[Dict[str, Any]]:
    owner = (owner_email or ADMIN_OWNER_EMAIL).strip().lower()
    conn = get_db_connection()
    c = conn.cursor()
    c.execute(
        "SELECT * FROM sheet_students WHERE owner_email = ? ORDER BY CAST(roll_no AS INTEGER) ASC, roll_no ASC",
        (owner,)
    )
    rows = [dict(r) for r in c.fetchall()]
    conn.close()
    return rows


def _push_rows_via_apps_script(rows_payload: List[Dict[str, Any]], apps_script_url: Optional[str] = None) -> Tuple[bool, Optional[str]]:
    url = apps_script_url or get_apps_script_url()
    if not url:
        return False, "Apps Script URL not configured"
    try:
        resp = requests.post(url, json={"rows": rows_payload}, timeout=20)
        if resp.status_code == 200:
            data = resp.json() if resp.headers.get("content-type", "").startswith("application/json") else {"ok": True}
            if data.get("error"):
                return False, data["error"]
            return True, None
        return False, f"HTTP {resp.status_code}"
    except Exception as e:
        return False, str(e)


def save_student_marks_to_sheet(
    roll_no: str,
    marks: float,
    correct: int,
    wrong: int,
    percentage: float,
    total_marks: float = 300.0,
    sheet_id: str = DEFAULT_SHEET_ID,
    owner_email: str = ADMIN_OWNER_EMAIL,
    apps_script_url: Optional[str] = None
) -> Dict[str, Any]:
    """
    Saves scanned marks to local SQLite mirror AND pushes ONLY result columns (N:T)
    to live Google Sheet without disturbing any existing student data (columns A:M).
    """
    clean_roll = str(roll_no).strip()
    owner = (owner_email or ADMIN_OWNER_EMAIL).strip().lower()
    marks_r = round(float(marks), 2)
    perc_r = round(float(percentage), 2)
    total_r = round(float(total_marks), 2)
    student = get_student_by_roll(clean_roll, auto_sync=True, sheet_id=sheet_id, owner_email=owner)

    conn = get_db_connection()
    c = conn.cursor()
    if student:
        c.execute("""
        UPDATE sheet_students
        SET total_marks = ?, marks = ?, correct = ?, wrong = ?, percentage = ?, scan_status = 'SCANNED', synced_to_sheet = 0, updated_at = CURRENT_TIMESTAMP
        WHERE owner_email = ? AND roll_no = ?
        """, (total_r, marks_r, correct, wrong, perc_r, owner, clean_roll))
    else:
        c.execute("""
        INSERT INTO sheet_students (owner_email, roll_no, name, level, total_marks, marks, correct, wrong, percentage, scan_status, synced_to_sheet)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'SCANNED_UNLINKED', 0)
        """, (owner, clean_roll, f"Unknown ({clean_roll})", "UNASSIGNED", total_r, marks_r, correct, wrong, perc_r))
    conn.commit()
    conn.close()

    sheet_updated = False
    sheet_error = None
    client = _get_gspread_client()
    script_url = apps_script_url or (get_apps_script_url() if owner == ADMIN_OWNER_EMAIL else None)

    if client and sheet_id and student and student.get("row_index"):
        try:
            sh = client.open_by_key(sheet_id)
            ws = sh.get_worksheet(0)
            row_idx = int(student["row_index"])
            ws.update(
                f"N{row_idx}:T{row_idx}",
                [[total_r, marks_r, correct, wrong, perc_r, student.get("rank") or "", "SCANNED"]]
            )
            sheet_updated = True
        except Exception as e:
            sheet_error = str(e)
            print(f"[GoogleSheets] Write error for Roll {clean_roll}: {e}")
    elif script_url:
        ok, err = _push_rows_via_apps_script([{
            "roll_no": clean_roll,
            "row_index": student.get("row_index") if student else None,
            "total_marks": total_r,
            "marks": marks_r,
            "correct": correct,
            "wrong": wrong,
            "percentage": perc_r,
            "rank": student.get("rank") if student else "",
            "scan_status": "SCANNED"
        }], apps_script_url=script_url)
        sheet_updated = ok
        sheet_error = err

    if sheet_updated:
        conn = get_db_connection()
        conn.execute("UPDATE sheet_students SET synced_to_sheet = 1 WHERE owner_email = ? AND roll_no = ?", (owner, clean_roll))
        conn.commit()
        conn.close()

    updated_student = get_student_by_roll(clean_roll, auto_sync=False, owner_email=owner)
    return {
        "saved_local": True,
        "saved_google_sheet": sheet_updated,
        "sheet_error": sheet_error,
        "student": updated_student
    }


def push_all_rankings_to_google_sheet(
    students: List[Dict[str, Any]],
    sheet_id: str = DEFAULT_SHEET_ID,
    owner_email: str = ADMIN_OWNER_EMAIL,
    apps_script_url: Optional[str] = None
) -> Dict[str, Any]:
    """Batch updates ONLY result columns (N:T) in Google Sheet without disturbing columns A:M."""
    owner = (owner_email or ADMIN_OWNER_EMAIL).strip().lower()
    client = _get_gspread_client()
    script_url = apps_script_url or (get_apps_script_url() if owner == ADMIN_OWNER_EMAIL else None)

    if client and sheet_id:
        try:
            sh = client.open_by_key(sheet_id)
            ws = sh.get_worksheet(0)
            batch_data = []
            for s in students:
                r_idx = s.get("row_index")
                if not r_idx:
                    continue
                batch_data.append({
                    "range": f"N{r_idx}:T{r_idx}",
                    "values": [[
                        round(s.get("total_marks") or 300.0, 2),
                        round(s["marks"], 2) if s.get("marks") is not None else "",
                        s.get("correct") if s.get("correct") is not None else "",
                        s.get("wrong") if s.get("wrong") is not None else "",
                        round(s["percentage"], 2) if s.get("percentage") is not None else "",
                        s.get("rank") if s.get("rank") is not None else "",
                        s.get("scan_status", "PENDING")
                    ]]
                })
            if batch_data:
                ws.batch_update(batch_data)
                conn = get_db_connection()
                conn.execute("UPDATE sheet_students SET synced_to_sheet = 1 WHERE owner_email = ? AND marks IS NOT NULL", (owner,))
                conn.commit()
                conn.close()
            return {"pushed": True, "updated_rows": len(batch_data)}
        except Exception as e:
            return {"pushed": False, "reason": str(e)}

    if script_url:
        payload = [
            {
                "roll_no": s["roll_no"],
                "row_index": s.get("row_index"),
                "total_marks": round(s.get("total_marks") or 300.0, 2),
                "marks": round(s["marks"], 2) if s.get("marks") is not None else "",
                "correct": s.get("correct") if s.get("correct") is not None else "",
                "wrong": s.get("wrong") if s.get("wrong") is not None else "",
                "percentage": round(s["percentage"], 2) if s.get("percentage") is not None else "",
                "rank": s.get("rank") if s.get("rank") is not None else "",
                "scan_status": s.get("scan_status", "PENDING")
            }
            for s in students
        ]
        ok, err = _push_rows_via_apps_script(payload, apps_script_url=script_url)
        if ok:
            conn = get_db_connection()
            conn.execute("UPDATE sheet_students SET synced_to_sheet = 1 WHERE owner_email = ? AND marks IS NOT NULL", (owner,))
            conn.commit()
            conn.close()
            return {"pushed": True, "updated_rows": len(payload)}
        return {"pushed": False, "reason": err}

    return {"pushed": False, "reason": "Google Sheet Write (Apps Script URL या credentials.json) सेट नहीं है"}
