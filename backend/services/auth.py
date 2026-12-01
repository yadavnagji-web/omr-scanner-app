import os
import hmac
import hashlib
import base64
import json
import time
from typing import Optional
from fastapi import Header, HTTPException

ADMIN_EMAIL = os.environ.get("ADMIN_EMAIL", "yadavyuva57@gmail.com").strip().lower()
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "Nagji@012")
AUTH_SECRET = os.environ.get("AUTH_SECRET", "omr-drbr-ambedkar-yuva-sangthan-secret-2026")
TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7  # 7 days


def verify_credentials(email: str, password: str) -> bool:
    e_ok = hmac.compare_digest((email or "").strip().lower(), ADMIN_EMAIL)
    p_ok = hmac.compare_digest(password or "", ADMIN_PASSWORD)
    return e_ok and p_ok


def create_access_token(email: str) -> str:
    payload = {
        "sub": email.strip().lower(),
        "exp": int(time.time()) + TOKEN_TTL_SECONDS
    }
    raw = base64.urlsafe_b64encode(json.dumps(payload).encode("utf-8")).decode("utf-8")
    sig = hmac.new(AUTH_SECRET.encode("utf-8"), raw.encode("utf-8"), hashlib.sha256).hexdigest()
    return f"{raw}.{sig}"


def verify_access_token(token: str) -> Optional[str]:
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
        return payload.get("sub")
    except Exception:
        return None


def require_admin(authorization: Optional[str] = Header(None)) -> str:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Authentication required")
    token = authorization.split(" ", 1)[1].strip()
    user = verify_access_token(token)
    if not user:
        raise HTTPException(status_code=401, detail="Session expired. Please login again.")
    return user
