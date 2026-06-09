import numpy as np
import os
from PIL import Image
import io

# ─────────────────────────────────────────────
# NOTE: In production, load real trained models:
#   from tensorflow.keras.models import load_model
#   chest_model = load_model("models/chest_xray_model.h5")
#   brain_model = load_model("models/brain_mri_model.h5")
#   skin_model  = load_model("models/skin_lesion_model.h5")
#
# For demo/development, this file uses simulated
# predictions so you can run without GPU/model files.
# Replace the simulate_* functions with real model calls.
# ─────────────────────────────────────────────

IMG_SIZE = 224

def preprocess_image(image_bytes: bytes) -> np.ndarray:
    """Load and preprocess image for model input."""
    img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    img = img.resize((IMG_SIZE, IMG_SIZE))
    arr = np.array(img) / 255.0
    return np.expand_dims(arr, axis=0)  # shape: (1, 224, 224, 3)

def simulate_prediction(scan_type: str, image_array: np.ndarray) -> dict:
    """
    Simulated prediction — replace with real model.predict() calls.
    Returns diagnosis label + confidence + class probabilities.
    """
    np.random.seed(int(image_array.sum()) % 1000)

    if scan_type == "chest":
        classes = ["Normal", "Pneumonia"]
        probs = np.random.dirichlet(np.ones(2) * 2).tolist()
        idx = int(np.argmax(probs))
        return {
            "diagnosis": classes[idx],
            "confidence": round(probs[idx] * 100, 2),
            "probabilities": {c: round(p * 100, 2) for c, p in zip(classes, probs)},
            "recommendation": "Consult a pulmonologist for further evaluation." if idx == 1 else "Lungs appear normal. Maintain regular checkups.",
        }

    elif scan_type == "brain":
        classes = ["No Tumor", "Glioma", "Meningioma", "Pituitary Tumor"]
        probs = np.random.dirichlet(np.ones(4) * 2).tolist()
        idx = int(np.argmax(probs))
        return {
            "diagnosis": classes[idx],
            "confidence": round(probs[idx] * 100, 2),
            "probabilities": {c: round(p * 100, 2) for c, p in zip(classes, probs)},
            "recommendation": "Immediate neurological consultation recommended." if idx > 0 else "No abnormalities detected. Routine monitoring advised.",
        }

    elif scan_type == "skin":
        classes = ["Benign", "Malignant"]
        probs = np.random.dirichlet(np.ones(2) * 2).tolist()
        idx = int(np.argmax(probs))
        return {
            "diagnosis": classes[idx],
            "confidence": round(probs[idx] * 100, 2),
            "probabilities": {c: round(p * 100, 2) for c, p in zip(classes, probs)},
            "recommendation": "Biopsy recommended immediately." if idx == 1 else "Benign lesion detected. Monitor for changes.",
        }

    else:
        raise ValueError(f"Unknown scan_type: {scan_type}")


def run_inference(scan_type: str, image_bytes: bytes) -> dict:
    """Main inference function called by the API."""
    image_array = preprocess_image(image_bytes)
    result = simulate_prediction(scan_type, image_array)

    # Grad-CAM would go here in production
    result["gradcam_available"] = False
    return result
