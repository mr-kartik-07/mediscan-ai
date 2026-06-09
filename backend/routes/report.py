from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
from utils.database import get_db
from datetime import datetime
import json, os

router = APIRouter()

@router.get("/report/{scan_id}")
def generate_report(scan_id: int):
    db = get_db()
    row = db.execute("SELECT * FROM scan_history WHERE id = ?", (scan_id,)).fetchone()
    db.close()

    if not row:
        raise HTTPException(status_code=404, detail="Scan not found")

    scan = dict(row)
    details = json.loads(scan["details"]) if scan.get("details") else {}

    os.makedirs("reports", exist_ok=True)
    report_path = f"reports/report_{scan_id}.txt"

    lines = [
        "=" * 60,
        "       MEDISCAN AI — MEDICAL DIAGNOSIS REPORT",
        "=" * 60,
        f"Report ID     : {scan_id}",
        f"Date & Time   : {scan['created_at']}",
        f"Scan Type     : {scan['scan_type'].upper()} SCAN",
        f"File Name     : {scan['filename']}",
        "-" * 60,
        "DIAGNOSIS RESULT",
        "-" * 60,
        f"Diagnosis     : {scan['diagnosis']}",
        f"Confidence    : {scan['confidence']}%",
        "",
        "CLASS PROBABILITIES:",
    ]

    probs = details.get("probabilities", {})
    for label, prob in probs.items():
        lines.append(f"  {label:<20}: {prob}%")

    lines += [
        "",
        "RECOMMENDATION:",
        f"  {details.get('recommendation', 'Please consult a medical professional.')}",
        "",
        "=" * 60,
        "DISCLAIMER: This report is AI-generated and is intended",
        "for research/educational purposes only. Always consult",
        "a qualified medical professional for diagnosis.",
        "=" * 60,
    ]

    with open(report_path, "w") as f:
        f.write("\n".join(lines))

    return FileResponse(
        path=report_path,
        filename=f"MediScan_Report_{scan_id}.txt",
        media_type="text/plain"
    )
