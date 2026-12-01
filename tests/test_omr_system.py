import sys
import os
import io
import json

sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "backend"))

from fastapi.testclient import TestClient
from main import app, get_db_connection

client = TestClient(app)

def test_system_flow():
    print("========================================")
    print("RUNNING COMPREHENSIVE OMR SYSTEM TESTS")
    print("========================================")
    
    # 1. Health check
    res = client.get("/api/health")
    assert res.status_code == 200, f"Health check failed: {res.text}"
    print("[OK] 1. Health check: OK")

    # 2. Template verification
    res = client.get("/api/template")
    assert res.status_code == 200
    t_data = res.json()
    assert t_data["templateName"] == "ClassGrade100QuestionV2"
    assert t_data["questionCount"] == 100
    assert len(t_data["questionCoordinates"]) == 100
    assert len(t_data["studentId"]) == 9
    print(f"[OK] 2. Template verification: {t_data['templateName']} with {len(t_data['questionCoordinates'])} questions & {len(t_data['studentId'])}-digit ID verified!")

    # 3. Answer Key setup
    # Set alternating answer key: 1: A, 2: B, 3: C, 4: D, 5: E ...
    options = ["A", "B", "C", "D", "E"]
    test_key = {str(q): options[(q - 1) % 5] for q in range(1, 101)}
    res = client.post("/api/answer-key", json={"answers": test_key})
    assert res.status_code == 200
    print(f"[OK] 3. Answer Key saved: {res.json()['total_set']} questions configured")

    # 4. Generate Synthetic Test Batch (Single Sheet: Normal)
    res = client.post("/api/test/generate", json={"mode": "single_sheet", "test_type": "normal"})
    assert res.status_code == 200
    gen_data = res.json()
    batch_id = gen_data["batch_id"]
    print(f"[OK] 4. Synthetic sheet generated: Batch ID {batch_id}, Student ID {gen_data['student_id']}")

    # 5. Process Page 1 (First page validation)
    res = client.post("/api/process-page", json={"batch_id": batch_id, "page_number": 1})
    assert res.status_code == 200
    page_res = res.json()
    assert page_res["success"] is True
    assert page_res["student_id"] == "987654321"
    score_data = page_res["score_data"]
    print(f"[OK] 5. Page 1 processed: Student ID={page_res['student_id']}, Score={score_data['score']}/100, Pct={score_data['percentage']}%")
    print(f"    Correct={score_data['correct']}, Wrong={score_data['wrong']}, Blank={score_data['blank']}")

    # 6. Manual Correction test (Change Q1 answer)
    res_id = page_res["result_id"]
    current_q1 = page_res["detected_answers"]["1"]
    new_q1 = "B" if current_q1 == "A" else "A"
    res = client.put(f"/api/results/{res_id}", json={
        "corrections": {"1": new_q1},
        "student_name": "Rohan Verma",
        "student_class": "10-A"
    })
    assert res.status_code == 200
    print(f"[OK] 6. Manual correction: Q1 changed from {current_q1} to {new_q1}. Auto-recalculated score: {res.json()['score_data']['score']}")

    # 7. Generate Bulk 5-Page Test PDF
    res = client.post("/api/test/generate", json={"mode": "bulk_pdf", "student_count": 5})
    assert res.status_code == 200
    bulk_batch = res.json()
    bulk_id = bulk_batch["batch_id"]
    print(f"[OK] 7. Bulk 5-page PDF generated: Batch ID {bulk_id}")

    # Process all 5 pages
    for p in range(1, 6):
        res = client.post("/api/process-page", json={"batch_id": bulk_id, "page_number": p})
        assert res.status_code == 200
        p_data = res.json()
        print(f"    Page {p}: ID={p_data['student_id']}, Score={p_data['score_data']['score']} ({p_data['score_data']['percentage']}%), Status={p_data['status']}")

    # 8. List Results & Filtering
    res = client.get("/api/results")
    assert res.status_code == 200
    results_list = res.json()
    assert len(results_list) >= 6
    print(f"[OK] 8. Results query: Retrieved {len(results_list)} scanned student records")

    # 9. Excel Export
    res = client.get("/api/export/excel")
    assert res.status_code == 200
    assert len(res.content) > 1000
    print(f"[OK] 9. Excel export: Generated valid XLSX file ({len(res.content)} bytes)")

    # 10. CSV Export
    res = client.get("/api/export/csv")
    assert res.status_code == 200
    assert "Student ID,Name,Class" in res.text
    print(f"[OK] 10. CSV export: Generated valid CSV file ({len(res.text)} chars)")

    # 11. PDF Student Report Export
    res = client.get(f"/api/export/pdf/{res_id}")
    assert res.status_code == 200
    assert res.content.startswith(b"%PDF")
    print(f"[OK] 11. Student printable PDF report generated ({len(res.content)} bytes)")

    # 12. Analytics
    res = client.get("/api/analytics")
    assert res.status_code == 200
    analytics = res.json()
    print(f"[OK] 12. Analytics: Total Students={analytics['total_students']}, Avg Score={analytics['average_score']}, Pass%={analytics['pass_percentage']}%")

    print("\n========================================")
    print("ALL 12 TESTS PASSED PERFECTLY!")
    print("========================================")

if __name__ == "__main__":
    test_system_flow()
