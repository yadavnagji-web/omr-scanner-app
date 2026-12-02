import os
import re
import hmac
import hashlib
import base64
import json
import time
import secrets
from typing import Optional, Dict, Any, List
from fastapi import Header, HTTPException, Depends

from database.db import get_db_connection

ADMIN_EMAIL = os.environ.get("ADMIN_EMAIL", "yadavyuva57@gmail.com").strip().lower()
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "Nagji@012")
DEFAULT_SHEET_ID = os.environ.get("GOOGLE_SHEET_ID", "1Conl0mJSbflnwYQ0Rmc4ps-vMcbtSTpZzFAjguxemxY")
DEFAULT_SLIDE_ID = os.environ.get("GOOGLE_SLIDE_ID", "1EsnoO0QFS9NFlE-K4Cudrqn--ANTtFzDf4uO26ELiWQ")
AUTH_SECRET = os.environ.get("AUTH_SECRET", "omr-drbr-ambedkar-yuva-sangthan-secret-2026")
TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7  # 7 days


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 100_000)
    return f"{salt}${dk.hex()}"


def check_password_hash(password: str, stored_hash: str) -> bool:
    try:
        salt, hex_dk = stored_hash.split("$", 1)
        dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 100_000)
        return hmac.compare_digest(dk.hex(), hex_dk)
    except Exception:
        return False


def extract_sheet_id(url_or_id: str) -> str:
    s = (url_or_id or "").strip()
    if not s:
        return ""
    m = re.search(r"/spreadsheets/d/([a-zA-Z0-9_-]+)", s)
    if m:
        return m.group(1)
    return s


def extract_slide_id(url_or_id: str) -> str:
    s = (url_or_id or "").strip()
    if not s:
        return ""
    m = re.search(r"/presentation/d/([a-zA-Z0-9_-]+)", s)
    if m:
        return m.group(1)
    return s


def init_users_table():
    conn = get_db_connection()
    c = conn.cursor()
    c.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        mobile TEXT,
        password_hash TEXT NOT NULL,
        role TEXT DEFAULT 'user',
        sheet_id TEXT,
        apps_script_url TEXT,
        slide_id TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    c.execute("SELECT id FROM users WHERE email = ?", (ADMIN_EMAIL,))
    row = c.fetchone()
    if not row:
        c.execute("""
        INSERT INTO users (name, email, mobile, password_hash, role, sheet_id, slide_id)
        VALUES (?, ?, ?, ?, 'admin', ?, ?)
        """, ("Administrator", ADMIN_EMAIL, "9982151938", hash_password(ADMIN_PASSWORD), DEFAULT_SHEET_ID, DEFAULT_SLIDE_ID))
    conn.commit()
    conn.close()


init_users_table()


def get_user_by_email(email: str) -> Optional[Dict[str, Any]]:
    clean = (email or "").strip().lower()
    if not clean:
        return None
    conn = get_db_connection()
    c = conn.cursor()
    c.execute("SELECT * FROM users WHERE email = ?", (clean,))
    row = c.fetchone()
    conn.close()
    return dict(row) if row else None


def verify_user_login(email: str, password: str) -> Optional[Dict[str, Any]]:
    clean = (email or "").strip().lower()
    if clean == ADMIN_EMAIL and hmac.compare_digest(password or "", ADMIN_PASSWORD):
        u = get_user_by_email(ADMIN_EMAIL)
        if u:
            return u
    user = get_user_by_email(clean)
    if not user:
        return None
    if check_password_hash(password or "", user["password_hash"]):
        return user
    return None


