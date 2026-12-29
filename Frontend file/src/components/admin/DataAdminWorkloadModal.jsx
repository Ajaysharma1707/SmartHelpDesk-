import React, { useState, useEffect } from "react";
import { 
  X, User, Clock, CheckCircle2, AlertCircle, AlertTriangle, 
  Briefcase, Activity, RefreshCw, ChevronRight, UserMinus, 
  UserCheck, ExternalLink, Shield
} from "lucide-react";
import { getDataAdministratorWorkload, adminUnassignTicket } from "../../api/adminClient";
import { C, s } from "../../styles/theme";
import { toast } from "sonner";
import AssignmentHistoryModal from "./AssignmentHistoryModal";

export default function DataAdminWorkloadModal({ 
  adminUser, 
  onClose, 
  onTicketUpdated, 
  onReassignTicket 
}) {
  const [workload, setWorkload] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedTicketForHistory, setSelectedTicketForHistory] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchWorkload = () => {
    if (!adminUser?.id) return;
    setLoading(true);
    getDataAdministratorWorkload(adminUser.id)
      .then(data => {
        setWorkload(data);
      })
      .catch(err => {
        console.error("Failed to load workload:", err);
        toast.error("Failed to load workload data for this user.");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchWorkload();
  }, [adminUser?.id]);

  const handleUnassign = async (ticket) => {
    const ticketId = ticket.id;
    if (!window.confirm(`Are you sure you want to unassign ${ticket.title || `Ticket #${ticketId}`} from ${adminUser.name || adminUser.username}?`)) {
      return;
    }
    setActionLoading(true);
    try {
      await adminUnassignTicket(ticketId, "Unassigned from workload view");
      toast.success(`Ticket #${ticketId} unassigned.`);
      fetchWorkload();
      if (onTicketUpdated) onTicketUpdated();
    } catch (err) {
      console.error("Failed to unassign:", err);
      toast.error("Failed to unassign ticket.");
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch ((status || "").toUpperCase()) {
      case "ACTIVE":
        return {
          bg: C.greenLight,
          color: C.green,
          label: "● Active",
          desc: "Active in the last 5 minutes"
        };
      case "IDLE":
        return {
          bg: C.amberLight,
          color: C.amber,
          label: "● Idle*",
          desc: "Idle based on system activity (5–15m)"
        };
      default:
        return {
          bg: C.surface,
          color: C.textSecondary,
          label: "○ Offline",
          desc: "No activity recorded for 15+ minutes"
        };
    }
  };

  const getPriorityStyle = (priority) => {
    switch ((priority || "").toLowerCase()) {
      case "urgent":
      case "high":
        return { bg: C.redLight, color: C.red };
      case "medium":
        return { bg: C.amberLight, color: C.amber };
      default:
        return { bg: C.blueLight, color: C.blue };
    }
  };

  const statusBadge = getStatusBadge(workload?.activityStatus || adminUser?.activityStatus);

  return (
    <>
      <div style={{
        position: "fixed",
        inset: 0,
        background: "rgba(15, 23, 42, 0.55)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9990,
        padding: 16
      }}>
        <div style={{
          background: C.white,
          borderRadius: 14,
          width: "100%",
          maxWidth: 780,
          boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)",
          border: `1px solid ${C.border}`,
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          maxHeight: "90vh"
        }}>
          {/* Header */}
          <div style={{
            padding: "18px 24px",
            borderBottom: `1px solid ${C.border}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: C.surface
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{
                width: 44,
                height: 44,
                borderRadius: 10,
                background: C.blueLight,
                color: C.blue,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
                fontSize: 16
              }}>
                {(adminUser?.name || adminUser?.username || "DA")[0].toUpperCase()}
              </div>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: C.text }}>
                    {adminUser?.name || adminUser?.username}
                  </h3>
                  <span style={{
                    fontSize: 11.5,
                    fontWeight: 700,
                    background: statusBadge.bg,
                    color: statusBadge.color,
                    padding: "3px 8px",
                    borderRadius: 6
                  }}>
                    {statusBadge.label}
                  </span>
                </div>
                <div style={{ fontSize: 12.5, color: C.textSecondary, marginTop: 2 }}>
                  {adminUser?.email} • {adminUser?.department || "Support Operations"}
                </div>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <button
                onClick={fetchWorkload}
                title="Refresh Workload"
                style={{
                  background: C.white,
                  border: `1px solid ${C.border}`,
                  padding: 8,
                  borderRadius: 8,
                  cursor: "pointer",
                  color: C.textSecondary,
                  display: "flex",
                  alignItems: "center"
                }}
              >
                <RefreshCw size={15} className={loading ? "spin" : ""} />
              </button>
              <button
                onClick={onClose}
                style={{
                  background: "transparent",
                  border: "none",
                  color: C.muted,
                  cursor: "pointer",
                  padding: 6,
                  borderRadius: 6,
                  display: "flex",
                  alignItems: "center"
                }}
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Body */}
          <div style={{ padding: 24, overflowY: "auto", flex: 1 }}>
            {/* Enterprise Idle Disclaimer Banner */}
            <div style={{
              background: "#FFFBEB",
              border: "1px solid #FDE68A",
              borderRadius: 8,
              padding: "10px 14px",
              marginBottom: 20,
              display: "flex",
              alignItems: "flex-start",
              gap: 10
            }}>
              <AlertCircle size={16} color="#D97706" style={{ marginTop: 2, flexShrink: 0 }} />
              <div style={{ fontSize: 12, color: "#92400E", lineHeight: 1.4 }}>
                <strong>System Activity Notice:</strong> Activity status is determined automatically by system interaction timestamps. Idle status indicates no recorded user action within 5–15 minutes and should not be used as an isolated measure of employee engagement.
              </div>
            </div>

            {loading ? (
              <div style={{ padding: 60, textAlign: "center", color: C.textSecondary }}>
                <Clock size={28} style={{ animation: "spin 1s linear infinite", marginBottom: 12, color: C.blue }} />
                <div style={{ fontWeight: 600 }}>Loading workload and assigned tickets...</div>
              </div>
            ) : (() => {
              const ticketsList = workload?.tickets || workload?.assignedTickets || [];
              const assignedCount = ticketsList.length || workload?.assignedTickets || workload?.assignedCount || 0;
              const openCount = ticketsList.filter(t => (t.status || "").toLowerCase() === "open").length || workload?.openTickets || workload?.openCount || 0;
              const inProgressCount = ticketsList.filter(t => (t.status || "").toLowerCase().includes("progress")).length || workload?.inProgressTickets || workload?.inProgressCount || 0;
              const resolvedCount = ticketsList.filter(t => (t.status || "").toLowerCase().includes("resolv") || (t.status || "").toLowerCase().includes("close")).length || workload?.resolvedTickets || workload?.resolvedCount || 0;
              const lastActiveFormatted = workload?.lastActive ? new Date(workload.lastActive).toLocaleString() : (workload?.lastActiveFormatted || "Never");

              return (
                <>
                  {/* Metric Summary Cards */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12, marginBottom: 24 }}>
                    <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: 12, textAlign: "center" }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: C.muted, textTransform: "uppercase" }}>Total Assigned</div>
                      <div style={{ fontSize: 22, fontWeight: 800, color: C.text, marginTop: 4 }}>{assignedCount}</div>
                    </div>
                    <div style={{ background: C.blueLight + "30", border: `1px solid ${C.blueLight}`, borderRadius: 10, padding: 12, textAlign: "center" }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: C.blue, textTransform: "uppercase" }}>Open</div>
                      <div style={{ fontSize: 22, fontWeight: 800, color: C.blue, marginTop: 4 }}>{openCount}</div>
                    </div>
                    <div style={{ background: C.amberLight + "30", border: `1px solid ${C.amberLight}`, borderRadius: 10, padding: 12, textAlign: "center" }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: C.amber, textTransform: "uppercase" }}>In Progress</div>
                      <div style={{ fontSize: 22, fontWeight: 800, color: C.amber, marginTop: 4 }}>{inProgressCount}</div>
                    </div>
                    <div style={{ background: C.greenLight + "30", border: `1px solid ${C.greenLight}`, borderRadius: 10, padding: 12, textAlign: "center" }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: C.green, textTransform: "uppercase" }}>Resolved</div>
                      <div style={{ fontSize: 22, fontWeight: 800, color: C.green, marginTop: 4 }}>{resolvedCount}</div>
                    </div>
                    <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: 12, textAlign: "center" }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: C.muted, textTransform: "uppercase" }}>Last Active</div>
                      <div style={{ fontSize: 12, fontWeight: 600, color: C.text, marginTop: 8 }}>
                        {lastActiveFormatted}
                      </div>
                    </div>
                  </div>

                  {/* Assigned Tickets Table */}
                  <div style={{ marginBottom: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <h4 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: C.text }}>
                      Assigned Tickets ({ticketsList.length})
                    </h4>
                  </div>

                  {ticketsList.length === 0 ? (
                    <div style={{
                      padding: 36,
                      textAlign: "center",
                      color: C.muted,
                      background: C.surface,
                      borderRadius: 10,
                      border: `1px solid ${C.border}`
                    }}>
                      <CheckCircle2 size={32} color={C.green} style={{ marginBottom: 8, opacity: 0.8 }} />
                      <div style={{ fontWeight: 600, color: C.textSecondary }}>No Active Tickets Assigned</div>
                      <div style={{ fontSize: 12.5, marginTop: 4 }}>This Data Administrator currently has 0 tickets in their queue.</div>
                    </div>
                  ) : (
                    <div style={{
                      border: `1px solid ${C.border}`,
                      borderRadius: 10,
                      overflow: "hidden"
                    }}>
                      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                        <thead>
                          <tr style={{ background: C.surface, borderBottom: `1px solid ${C.border}`, textAlign: "left", color: C.muted, fontSize: 11.5, textTransform: "uppercase" }}>
                            <th style={{ padding: "10px 14px" }}>Ticket ID</th>
                            <th style={{ padding: "10px 14px" }}>Title</th>
                            <th style={{ padding: "10px 14px" }}>Priority</th>
                            <th style={{ padding: "10px 14px" }}>Status</th>
                            <th style={{ padding: "10px 14px", textAlign: "right" }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {ticketsList.map((t, idx) => {
                            const prio = getPriorityStyle(t.priority);
                            return (
                              <tr key={t.id} style={{
                                borderBottom: idx < ticketsList.length - 1 ? `1px solid ${C.border}` : "none",
                                background: idx % 2 === 0 ? C.white : C.surface + "40"
                              }}>
                                <td style={{ padding: "12px 14px", fontWeight: 700, color: C.blue }}>
                                  TKT-{t.id}
                                </td>
                                <td style={{ padding: "12px 14px", maxWidth: 220 }}>
                                  <div style={{ fontWeight: 600, color: C.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                    {t.title}
                                  </div>
                                  <div style={{ fontSize: 11.5, color: C.muted }}>
                                    Requester: {t.employee || "User"}
                                  </div>
                                </td>
                                <td style={{ padding: "12px 14px" }}>
                                  <span style={{
                                    fontSize: 11,
                                    fontWeight: 700,
                                    background: prio.bg,
                                    color: prio.color,
                                    padding: "2px 7px",
                                    borderRadius: 4
                                  }}>
                                    {t.priority || "Normal"}
                                  </span>
                                </td>
                                <td style={{ padding: "12px 14px" }}>
                                  <span style={{
                                    fontSize: 11,
                                    fontWeight: 600,
                                    background: ((t.status || "").toUpperCase() === "RESOLVED" || (t.status || "").toUpperCase() === "CLOSED") ? C.greenLight : C.amberLight,
                                    color: ((t.status || "").toUpperCase() === "RESOLVED" || (t.status || "").toUpperCase() === "CLOSED") ? C.green : C.amber,
                                    padding: "2px 7px",
                                    borderRadius: 4
                                  }}>
                                    {t.status || "OPEN"}
                                  </span>
                                </td>
                                <td style={{ padding: "12px 14px", textAlign: "right" }}>
                                  <div style={{ display: "inline-flex", gap: 6 }}>
                                    <button
                                      onClick={() => setSelectedTicketForHistory(t)}
                                      title="View Assignment History"
                                      style={{
                                        background: C.white,
                                        border: `1px solid ${C.border}`,
                                        borderRadius: 6,
                                        padding: "4px 8px",
                                        fontSize: 11.5,
                                        cursor: "pointer",
                                        color: C.textSecondary
                                      }}
                                    >
                                      History
                                    </button>
                                    {onReassignTicket && (
                                      <button
                                        onClick={() => {
                                          onClose();
                                          onReassignTicket(t);
                                        }}
                                        style={{
                                          background: C.blueLight,
                                          color: C.blue,
                                          border: "none",
                                          borderRadius: 6,
                                          padding: "4px 8px",
                                          fontSize: 11.5,
                                          fontWeight: 600,
                                          cursor: "pointer"
                                        }}
                                      >
                                        Reassign
                                      </button>
                                    )}
                                    <button
                                      onClick={() => handleUnassign(t)}
                                      disabled={actionLoading}
                                      style={{
                                        background: C.redLight,
                                        color: C.red,
                                        border: "none",
                                        borderRadius: 6,
                                        padding: "4px 8px",
                                        fontSize: 11.5,
                                        fontWeight: 600,
                                        cursor: "pointer"
                                      }}
                                    >
                                      Unassign
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </>
              );
            })()}
          </div>

          {/* Footer */}
          <div style={{
            padding: "14px 24px",
            borderTop: `1px solid ${C.border}`,
            background: C.surface,
            display: "flex",
            justifyContent: "flex-end"
          }}>
            <button onClick={onClose} style={s.btnSecondary}>
              Close
            </button>
          </div>
        </div>
      </div>

      {selectedTicketForHistory && (
        <AssignmentHistoryModal
          ticket={selectedTicketForHistory}
          onClose={() => setSelectedTicketForHistory(null)}
        />
      )}
    </>
  );
}
