import React, { useState, useEffect } from "react";
import { History, X, Clock, AlertCircle } from "lucide-react";
import { getTicketAssignmentHistory } from "../../api/adminClient";
import { C, s } from "../../styles/theme";

export default function AssignmentHistoryModal({ ticket, onClose }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const ticketId = ticket?.id || ticket?.originalId || "";
  const ticketTitle = ticket?.title || "";

  useEffect(() => {
    if (!ticketId) return;
    setLoading(true);
    setError("");
    getTicketAssignmentHistory(ticketId)
      .then(data => {
        setHistory(Array.isArray(data) ? data : []);
      })
      .catch(err => {
        console.error("Failed to fetch assignment history:", err);
        setError("Unable to load assignment history for this ticket.");
      })
      .finally(() => setLoading(false));
  }, [ticketId]);

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? dateStr : d.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  return (
    <div style={{
      position: "fixed",
      inset: 0,
      background: "rgba(15, 23, 42, 0.55)",
      backdropFilter: "blur(4px)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 9999,
      padding: 16
    }}>
      <div style={{
        background: C.white,
        borderRadius: 14,
        width: "100%",
        maxWidth: 580,
        boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)",
        border: `1px solid ${C.border}`,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        maxHeight: "90vh"
      }}>
        {/* Header */}
        <div style={{
          padding: "16px 20px",
          borderBottom: `1px solid ${C.border}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: C.surface
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 34,
              height: 34,
              borderRadius: 8,
              background: C.blueLight,
              color: C.blue,
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}>
              <History size={18} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: C.text }}>
                Assignment History
              </h3>
              <div style={{ fontSize: 12, color: C.textSecondary, marginTop: 2 }}>
                {ticket?.id?.startsWith?.("TKT-") ? ticket.id : `TKT-${ticketId}`} • {ticketTitle || "Ticket details"}
              </div>
            </div>
          </div>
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
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div style={{ padding: "20px", overflowY: "auto", flex: 1 }}>
          {loading ? (
            <div style={{ padding: 40, textAlign: "center", color: C.textSecondary }}>
              <Clock size={24} style={{ animation: "spin 1s linear infinite", marginBottom: 8, color: C.blue }} />
              <div>Loading assignment trail...</div>
            </div>
          ) : error ? (
            <div style={{
              padding: 16,
              background: C.redLight,
              color: C.red,
              borderRadius: 8,
              fontSize: 13.5,
              display: "flex",
              alignItems: "center",
              gap: 8
            }}>
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          ) : history.length === 0 ? (
            <div style={{
              padding: "40px 20px",
              textAlign: "center",
              color: C.muted,
              background: C.surface,
              borderRadius: 8
            }}>
              <History size={32} style={{ opacity: 0.5, marginBottom: 8 }} />
              <div style={{ fontWeight: 600, color: C.textSecondary, marginBottom: 4 }}>No assignments recorded</div>
              <div style={{ fontSize: 12.5 }}>This ticket has not had any formal assignments logged yet.</div>
            </div>
          ) : (
            <div style={{ position: "relative", paddingLeft: 24 }}>
              {/* Vertical timeline line */}
              <div style={{
                position: "absolute",
                top: 8,
                bottom: 8,
                left: 7,
                width: 2,
                background: C.border
              }} />

              {history.map((item, idx) => {
                const isCurrent = idx === 0 && !item.unassignedAt;
                return (
                  <div key={item.id || idx} style={{ position: "relative", marginBottom: 20 }}>
                    {/* Node Dot */}
                    <div style={{
                      position: "absolute",
                      left: -24,
                      top: 4,
                      width: 16,
                      height: 16,
                      borderRadius: "50%",
                      background: isCurrent ? C.blue : C.white,
                      border: `2px solid ${isCurrent ? C.blue : C.muted}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      zIndex: 1
                    }}>
                      {isCurrent && <div style={{ width: 6, height: 6, borderRadius: "50%", background: C.white }} />}
                    </div>

                    {/* Timeline Item Card */}
                    <div style={{
                      background: isCurrent ? C.blueLight + "30" : C.surface,
                      border: `1px solid ${isCurrent ? C.blueLight : C.border}`,
                      borderRadius: 10,
                      padding: "12px 16px"
                    }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <span style={{ fontWeight: 700, fontSize: 14, color: C.text }}>
                            {item.assigneeName || `User #${item.assignedTo}`}
                          </span>
                          {isCurrent ? (
                            <span style={{
                              fontSize: 11,
                              fontWeight: 700,
                              background: C.greenLight,
                              color: C.green,
                              padding: "2px 6px",
                              borderRadius: 4
                            }}>
                              Current Assignee
                            </span>
                          ) : (
                            <span style={{
                              fontSize: 11,
                              fontWeight: 600,
                              background: C.border,
                              color: C.textSecondary,
                              padding: "2px 6px",
                              borderRadius: 4
                            }}>
                              Previous
                            </span>
                          )}
                        </div>
                        <span style={{ fontSize: 11.5, color: C.muted }}>
                          {formatDate(item.assignedAt)}
                        </span>
                      </div>

                      {/* Reassignment context */}
                      {item.reassignedFrom && (
                        <div style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                          fontSize: 12,
                          color: C.amber,
                          marginBottom: 6,
                          fontWeight: 500
                        }}>
                          <span>Reassigned from: <b>{item.reassignedFrom}</b></span>
                        </div>
                      )}

                      {/* Reason */}
                      {item.reassignmentReason && (
                        <div style={{
                          fontSize: 12.5,
                          color: C.textSecondary,
                          background: C.white,
                          padding: "6px 10px",
                          borderRadius: 6,
                          borderLeft: `3px solid ${C.blue}`,
                          marginBottom: 6,
                          fontStyle: "italic"
                        }}>
                          "{item.reassignmentReason}"
                        </div>
                      )}

                      {/* Assigned By & Unassigned timestamp */}
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 11.5, color: C.muted, marginTop: 4 }}>
                        <span>Assigned by: <strong style={{ color: C.textSecondary }}>{item.assignedBy || "Administrator"}</strong></span>
                        {item.unassignedAt && (
                          <span>Unassigned: {formatDate(item.unassignedAt)}</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{
          padding: "12px 20px",
          borderTop: `1px solid ${C.border}`,
          background: C.surface,
          display: "flex",
          justifyContent: "flex-end"
        }}>
          <button
            onClick={onClose}
            style={s.btnSecondary}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
