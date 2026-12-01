import csv
import io
import json
from typing import List, Dict, Any

def generate_results_csv(
    results: List[Dict[str, Any]],
    answer_key: Dict[str, str],
    total_questions: int = 100
) -> str:
    output = io.StringIO()
    writer = csv.writer(output)
    
    headers = ["Student ID", "Name", "Class", "Quiz"]
    for q in range(1, total_questions + 1):
        headers.append(f"Q{q}")
    headers.extend(["Attempted", "Correct", "Wrong", "Blank", "Multiple", "Score", "Percentage", "Status"])
    writer.writerow(headers)
    
    for r in results:
        detected = r.get("detected_answers", {})
        if isinstance(detected, str):
            detected = json.loads(detected)
            
        row = [
            r.get("student_id", ""),
            r.get("student_name", ""),
            r.get("student_class", ""),
            r.get("quiz_name", "")
        ]
        for q in range(1, total_questions + 1):
            row.append(detected.get(str(q), "BLANK"))
            
        row.extend([
            r.get("attempted", 0),
            r.get("correct", 0),
            r.get("wrong", 0),
            r.get("blank", 0),
            r.get("multiple", 0),
            r.get("score", 0.0),
            f"{r.get('percentage', 0.0):.1f}%",
            "PASS" if r.get("passed", False) else "FAIL"
        ])
        writer.writerow(row)
        
    return output.getvalue()
