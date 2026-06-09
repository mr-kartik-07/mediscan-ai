from fastapi import APIRouter, HTTPException
from utils.database import get_db
import json

router = APIRouter()

@router.get("/history")
def get_history(limit: int = 20, offset: int = 0):
    db = get_db()
    rows = db.execute(
        "SELECT * FROM scan_history ORDER BY created_at DESC LIMIT ? OFFSET ?",
        (limit, offset)
    ).fetchall()
    db.close()

    history = []
    for row in rows:
        item = dict(row)
        if item.get("details"):
            item["details"] = json.loads(item["details"])
        history.append(item)

    return {"success": True, "history": history, "count": len(history)}

@router.delete("/history/{scan_id}")
def delete_scan(scan_id: int):
    db = get_db()
    row = db.execute("SELECT * FROM scan_history WHERE id = ?", (scan_id,)).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Scan not found")
    db.execute("DELETE FROM scan_history WHERE id = ?", (scan_id,))
    db.commit()
    db.close()
    return {"success": True, "message": f"Scan {scan_id} deleted"}
