import sqlite3
import os
import glob

def reset_to_blank():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    db_path = os.path.join(base_dir, "database", "omr.db")
    
    if os.path.exists(db_path):
        conn = sqlite3.connect(db_path)
        c = conn.cursor()
        try:
            c.execute("DELETE FROM scan_results")
            c.execute("DELETE FROM batches")
            c.execute("DELETE FROM sqlite_sequence WHERE name IN ('scan_results', 'batches')")
            conn.commit()
            print("[OK] Database cleared. scan_results = 0, batches = 0.")
        except Exception as e:
            print(f"[NOTE] Database reset notice: {e}")
        finally:
            conn.close()

    # Clear temp uploaded images while preserving master pdf
    uploads_dir = os.path.join(base_dir, "uploads")
    if os.path.exists(uploads_dir):
        for pattern in ["*.png", "*.jpg", "*.jpeg"]:
            for f in glob.glob(os.path.join(uploads_dir, pattern)):
                try:
                    os.remove(f)
                except Exception:
                    pass
        for sub in ["aligned", "overlays"]:
            sub_dir = os.path.join(uploads_dir, sub)
            if os.path.exists(sub_dir):
                for f in glob.glob(os.path.join(sub_dir, "*.*")):
                    try:
                        os.remove(f)
                    except Exception:
                        pass
        print("[OK] Temporary scan cache cleared.")

if __name__ == "__main__":
    reset_to_blank()
