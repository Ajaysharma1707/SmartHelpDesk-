import React, { useState, useEffect, useCallback } from 'react';
import { 
  UserCheck, Check, X, Clock, Search, RefreshCw, AlertTriangle, 
  Shield, Mail, Calendar, User, CheckCircle2, XCircle, Loader2 
} from 'lucide-react';
import { toast } from 'sonner';
import { getPendingUsers, approveUser, rejectUser } from '../api/authClient';
import { C, s } from '../styles/theme';

export default function PendingUsersScreen({ onUserApproved }) {
  const [pendingUsers, setPendingUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [processingId, setProcessingId] = useState(null);
  const [rejectingUser, setRejectingUser] = useState(null); // User object for rejection modal

  const fetchPending = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    else setLoading(true);

    try {
      const data = await getPendingUsers();
      setPendingUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch pending users:', err);
      toast.error('Failed to load pending user registrations.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchPending();
  }, [fetchPending]);

  const handleApprove = async (user) => {
    setProcessingId(user.id);
    try {
      await approveUser(user.id);
      setPendingUsers((prev) => prev.filter((u) => u.id !== user.id));
      toast.success(`Account for ${user.name || user.email} approved successfully!`);
      if (onUserApproved) onUserApproved(user);
    } catch (err) {
      console.error('Approval failed:', err);
      toast.error(err.response?.data?.message || 'Failed to approve account.');
    } finally {
      setProcessingId(null);
    }
  };

  const handleConfirmReject = async () => {
    if (!rejectingUser) return;
    const user = rejectingUser;
    setProcessingId(user.id);
    try {
      await rejectUser(user.id);
      setPendingUsers((prev) => prev.filter((u) => u.id !== user.id));
      toast.info(`Account for ${user.name || user.email} has been rejected.`);
      setRejectingUser(null);
    } catch (err) {
      console.error('Rejection failed:', err);
      toast.error(err.response?.data?.message || 'Failed to reject account.');
    } finally {
      setProcessingId(null);
    }
  };

  const filtered = pendingUsers.filter((u) => {
    const q = search.toLowerCase();
    return (
      (u.name || '').toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q) ||
      (u.username || '').toLowerCase().includes(q)
    );
  });

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h2 style={{ fontSize: 22, fontWeight: 800, color: C.text, margin: 0, letterSpacing: '-0.4px' }}>
              Pending Registrations
            </h2>
            {pendingUsers.length > 0 && (
              <span style={{ background: C.amberLight, color: '#92400E', fontSize: 12, fontWeight: 700, padding: '2px 9px', borderRadius: 12, border: '1px solid #FDE68A' }}>
                {pendingUsers.length} awaiting review
              </span>
            )}
          </div>
          <div style={{ fontSize: 13.5, color: C.textSecondary, marginTop: 4 }}>
            Review and approve new user signups before they can access the helpdesk platform.
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={() => fetchPending(true)}
            disabled={refreshing || loading}
            style={{ ...s.btnSecondary, padding: '8px 14px', fontSize: 13 }}
            title="Refresh list"
          >
            <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: C.white, border: `1px solid ${C.border}`, borderRadius: 8, padding: '0 12px', flex: 1, maxWidth: 360 }}>
          <Search size={15} color={C.muted} />
          <input
            style={{ background: 'transparent', border: 'none', outline: 'none', fontSize: 13.5, padding: '9px 6px', flex: 1, color: C.text, fontFamily: 'inherit' }}
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2, color: C.muted }}
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      {loading ? (
        <div style={{ ...s.card, padding: 60, textAlign: 'center' }}>
          <Loader2 size={32} className="animate-spin" style={{ margin: '0 auto 16px', color: C.blue }} />
          <div style={{ fontSize: 14.5, fontWeight: 600, color: C.text }}>Loading registration requests...</div>
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ ...s.card, padding: '56px 24px', textAlign: 'center' }}>
          <div style={{ width: 56, height: 56, borderRadius: '50%', background: C.greenLight, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
            <CheckCircle2 size={28} color={C.green} />
          </div>
          <h3 style={{ fontSize: 18, fontWeight: 700, color: C.text, marginBottom: 6 }}>
            {search ? 'No matching registrations found' : 'All Clear! No Pending Registrations'}
          </h3>
          <p style={{ fontSize: 14, color: C.textSecondary, maxWidth: 460, margin: '0 auto', lineHeight: 1.5 }}>
            {search
              ? `No requests match "${search}". Clear your search term to see all requests.`
              : 'There are currently no new account registration requests awaiting administrator approval.'}
          </p>
        </div>
      ) : (
        <div style={{ ...s.card, padding: 0, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: C.surface }}>
                  {['Applicant', 'Email', 'Role', 'Registered', 'Status', 'Actions'].map((h) => (
                    <th
                      key={h}
                      style={{
                        padding: '12px 16px',
                        fontSize: 11.5,
                        fontWeight: 700,
                        color: C.muted,
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em',
                        borderBottom: `1px solid ${C.border}`,
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((u, i) => {
                  const isProcessing = processingId === u.id;
                  const regDate = u.createdAt ? new Date(u.createdAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : 'Recently';

                  return (
                    <tr
                      key={u.id}
                      style={{
                        borderBottom: i < filtered.length - 1 ? `1px solid ${C.border}` : 'none',
                        transition: 'background 0.12s',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = '#F8FAFC')}
                      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                    >
                      {/* Name / User */}
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div
                            style={{
                              width: 36,
                              height: 36,
                              borderRadius: '50%',
                              background: 'linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)',
                              color: '#fff',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 700,
                              fontSize: 13,
                              flexShrink: 0,
                            }}
                          >
                            {(u.name || u.email || 'U').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div style={{ fontSize: 13.5, fontWeight: 600, color: C.text }}>
                              {u.name || u.username || 'Unnamed User'}
                            </div>
                            <div style={{ fontSize: 11.5, color: C.muted }}>
                              ID: #{u.id}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Email */}
                      <td style={{ padding: '14px 16px', fontSize: 13, color: C.textSecondary }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <Mail size={13} color={C.muted} />
                          {u.email}
                        </div>
                      </td>

                      {/* Role */}
                      <td style={{ padding: '14px 16px' }}>
                        <span style={{ fontSize: 12, fontWeight: 600, color: C.blue, background: C.blueLight, padding: '3px 8px', borderRadius: 5 }}>
                          {u.role ? u.role.replace('ROLE_', '') : 'EMPLOYEE'}
                        </span>
                      </td>

                      {/* Registered Date */}
                      <td style={{ padding: '14px 16px', fontSize: 12.5, color: C.textSecondary }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <Calendar size={13} color={C.muted} />
                          {regDate}
                        </div>
                      </td>

                      {/* Status */}
                      <td style={{ padding: '14px 16px' }}>
                        <span
                          style={{
                            fontSize: 12,
                            fontWeight: 600,
                            color: '#92400E',
                            background: C.amberLight,
                            padding: '3px 9px',
                            borderRadius: 6,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 5,
                            border: '1px solid #FDE68A',
                          }}
                        >
                          <Clock size={12} color={C.amber} /> Pending Review
                        </span>
                      </td>

                      {/* Actions */}
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                          <button
                            disabled={isProcessing}
                            onClick={() => handleApprove(u)}
                            style={{
                              background: C.green,
                              color: '#fff',
                              border: 'none',
                              borderRadius: 6,
                              padding: '6px 12px',
                              fontSize: 12.5,
                              fontWeight: 600,
                              cursor: isProcessing ? 'not-allowed' : 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 5,
                              opacity: isProcessing ? 0.6 : 1,
                              transition: 'opacity 0.15s',
                            }}
                          >
                            {isProcessing ? (
                              <Loader2 size={13} className="animate-spin" />
                            ) : (
                              <Check size={13} strokeWidth={2.5} />
                            )}
                            Approve
                          </button>

                          <button
                            disabled={isProcessing}
                            onClick={() => setRejectingUser(u)}
                            style={{
                              background: C.redLight,
                              color: C.red,
                              border: '1px solid #FECACA',
                              borderRadius: 6,
                              padding: '6px 12px',
                              fontSize: 12.5,
                              fontWeight: 600,
                              cursor: isProcessing ? 'not-allowed' : 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 5,
                              opacity: isProcessing ? 0.6 : 1,
                            }}
                          >
                            <X size={13} strokeWidth={2.5} />
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Reject Confirmation Modal Dialog */}
      {rejectingUser && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: 20,
          }}
          onClick={() => setRejectingUser(null)}
        >
          <div
            style={{
              background: C.white,
              borderRadius: 12,
              padding: 28,
              maxWidth: 440,
              width: '100%',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
              border: `1px solid ${C.border}`,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
              <div style={{ width: 42, height: 42, borderRadius: '50%', background: C.redLight, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <AlertTriangle size={22} color={C.red} />
              </div>
              <div>
                <h3 style={{ fontSize: 17, fontWeight: 700, color: C.text, margin: 0 }}>
                  Reject Account Request?
                </h3>
                <div style={{ fontSize: 12.5, color: C.muted }}>This action will deny the user login access</div>
              </div>
            </div>

            <p style={{ fontSize: 13.5, color: C.textSecondary, lineHeight: 1.6, marginBottom: 20 }}>
              Are you sure you want to reject the registration request for{' '}
              <strong>{rejectingUser.name || rejectingUser.email}</strong>? The account status will be set to{' '}
              <span style={{ color: C.red, fontWeight: 600 }}>REJECTED</span> and the user will not be permitted to sign in.
            </p>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button
                type="button"
                onClick={() => setRejectingUser(null)}
                style={{ ...s.btnSecondary, padding: '8px 16px', fontSize: 13 }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReject}
                style={{
                  ...s.btnPrimary,
                  background: C.red,
                  borderColor: C.red,
                  padding: '8px 18px',
                  fontSize: 13,
                }}
              >
                Reject Account
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
