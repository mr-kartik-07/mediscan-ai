# 🏥 MediScan AI — Multi-Disease Medical Diagnosis System
Final Year B.Tech CSE Project

## 🚀 Quick Start

### 1. Backend (FastAPI)
```bash
cd backend
pip install -r requirements.txt
python main.py
# Runs at http://localhost:8000
```

### 2. Frontend (React)
```bash
cd frontend
npm install
npm start
# Runs at http://localhost:3000
```

### 3. Train ML Models (Optional)
```bash
cd ml_training/chest_xray
# Download dataset from Kaggle first
python train_chest.py
```

## 📁 Project Structure
```
mediscan-ai/
├── backend/
│   ├── main.py              # FastAPI app
│   ├── requirements.txt
│   ├── routes/
│   │   ├── predict.py       # POST /api/predict
│   │   ├── history.py       # GET /api/history
│   │   └── report.py        # GET /api/report/{id}
│   ├── utils/
│   │   ├── database.py      # SQLite setup
│   │   └── inference.py     # ML model inference
│   └── models/              # Put .h5 model files here
├── frontend/
│   └── src/
│       ├── pages/           # Home, Diagnose, History, About
│       └── components/      # Navbar
├── ml_training/
│   ├── chest_xray/train_chest.py
│   ├── brain_mri/train_brain.py
│   └── skin_lesion/train_skin.py
└── README.md
```

## ⚠️ Note on ML Models
The backend uses simulated predictions by default.
To use real models, train them using the scripts in ml_training/
and place the .h5 files in backend/models/.
Then update backend/utils/inference.py to load them.
