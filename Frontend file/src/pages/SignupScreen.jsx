import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { Shield, ArrowRight, Loader2, CheckCircle2, AlertCircle, UserPlus, Lock, Mail, User } from 'lucide-react';
import { toast } from 'sonner';
import { register as apiRegister } from '../api/authClient';
import { C, s } from '../styles/theme';

export default function SignupScreen() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [serverError, setServerError] = useState('');

  const validateForm = () => {
    const newErrors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      newErrors.email = 'Email address is required';
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(trimmedEmail)) {
        newErrors.email = 'Please enter a valid email address';
      }
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }

    if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (name.length > 100) {
      newErrors.name = 'Name must be under 100 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignUp = async (e) => {
    if (e) e.preventDefault();
    setServerError('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const payload = {
        email: email.trim().toLowerCase(),
        password,
        name: name.trim() || undefined,
      };

      const res = await apiRegister(payload);
      
      setIsSuccess(true);
      toast.success(res.message || 'Account created! Awaiting administrator approval.');
    } catch (err) {
      if (err.response && err.response.status === 409) {
        const msg = err.response.data?.message || 'An account with this email already exists.';
        setServerError(msg);
        toast.error(msg);
      } else if (err.response && err.response.data?.message) {
        setServerError(err.response.data.message);
        toast.error(err.response.data.message);
      } else {
        const msg = 'Unable to connect to service. Please check your network and try again.';
        setServerError(msg);
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#F8FAFC', display: 'flex', fontFamily: "'Inter', sans-serif" }}>
      {/* Left Panel - Branding */}
      <div 
        style={{ 
          width: 480, 
          background: 'linear-gradient(145deg, #1E40AF 0%, #1D4ED8 40%, #2563EB 70%, #0891B2 100%)', 
          display: 'flex', 
          flexDirection: 'column', 
          justifyContent: 'center', 
          padding: '60px 56px', 
          position: 'relative', 
          overflow: 'hidden' 
        }}
        className="hidden md:flex"
      >
        <div style={{ position: 'absolute', top: -80, right: -80, width: 320, height: 320, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
        <div style={{ position: 'absolute', bottom: -60, left: -40, width: 240, height: 240, borderRadius: '50%', background: 'rgba(255,255,255,0.04)' }} />
        <div style={{ position: 'relative' }}>
          <div 
            style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 48, cursor: 'pointer' }} 
            onClick={() => navigate('/')}
          >
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Shield size={22} color="#fff" />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 18, color: '#fff', letterSpacing: '-0.3px' }}>Smart Helpdesk</div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', marginTop: 1 }}>Enterprise Portal</div>
            </div>
          </div>
          <h1 style={{ fontSize: 36, fontWeight: 800, color: '#fff', lineHeight: 1.15, marginBottom: 16, letterSpacing: '-1px' }}>
            Request access to your workspace.
          </h1>
          <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.75)', lineHeight: 1.7 }}>
            Submit your registration to join Smart Helpdesk. An administrator will review and approve your account before access is granted.
          </p>

          <div style={{ marginTop: 40, padding: '16px 20px', background: 'rgba(255,255,255,0.1)', borderRadius: 10, border: '1px solid rgba(255,255,255,0.15)' }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#fff', marginBottom: 4 }}>Security Notice</div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.8)', lineHeight: 1.5 }}>
              All new accounts are subject to administrative review. You will receive access upon approval.
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' }}>
        <div style={{ width: '100%', maxWidth: 420 }}>
          
          {isSuccess ? (
            <div style={{ ...s.card, padding: '36px 32px', textAlign: 'center' }}>
              <div style={{ width: 60, height: 60, borderRadius: '50%', background: C.greenLight, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                <CheckCircle2 size={32} color={C.green} />
              </div>
              <h2 style={{ fontSize: 24, fontWeight: 800, color: C.text, marginBottom: 10, letterSpacing: '-0.5px' }}>
                Registration Submitted
              </h2>
              <p style={{ fontSize: 14.5, color: C.textSecondary, lineHeight: 1.6, marginBottom: 24 }}>
                Your account has been created successfully and is now <strong>awaiting administrator approval</strong>.
              </p>
              <div style={{ background: C.surface, borderRadius: 8, padding: '14px 16px', marginBottom: 28, textAlign: 'left', border: `1px solid ${C.border}` }}>
                <div style={{ fontSize: 12.5, color: C.textSecondary, marginBottom: 4 }}>Registered Email:</div>
                <div style={{ fontSize: 14, fontWeight: 600, color: C.text }}>{email}</div>
                <div style={{ fontSize: 12, color: C.amber, marginTop: 8, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 5 }}>
                  <span style={{ width: 7, height: 7, borderRadius: '50%', background: C.amber, display: 'inline-block' }} />
                  Status: Pending Approval
                </div>
              </div>
              <button 
                type="button"
                onClick={() => navigate('/login')}
                style={{ ...s.btnPrimary, width: '100%', justifyContent: 'center', padding: '12px' }}
              >
                Back to Sign In <ArrowRight size={16} />
              </button>
            </div>
          ) : (
            <div>
              <div style={{ marginBottom: 28 }}>
                <h2 style={{ fontSize: 26, fontWeight: 800, color: C.text, marginBottom: 6, letterSpacing: '-0.5px' }}>
                  Create Account
                </h2>
                <p style={{ fontSize: 14, color: C.textSecondary }}>
                  Sign up for an employee account with Smart Helpdesk.
                </p>
              </div>

              {serverError && (
                <div 
                  role="alert"
                  style={{ 
                    background: C.redLight, 
                    border: '1px solid #FECACA', 
                    borderRadius: 8, 
                    padding: '12px 14px', 
                    marginBottom: 20, 
                    display: 'flex', 
                    alignItems: 'flex-start', 
                    gap: 10 
                  }}
                >
                  <AlertCircle size={18} color={C.red} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div style={{ fontSize: 13.5, color: C.red, fontWeight: 500, lineHeight: 1.4 }}>
                    {serverError}
                  </div>
                </div>
              )}

              <form onSubmit={handleSignUp} noValidate>
                {/* Full Name Field (Optional) */}
                <div style={{ marginBottom: 18 }}>
                  <label htmlFor="signup-name" style={s.label}>
                    Full Name <span style={{ color: C.muted, fontWeight: 400 }}>(Optional)</span>
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      id="signup-name"
                      type="text"
                      autoComplete="name"
                      style={{ ...s.input, paddingLeft: 36, borderColor: errors.name ? C.red : C.border }}
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (errors.name) setErrors(prev => ({ ...prev, name: null }));
                      }}
                      placeholder="e.g. John Doe"
                      disabled={loading}
                    />
                    <User size={16} color={C.muted} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                  </div>
                  {errors.name && (
                    <div style={{ color: C.red, fontSize: 12, marginTop: 4 }}>{errors.name}</div>
                  )}
                </div>

                {/* Email Field (Required) */}
                <div style={{ marginBottom: 18 }}>
                  <label htmlFor="signup-email" style={s.label}>
                    Work Email Address <span style={{ color: C.red }}>*</span>
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      id="signup-email"
                      type="email"
                      autoComplete="email"
                      required
                      style={{ ...s.input, paddingLeft: 36, borderColor: errors.email ? C.red : C.border }}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) setErrors(prev => ({ ...prev, email: null }));
                      }}
                      placeholder="name@company.com"
                      disabled={loading}
                      autoFocus
                    />
                    <Mail size={16} color={C.muted} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                  </div>
                  {errors.email && (
                    <div style={{ color: C.red, fontSize: 12, marginTop: 4 }}>{errors.email}</div>
                  )}
                </div>

                {/* Password Field (Required) */}
                <div style={{ marginBottom: 18 }}>
                  <label htmlFor="signup-password" style={s.label}>
                    Password <span style={{ color: C.red }}>*</span>
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      id="signup-password"
                      type="password"
                      autoComplete="new-password"
                      required
                      style={{ ...s.input, paddingLeft: 36, borderColor: errors.password ? C.red : C.border }}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (errors.password) setErrors(prev => ({ ...prev, password: null }));
                      }}
                      placeholder="Minimum 8 characters"
                      disabled={loading}
                    />
                    <Lock size={16} color={C.muted} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                  </div>
                  {errors.password && (
                    <div style={{ color: C.red, fontSize: 12, marginTop: 4 }}>{errors.password}</div>
                  )}
                </div>

                {/* Confirm Password Field (Required) */}
                <div style={{ marginBottom: 24 }}>
                  <label htmlFor="signup-confirm-password" style={s.label}>
                    Confirm Password <span style={{ color: C.red }}>*</span>
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      id="signup-confirm-password"
                      type="password"
                      autoComplete="new-password"
                      required
                      style={{ ...s.input, paddingLeft: 36, borderColor: errors.confirmPassword ? C.red : C.border }}
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        if (errors.confirmPassword) setErrors(prev => ({ ...prev, confirmPassword: null }));
                      }}
                      placeholder="Re-enter password"
                      disabled={loading}
                    />
                    <Lock size={16} color={C.muted} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                  </div>
                  {errors.confirmPassword && (
                    <div style={{ color: C.red, fontSize: 12, marginTop: 4 }}>{errors.confirmPassword}</div>
                  )}
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  style={{ 
                    ...s.btnPrimary, 
                    width: '100%', 
                    justifyContent: 'center', 
                    padding: '12px', 
                    opacity: loading ? 0.7 : 1,
                    minHeight: 44,
                  }}
                >
                  {loading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" /> Creating Account...
                    </>
                  ) : (
                    <>
                      <UserPlus size={16} /> Create Account
                    </>
                  )}
                </button>
              </form>

              {/* Back to Sign In link */}
              <div style={{ marginTop: 24, textAlign: 'center', fontSize: 13.5, color: C.textSecondary }}>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => navigate('/login')}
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
                  Sign In
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
