import React from 'react';
import { Navigate, Outlet } from 'react-router';
import { ShieldAlert } from 'lucide-react';
import { C, s } from '../styles/theme';

export default function ProtectedRoute({ loggedIn, userRole, allowedRoles }) {
  if (!loggedIn) {
    return <Navigate to="/login" replace />;
  }
  
  if (allowedRoles && !allowedRoles.includes(userRole)) {
    return (
      <div style={{ padding: 60, textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "80vh" }}>
        <ShieldAlert size={56} color={C.red} style={{ marginBottom: 24 }} />
        <h2 style={{ fontSize: 26, fontWeight: 700, color: C.text, marginBottom: 12 }}>Access Denied</h2>
        <p style={{ color: C.textSecondary, marginBottom: 32, fontSize: 15, maxWidth: 400, lineHeight: 1.6 }}>
          You don't have permission to access this page. Please contact your administrator if you believe this is an error.
        </p>
        <button 
          style={{ ...s.btnPrimary, padding: "12px 24px", fontSize: 14.5 }} 
          onClick={() => window.location.href = "/dashboard"}
        >
          Return to Dashboard
        </button>
      </div>
    );
  }
  
  return <Outlet />;
}
