import React, { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import axios from "axios";

const SCAN_TYPES = [
  { value: "chest", label: "🫁 Chest X-Ray", hint: "Detects: Pneumonia / Normal" },
  { value: "brain", label: "🧠 Brain MRI", hint: "Detects: Glioma / Meningioma / Pituitary / No Tumor" },
  { value: "skin", label: "🔬 Skin Lesion", hint: "Detects: Malignant / Benign" },
];

export default function Diagnose() {
  const [scanType, setScanType] = useState("chest");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [scanId, setScanId] = useState(null);

  const onDrop = useCallback((accepted) => {
    const f = accepted[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResult(null);
    setError(null);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [".jpg", ".jpeg", ".png", ".webp"] },
    maxFiles: 1,
  });

  const handleSubmit = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    setResult(null);

    const form = new FormData();
    form.append("scan_type", scanType);
    form.append("file", file);

    try {
      const res = await axios.post("/api/predict", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setResult(res.data.result);
      setScanId(res.data.id || null);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to connect to backend. Make sure the FastAPI server is running.");
    } finally {
      setLoading(false);
    }
  };

  const isPositive = result && result.diagnosis !== "Normal" && result.diagnosis !== "No Tumor" && result.diagnosis !== "Benign";
  const selected = SCAN_TYPES.find((s) => s.value === scanType);

  return (
    <div>
      <div className="section-title">🔬 Run Diagnosis</div>
      <div className="section-sub">Upload a medical image to get an AI-powered diagnosis</div>

      <div className="grid-2" style={{ alignItems: "start" }}>
        {/* Left: Upload */}
        <div>
          {/* Scan Type */}
          <div className="card" style={{ marginBottom: "16px" }}>
            <label style={{ display: "block", marginBottom: "8px", fontWeight: 600, fontSize: "0.9rem" }}>
              Select Scan Type
            </label>
            <select value={scanType} onChange={(e) => { setScanType(e.target.value); setResult(null); }}>
              {SCAN_TYPES.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
            <p style={{ color: "var(--muted)", fontSize: "0.82rem", marginTop: "8px" }}>{selected?.hint}</p>
          </div>

          {/* Dropzone */}
          <div className="card">
            <div {...getRootProps()} className={`dropzone ${isDragActive ? "active" : ""}`}>
              <input {...getInputProps()} />
              {preview ? (
                <img src={preview} alt="preview" style={{ maxHeight: "200px", borderRadius: "8px", maxWidth: "100%" }} />
              ) : (
                <>
                  <div style={{ fontSize: "2.5rem" }}>📁</div>
                  <p><strong>Drop image here</strong> or click to browse</p>
                  <p style={{ fontSize: "0.8rem" }}>Supports: JPG, PNG, WEBP • Max 10MB</p>
                </>
              )}
            </div>

            {file && (
              <div style={{ marginTop: "12px", color: "var(--muted)", fontSize: "0.85rem" }}>
                📎 {file.name} ({(file.size / 1024).toFixed(1)} KB)
              </div>
            )}

            <button
              className="btn btn-primary"
              onClick={handleSubmit}
              disabled={!file || loading}
              style={{ marginTop: "16px", width: "100%", justifyContent: "center", padding: "14px" }}
            >
              {loading ? "⏳ Analyzing..." : "🚀 Run AI Diagnosis"}
            </button>

            {error && (
              <div style={{ marginTop: "16px", padding: "12px", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "8px", color: "#f87171", fontSize: "0.88rem" }}>
                ⚠️ {error}
              </div>
            )}
          </div>
        </div>

        {/* Right: Results */}
        <div>
          {loading && (
            <div className="card" style={{ textAlign: "center", padding: "60px" }}>
              <div className="spinner" />
              <p style={{ marginTop: "16px", color: "var(--muted)" }}>Analyzing image with AI model...</p>
            </div>
          )}

          {result && !loading && (
            <div>
              <div className={`result-box ${isPositive ? "result-positive" : "result-negative"}`}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "16px" }}>
                  <div>
                    <div style={{ fontSize: "0.8rem", color: "var(--muted)", marginBottom: "4px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Diagnosis</div>
                    <div style={{ fontSize: "1.8rem", fontWeight: 700 }}>{result.diagnosis}</div>
                  </div>
                  <span className={`badge ${isPositive ? "badge-danger" : "badge-success"}`} style={{ fontSize: "0.85rem", padding: "6px 14px" }}>
                    {result.confidence.toFixed(1)}% Confidence
                  </span>
                </div>

                {/* Probabilities */}
                <div style={{ marginBottom: "16px" }}>
                  <div style={{ fontWeight: 600, marginBottom: "10px", fontSize: "0.9rem" }}>Class Probabilities</div>
                  {Object.entries(result.probabilities || {}).map(([cls, prob]) => (
                    <div key={cls} style={{ marginBottom: "8px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", marginBottom: "4px" }}>
                        <span>{cls}</span>
                        <span>{prob.toFixed(1)}%</span>
                      </div>
                      <div className="progress-bar">
                        <div
                          className="progress-fill"
                          style={{
                            width: `${prob}%`,
                            background: cls === result.diagnosis ? (isPositive ? "var(--danger)" : "var(--success)") : "var(--border)",
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Recommendation */}
                <div style={{ background: "rgba(0,0,0,0.2)", borderRadius: "8px", padding: "12px" }}>
                  <div style={{ fontSize: "0.8rem", color: "var(--muted)", marginBottom: "4px" }}>💬 Recommendation</div>
                  <p style={{ fontSize: "0.9rem", lineHeight: 1.6 }}>{result.recommendation}</p>
                </div>
              </div>

              {/* Download Report */}
              {scanId && (
                <a
                  href={`/api/report/${scanId}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary"
                  style={{ marginTop: "12px", width: "100%", justifyContent: "center" }}
                >
                  🧾 Download Report
                </a>
              )}

              <div style={{ marginTop: "12px", padding: "10px", background: "rgba(245,158,11,0.08)", borderRadius: "8px", color: "var(--warning)", fontSize: "0.8rem" }}>
                ⚠️ For educational use only. Consult a medical professional.
              </div>
            </div>
          )}

          {!result && !loading && (
            <div className="card" style={{ textAlign: "center", padding: "60px", color: "var(--muted)" }}>
              <div style={{ fontSize: "3rem", marginBottom: "12px" }}>🩻</div>
              <p>Upload an image and click <strong>Run AI Diagnosis</strong> to see results here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
