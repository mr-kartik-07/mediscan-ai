import React from "react";
import { Link, useLocation } from "react-router-dom";

const links = [
  { path: "/", label: "Home" },
  { path: "/diagnose", label: "Diagnose" },
  { path: "/history", label: "History" },
  { path: "/about", label: "About" },
];

export default function Navbar() {
  const { pathname } = useLocation();
  return (
    <nav className="navbar">
      <Link to="/" className="nav-logo">
        🏥 Medi<span>Scan</span> AI
      </Link>
      <div className="nav-links">
        {links.map((l) => (
          <Link
            key={l.path}
            to={l.path}
            className={`nav-link ${pathname === l.path ? "active" : ""}`}
          >
            {l.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
