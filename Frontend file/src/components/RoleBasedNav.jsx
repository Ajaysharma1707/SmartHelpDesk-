import React from 'react';
import { useNavigate, useLocation } from 'react-router';
import { 
  LayoutDashboard, Ticket, Plus, BookOpen, User, ClipboardList, 
  Clock, BarChart2, Trophy, Users, ShieldCheck, Settings, UserCheck, ScrollText, Activity
} from 'lucide-react';
import { C } from '../styles/theme';

export default function RoleBasedNav({ activeRole, tickets = [] }) {
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = location.pathname;

  const getNavGroups = () => {
    const unassignedCount = tickets.filter(t => !t.agent || t.agent === "Unassigned").length;

    if (activeRole === "Employee") return [
      { group: "WORKSPACE", items: [{ id: "/dashboard", label: "Dashboard", icon: LayoutDashboard }, { id: "/raise-ticket", label: "Raise New Ticket", icon: Plus }, { id: "/my-tickets", label: "My Tickets", icon: Ticket }] },
      { group: "RESOURCES", items: [{ id: "/kb", label: "Knowledge Base", icon: BookOpen }] },
      { group: "ACCOUNT", items: [{ id: "/profile", label: "My Profile", icon: User }] },
    ];
    if (activeRole === "Support Agent" || activeRole === "Data Administrator") return [
      { group: "WORKSPACE", items: [{ id: "/dashboard", label: "Dashboard", icon: LayoutDashboard }, { id: "/all-tickets", label: "All Tickets", icon: Ticket, badge: unassignedCount, badgeColor: C.red }, { id: "/my-tickets", label: "My Assigned", icon: ClipboardList }] },
      { group: "KNOWLEDGE", items: [{ id: "/kb", label: "Knowledge Base", icon: BookOpen }] },
      { group: "ACCOUNT", items: [{ id: "/profile", label: "My Profile", icon: User }] },
    ];
    if (activeRole === "IT Manager") return [
      { group: "OVERVIEW", items: [{ id: "/dashboard", label: "Dashboard", icon: LayoutDashboard }, { id: "/analytics", label: "Analytics", icon: BarChart2 }, { id: "/team-performance", label: "Team Performance", icon: Trophy }] },
      { group: "MONITORING", items: [{ id: "/all-tickets", label: "All Tickets", icon: Ticket }] },
      { group: "RESOURCES", items: [{ id: "/kb", label: "Knowledge Base", icon: BookOpen }] },
      { group: "ACCOUNT", items: [{ id: "/profile", label: "My Profile", icon: User }] },
    ];
    // Default: Administrator
    return [
      { group: "OVERVIEW", items: [
        { id: "/dashboard", label: "Dashboard", icon: LayoutDashboard }, 
        { id: "/admin-monitoring", label: "Admin Monitoring", icon: Activity },
        { id: "/all-tickets", label: "All Tickets", icon: Ticket }, 
        { id: "/analytics", label: "Analytics", icon: BarChart2 }
      ] },
      { group: "ADMINISTRATION", items: [
        { id: "/data-administrators", label: "Data Administrators", icon: Users },
        { id: "/pending-registrations", label: "Pending Approvals", icon: UserCheck }, 
        { id: "/user-management", label: "User Management", icon: Users }, 
        { id: "/roles-permissions", label: "Roles & Permissions", icon: ShieldCheck }, 
        { id: "/audit-logs", label: "Audit Log", icon: ScrollText }, 
        { id: "/system-config", label: "System Config", icon: Settings }
      ] },
      { group: "RESOURCES", items: [{ id: "/kb", label: "Knowledge Base", icon: BookOpen }] },
      { group: "ACCOUNT", items: [{ id: "/profile", label: "My Profile", icon: User }] },
    ];
  };

  const navGroups = getNavGroups();

  return (
    <div style={{ flex: 1, padding: "12px 10px", overflowY: "auto" }}>
      {navGroups.map(group => (
        <div key={group.group} style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: C.muted, letterSpacing: "0.08em", padding: "0 10px 6px", textTransform: "uppercase" }}>{group.group}</div>
          {group.items.map(item => {
            const Icon = item.icon;
            const active = currentPath.startsWith(item.id);
            return (
              <button 
                key={item.id} 
                onClick={() => navigate(item.id)}
                style={{ 
                  width: "100%", display: "flex", alignItems: "center", gap: 9, padding: "8px 10px", 
                  borderRadius: 8, background: active ? C.blueLight : "transparent", border: "none", 
                  cursor: "pointer", color: active ? C.blue : C.textSecondary, fontWeight: active ? 600 : 500, 
                  fontSize: 13.5, marginBottom: 1, textAlign: "left", transition: "all 0.12s" 
                }}
                onMouseEnter={e => { if (!active) { e.currentTarget.style.background = C.surface; e.currentTarget.style.color = C.text; } }}
                onMouseLeave={e => { if (!active) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = C.textSecondary; } }}
              >
                <Icon size={15} strokeWidth={active ? 2.5 : 2} />
                <span style={{ flex: 1 }}>{item.label}</span>
                {item.badge && <span style={{ background: C.red, color: "#fff", borderRadius: 10, padding: "1px 7px", fontSize: 10.5, fontWeight: 700 }}>{item.badge}</span>}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
