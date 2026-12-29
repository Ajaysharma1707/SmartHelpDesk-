import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { Shield, ArrowRight, Loader2, AlertCircle, Clock, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { login as apiLogin, getProfile as apiGetProfile } from '../api/authClient';
import { C, s } from '../styles/theme';

export default function LoginScreen({ onLoginSuccess }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [loading, setLoading] = useState(false);
  const [statusNotice, setStatusNotice] = useState(null); // { type: 'PENDING' | 'REJECTED' | 'ERROR', message: string }

  const normalizeRole = (r) => {
    if (!r) return "Employee";
    const str = String(r).toUpperCase().replace(/^ROLE_/, "").replace(/_/g, " ");
    if (str.includes("ADMIN")) return "Administrator";
    if (str.includes("MANAGER")) return "IT Manager";
    if (str.includes("AGENT")) return "Support Agent";
    if (str.includes("EMPLOYEE") || str.includes("USER")) return "Employee";
    return r;
  };

  const handleSignIn = async (e) => {
    if (e) e.preventDefault();
    setStatusNotice(null);

    if (!email.trim() || !pass) {
      toast.warning("Please enter your email and password.");
      return;
    }
    
    setLoading(true);
    try {
      const res = await apiLogin({ username: email.trim(), password: pass });
      
      if (res.token) {
        localStorage.setItem("token", res.token);
        
        // Fetch profile to make sure we have accurate user info
        let finalName = res.name || res.username || res.email || email;
        let finalRole = normalizeRole(res.role);
        
        try {
          const profile = await apiGetProfile();
          if (profile) {
             finalName = profile.name || profile.username || finalName;
             finalRole = normalizeRole(profile.role) || finalRole;
          }
        } catch (profErr) {
          console.warn("Failed to fetch profile during login, continuing with token data.");
        }
        
        toast.success("Login successful");
        onLoginSuccess(finalRole, finalName, email);
        navigate("/dashboard");
      }
    } catch (err) {
      const resData = err.response?.data;
      const status = err.response?.status;
      const accountStatus = resData?.status;
      const responseMsg = resData?.message;

      if (status === 403) {
        if (accountStatus === 'PENDING' || (responseMsg && responseMsg.toLowerCase().includes('awaiting'))) {
          const msg = responseMsg || "Your account is awaiting administrator approval.";
          setStatusNotice({ type: 'PENDING', message: msg });
          toast.warning(msg);
        } else if (accountStatus === 'REJECTED' || (responseMsg && responseMsg.toLowerCase().includes('not been approved'))) {
          const msg = responseMsg || "Your account has not been approved. Please contact your administrator.";
          setStatusNotice({ type: 'REJECTED', message: msg });
          toast.error(msg);
        } else if (accountStatus === 'DEACTIVATED' || (responseMsg && responseMsg.toLowerCase().includes('deactivated'))) {
          const msg = responseMsg || "Your account has been deactivated. Please contact your administrator.";
          setStatusNotice({ type: 'REJECTED', message: msg });
          toast.error(msg);
        } else {
          const msg = responseMsg || "Access denied. Please check with your administrator.";
          setStatusNotice({ type: 'ERROR', message: msg });
          toast.error(msg);
        }
      } else if (status === 401 || status === 404) {
        const msg = "Invalid email or password. Please try again.";
        setStatusNotice({ type: 'ERROR', message: msg });
        toast.error(msg);
      } else {
        const msg = responseMsg || "Unable to connect to the service. Please try again.";
        setStatusNotice({ type: 'ERROR', message: msg });
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#F8FAFC", display: "flex", fontFamily: "'Inter', sans-serif" }}>
      {/* Left Panel - Branding */}
      <div 
        style={{ 
          width: 480, 
          background: "linear-gradient(145deg, #1E40AF 0%, #1D4ED8 40%, #2563EB 70%, #0891B2 100%)", 
          display: "flex", 
          flexDirection: "column", 
          justifyContent: "center", 
          padding: "60px 56px", 
          position: "relative", 
          overflow: "hidden" 
        }}
        className="hidden md:flex"
      >
        <div style={{ position: "absolute", top: -80, right: -80, width: 320, height: 320, borderRadius: "50%", background: "rgba(255,255,255,0.05)" }} />
        <div style={{ position: "absolute", bottom: -60, left: -40, width: 240, height: 240, borderRadius: "50%", background: "rgba(255,255,255,0.04)" }} />
        <div style={{ position: "relative" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 48, cursor: "pointer" }} onClick={() => navigate("/")}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Shield size={22} color="#fff" />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 18, color: "#fff", letterSpacing: "-0.3px" }}>Smart Helpdesk</div>
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", marginTop: 1 }}>Enterprise Portal</div>
            </div>
          </div>
          <h1 style={{ fontSize: 36, fontWeight: 800, color: "#fff", lineHeight: 1.15, marginBottom: 16, letterSpacing: "-1px" }}>
            Secure access to your workspace.
          </h1>
          <p style={{ fontSize: 15, color: "rgba(255,255,255,0.75)", lineHeight: 1.7 }}>
            Authenticate with your corporate credentials to access the Smart Helpdesk platform.
          </p>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 24px" }}>
        <div style={{ width: "100%", maxWidth: 400 }}>
          <div style={{ marginBottom: 28 }}>
            <h2 style={{ fontSize: 26, fontWeight: 800, color: C.text, marginBottom: 6, letterSpacing: "-0.5px" }}>Sign In</h2>
            <p style={{ fontSize: 14, color: C.textSecondary }}>Enter your credentials to continue.</p>
          </div>

          {/* Status Notice Banners */}
          {statusNotice && (
            <div 
              role="alert"
              style={{
                borderRadius: 8,
                padding: "12px 14px",
                marginBottom: 20,
                display: "flex",
                alignItems: "flex-start",
                gap: 10,
                background: statusNotice.type === 'PENDING' ? C.amberLight : C.redLight,
                border: `1px solid ${statusNotice.type === 'PENDING' ? '#FDE68A' : '#FECACA'}`
              }}
            >
              {statusNotice.type === 'PENDING' ? (
                <Clock size={18} color={C.amber} style={{ flexShrink: 0, marginTop: 2 }} />
              ) : statusNotice.type === 'REJECTED' ? (
                <XCircle size={18} color={C.red} style={{ flexShrink: 0, marginTop: 2 }} />
              ) : (
                <AlertCircle size={18} color={C.red} style={{ flexShrink: 0, marginTop: 2 }} />
              )}
              <div 
                style={{ 
                  fontSize: 13.5, 
                  fontWeight: 500, 
                  lineHeight: 1.4,
                  color: statusNotice.type === 'PENDING' ? '#92400E' : C.red 
                }}
              >
                {statusNotice.message}
              </div>
            </div>
          )}

          <form onSubmit={handleSignIn} noValidate>
            <div style={{ marginBottom: 20 }}>
              <label htmlFor="login-email" style={s.label}>Email Address</label>
              <input 
                id="login-email"
                type="email"
                autoComplete="email"
                style={s.input} 
                value={email} 
                onChange={e => setEmail(e.target.value)} 
                placeholder="Enter your email" 
                disabled={loading}
                autoFocus
              />
            </div>
            <div style={{ marginBottom: 24 }}>
              <label htmlFor="login-password" style={s.label}>Password</label>
              <input 
                id="login-password"
                type="password" 
                autoComplete="current-password"
                style={s.input} 
                value={pass} 
                onChange={e => setPass(e.target.value)} 
                placeholder="Enter your password" 
                disabled={loading}
              />
            </div>
            
            <button 
              type="submit"
              disabled={loading}
              style={{ ...s.btnPrimary, width: "100%", justifyContent: "center", padding: "12px", minHeight: 44, opacity: loading ? 0.7 : 1 }}
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Signing in...
                </>
              ) : (
                <>
                  Sign In <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          {/* Sign Up Link */}
          <div style={{ marginTop: 24, textAlign: 'center', fontSize: 13.5, color: C.textSecondary }}>
            Don't have an account?{' '}
            <button
              type="button"
              onClick={() => navigate('/signup')}
              style={{ 
                background: 'none', 
                border: 'none', 
                color: C.blue, 
                fontWeight: 600, 
                cursor: 'pointer', 
                padding: 0,
                fontSize: 13.5,
                fontFamily: 'inherit',
                textDecoration: 'underline',
              }}
            >
              Create an account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