def register_user(
    name: str,
    email: str,
    mobile: str,
    password: str,
    sheet_url: str = "",
    slide_url: str = "",
    apps_script_url: str = ""
) -> Dict[str, Any]:
    clean_email = (email or "").strip().lower()
    clean_mobile = re.sub(r"\D", "", (mobile or "").strip())
    if not clean_email or "@" not in clean_email:
        raise ValueError("कृपया मान्य ईमेल आईडी दर्ज करें।")
    if len(password or "") < 6:
        raise ValueError("पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।")
    if clean_email == ADMIN_EMAIL or get_user_by_email(clean_email):
        raise ValueError("यह ईमेल आईडी पहले से रजिस्टर है। कृपया लॉगिन करें।")

    sid = extract_sheet_id(sheet_url)
    sl_id = extract_slide_id(slide_url)

    conn = get_db_connection()
    c = conn.cursor()
    c.execute("""
    INSERT INTO users (name, email, mobile, password_hash, role, sheet_id, apps_script_url, slide_id)
    VALUES (?, ?, ?, ?, 'user', ?, ?, ?)
    """, (
        (name or clean_email.split("@")[0]).strip(),
        clean_email,
        clean_mobile,
        hash_password(password),
        sid,
        (apps_script_url or "").strip(),
        sl_id
    ))
    c.execute("""
    INSERT INTO exams (title, owner_email, total_questions, marks_correct, negative_marks, blank_marks, pass_percentage)
    VALUES ('Class 1 (Default)', ?, 100, 3.0, 1.0, 0.0, 36.0)
    """, (clean_email,))
    conn.commit()
    conn.close()
    return get_user_by_email(clean_email)


def recover_email_by_mobile(mobile: str) -> List[Dict[str, str]]:
    clean_mobile = re.sub(r"\D", "", (mobile or "").strip())
    if len(clean_mobile) < 8:
        raise ValueError("कृपया पूरा 10 अंकों का मोबाइल नंबर दर्ज करें।")
    conn = get_db_connection()
    c = conn.cursor()
    c.execute("SELECT name, email FROM users WHERE mobile = ? AND role != 'admin'", (clean_mobile,))
    rows = [dict(r) for r in c.fetchall()]
    conn.close()
    if not rows:
        raise ValueError("इस मोबाइल नंबर से कोई रजिस्टर्ड अकाउंट नहीं मिला।")
    return rows


def reset_user_password(email: str, mobile: str, new_password: str) -> bool:
    clean_email = (email or "").strip().lower()
    clean_mobile = re.sub(r"\D", "", (mobile or "").strip())
    if clean_email == ADMIN_EMAIL:
        raise ValueError("एडमिन पासवर्ड इस फॉर्म से रीसेट नहीं किया जा सकता।")
    if len(new_password or "") < 6:
        raise ValueError("नया पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।")

    user = get_user_by_email(clean_email)
    if not user or re.sub(r"\D", "", user.get("mobile") or "") != clean_mobile:
        raise ValueError("ईमेल आईडी और मोबाइल नंबर मेल नहीं खाते।")

    conn = get_db_connection()
    conn.execute("UPDATE users SET password_hash = ? WHERE email = ?", (hash_password(new_password), clean_email))
    conn.commit()
    conn.close()
    return True


def list_all_registered_users() -> List[Dict[str, Any]]:
    conn = get_db_connection()
    c = conn.cursor()
    c.execute("""
    SELECT id, name, email, mobile, role, sheet_id, slide_id, created_at
    FROM users
    ORDER BY id DESC
    """)
    rows = [dict(r) for r in c.fetchall()]
    conn.close()
    return rows


def create_access_token(email: str, role: str = "user") -> str:
    payload = {
        "sub": email.strip().lower(),
        "role": role,
        "exp": int(time.time()) + TOKEN_TTL_SECONDS
    }
    raw = base64.urlsafe_b64encode(json.dumps(payload).encode("utf-8")).decode("utf-8")
    sig = hmac.new(AUTH_SECRET.encode("utf-8"), raw.encode("utf-8"), hashlib.sha256).hexdigest()
    return f"{raw}.{sig}"


def verify_access_token(token: str) -> Optional[Dict[str, Any]]:
    try:
        if not token or "." not in token:
            return None
        raw, sig = token.split(".", 1)
        expected_sig = hmac.new(AUTH_SECRET.encode("utf-8"), raw.encode("utf-8"), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(sig, expected_sig):
            return None
        payload = json.loads(base64.urlsafe_b64decode(raw.encode("utf-8")).decode("utf-8"))
        if int(payload.get("exp", 0)) < int(time.time()):
            return None
        return payload
    except Exception:
        return None


def require_user(authorization: Optional[str] = Header(None)) -> Dict[str, Any]:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Authentication required")
    token = authorization.split(" ", 1)[1].strip()
    payload = verify_access_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Session expired. Please login again.")
    user = get_user_by_email(payload.get("sub", ""))
    if not user:
        raise HTTPException(status_code=401, detail="Account not found.")
    return user


def require_admin(user: Dict[str, Any] = Depends(require_user)) -> Dict[str, Any]:
    if user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return user
