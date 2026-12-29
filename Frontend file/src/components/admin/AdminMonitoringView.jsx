import React, { useState, useEffect, useCallback } from "react";
import { 
  Users, UserCheck, Shield, Clock, AlertTriangle, AlertCircle, 
  CheckCircle2, Inbox, ClipboardList, RefreshCw, Search, Filter, 
  ArrowRight, Activity, Eye, History, UserMinus, UserPlus, 
  ChevronRight, BarChart2, Check, ExternalLink, HelpCircle
} from "lucide-react";
import { 
  getAdminDashboard, getDataAdministrators, getAdminActivity, 
  getUnassignedTickets, adminAssignTicket, adminReassignTicket, adminUnassignTicket 
} from "../../api/adminClient";
import { getAuditLogs } from "../../api/rbacClient";
import { C, s } from "../../styles/theme";
import { toast } from "sonner";
import AssignmentHistoryModal from "./AssignmentHistoryModal";
import DataAdminWorkloadModal from "./DataAdminWorkloadModal";

export default function AdminMonitoringView({ onNavigate, allTickets = [] }) {
  // Main view tabs: "workload" | "queue" | "activity" | "audit"
  const [activeTab, setActiveTab] = useState("workload");
  const [dashboardData, setDashboardData] = useState(null);
  const [dataAdmins, setDataAdmins] = useState([]);
  const [unassignedTickets, setUnassignedTickets] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Filter states
  const [adminSearch, setAdminSearch] = useState("");
  const [adminStatusFilter, setAdminStatusFilter] = useState("ALL");
  const [queueSearch, setQueueSearch] = useState("");
  const [queueFilter, setQueueFilter] = useState("ALL"); // ALL | UNASSIGNED | ASSIGNED
  const [activitySearch, setActivitySearch] = useState("");

  // Modals state
  const [selectedAdminForWorkload, setSelectedAdminForWorkload] = useState(null);
  const [selectedTicketForHistory, setSelectedTicketForHistory] = useState(null);
  const [assigningTicket, setAssigningTicket] = useState(null); // ticket being assigned
  const [assigneeId, setAssigneeId] = useState("");
  const [reassignReason, setReassignReason] = useState("");
  const [assignLoading, setAssignLoading] = useState(false);

  // Fetch all monitoring data
  const loadData = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    else setRefreshing(true);

    try {
      const [dash, admins, unassigned, activity, audits] = await Promise.all([
        getAdminDashboard().catch(e => { console.error("Dash err", e); return null; }),
        getDataAdministrators().catch(e => { console.error("Admins err", e); return []; }),
        getUnassignedTickets().catch(e => { console.error("Unassigned err", e); return []; }),
        getAdminActivity().catch(e => { console.error("Activity err", e); return []; }),
        getAuditLogs().catch(e => { console.error("Audit err", e); return []; })
      ]);

      if (dash) setDashboardData(dash);
      if (admins) setDataAdmins(Array.isArray(admins) ? admins : []);
      if (unassigned) setUnassignedTickets(Array.isArray(unassigned) ? unassigned : []);
      if (activity) setActivityLogs(Array.isArray(activity) ? activity : []);
      if (audits) setAuditLogs(Array.isArray(audits) ? audits : []);
    } catch (err) {
      console.error("Failed to load admin monitoring data:", err);
      toast.error("Failed to refresh monitoring metrics.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    // Auto-refresh metrics every 45 seconds
    const timer = setInterval(() => {
      loadData(true);
    }, 45000);
    return () => clearInterval(timer);
  }, [loadData]);

  // Compute metrics if dashboardData is partially populated
  const totalDataAdmins = dashboardData?.totalDataAdmins ?? dataAdmins.length;
  const activeDataAdmins = dashboardData?.activeDataAdmins ?? dataAdmins.filter(a => a.activityStatus === "ACTIVE").length;
  const idleDataAdmins = dashboardData?.idleDataAdmins ?? dataAdmins.filter(a => a.activityStatus === "IDLE").length;
  const offlineDataAdmins = dashboardData?.offlineDataAdmins ?? dataAdmins.filter(a => a.activityStatus === "OFFLINE").length;
  
  const totalTickets = dashboardData?.totalTickets ?? allTickets.length;
  const unassignedCount = dashboardData?.unassignedTickets ?? unassignedTickets.length;
  const assignedCount = dashboardData?.assignedTickets ?? (totalTickets - unassignedCount);
  const openCount = dashboardData?.openTickets ?? allTickets.filter(t => t.status === "OPEN" || t.status === "IN_PROGRESS").length;
  const resolvedCount = dashboardData?.resolvedTickets ?? allTickets.filter(t => t.status === "RESOLVED" || t.status === "CLOSED").length;

  // Handle ticket assignment / reassignment
  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!assigningTicket || !assigneeId) {
      toast.warning("Please select a Data Administrator to assign.");
      return;
    }

    setAssignLoading(true);
    const isReassign = assigningTicket.agent && assigningTicket.agent !== "Unassigned";
    const ticketDbId = assigningTicket.originalId || assigningTicket.id;

    try {
      if (isReassign) {
        await adminReassignTicket(ticketDbId, assigneeId, reassignReason);
        toast.success(`Ticket #${ticketDbId} reassigned successfully.`);
      } else {
        await adminAssignTicket(ticketDbId, assigneeId, reassignReason);
        toast.success(`Ticket #${ticketDbId} assigned successfully.`);
      }
      setAssigningTicket(null);
      setAssigneeId("");
      setReassignReason("");
      loadData(true);
    } catch (err) {
      console.error("Assignment failed:", err);
      const msg = err?.response?.data?.message || err?.response?.data || "Failed to process assignment.";
      toast.error(typeof msg === "string" ? msg : JSON.stringify(msg));
    } finally {
      setAssignLoading(false);
    }
  };

  const handleUnassignTicket = async (ticket) => {
    const ticketId = ticket.originalId || ticket.id;
    if (!window.confirm(`Are you sure you want to unassign Ticket #${ticketId}?`)) return;

    try {
      await adminUnassignTicket(ticketId, "Unassigned by Administrator");
      toast.success(`Ticket #${ticketId} unassigned.`);
      loadData(true);
    } catch (err) {
      console.error("Unassign error:", err);
      toast.error("Failed to unassign ticket.");
    }
  };

  const getStatusPill = (status) => {
    switch ((status || "").toUpperCase()) {
      case "ACTIVE":
        return {
          bg: C.greenLight,
          color: C.green,
          label: "● Active",
          title: "Interacted with system within last 5 minutes"
        };
      case "IDLE":
        return {
          bg: C.amberLight,
          color: C.amber,
          label: "● Idle*",
          title: "Idle based on system activity (no actions for 5–15 minutes)"
        };
      default:
        return {
          bg: C.surface,
          color: C.textSecondary,
          label: "○ Offline",
          title: "No recorded activity for over 15 minutes"
        };
    }
  };

  // Filtered data admins
  const filteredAdmins = dataAdmins.filter(admin => {
    const status = admin.presenceStatus || admin.activityStatus || "OFFLINE";
    const matchesSearch = !adminSearch.trim() || 
      (admin.name && admin.name.toLowerCase().includes(adminSearch.toLowerCase())) ||
      (admin.email && admin.email.toLowerCase().includes(adminSearch.toLowerCase())) ||
      (admin.username && admin.username.toLowerCase().includes(adminSearch.toLowerCase()));

    const matchesStatus = adminStatusFilter === "ALL" || status === adminStatusFilter;
    return matchesSearch && matchesStatus;
  });

  // Filtered queue tickets
  const filteredQueueTickets = allTickets.filter(ticket => {
    const isUnassigned = !ticket.agent || ticket.agent === "Unassigned";
    if (queueFilter === "UNASSIGNED" && !isUnassigned) return false;
    if (queueFilter === "ASSIGNED" && isUnassigned) return false;

    if (!queueSearch.trim()) return true;
    const q = queueSearch.toLowerCase();
    return (
      (ticket.id && String(ticket.id).toLowerCase().includes(q)) ||
      (ticket.title && ticket.title.toLowerCase().includes(q)) ||
      (ticket.employee && ticket.employee.toLowerCase().includes(q)) ||
      (ticket.agent && ticket.agent.toLowerCase().includes(q))
    );
  });

  return (
    <div>
      {/* Top Header */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        flexWrap: "wrap",
        gap: 16,
        marginBottom: 24
      }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <h2 style={{ fontSize: 24, fontWeight: 800, color: C.text, margin: 0, letterSpacing: "-0.5px" }}>
              Admin Management & Monitoring
            </h2>
            <span style={{
              fontSize: 12,
              fontWeight: 700,
              background: C.blueLight,
              color: C.blue,
              padding: "3px 10px",
              borderRadius: 6
            }}>
              Real-time
            </span>
          </div>
          <div style={{ fontSize: 13.5, color: C.textSecondary, marginTop: 4 }}>
            Monitor Data Administrator presence, track workload distribution, and manage ticket assignments.
          </div>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button
            onClick={() => loadData(true)}
            style={{
              ...s.btnSecondary,
              display: "flex",
              alignItems: "center",
              gap: 6
            }}
            disabled={refreshing}
          >
            <RefreshCw size={14} className={refreshing ? "spin" : ""} />
            <span>{refreshing ? "Refreshing..." : "Refresh"}</span>
          </button>

          {unassignedCount > 0 && (
            <button
              onClick={() => {
                setActiveTab("queue");
                setQueueFilter("UNASSIGNED");
              }}
              style={{
                ...s.btnPrimary,
                background: C.amber,
                display: "flex",
                alignItems: "center",
                gap: 6
              }}
            >
              <Inbox size={15} />
              <span>Review Unassigned ({unassignedCount})</span>
            </button>
          )}
        </div>
      </div>

      {/* 8 Required KPI Cards */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(135px, 1fr))",
        gap: 14,
        marginBottom: 20
      }}>
        {/* 1. Total Data Admins */}
        <div style={{ ...s.card, padding: "14px 16px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: C.muted, textTransform: "uppercase" }}>Total Admins</span>
            <Users size={16} color={C.blue} />
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: C.text }}>{totalDataAdmins}</div>
          <div style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>Data Administrators</div>
        </div>

        {/* 2. Active Data Admins */}
        <div style={{ ...s.card, padding: "14px 16px", borderLeft: `3px solid ${C.green}` }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: C.green, textTransform: "uppercase" }}>Active</span>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: C.green }} />
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: C.green }}>{activeDataAdmins}</div>
          <div style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>&lt; 5m activity</div>
        </div>

        {/* 3. Idle Data Admins */}
        <div style={{ ...s.card, padding: "14px 16px", borderLeft: `3px solid ${C.amber}` }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: C.amber, textTransform: "uppercase" }}>Idle*</span>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: C.amber }} />
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: C.amber }}>{idleDataAdmins}</div>
          <div style={{ fontSize: 11, color: C.muted, marginTop: 4 }} title="Idle based on system activity (5–15m)">5–15m inactive</div>
        </div>

        {/* 4. Offline Data Admins */}
        <div style={{ ...s.card, padding: "14px 16px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: C.muted, textTransform: "uppercase" }}>Offline</span>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: C.muted }} />
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: C.textSecondary }}>{offlineDataAdmins}</div>
          <div style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>&gt; 15m inactive</div>
        </div>

        {/* 5. Unassigned Tickets */}
        <div style={{ 
          ...s.card, 
          padding: "14px 16px", 
          background: unassignedCount > 0 ? C.redLight + "40" : C.card,
          borderLeft: `3px solid ${unassignedCount > 0 ? C.red : C.border}`
        }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: unassignedCount > 0 ? C.red : C.muted, textTransform: "uppercase" }}>Unassigned</span>
            <Inbox size={16} color={unassignedCount > 0 ? C.red : C.muted} />
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: unassignedCount > 0 ? C.red : C.text }}>{unassignedCount}</div>
          <div style={{ fontSize: 11, color: unassignedCount > 0 ? C.red : C.muted, marginTop: 4 }}>Needs Assignee</div>
        </div>

        {/* 6. Assigned Tickets */}
        <div style={{ ...s.card, padding: "14px 16px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: C.muted, textTransform: "uppercase" }}>Assigned</span>
            <ClipboardList size={16} color={C.blue} />
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: C.blue }}>{assignedCount}</div>
          <div style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>In Queue</div>
        </div>

        {/* 7. Open Tickets */}
        <div style={{ ...s.card, padding: "14px 16px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: C.muted, textTransform: "uppercase" }}>Open</span>
            <Clock size={16} color={C.cyan} />
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: C.text }}>{openCount}</div>
          <div style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>Active Work</div>
        </div>

        {/* 8. Resolved Tickets */}
        <div style={{ ...s.card, padding: "14px 16px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: C.muted, textTransform: "uppercase" }}>Resolved</span>
            <CheckCircle2 size={16} color={C.green} />
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: C.green }}>{resolvedCount}</div>
          <div style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>Completed</div>
        </div>
      </div>

      {/* Mandatory Idle Activity Disclaimer */}
      <div style={{
        background: "#FFFBEB",
        border: "1px solid #FDE68A",
        borderRadius: 8,
        padding: "10px 14px",
        marginBottom: 24,
        display: "flex",
        alignItems: "center",
        gap: 10
      }}>
        <AlertCircle size={16} color="#D97706" style={{ flexShrink: 0 }} />
        <div style={{ fontSize: 12.5, color: "#92400E" }}>
          <strong>System Activity Notice:</strong> Idle status is based on system activity (no recorded actions for 5+ minutes). It does not necessarily indicate absence from work.
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div style={{
        display: "flex",
        gap: 8,
        borderBottom: `1px solid ${C.border}`,
        marginBottom: 20
      }}>
        <button
          onClick={() => setActiveTab("workload")}
          style={{
            background: "none",
            border: "none",
            borderBottom: `2px solid ${activeTab === "workload" ? C.blue : "transparent"}`,
            padding: "10px 16px",
            fontSize: 14,
            fontWeight: activeTab === "workload" ? 700 : 500,
            color: activeTab === "workload" ? C.blue : C.textSecondary,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 6
          }}
        >
          <Users size={16} />
          <span>Data Administrators & Workload</span>
          <span style={{
            fontSize: 11,
            background: C.surface,
            color: C.textSecondary,
            padding: "1px 6px",
            borderRadius: 10
          }}>
            {dataAdmins.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab("queue")}
          style={{
            background: "none",
            border: "none",
            borderBottom: `2px solid ${activeTab === "queue" ? C.blue : "transparent"}`,
            padding: "10px 16px",
            fontSize: 14,
            fontWeight: activeTab === "queue" ? 700 : 500,
            color: activeTab === "queue" ? C.blue : C.textSecondary,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 6
          }}
        >
          <Inbox size={16} />
          <span>Ticket Assignment Queue</span>
          {unassignedCount > 0 && (
            <span style={{
              fontSize: 11,
              background: C.red,
              color: C.white,
              padding: "1px 6px",
              borderRadius: 10,
              fontWeight: 700
            }}>
              {unassignedCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab("activity")}
          style={{
            background: "none",
            border: "none",
            borderBottom: `2px solid ${activeTab === "activity" ? C.blue : "transparent"}`,
            padding: "10px 16px",
            fontSize: 14,
            fontWeight: activeTab === "activity" ? 700 : 500,
            color: activeTab === "activity" ? C.blue : C.textSecondary,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 6
          }}
        >
          <Activity size={16} />
          <span>Live Activity Stream</span>
        </button>

        <button
          onClick={() => setActiveTab("audit")}
          style={{
            background: "none",
            border: "none",
            borderBottom: `2px solid ${activeTab === "audit" ? C.blue : "transparent"}`,
            padding: "10px 16px",
            fontSize: 14,
            fontWeight: activeTab === "audit" ? 700 : 500,
            color: activeTab === "audit" ? C.blue : C.textSecondary,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 6
          }}
        >
          <Shield size={16} />
          <span>Audit Logs</span>
        </button>
      </div>

      {/* ─── TAB 1: WORKLOAD & PRESENCE ─────────────────────────────────────── */}
      {activeTab === "workload" && (
        <div>
          {/* Controls bar */}
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
            marginBottom: 16
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, background: C.white, border: `1px solid ${C.border}`, borderRadius: 8, padding: "0 12px", width: 280 }}>
              <Search size={14} color={C.muted} />
              <input
                style={{ background: "transparent", border: "none", outline: "none", fontSize: 13, padding: "8px 0", width: "100%" }}
                placeholder="Search administrators..."
                value={adminSearch}
                onChange={e => setAdminSearch(e.target.value)}
              />
            </div>

            <div style={{ display: "flex", gap: 6 }}>
              {[
                { id: "ALL", label: "All Status" },
                { id: "ACTIVE", label: "Active" },
                { id: "IDLE", label: "Idle" },
                { id: "OFFLINE", label: "Offline" }
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setAdminStatusFilter(f.id)}
                  style={{
                    background: adminStatusFilter === f.id ? C.blueLight : C.white,
                    color: adminStatusFilter === f.id ? C.blue : C.textSecondary,
                    border: `1px solid ${adminStatusFilter === f.id ? C.blue : C.border}`,
                    borderRadius: 6,
                    padding: "6px 12px",
                    fontSize: 12.5,
                    fontWeight: adminStatusFilter === f.id ? 700 : 500,
                    cursor: "pointer"
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Workload Table */}
          <div style={{ ...s.card, overflow: "hidden" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ background: C.surface, borderBottom: `1px solid ${C.border}`, textAlign: "left", color: C.muted, fontSize: 11.5, textTransform: "uppercase" }}>
                  <th style={{ padding: "12px 16px" }}>Data Administrator</th>
                  <th style={{ padding: "12px 16px" }}>Role</th>
                  <th style={{ padding: "12px 16px" }}>Activity Status</th>
                  <th style={{ padding: "12px 16px" }}>Last Active</th>
                  <th style={{ padding: "12px 16px" }}>Assigned</th>
                  <th style={{ padding: "12px 16px" }}>Open / In Progress</th>
                  <th style={{ padding: "12px 16px" }}>Capacity / Load</th>
                  <th style={{ padding: "12px 16px", textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAdmins.length === 0 ? (
                  <tr>
                    <td colSpan={8} style={{ padding: 40, textAlign: "center", color: C.muted }}>
                      No Data Administrators match your filter.
                    </td>
                  </tr>
                ) : (
                  filteredAdmins.map((admin, idx) => {
                    const pill = getStatusPill(admin.presenceStatus || admin.activityStatus);
                    const assigned = admin.assignedTickets ?? admin.assignedTicketsCount ?? 0;
                    const open = admin.openTickets ?? admin.openTicketsCount ?? 0;
                    const inProgress = admin.inProgressTickets ?? admin.inProgressTicketsCount ?? 0;
                    const resolved = admin.resolvedTickets ?? admin.resolvedTicketsCount ?? 0;
                    const lastActive = admin.lastActive ? new Date(admin.lastActive).toLocaleString() : (admin.lastActiveFormatted || "Never");
                    // Max capacity visual: 10 tickets
                    const loadPercent = Math.min(100, Math.round((assigned / 10) * 100));

                    return (
                      <tr
                        key={admin.id}
                        style={{
                          borderBottom: idx < filteredAdmins.length - 1 ? `1px solid ${C.border}` : "none",
                          background: idx % 2 === 0 ? C.white : C.surface + "30"
                        }}
                      >
                        <td style={{ padding: "12px 16px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <div style={{
                              width: 34,
                              height: 34,
                              borderRadius: "50%",
                              background: C.blueLight,
                              color: C.blue,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontWeight: 700,
                              fontSize: 13
                            }}>
                              {(admin.name || admin.username || "U")[0].toUpperCase()}
                            </div>
                            <div>
                              <div style={{ fontWeight: 600, color: C.text }}>{admin.name || admin.username}</div>
                              <div style={{ fontSize: 11.5, color: C.muted }}>{admin.email}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: "12px 16px" }}>
                          <span style={{
                            fontSize: 11.5,
                            fontWeight: 600,
                            background: C.blueLight,
                            color: C.blue,
                            padding: "3px 8px",
                            borderRadius: 4
                          }}>
                            {admin.role === "ROLE_SUPPORT_AGENT" ? "Data Administrator" : (admin.role || "Data Administrator")}
                          </span>
                        </td>
                        <td style={{ padding: "12px 16px" }}>
                          <span
                            title={pill.title}
                            style={{
                              fontSize: 11.5,
                              fontWeight: 700,
                              background: pill.bg,
                              color: pill.color,
                              padding: "3px 8px",
                              borderRadius: 4,
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 4
                            }}
                          >
                            {pill.label}
                          </span>
                        </td>
                        <td style={{ padding: "12px 16px", color: C.textSecondary, fontSize: 12 }}>
                          {lastActive}
                        </td>
                        <td style={{ padding: "12px 16px", fontWeight: 700, color: C.text }}>
                          {assigned}
                        </td>
                        <td style={{ padding: "12px 16px", fontSize: 12.5 }}>
                          <span style={{ color: C.blue, fontWeight: 600 }}>{open}</span> / <span style={{ color: C.amber, fontWeight: 600 }}>{inProgress}</span>
                        </td>
                        <td style={{ padding: "12px 16px", minWidth: 120 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <div style={{ flex: 1, height: 6, background: C.surface, borderRadius: 3, overflow: "hidden" }}>
                              <div style={{
                                width: `${loadPercent}%`,
                                height: "100%",
                                background: loadPercent > 80 ? C.red : (loadPercent > 50 ? C.amber : C.green),
                                borderRadius: 3
                              }} />
                            </div>
                            <span style={{ fontSize: 11, color: C.muted, fontWeight: 600 }}>{loadPercent}%</span>
                          </div>
                        </td>
                        <td style={{ padding: "12px 16px", textAlign: "right" }}>
                          <div style={{ display: "inline-flex", gap: 8 }}>
                            <button
                              onClick={() => setSelectedAdminForWorkload(admin)}
                              style={{
                                ...s.btnSecondary,
                                padding: "5px 10px",
                                fontSize: 12,
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 4
                              }}
                            >
                              <Eye size={12} />
                              <span>Workload</span>
                            </button>
                            {unassignedTickets.length > 0 && (
                              <button
                                onClick={() => {
                                  // Open assign modal for first unassigned ticket targeting this admin
                                  setAssigningTicket(unassignedTickets[0]);
                                  setAssigneeId(admin.id);
                                }}
                                style={{
                                  ...s.btnPrimary,
                                  padding: "5px 10px",
                                  fontSize: 12,
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 4
                                }}
                              >
                                <UserPlus size={12} />
                                <span>Quick Assign</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ─── TAB 2: TICKET QUEUE & ASSIGNMENTS ───────────────────────────────── */}
      {activeTab === "queue" && (
        <div>
          {/* Controls bar */}
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
            marginBottom: 16
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, background: C.white, border: `1px solid ${C.border}`, borderRadius: 8, padding: "0 12px", width: 280 }}>
              <Search size={14} color={C.muted} />
              <input
                style={{ background: "transparent", border: "none", outline: "none", fontSize: 13, padding: "8px 0", width: "100%" }}
                placeholder="Search ticket title or ID..."
                value={queueSearch}
                onChange={e => setQueueSearch(e.target.value)}
              />
            </div>

            <div style={{ display: "flex", gap: 6 }}>
              {[
                { id: "ALL", label: "All Tickets" },
                { id: "UNASSIGNED", label: `Unassigned Queue (${unassignedCount})` },
                { id: "ASSIGNED", label: "Assigned Queue" }
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setQueueFilter(f.id)}
                  style={{
                    background: queueFilter === f.id ? C.blueLight : C.white,
                    color: queueFilter === f.id ? C.blue : C.textSecondary,
                    border: `1px solid ${queueFilter === f.id ? C.blue : C.border}`,
                    borderRadius: 6,
                    padding: "6px 12px",
                    fontSize: 12.5,
                    fontWeight: queueFilter === f.id ? 700 : 500,
                    cursor: "pointer"
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tickets Queue Table */}
          <div style={{ ...s.card, overflow: "hidden" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ background: C.surface, borderBottom: `1px solid ${C.border}`, textAlign: "left", color: C.muted, fontSize: 11.5, textTransform: "uppercase" }}>
                  <th style={{ padding: "12px 16px" }}>Ticket</th>
                  <th style={{ padding: "12px 16px" }}>Title & Requester</th>
                  <th style={{ padding: "12px 16px" }}>Priority</th>
                  <th style={{ padding: "12px 16px" }}>Status</th>
                  <th style={{ padding: "12px 16px" }}>Current Assignee</th>
                  <th style={{ padding: "12px 16px", textAlign: "right" }}>Assignment Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredQueueTickets.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ padding: 40, textAlign: "center", color: C.muted }}>
                      No tickets match the selected queue filter.
                    </td>
                  </tr>
                ) : (
                  filteredQueueTickets.map((t, idx) => {
                    const isUnassigned = !t.agent || t.agent === "Unassigned";
                    const assignedAdminObj = dataAdmins.find(a => 
                      a.name === t.agent || a.username === t.agent || a.email === t.agent
                    );

                    return (
                      <tr
                        key={t.id}
                        style={{
                          borderBottom: idx < filteredQueueTickets.length - 1 ? `1px solid ${C.border}` : "none",
                          background: isUnassigned ? "#FEF2F230" : (idx % 2 === 0 ? C.white : C.surface + "30")
                        }}
                      >
                        <td style={{ padding: "12px 16px", fontWeight: 700, color: C.blue }}>
                          {t.id}
                        </td>
                        <td style={{ padding: "12px 16px", maxWidth: 280 }}>
                          <div style={{ fontWeight: 600, color: C.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                            {t.title}
                          </div>
                          <div style={{ fontSize: 11.5, color: C.muted }}>
                            From: {t.employee || "User"} • Category: {t.category || "General"}
                          </div>
                        </td>
                        <td style={{ padding: "12px 16px" }}>
                          <span style={{
                            fontSize: 11,
                            fontWeight: 700,
                            padding: "2px 7px",
                            borderRadius: 4,
                            background: t.priority === "URGENT" || t.priority === "HIGH" ? C.redLight : C.blueLight,
                            color: t.priority === "URGENT" || t.priority === "HIGH" ? C.red : C.blue
                          }}>
                            {t.priority || "Normal"}
                          </span>
                        </td>
                        <td style={{ padding: "12px 16px" }}>
                          <span style={{
                            fontSize: 11,
                            fontWeight: 600,
                            padding: "2px 7px",
                            borderRadius: 4,
                            background: t.status === "RESOLVED" ? C.greenLight : C.surface,
                            color: t.status === "RESOLVED" ? C.green : C.textSecondary
                          }}>
                            {t.status || "OPEN"}
                          </span>
                        </td>
                        <td style={{ padding: "12px 16px" }}>
                          {isUnassigned ? (
                            <span style={{
                              fontSize: 11.5,
                              fontWeight: 700,
                              background: C.redLight,
                              color: C.red,
                              padding: "3px 8px",
                              borderRadius: 4
                            }}>
                              Unassigned
                            </span>
                          ) : (
                            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                              <span style={{ fontWeight: 600, color: C.text }}>{t.agent}</span>
                              {assignedAdminObj && (
                                <span style={{
                                  fontSize: 10,
                                  fontWeight: 700,
                                  background: getStatusPill(assignedAdminObj.activityStatus).bg,
                                  color: getStatusPill(assignedAdminObj.activityStatus).color,
                                  padding: "1px 5px",
                                  borderRadius: 4
                                }}>
                                  {assignedAdminObj.activityStatus}
                                </span>
                              )}
                            </div>
                          )}
                        </td>
                        <td style={{ padding: "12px 16px", textAlign: "right" }}>
                          <div style={{ display: "inline-flex", gap: 6 }}>
                            <button
                              onClick={() => setSelectedTicketForHistory(t)}
                              title="Assignment Trail"
                              style={{
                                ...s.btnSecondary,
                                padding: "5px 8px",
                                fontSize: 11.5
                              }}
                            >
                              <History size={12} />
                              <span>History</span>
                            </button>

                            {isUnassigned ? (
                              <button
                                onClick={() => {
                                  setAssigningTicket(t);
                                  setAssigneeId("");
                                  setReassignReason("");
                                }}
                                style={{
                                  ...s.btnPrimary,
                                  padding: "5px 10px",
                                  fontSize: 11.5
                                }}
                              >
                                <UserPlus size={12} />
                                <span>Assign</span>
                              </button>
                            ) : (
                              <>
                                <button
                                  onClick={() => {
                                    setAssigningTicket(t);
                                    setAssigneeId("");
                                    setReassignReason("");
                                  }}
                                  style={{
                                    ...s.btnSecondary,
                                    color: C.blue,
                                    borderColor: C.blueLight,
                                    padding: "5px 8px",
                                    fontSize: 11.5
                                  }}
                                >
                                  Reassign
                                </button>
                                <button
                                  onClick={() => handleUnassignTicket(t)}
                                  style={{
                                    ...s.btnDanger,
                                    padding: "5px 8px",
                                    fontSize: 11.5
                                  }}
                                >
                                  Unassign
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ─── TAB 3: LIVE ACTIVITY STREAM ────────────────────────────────────── */}
      {activeTab === "activity" && (
        <div style={{ ...s.card, padding: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: C.text }}>
                Real-Time User & Agent Activity Stream
              </h3>
              <div style={{ fontSize: 12.5, color: C.textSecondary, marginTop: 2 }}>
                Monitors logins, heartbeats, ticket touches, and assignment changes.
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, background: C.white, border: `1px solid ${C.border}`, borderRadius: 8, padding: "0 10px", width: 240 }}>
              <Search size={13} color={C.muted} />
              <input
                style={{ background: "transparent", border: "none", outline: "none", fontSize: 12.5, padding: "6px 0", width: "100%" }}
                placeholder="Search activity..."
                value={activitySearch}
                onChange={e => setActivitySearch(e.target.value)}
              />
            </div>
          </div>

          <div style={{ border: `1px solid ${C.border}`, borderRadius: 8, overflow: "hidden" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ background: C.surface, borderBottom: `1px solid ${C.border}`, textAlign: "left", color: C.muted, fontSize: 11.5, textTransform: "uppercase" }}>
                  <th style={{ padding: "10px 14px" }}>User</th>
                  <th style={{ padding: "10px 14px" }}>Role</th>
                  <th style={{ padding: "10px 14px" }}>Status</th>
                  <th style={{ padding: "10px 14px" }}>Last Action Type</th>
                  <th style={{ padding: "10px 14px" }}>Activity Details</th>
                  <th style={{ padding: "10px 14px" }}>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {activityLogs.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ padding: 40, textAlign: "center", color: C.muted }}>
                      No recent user activity events captured yet.
                    </td>
                  </tr>
                ) : (
                  activityLogs
                    .filter(act => {
                      const user = act.actorUsername || act.name || act.username || "";
                      const type = act.action || act.lastActivityType || "";
                      const details = act.reason || act.details || (act.newValue ? `Assigned to ${act.newValue}` : "") || act.lastActivityDetails || "";
                      if (!activitySearch.trim()) return true;
                      const q = activitySearch.toLowerCase();
                      return user.toLowerCase().includes(q) || type.toLowerCase().includes(q) || details.toLowerCase().includes(q);
                    })
                    .map((act, idx) => {
                      const user = act.actorUsername || act.name || act.username || "System";
                      const role = act.actorRole || act.role || "User";
                      const status = act.presenceStatus || act.activityStatus || "ACTIVE";
                      const action = act.action || act.lastActivityType || "ACTION";
                      const details = act.reason || act.details || (act.newValue ? `Assigned to ${act.newValue}` : null) || act.lastActivityDetails || "Active session";
                      const time = act.timestamp ? new Date(act.timestamp).toLocaleString() : (act.lastActiveFormatted || "Just now");
                      const pill = getStatusPill(status);

                      return (
                        <tr key={act.id || idx} style={{ borderBottom: `1px solid ${C.border}` }}>
                          <td style={{ padding: "10px 14px", fontWeight: 600, color: C.text }}>
                            {user}
                          </td>
                          <td style={{ padding: "10px 14px", color: C.textSecondary, fontSize: 12 }}>
                            {role}
                          </td>
                          <td style={{ padding: "10px 14px" }}>
                            <span style={{
                              fontSize: 11,
                              fontWeight: 700,
                              background: pill.bg,
                              color: pill.color,
                              padding: "2px 6px",
                              borderRadius: 4
                            }}>
                              {pill.label}
                            </span>
                          </td>
                          <td style={{ padding: "10px 14px" }}>
                            <span style={{
                              fontSize: 11,
                              fontWeight: 600,
                              background: C.surface,
                              color: C.blue,
                              padding: "2px 6px",
                              borderRadius: 4
                            }}>
                              {action}
                            </span>
                          </td>
                          <td style={{ padding: "10px 14px", color: C.textSecondary, fontSize: 12.5 }}>
                            {details}
                          </td>
                          <td style={{ padding: "10px 14px", color: C.muted, fontSize: 12 }}>
                            {time}
                          </td>
                        </tr>
                      );
                    })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ─── TAB 4: AUDIT LOGS ─────────────────────────────────────────────── */}
      {activeTab === "audit" && (
        <div style={{ ...s.card, padding: 20 }}>
          <div style={{ marginBottom: 16 }}>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: C.text }}>
              Security & Ticket Operations Audit Log
            </h3>
            <div style={{ fontSize: 12.5, color: C.textSecondary, marginTop: 2 }}>
              Immutable record of ticket assignment changes, permission grants, and administrative operations.
            </div>
          </div>

          <div style={{ border: `1px solid ${C.border}`, borderRadius: 8, overflow: "hidden" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ background: C.surface, borderBottom: `1px solid ${C.border}`, textAlign: "left", color: C.muted, fontSize: 11.5, textTransform: "uppercase" }}>
                  <th style={{ padding: "10px 14px" }}>Action</th>
                  <th style={{ padding: "10px 14px" }}>Performed By</th>
                  <th style={{ padding: "10px 14px" }}>Target</th>
                  <th style={{ padding: "10px 14px" }}>Details</th>
                  <th style={{ padding: "10px 14px" }}>Date & Time</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ padding: 40, textAlign: "center", color: C.muted }}>
                      No audit entries found.
                    </td>
                  </tr>
                ) : (
                  auditLogs.slice(0, 50).map((log, idx) => (
                    <tr key={log.id || idx} style={{ borderBottom: `1px solid ${C.border}` }}>
                      <td style={{ padding: "10px 14px" }}>
                        <span style={{
                          fontSize: 11,
                          fontWeight: 700,
                          background: C.blueLight,
                          color: C.blue,
                          padding: "2px 7px",
                          borderRadius: 4
                        }}>
                          {log.action || "ACTION"}
                        </span>
                      </td>
                      <td style={{ padding: "10px 14px", fontWeight: 600, color: C.text }}>
                        {log.performedBy || "System"}
                      </td>
                      <td style={{ padding: "10px 14px", color: C.textSecondary }}>
                        {log.targetUser || log.ticketId || "—"}
                      </td>
                      <td style={{ padding: "10px 14px", color: C.textSecondary, fontSize: 12.5 }}>
                        {log.details || log.reason || "—"}
                      </td>
                      <td style={{ padding: "10px 14px", color: C.muted, fontSize: 12 }}>
                        {log.createdAt ? new Date(log.createdAt).toLocaleString() : "Recent"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ─── QUICK ASSIGN / REASSIGN MODAL ─────────────────────────────────── */}
      {assigningTicket && (
        <div style={{
          position: "fixed",
          inset: 0,
          background: "rgba(15, 23, 42, 0.55)",
          backdropFilter: "blur(4px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 9995,
          padding: 16
        }}>
          <div style={{
            background: C.white,
            borderRadius: 12,
            width: "100%",
            maxWidth: 500,
            boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)",
            border: `1px solid ${C.border}`,
            overflow: "hidden"
          }}>
            <div style={{
              padding: "16px 20px",
              borderBottom: `1px solid ${C.border}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              background: C.surface
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <UserPlus size={18} color={C.blue} />
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: C.text }}>
                  {assigningTicket.agent && assigningTicket.agent !== "Unassigned" ? "Reassign Ticket" : "Assign Ticket"}
                </h3>
              </div>
              <button
                onClick={() => setAssigningTicket(null)}
                style={{ background: "none", border: "none", cursor: "pointer", color: C.muted }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAssignSubmit} style={{ padding: 20 }}>
              <div style={{ marginBottom: 16, padding: "10px 14px", background: C.surface, borderRadius: 8 }}>
                <div style={{ fontSize: 12, color: C.muted }}>Ticket</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: C.text }}>
                  {assigningTicket.id}: {assigningTicket.title}
                </div>
                {assigningTicket.agent && assigningTicket.agent !== "Unassigned" && (
                  <div style={{ fontSize: 12, color: C.amber, marginTop: 4 }}>
                    Currently assigned to: <strong>{assigningTicket.agent}</strong>
                  </div>
                )}
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={s.label}>Select Data Administrator *</label>
                <select
                  style={s.select}
                  value={assigneeId}
                  onChange={e => setAssigneeId(e.target.value)}
                  required
                >
                  <option value="">Choose an administrator...</option>
                  {dataAdmins.map(admin => {
                    const pill = getStatusPill(admin.activityStatus);
                    return (
                      <option key={admin.id} value={admin.id}>
                        {admin.name || admin.username} ({pill.label.replace("● ", "")} • {admin.assignedTicketsCount || 0} tickets)
                      </option>
                    );
                  })}
                </select>
              </div>

              <div style={{ marginBottom: 20 }}>
                <label style={s.label}>
                  {assigningTicket.agent && assigningTicket.agent !== "Unassigned" ? "Reassignment Reason *" : "Assignment Note (Optional)"}
                </label>
                <textarea
                  style={{ ...s.textarea, minHeight: 70 }}
                  placeholder={assigningTicket.agent && assigningTicket.agent !== "Unassigned" ? "Required: explain why this ticket is being reassigned..." : "Optional instructions or notes for the assignee..."}
                  value={reassignReason}
                  onChange={e => setReassignReason(e.target.value)}
                  required={Boolean(assigningTicket.agent && assigningTicket.agent !== "Unassigned")}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
                <button
                  type="button"
                  onClick={() => setAssigningTicket(null)}
                  style={s.btnSecondary}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={assignLoading}
                  style={s.btnPrimary}
                >
                  {assignLoading ? "Saving..." : (assigningTicket.agent && assigningTicket.agent !== "Unassigned" ? "Confirm Reassignment" : "Confirm Assignment")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Workload Modal */}
      {selectedAdminForWorkload && (
        <DataAdminWorkloadModal
          adminUser={selectedAdminForWorkload}
          onClose={() => setSelectedAdminForWorkload(null)}
          onTicketUpdated={() => loadData(true)}
          onReassignTicket={(ticket) => {
            setAssigningTicket(ticket);
            setAssigneeId("");
            setReassignReason("");
          }}
        />
      )}

      {/* Assignment History Modal */}
      {selectedTicketForHistory && (
        <AssignmentHistoryModal
          ticket={selectedTicketForHistory}
          onClose={() => setSelectedTicketForHistory(null)}
        />
      )}
    </div>
  );
}
