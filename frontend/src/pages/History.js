import React, { useEffect, useState } from "react";
import axios from "axios";

export default function History() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchHistory = async () => {
    try {
      const res = await axios.get("/api/history");
      setHistory(res.data.history);
    } catch {
      setError("Could not load history. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchHistory(); }, []);

  const handleDelete = async (id) => {
    await axios.delete(`/api/history/${id}`);
    setHistory(h => h.filter(s => s.id !== id));
  };

  const badgeClass = (diagnosis) => {
    const d = diagnosis.toLowerCase();
    if (d === "normal" || d === "no tumor" || d === "benign") return "badge-success";
    return "badge-danger";
  };

  return (
    <div>
      <div className="section-title">📁 Scan History</div>
      <div className="section-sub">All past diagnoses stored in your local database</div>

      {loading && <div style={{textAlign:"center",padding:"60px"}}><div className="spinner"/></div>}
      {error && <div style={{color:"var(--danger)"}}>{error}</div>}

      {!loading && history.length === 0 && (
        <div className="card" style={{textAlign:"center",padding:"60px",color:"var(--muted)"}}>
          <div style={{fontSize:"3rem",marginBottom:"12px"}}>🗂️</div>
          <p>No scans yet. Go to <strong>Diagnose</strong> to run your first diagnosis.</p>
        </div>
      )}

      {history.length > 0 && (
        <div className="card" style={{padding:0,overflow:"hidden"}}>
          <table>
            <thead>
              <tr>
                <th>#</th><th>Type</th><th>File</th>
                <th>Diagnosis</th><th>Confidence</th><th>Date</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              {history.map(s => (
                <tr key={s.id}>
                  <td style={{color:"var(--muted)"}}>{s.id}</td>
                  <td><span className="badge badge-info">{s.scan_type}</span></td>
                  <td style={{fontSize:"0.85rem",color:"var(--muted)",maxWidth:"150px",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{s.filename}</td>
                  <td><span className={`badge ${badgeClass(s.diagnosis)}`}>{s.diagnosis}</span></td>
                  <td>{s.confidence.toFixed(1)}%</td>
                  <td style={{fontSize:"0.82rem",color:"var(--muted)"}}>{new Date(s.created_at).toLocaleString()}</td>
                  <td>
                    <div style={{display:"flex",gap:"8px"}}>
                      <a href={`/api/report/${s.id}`} target="_blank" rel="noreferrer" className="btn btn-secondary" style={{padding:"4px 10px",fontSize:"0.8rem"}}>📄</a>
                      <button className="btn btn-danger" style={{padding:"4px 10px",fontSize:"0.8rem"}} onClick={() => handleDelete(s.id)}>🗑</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
