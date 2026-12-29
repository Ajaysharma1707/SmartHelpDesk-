import React from 'react';
import { useNavigate } from 'react-router';
import { Lock, ArrowLeft } from 'lucide-react';
import { C, s } from '../styles/theme';

export default function SignupBlocked() {
  const navigate = useNavigate();
  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: C.bg }}>
      <div style={{ ...s.card, padding: 48, textAlign: "center", maxWidth: 440, width: "100%" }}>
        <div style={{ width: 64, height: 64, borderRadius: 32, background: C.blueLight, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px" }}>
          <Lock size={32} color={C.blue} />
        </div>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: C.text, marginBottom: 12 }}>Registration Disabled</h1>
        <p style={{ fontSize: 14.5, color: C.textSecondary, lineHeight: 1.6, marginBottom: 32 }}>
          Account creation is managed by the administrator. Please contact your IT administrator if you need access to Smart Helpdesk.
        </p>
        <button style={{ ...s.btnPrimary, width: "100%", justifyContent: "center", padding: "12px" }} onClick={() => navigate("/login")}>
          <ArrowLeft size={16} />
          Back to Sign In
        </button>
      </div>
    </div>
  );
}
