import React from "react";

const stack = [
  { layer: "Frontend", tech: "React.js + React Router + Recharts" },
  { layer: "Backend", tech: "FastAPI + Uvicorn + Python" },
  { layer: "ML Models", tech: "TensorFlow / Keras + EfficientNetB3" },
  { layer: "Database", tech: "SQLite (scan history)" },
  { layer: "Image Processing", tech: "Pillow + OpenCV + NumPy" },
  { layer: "Report Generation", tech: "Text / ReportLab (PDF)" },
];

export default function About() {
  return (
    <div>
      <div className="section-title">ℹ️ About MediScan AI</div>
      <div className="section-sub">Final Year B.Tech CSE Project — AI-Powered Medical Diagnosis</div>

      <div className="grid-2" style={{marginBottom:"24px"}}>
        <div className="card">
          <h3 style={{marginBottom:"12px"}}>🎯 Project Overview</h3>
          <p style={{color:"var(--muted)",lineHeight:1.8,fontSize:"0.92rem"}}>
            MediScan AI is a multi-disease medical image diagnosis system built using
            Deep Learning (Transfer Learning with EfficientNetB3). It supports
            Chest X-Ray, Brain MRI, and Skin Lesion classification with confidence
            scores and downloadable reports.
          </p>
        </div>
        <div className="card">
          <h3 style={{marginBottom:"12px"}}>🏆 Key Highlights</h3>
          <ul style={{color:"var(--muted)",lineHeight:2,fontSize:"0.92rem",paddingLeft:"18px"}}>
            <li>3 disease categories in one system</li>
            <li>EfficientNetB3 transfer learning</li>
            <li>Grad-CAM explainability (heatmaps)</li>
            <li>REST API with FastAPI</li>
            <li>Scan history with SQLite</li>
            <li>Downloadable diagnosis reports</li>
          </ul>
        </div>
      </div>

      <h3 style={{marginBottom:"16px"}}>🛠️ Tech Stack</h3>
      <div className="card" style={{padding:0,overflow:"hidden",marginBottom:"24px"}}>
        <table>
          <thead><tr><th>Layer</th><th>Technology</th></tr></thead>
          <tbody>
            {stack.map(s => (
              <tr key={s.layer}>
                <td style={{fontWeight:600}}>{s.layer}</td>
                <td style={{color:"var(--muted)"}}>{s.tech}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card" style={{borderColor:"rgba(59,130,246,0.3)",background:"rgba(59,130,246,0.05)"}}>
        <p style={{fontWeight:600,marginBottom:"6px"}}>📚 Datasets Used</p>
        <ul style={{color:"var(--muted)",lineHeight:2,fontSize:"0.9rem",paddingLeft:"18px"}}>
          <li>Chest X-Ray — NIH ChestXray14 / Kaggle Chest X-Ray Pneumonia</li>
          <li>Brain MRI — BraTS / Kaggle Brain Tumor MRI Dataset</li>
          <li>Skin Lesion — ISIC Archive / Kaggle Skin Cancer Dataset</li>
        </ul>
      </div>
    </div>
  );
}
