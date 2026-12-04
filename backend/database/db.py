import sqlite3
import json
import os
from typing import List, Dict, Any, Optional
from datetime import datetime

DB_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "database", "omr.db")

def get_db_connection():
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Exams table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS exams (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        total_questions INTEGER DEFAULT 100,
        marks_correct REAL DEFAULT 1.0,
        negative_marks REAL DEFAULT 0.0,
        blank_marks REAL DEFAULT 0.0,
        pass_percentage REAL DEFAULT 40.0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # Answer keys table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS answer_keys (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        exam_id INTEGER NOT NULL,
        question_num INTEGER NOT NULL,
        correct_option TEXT NOT NULL,
        UNIQUE(exam_id, question_num)
    )
    """)

    # Batches table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS batches (
        id TEXT PRIMARY KEY,
        filename TEXT NOT NULL,
        file_path TEXT NOT NULL,
        total_pages INTEGER DEFAULT 1,
        processed_pages INTEGER DEFAULT 0,
        successful INTEGER DEFAULT 0,
        needs_review INTEGER DEFAULT 0,
        failed INTEGER DEFAULT 0,
        status TEXT DEFAULT 'PENDING',
        error_message TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # Scan results table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS scan_results (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        batch_id TEXT,
        page_number INTEGER DEFAULT 1,
        student_id TEXT,
        student_name TEXT,
        student_class TEXT,
        quiz_name TEXT,
        raw_image_path TEXT,
        aligned_image_path TEXT,
        total_questions INTEGER DEFAULT 100,
        attempted INTEGER DEFAULT 0,
        correct INTEGER DEFAULT 0,
        wrong INTEGER DEFAULT 0,
        blank INTEGER DEFAULT 0,
        multiple INTEGER DEFAULT 0,
        score REAL DEFAULT 0.0,
        percentage REAL DEFAULT 0.0,
        passed BOOLEAN DEFAULT 0,
        status TEXT DEFAULT 'SUCCESS',
        error_message TEXT,
        detected_answers TEXT,
        confidences TEXT,
        manual_corrections TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # System settings table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
    )
    """)

    conn.commit()

    # Safe migrations for multi-account & multi-class support
    for stmt in [
        "ALTER TABLE exams ADD COLUMN owner_email TEXT DEFAULT 'yadavyuva57@gmail.com'",
        "ALTER TABLE scan_results ADD COLUMN exam_id INTEGER DEFAULT 1",
        "ALTER TABLE scan_results ADD COLUMN owner_email TEXT DEFAULT 'yadavyuva57@gmail.com'",
        "ALTER TABLE batches ADD COLUMN owner_email TEXT DEFAULT 'yadavyuva57@gmail.com'",
    ]:
        try:
            cursor.execute(stmt)
        except Exception:
            pass
    conn.commit()
    
    # Insert default exam if none exists
    cursor.execute("SELECT COUNT(*) as count FROM exams")
    if cursor.fetchone()["count"] == 0:
        cursor.execute("""
        INSERT INTO exams (title, owner_email, total_questions, marks_correct, negative_marks, blank_marks, pass_percentage)
        VALUES ('Standard 100-Question Exam', 'yadavyuva57@gmail.com', 100, 3.0, 1.0, 0.0, 36.0)
        """)
        conn.commit()

    conn.close()


def get_setting(key: str, default: Optional[str] = None) -> Optional[str]:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT value FROM settings WHERE key = ?", (key,))
    row = cursor.fetchone()
    conn.close()
    return row["value"] if row else default


def set_setting(key: str, value: str):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
        (key, str(value))
    )
    conn.commit()
    conn.close()

def get_default_exam(owner_email: Optional[str] = None):
    conn = get_db_connection()
    cursor = conn.cursor()
    if owner_email:
        cursor.execute("SELECT * FROM exams WHERE owner_email = ? ORDER BY id ASC LIMIT 1", (owner_email.strip().lower(),))
    else:
        cursor.execute("SELECT * FROM exams ORDER BY id ASC LIMIT 1")
    exam = cursor.fetchone()
    conn.close()
    return dict(exam) if exam else None


def get_exam_by_id(exam_id: int):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM exams WHERE id = ?", (exam_id,))
    exam = cursor.fetchone()
    conn.close()
    return dict(exam) if exam else None


def resolve_exam_for_owner(exam_id: Optional[int], owner_email: str) -> Dict[str, Any]:
    """Return the requested exam if owned by owner_email, otherwise their default exam."""
    clean_email = (owner_email or "").strip().lower()
    if exam_id is not None:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            "SELECT * FROM exams WHERE id = ? AND LOWER(COALESCE(owner_email, 'yadavyuva57@gmail.com')) = ?",
            (exam_id, clean_email)
        )
        row = cursor.fetchone()
        conn.close()
        if row:
            return dict(row)
    default_exam = get_default_exam(clean_email)
    if default_exam:
        return default_exam
    return create_class_for_owner(clean_email, "Class 1 (Default)")


def get_classes_for_owner(owner_email: str) -> List[Dict[str, Any]]:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
    SELECT e.*, (SELECT COUNT(*) FROM answer_keys ak WHERE ak.exam_id = e.id) as answer_key_count
    FROM exams e
    WHERE e.owner_email = ?
    ORDER BY e.id ASC
    """, (owner_email.strip().lower(),))
    rows = [dict(r) for r in cursor.fetchall()]
    conn.close()
    return rows


def create_class_for_owner(
    owner_email: str,
    title: str,
    total_questions: int = 100,
    marks_correct: float = 3.0,
    negative_marks: float = 1.0,
    pass_percentage: float = 36.0
) -> Dict[str, Any]:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
    INSERT INTO exams (title, owner_email, total_questions, marks_correct, negative_marks, blank_marks, pass_percentage)
    VALUES (?, ?, ?, ?, ?, 0.0, ?)
    """, (title.strip(), owner_email.strip().lower(), total_questions, marks_correct, negative_marks, pass_percentage))
    new_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return get_exam_by_id(new_id)


def delete_class_for_owner(class_id: int, owner_email: str) -> bool:
    classes = get_classes_for_owner(owner_email)
    if len(classes) <= 1:
        raise ValueError("कम से कम 1 Class होना अनिवार्य है।")
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM answer_keys WHERE exam_id = ?", (class_id,))
    cursor.execute("DELETE FROM exams WHERE id = ? AND owner_email = ?", (class_id, owner_email.strip().lower()))
    deleted = cursor.rowcount > 0
    conn.commit()
    conn.close()
    return deleted

def get_answer_key(exam_id: int = 1) -> Dict[str, str]:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT question_num, correct_option FROM answer_keys WHERE exam_id = ? ORDER BY question_num ASC", (exam_id,))
    rows = cursor.fetchall()
    conn.close()
    return {str(row["question_num"]): row["correct_option"] for row in rows}

def save_answer_key(key_dict: Dict[str, str], exam_id: int = 1):
    conn = get_db_connection()
    cursor = conn.cursor()
    for q_num, opt in key_dict.items():
        if opt:
            cursor.execute("""
            INSERT INTO answer_keys (exam_id, question_num, correct_option)
            VALUES (?, ?, ?)
            ON CONFLICT(exam_id, question_num) DO UPDATE SET correct_option=excluded.correct_option
            """, (exam_id, int(q_num), opt.upper()))
    conn.commit()
    conn.close()

def clear_answer_key(exam_id: int = 1):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM answer_keys WHERE exam_id = ?", (exam_id,))
    conn.commit()
    conn.close()
