from fastapi import APIRouter, File, UploadFile, HTTPException, Form
from utils.inference import run_inference
from utils.database import get_db
import json, os, shutil, uuid
from datetime import datetime

router = APIRouter()

ALLOWED_TYPES = {"image/jpeg", "image/png", "image/jpg", "image/webp"}
SCAN_TYPES = {"chest", "brain", "skin"}

@router.post("/predict")
async def predict(
    scan_type: str = Form(...),
    file: UploadFile = File(...)
):
    # Validate
    if scan_type not in SCAN_TYPES:
        raise HTTPException(status_code=400, detail=f"scan_type must be one of {SCAN_TYPES}")
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail="Only JPEG/PNG images are supported.")

    image_bytes = await file.read()
    if len(image_bytes) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File size must be under 10MB.")

    # Save uploaded file
    os.makedirs("uploads", exist_ok=True)
    filename = f"{uuid.uuid4()}_{file.filename}"
    filepath = f"uploads/{filename}"
    with open(filepath, "wb") as f:
        f.write(image_bytes)

    # Run inference
    result = run_inference(scan_type, image_bytes)

    # Save to DB
    db = get_db()
    db.execute(
        "INSERT INTO scan_history (scan_type, filename, diagnosis, confidence, details) VALUES (?, ?, ?, ?, ?)",
        (scan_type, file.filename, result["diagnosis"], result["confidence"], json.dumps(result))
    )
    db.commit()
    db.close()

    return {
        "success": True,
        "scan_type": scan_type,
        "filename": file.filename,
        "result": result,
        "timestamp": datetime.now().isoformat()
    }
