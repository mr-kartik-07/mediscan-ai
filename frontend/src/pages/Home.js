import React from "react";
import { Link } from "react-router-dom";

const features = [
  { icon: "🫁", title: "Chest X-Ray", desc: "Detect Pneumonia vs Normal with high accuracy using EfficientNetB3." },
  { icon: "🧠", title: "Brain MRI", desc: "Classify Glioma, Meningioma, Pituitary Tumor, or No Tumor." },
  { icon: "🔬", title: "Skin Lesion", desc: "Distinguish Malignant vs Benign skin lesions instantly." },
  { icon: "📊", title: "Confidence Score", desc: "Every diagnosis comes with class-level probability scores." },
  { icon: "🧾", title: "PDF Report", desc: "Download a professional diagnosis report for any scan." },
  { icon: "📁", title: "Scan History", desc: "View and manage all past diagnoses in one place." },
];

export default function Home() {
  return (
    <div>
      {/* Hero */}
      <div style={{ textAlign: "center", padding: "60px 0 40px" }}>
        <div style={{ fontSize: "4rem", marginBottom: "16px" }}>🏥</div>
        <h1 style={{ fontSize: "2.8rem", fontWeight: 800, marginBottom: "12px" }}>
          MediScan <span style={{ color: "var(--accent)" }}>AI</span>
        </h1>
        <p style={{ color: "var(--muted)", fontSize: "1.1rem", maxWidth: "520px", margin: "0 auto 32px" }}>
          AI-powered multi-disease medical diagnosis system. Upload a medical image and get an instant diagnosis powered by deep learning.
        </p>
        <div style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
          <Link to="/diagnose" className="btn btn-primary" style={{ fontSize: "1rem", padding: "12px 28px" }}>
            🔬 Start Diagnosis
          </Link>
          <Link to="/history" className="btn btn-secondary" style={{ fontSize: "1rem", padding: "12px 28px" }}>
            📁 View History
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid-3" style={{ marginBottom: "32px" }}>
        {[
          { label: "Diseases Covered", value: "3+" },
          { label: "Model Architecture", value: "EfficientNetB3" },
          { label: "Image Formats", value: "JPG / PNG" },
        ].map((s) => (
          <div key={s.label} className="card" style={{ textAlign: "center" }}>
            <div style={{ fontSize: "1.8rem", fontWeight: 700, color: "var(--accent)" }}>{s.value}</div>
            <div style={{ color: "var(--muted)", fontSize: "0.85rem", marginTop: "4px" }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Features */}
      <h2 style={{ marginBottom: "20px" }}>Features</h2>
      <div className="grid-3">
        {features.map((f) => (
          <div key={f.title} className="card">
            <div style={{ fontSize: "2rem", marginBottom: "12px" }}>{f.icon}</div>
            <h3 style={{ marginBottom: "8px" }}>{f.title}</h3>
            <p style={{ color: "var(--muted)", fontSize: "0.9rem", lineHeight: 1.6 }}>{f.desc}</p>
          </div>
        ))}
      </div>

      {/* Disclaimer */}
      <div className="card" style={{ marginTop: "32px", borderColor: "rgba(245,158,11,0.3)", background: "rgba(245,158,11,0.05)" }}>
        <p style={{ color: "var(--warning)", fontWeight: 600, marginBottom: "4px" }}>⚠️ Medical Disclaimer</p>
        <p style={{ color: "var(--muted)", fontSize: "0.88rem", lineHeight: 1.6 }}>
          This system is built for educational and research purposes only. It is not a substitute for professional medical advice, diagnosis, or treatment. Always consult a qualified healthcare provider.
        </p>
      </div>
    </div>
  );
}
