import { useState, useRef, useCallback, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, Cell, PieChart, Pie, ResponsiveContainer, Tooltip } from "recharts";
import { toast, Toaster } from "sonner";
import { login as apiLogin, register as apiRegister, getProfile as apiGetProfile, updateProfile as apiUpdateProfile, logout as apiLogout } from "../api/authClient";
import { getTickets as apiGetTickets, getTicketById as apiGetTicketById, createTicket as apiCreateTicket, updateTicket as apiUpdateTicket, updateTicketStatus as apiUpdateTicketStatus, deleteTicket as apiDeleteTicket, uploadAttachment as apiUploadAttachment, summarizeTicket as apiSummarizeTicket, patchTicket as apiPatchTicket } from "../api/ticketClient";
import { getUsers as apiGetUsers, getUsersByRole as apiGetUsersByRole, createUser as apiCreateUser, updateUser as apiUpdateUser, deleteUser as apiDeleteUser } from "../api/userClient";
import { getArticles as apiGetArticles, getArticlesByCategory as apiGetArticlesByCategory, getArticleById as apiGetArticleById, createArticle as apiCreateArticle, updateArticle as apiUpdateArticle, saveArticleDraft as apiSaveArticleDraft, publishArticleDraft as apiPublishArticleDraft, getArticleVersions as apiGetArticleVersions, getArticleVersion as apiGetArticleVersion, restoreArticleVersion as apiRestoreArticleVersion, deleteArticle as apiDeleteArticle } from "../api/articleClient";
import { assignTicket as apiAssignTicket, reassignTicket as apiReassignTicket, unassignTicket as apiUnassignTicket, adminAssignTicket as apiAdminAssignTicket, adminReassignTicket as apiAdminReassignTicket, getUserPermissions as apiGetUserPermissions, grantPermission as apiGrantPermission, revokePermission as apiRevokePermission, getAuditLogs as apiGetAuditLogs, changeUserRole as apiChangeUserRole, changeUserStatus as apiChangeUserStatus } from "../api/rbacClient";
import {
  LayoutDashboard, Ticket, Plus, Brain, BookOpen, BarChart2, Users, Shield, User,
  Bell, Search, LogOut, X, Eye, Send, ThumbsUp, ThumbsDown, Download, Edit,
  Trophy, FileText, Monitor, Database, Server, Code2, RefreshCw, Lock,
  AlertCircle, CheckCircle, Settings, ClipboardList, ChevronRight, ArrowLeft,
  Star, Cpu, Wifi, HardDrive, KeyRound, Printer, Headphones, MessageSquare,
  Clock, TrendingUp, TrendingDown, Activity, UserCheck, Zap, Filter,
  MoreHorizontal, ChevronDown, Mail, Phone, Building2, BadgeCheck, Layers,
  PieChart as PieIcon, BarChart3, ListTodo, Target, AlertTriangle,
  CheckSquare, Circle, ArrowUpRight, ArrowDownRight, Globe, Tag, Hash,
  UserCog, ShieldCheck, BookMarked, Inbox, SortAsc, RotateCcw,
  SlidersHorizontal, PanelLeft, ChevronLeft, ShieldAlert, UserPlus, UserMinus,
  ScrollText, ToggleLeft, ToggleRight, Key, History, GitCompare, Save,
  ListPlus, Trash2, Sparkles, CheckCircle2, Image as ImageIcon, Upload, Paperclip
} from "lucide-react";
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from "react-router";
import LandingPage from "../pages/LandingPage";
import LoginScreen from "../pages/LoginScreen";
import SignupScreen from "../pages/SignupScreen";
import PendingUsersScreen from "../pages/PendingUsersScreen";
import ProtectedRoute from "../components/ProtectedRoute";
import RoleBasedNav from "../components/RoleBasedNav";
import { can } from "../utils/permissions";
import { sendPresenceHeartbeat } from "../api/adminClient";
import AssignmentHistoryModal from "../components/admin/AssignmentHistoryModal";
import AdminMonitoringView from "../components/admin/AdminMonitoringView";

// ─── DESIGN TOKENS ───────────────────────────────────────────────────────────
const C = {
  // Backgrounds
  bg: "#F8FAFC",
  sidebar: "#FFFFFF",
  card: "#FFFFFF",
  surface: "#F1F5F9",
  hover: "#F8FAFC",
  // Borders
  border: "#E2E8F0",
  borderFocus: "#3B82F6",
  // Brand
  blue: "#2563EB",
  blueDark: "#1D4ED8",
  blueLight: "#DBEAFE",
  blueMid: "#3B82F6",
  // Semantic
  green: "#16A34A",
  greenLight: "#DCFCE7",
  amber: "#D97706",
  amberLight: "#FEF3C7",
  red: "#DC2626",
  redLight: "#FEE2E2",
  purple: "#7C3AED",
  purpleLight: "#EDE9FE",
  cyan: "#0891B2",
  cyanLight: "#CFFAFE",
  // Text
  text: "#0F172A",
  textSecondary: "#475569",
  muted: "#94A3B8",
  placeholder: "#CBD5E1",
  // Accents
  white: "#FFFFFF",
  black: "#000000",
  // Pastel UI Colors
  pastelBg: "#eaf3ee",
  pastelSidebar: "#1c1c1c",
  pastelYellow: "#fef0c7",
  pastelBlue: "#e0f2fe",
  pastelRed: "#fee2e2",
};

const s = {
  card: {
    background: C.card,
    border: `1px solid ${C.border}`,
    borderRadius: 12,
    boxShadow: "0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.03)",
  },
  input: {
    background: C.white,
    border: `1px solid ${C.border}`,
    borderRadius: 8,
    color: C.text,
    padding: "9px 12px",
    width: "100%",
    fontSize: 13.5,
    outline: "none",
    fontFamily: "'Inter', sans-serif",
    transition: "border-color 0.15s",
  },
  textarea: {
    background: C.white,
    border: `1px solid ${C.border}`,
    borderRadius: 8,
    color: C.text,
    padding: "10px 12px",
    width: "100%",
    fontSize: 13.5,
    outline: "none",
    resize: "vertical",
    minHeight: 90,
    fontFamily: "'Inter', sans-serif",
  },
  select: {
    background: C.white,
    border: `1px solid ${C.border}`,
    borderRadius: 8,
    color: C.text,
    padding: "9px 12px",
    width: "100%",
    fontSize: 13.5,
    outline: "none",
    fontFamily: "'Inter', sans-serif",
    cursor: "pointer",
  },
  btnPrimary: {
    background: C.blue,
    color: C.white,
    border: "none",
    borderRadius: 8,
    padding: "9px 18px",
    fontSize: 13.5,
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "'Inter', sans-serif",
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    transition: "background 0.15s",
  },
  btnSecondary: {
    background: C.white,
    color: C.textSecondary,
    border: `1px solid ${C.border}`,
    borderRadius: 8,
    padding: "9px 16px",
    fontSize: 13.5,
    fontWeight: 500,
    cursor: "pointer",
    fontFamily: "'Inter', sans-serif",
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
  },
  btnDanger: {
    background: C.redLight,
    color: C.red,
    border: `1px solid #FECACA`,
    borderRadius: 8,
    padding: "9px 16px",
    fontSize: 13.5,
    fontWeight: 500,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
  },
  btnSuccess: {
    background: C.greenLight,
    color: C.green,
    border: `1px solid #BBF7D0`,
    borderRadius: 8,
    padding: "9px 16px",
    fontSize: 13.5,
    fontWeight: 500,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: 600,
    color: C.textSecondary,
    marginBottom: 6,
    display: "block",
    letterSpacing: "0.01em",
  },
};

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const INIT_TICKETS = [
  { id: "TKT-1042", title: "Laptop screen flickering after OS update", category: "Hardware", subcategory: "Display", priority: "High", status: "In Progress", agent: "Aswin R A", employee: "Ajay Sharma S", created: "2025-01-15 09:23", slaDeadline: "2025-01-15 17:23", description: "After the latest Windows 11 update (KB5034441), the laptop screen has been flickering intermittently every 5–10 minutes, lasting 2–3 seconds. External monitor is unaffected. Driver version: 31.0.101.4575.", aiConfidence: 91, solutions: ["Rollback display driver via Device Manager → Display Adapters → Update Driver (Browse → Let me pick)", "Run DDU (Display Driver Uninstaller) in safe mode and reinstall latest OEM driver", "Uninstall KB5034441 via Settings → Windows Update → Update History → Uninstall Updates"] },
  { id: "TKT-1041", title: "VPN connection drops intermittently", category: "Network", subcategory: "Connectivity", priority: "Critical", status: "Open", agent: "Unassigned", employee: "Ajay Sharma S", created: "2025-01-15 08:05", slaDeadline: "2025-01-15 12:05", description: "Cisco AnyConnect VPN disconnects randomly every 20–45 minutes. Issue affects 3 users on the finance floor. Network logs show DTLS timeout errors. Re-authentication required after each drop.", aiConfidence: 88, solutions: ["Increase DPD timeout in AnyConnect profile XML", "Switch VPN protocol from DTLS to TLS as fallback", "Check for IP address conflicts on the 10.0.5.x subnet"] },
  { id: "TKT-1040", title: "Unable to access SharePoint portal", category: "Access", subcategory: "Permissions", priority: "Medium", status: "Resolved", agent: "Bhuvaneswaran U", employee: "Ajay Sharma S", created: "2025-01-14 14:10", slaDeadline: "2025-01-15 14:10", description: "User cannot access the HR SharePoint portal after being moved to a new department. Error: Access Denied. User's M365 license is active.", aiConfidence: 80, solutions: ["Add user to SharePoint group under Site Permissions → Grant Access", "Check Microsoft Entra ID group membership for HR-Portal-Access", "Verify user's M365 license includes SharePoint Online Plan 2"] },
  { id: "TKT-1039", title: "Outlook crashes on startup", category: "Software", subcategory: "Email Client", priority: "High", status: "In Progress", agent: "Aswin R A", employee: "Ajay Sharma S", created: "2025-01-14 11:45", slaDeadline: "2025-01-15 11:45", description: "Microsoft Outlook 365 crashes within 5 seconds of launch. Event Viewer shows AppCrash: OUTLOOK.EXE faulting module: mso.dll. Issue started after installing a third-party PDF add-in.", aiConfidence: 85, solutions: ["Disable all add-ins via Safe Mode (outlook.exe /safe) then re-enable selectively", "Run Office Quick Repair via Settings → Apps → Microsoft 365 → Modify", "Delete Outlook profile and recreate via Control Panel → Mail → Show Profiles"] },
  { id: "TKT-1038", title: "Printer not detected on network", category: "Hardware", subcategory: "Peripherals", priority: "Low", status: "Resolved", agent: "Bhuvaneswaran U", employee: "Ajay Sharma S", created: "2025-01-13 16:30", slaDeadline: "2025-01-14 16:30", description: "HP LaserJet M404dn is not discoverable on the network after VLAN migration. Printer IP (192.168.10.45) pings successfully but Windows cannot install it via Add Printer wizard.", aiConfidence: 82, solutions: ["Add printer via TCP/IP: Printers → Add → Not Listed → Add TCP/IP", "Ensure WS-Discovery (port 3702 UDP) is allowed through VLAN firewall", "Download and run HP Universal Print Driver installer directly"] },
  { id: "TKT-1037", title: "New employee account setup", category: "Access", subcategory: "Account Provisioning", priority: "Low", status: "Closed", agent: "Ajay Sharma S", employee: "Ajay Sharma S", created: "2025-01-13 09:00", slaDeadline: "2025-01-14 09:00", description: "Onboarding request for new employee Priya Nair joining Marketing on Jan 16. Requires M365 account, VPN access, Slack invite, and CRM access.", aiConfidence: 75, solutions: ["Create M365 account via Microsoft Admin Center → Users → Add User", "Add to VPN group in Active Directory", "Send Slack invite and add to #marketing channel"] },
  { id: "TKT-1036", title: "Teams audio not working in meetings", category: "Software", subcategory: "Communication", priority: "Medium", status: "Open", agent: "Aswin R A", employee: "Ajay Sharma S", created: "2025-01-15 07:50", slaDeadline: "2025-01-16 07:50", description: "Microsoft Teams is not producing any audio output during meetings. Microphone works fine. Speakers work in all other applications. Issue only in Teams.", aiConfidence: 83, solutions: ["Reset Teams audio: Settings → Devices → make speaker explicit (not System Default)", "Clear Teams cache: %appdata%\\Microsoft\\Teams — delete Cache, blob_storage, databases folders", "Reinstall Teams audio codec via ms-teams://reset-app-data in Run dialog"] },
];

const INIT_USERS = [
  { id: 1, name: "Ajay Sharma S", email: "ajay@kce.ac.in", role: "Employee", dept: "AD Dept", phone: "9524543210", status: "Active", registered: "Jan 2025" },
  { id: 2, name: "Aswin R A", email: "aswin@kce.ac.in", role: "Support Agent", dept: "AD Dept", phone: "6789543211", status: "Active", registered: "Jan 2025" },
  { id: 3, name: "Bhuvaneswaran U", email: "bhuvan@kce.ac.in", role: "Support Agent", dept: "AD Dept", phone: "7893143212", status: "Active", registered: "Jan 2025" },
  { id: 4, name: "Nathish M", email: "nathi@kce.ac.in", role: "Administrator", dept: "AD Dept", phone: "9665143213", status: "Active", registered: "Dec 2024" },
];

const INIT_AGENTS = [
  { id: 1, name: "Ajay Sharma S", gradFrom: C.blue, gradTo: "#0891B2", designation: "Frontend Developer · AD 3rd Year", skills: ["Hardware", "Access"], open: 18, sla: 94, rating: 4.8, resolved: 142 },
  { id: 2, name: "Aswin R A", gradFrom: C.purple, gradTo: "#DB2777", designation: "AI Module Developer · AD 3rd Year", skills: ["Software", "AI/ML"], open: 12, sla: 88, rating: 4.6, resolved: 118 },
  { id: 3, name: "Bhuvaneswaran U", gradFrom: C.green, gradTo: "#0891B2", designation: "Backend Developer · AD 3rd Year", skills: ["Network", "Backend"], open: 15, sla: 91, rating: 4.7, resolved: 131 },
];

const INIT_ARTICLES = [
  { id: 1, category: "Hardware", title: "Resolving Display Driver Issues After Windows Update", preview: "Step-by-step guide to fix screen flickering, black screens, and refresh rate issues caused by Windows Update KB rollouts.", views: 312, helpful: 89, date: "Jan 12, 2025", content: [{ heading: "Problem Overview", body: "Windows updates frequently overwrite or corrupt display drivers, causing flickering, black screens, or incorrect refresh rates." }, { heading: "Solution Steps", body: "1. Open Device Manager (Win+X > Device Manager)\n2. Expand 'Display Adapters'\n3. Right-click your GPU > Update driver > Browse my computer > Let me pick\n4. Select the previous driver version\n5. If unavailable, download DDU from Wagnardsoft and run in Safe Mode\n6. Reinstall the latest OEM driver from Intel/NVIDIA/AMD website" }, { heading: "Prevention", body: "Use 'Pause Updates' for 7 days when a major Windows Update is released. Always check driver compatibility notes before approving updates." }] },
  { id: 2, category: "Network", title: "VPN Troubleshooting: Common Causes and Fixes", preview: "Diagnose and resolve Cisco AnyConnect and GlobalProtect VPN drops, authentication failures, and DTLS timeout errors.", views: 245, helpful: 92, date: "Jan 10, 2025", content: [{ heading: "Common VPN Drop Causes", body: "DTLS timeout, IP conflicts, DPD misconfig, firewall blocking UDP 4500/500, and idle session limits are the top causes." }, { heading: "Fix for DTLS Timeouts", body: "1. Open AnyConnect Profile Editor\n2. Set DPDonConnect to 60 seconds\n3. Set DPDonIdle to 120 seconds\n4. Enable OptimalGatewaySelection\n5. Deploy updated profile via ASA or FTD" }, { heading: "IP Conflict Resolution", body: "Run `arp -a` on the affected machine. Check the DHCP server for duplicate reservations." }] },
  { id: 3, category: "Software", title: "Microsoft Outlook Crash: Repair and Recovery Guide", preview: "Resolve Outlook crashes caused by corrupt PST files, faulty add-ins, or mso.dll faults using Safe Mode, Quick Repair, and profile recreation.", views: 198, helpful: 87, date: "Jan 11, 2025", content: [{ heading: "Identify the Crash Type", body: "Open Event Viewer > Windows Logs > Application. Filter by 'OUTLOOK.EXE'. Note the faulting module name." }, { heading: "Add-in Isolation", body: "1. Run: outlook.exe /safe\n2. If Outlook opens fine, add-ins are the cause\n3. Go to File > Options > Add-ins > COM Add-ins > Go\n4. Uncheck add-ins one by one and restart to isolate" }, { heading: "Profile Recreation", body: "Control Panel > Mail > Show Profiles > Add. Create a new profile and add your Exchange account." }] },
  { id: 4, category: "Access", title: "SharePoint Access Issues: Permissions and Licensing", preview: "Resolve SharePoint 'Access Denied' errors by checking site permissions, Entra ID group membership, and M365 license assignment.", views: 156, helpful: 94, date: "Jan 9, 2025", content: [{ heading: "Check Site Permissions First", body: "Go to SharePoint site > Settings (gear) > Site Permissions > Check permissions. Enter the user's email to see their current access level." }, { heading: "Fix Group Membership", body: "1. Open Microsoft Entra admin center\n2. Groups > Search for the site's security group\n3. Members > Add member > Search user\n4. Wait 5–15 minutes for propagation" }] },
  { id: 5, category: "Hardware", title: "Network Printer Not Detected: Discovery and Driver Fix", preview: "Fix HP and Canon network printers that are invisible to Windows after VLAN changes, IP updates, or driver corruption.", views: 134, helpful: 82, date: "Jan 8, 2025", content: [{ heading: "Add Printer via TCP/IP", body: "1. Settings > Bluetooth & devices > Printers & scanners > Add device > Not listed\n2. Select 'Add a printer using an IP address or hostname'\n3. Enter the printer's static IP" }, { heading: "Driver Installation", body: "Download the HP Universal Print Driver (UPD) or Canon Generic Plus PCL6 driver. Run the installer and select 'Add a new printer' when prompted." }] },
  { id: 6, category: "Software", title: "Microsoft Teams Audio Troubleshooting", preview: "Fix Teams meeting audio issues including no sound in meetings, microphone not detected, and speaker routing problems on Windows 10/11.", views: 223, helpful: 78, date: "Jan 13, 2025", content: [{ heading: "Device Settings Reset", body: "Teams > Settings (Ctrl+,) > Devices > Speaker. Change from 'System Default' to your specific speaker device. Apply and restart Teams." }, { heading: "Cache Clear", body: "1. Quit Teams completely (check system tray)\n2. Press Win+R, type: %appdata%\\Microsoft\\Teams\n3. Delete these folders: Cache, blob_storage, databases, GPUCache, IndexedDB, Local Storage, tmp\n4. Restart Teams" }] },
];

// ─── UTILS ───────────────────────────────────────────────────────────────────
function classifyText(text) {
  const t = text.toLowerCase();
  if (/laptop|screen|display|printer|hardware|monitor|flicker|keyboard|mouse/.test(t)) return { category: "Hardware", sub: "Display / Peripherals", confidence: 91, team: "Hardware Team" };
  if (/vpn|wifi|network|connection|internet|dns|ip|bandwidth|latency/.test(t)) return { category: "Network", sub: "Connectivity", confidence: 88, team: "Network Ops" };
  if (/outlook|teams|office|crash|software|app|install|update|email|word|excel/.test(t)) return { category: "Software", sub: "Email / Apps", confidence: 85, team: "Software Team" };
  if (/access|sharepoint|permission|password|login|account|auth|portal|license/.test(t)) return { category: "Access & Permissions", sub: "Access Control", confidence: 80, team: "Access Team" };
  return null;
}
function normalizeRole(r) {
  if (!r) return "Employee";
  const s = String(r).toUpperCase().replace(/^ROLE_/, "").replace(/_/g, " ");
  if (s.includes("ADMIN")) return "Administrator";
  if (s.includes("MANAGER")) return "IT Manager";
  if (s.includes("AGENT")) return "Support Agent";
  if (s.includes("EMPLOYEE") || s.includes("USER")) return "Employee";
  return r;
}
function ini(name) { if (!name || typeof name !== "string") return "U"; return name.split(" ").filter(Boolean).map(w => w[0]).slice(0, 2).join("").toUpperCase(); }

// ─── STATUS & PRIORITY PILLS ─────────────────────────────────────────────────
function StatusPill({ status }) {
  const cfg = {
    "Open": { bg: C.blueLight, text: C.blue, Icon: Circle },
    "In Progress": { bg: C.amberLight, text: C.amber, Icon: Activity },
    "Resolved": { bg: C.greenLight, text: C.green, Icon: CheckCircle },
    "Closed": { bg: "#F1F5F9", text: "#64748B", Icon: CheckSquare },
    "Awaiting Response": { bg: C.purpleLight, text: C.purple, Icon: Clock },
  };
  const c = cfg[status] || cfg["Open"];
  const Icon = c.Icon;
  return (
    <span style={{ background: c.bg, color: c.text, borderRadius: 6, padding: "3px 9px", fontSize: 12, fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 4 }}>
      <Icon size={11} strokeWidth={2.5} />
      {status}
    </span>
  );
}

function PriorityPill({ priority }) {
  const cfg = {
    "Critical": { bg: C.redLight, text: C.red, Icon: AlertTriangle },
    "High": { bg: C.amberLight, text: C.amber, Icon: ArrowUpRight },
    "Medium": { bg: C.blueLight, text: C.blue, Icon: ArrowDownRight },
    "Low": { bg: C.greenLight, text: C.green, Icon: ArrowDownRight },
  };
  const c = cfg[priority] || cfg["Medium"];
  const Icon = c.Icon;
  return (
    <span style={{ background: c.bg, color: c.text, borderRadius: 6, padding: "3px 9px", fontSize: 12, fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 4 }}>
      <Icon size={11} strokeWidth={2.5} />
      {priority}
    </span>
  );
}

// ─── AVATAR ───────────────────────────────────────────────────────────────────
function Av({ name, size = 32, g1 = C.blue, g2 = "#0891B2" }) {
  return (
    <div style={{ width: size, height: size, borderRadius: "50%", background: `linear-gradient(135deg, ${g1}, ${g2})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.34, fontWeight: 700, color: C.white, flexShrink: 0, letterSpacing: "0.02em" }}>
      {ini(name)}
    </div>
  );
}

// ─── PROGRESS BAR ─────────────────────────────────────────────────────────────
function ProgressBar({ value, color = C.blue, h = 6 }) {
  return (
    <div style={{ width: "100%", height: h, background: C.surface, borderRadius: 99, overflow: "hidden" }}>
      <div style={{ width: `${value}%`, height: "100%", background: color, borderRadius: 99, transition: "width 0.5s ease" }} />
    </div>
  );
}

// ─── CARD ─────────────────────────────────────────────────────────────────────
function Card({ children, style, onClick }) {
  return (
    <div onClick={onClick} style={{ ...s.card, padding: 20, ...style, cursor: onClick ? "pointer" : "default" }}>
      {children}
    </div>
  );
}

// ─── FORM FIELD ───────────────────────────────────────────────────────────────
function FF({ label, children }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={s.label}>{label}</label>
      {children}
    </div>
  );
}

// ─── KPI CARD ─────────────────────────────────────────────────────────────────
function KpiCard({ label, val, color = C.blue, icon: Icon, trend, trendUp, change }) {
  return (
    <div style={{ ...s.card, padding: 20 }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 14 }}>
        <div style={{ width: 40, height: 40, borderRadius: 10, background: color + "18", display: "flex", alignItems: "center", justifyContent: "center" }}>
          {Icon && <Icon size={18} color={color} strokeWidth={2} />}
        </div>
        {change !== undefined && (
          <span style={{ fontSize: 12, fontWeight: 600, color: trendUp ? C.green : C.red, display: "flex", alignItems: "center", gap: 3 }}>
            {trendUp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {change}
          </span>
        )}
      </div>
      <div style={{ fontSize: 28, fontWeight: 800, color: C.text, lineHeight: 1, marginBottom: 4, letterSpacing: "-0.5px" }}>{val}</div>
      <div style={{ fontSize: 13, color: C.textSecondary, fontWeight: 500 }}>{label}</div>
      {trend && <div style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>{trend}</div>}
    </div>
  );
}

// ─── MODAL WRAPPER ────────────────────────────────────────────────────────────
function ModalWrap({ children, onClose, maxWidth = 520 }) {
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.45)", backdropFilter: "blur(4px)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div onClick={e => e.stopPropagation()} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, width: "100%", maxWidth, maxHeight: "90vh", overflowY: "auto", boxShadow: "0 24px 48px rgba(0,0,0,0.16)" }}>
        {children}
      </div>
    </div>
  );
}

function MHead({ title, onClose, icon: Icon }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 24px", borderBottom: `1px solid ${C.border}` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        {Icon && <div style={{ width: 32, height: 32, borderRadius: 8, background: C.blueLight, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon size={15} color={C.blue} /></div>}
        <span style={{ fontWeight: 700, fontSize: 15, color: C.text }}>{title}</span>
      </div>
      <button onClick={onClose} style={{ background: C.surface, border: "none", cursor: "pointer", color: C.textSecondary, width: 30, height: 30, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <X size={15} />
      </button>
    </div>
  );
}

// ─── SIGN OUT MODAL ───────────────────────────────────────────────────────────
function SignOutModal({ onClose, onConfirm }) {
  return (
    <ModalWrap onClose={onClose} maxWidth={380}>
      <MHead title="Sign Out" onClose={onClose} icon={LogOut} />
      <div style={{ padding: 24, textAlign: "center" }}>
        <div style={{ width: 64, height: 64, borderRadius: "50%", background: C.redLight, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
          <LogOut size={28} color={C.red} />
        </div>
        <div style={{ fontSize: 16, fontWeight: 700, color: C.text, marginBottom: 8 }}>Sign out of Smart Helpdesk?</div>
        <div style={{ fontSize: 13.5, color: C.textSecondary, marginBottom: 24, lineHeight: 1.6 }}>You will need to sign in again to access your workspace.</div>
        <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
          <button style={s.btnSecondary} onClick={onClose}>Cancel</button>
          <button style={{ ...s.btnDanger, background: C.red, color: C.white, border: "none" }} onClick={onConfirm}><LogOut size={14} /> Sign Out</button>
        </div>
      </div>
    </ModalWrap>
  );
}

// ─── ADD USER MODAL ───────────────────────────────────────────────────────────
function AddUserModal({ onClose, onAdd, existingEmails }) {
  const [form, setForm] = useState({ name: "", email: "", role: "Employee", dept: "", phone: "", tempPass: "" });
  const upd = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));
  const submit = () => {
    if (!form.name || !form.email || !form.dept) { toast.warning("Please fill in all required fields."); return; }
    if (existingEmails.includes(form.email)) { toast.warning("This email is already registered."); return; }
    onAdd({ ...form, id: Date.now(), status: "Active", registered: "Jan 2025" });
    toast.success(`User ${form.name} created successfully.`);
    onClose();
  };
  return (
    <ModalWrap onClose={onClose}>
      <MHead title="Add New User" onClose={onClose} icon={UserCheck} />
      <div style={{ padding: 24 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <FF label="Full Name *"><input style={s.input} value={form.name} onChange={upd("name")} placeholder="Enter full name" /></FF>
          <FF label="Email Address *"><input style={s.input} value={form.email} onChange={upd("email")} placeholder="name@kce.ac.in" /></FF>
          <FF label="Department *"><input style={s.input} value={form.dept} onChange={upd("dept")} placeholder="e.g. AD Dept" /></FF>
          <FF label="Phone Number"><input style={s.input} value={form.phone} onChange={upd("phone")} placeholder="Enter phone number" /></FF>
        </div>
        <FF label="Role">
          <select style={s.select} value={form.role} onChange={upd("role")}>
            {["Employee", "Support Agent", "IT Manager", "Administrator"].map(r => <option key={r}>{r}</option>)}
          </select>
        </FF>
        <FF label="Temporary Password"><input style={s.input} type="password" value={form.tempPass} onChange={upd("tempPass")} placeholder="Set temporary password" /></FF>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", paddingTop: 8 }}>
          <button style={s.btnSecondary} onClick={onClose}>Cancel</button>
          <button style={s.btnPrimary} onClick={async () => {
              try {
                  const newUser = await apiCreateUser({
                      name: form.name,
                      email: form.email,
                      username: form.email,
                      department: form.dept,
                      phone: form.phone,
                      role: form.role,
                      passwordHash: form.tempPass
                  });
                  const mappedUser = {
                      id: newUser.id,
                      name: newUser.name || newUser.username,
                      email: newUser.email,
                      role: newUser.role,
                      dept: newUser.department || "IT",
                      phone: newUser.phone || "N/A",
                      status: "Active",
                      registered: new Date(newUser.createdAt).toLocaleDateString()
                  };
                  submit(mappedUser);
              } catch (e) {
                  toast.error("Failed to create user.");
              }
          }}><Plus size={14} /> Create User</button>
        </div>
      </div>
    </ModalWrap>
  );
}

// ─── EDIT USER MODAL ──────────────────────────────────────────────────────────
function EditUserModal({ user, onClose, onSave }) {
  const [form, setForm] = useState({ name: user.name, email: user.email, role: user.role, dept: user.dept, phone: user.phone || "" });
  const upd = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));
  const submit = () => { onSave({ ...user, ...form }); toast.success("User updated successfully."); onClose(); };
  return (
    <ModalWrap onClose={onClose}>
      <MHead title="Edit User" onClose={onClose} icon={Edit} />
      <div style={{ padding: 24 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <FF label="Full Name"><input style={s.input} value={form.name} onChange={upd("name")} /></FF>
          <FF label="Email"><input style={s.input} value={form.email} onChange={upd("email")} /></FF>
          <FF label="Department"><input style={s.input} value={form.dept} onChange={upd("dept")} /></FF>
          <FF label="Phone"><input style={s.input} value={form.phone} onChange={upd("phone")} /></FF>
        </div>
        <FF label="Role">
          <select style={s.select} value={form.role} onChange={upd("role")}>
            {["Employee", "Support Agent", "IT Manager", "Administrator"].map(r => <option key={r}>{r}</option>)}
          </select>
        </FF>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button style={s.btnSecondary} onClick={onClose}>Cancel</button>
          <button style={s.btnPrimary} onClick={async () => {
              try {
                  await apiUpdateUser(user.id, {
                      name: form.name,
                      email: form.email,
                      department: form.dept,
                      phone: form.phone,
                      role: form.role
                  });
                  submit();
              } catch (e) {
                  toast.error("Failed to update user.");
              }
          }}><CheckCircle size={14} /> Save Changes</button>
        </div>
      </div>
    </ModalWrap>
  );
}

// ─── ASSIGN TICKET MODAL ──────────────────────────────────────────────────────
function AssignModal({ ticketId, agents, onClose, onAssign }) {
  const [agentName, setAgentName] = useState(agents[0]?.name || "");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!agentName) { toast.warning("Please select an agent."); return; }
    setLoading(true);
    try {
      await apiAssignTicket(ticketId, agentName, reason);
      onAssign(agentName);
      toast.success(`Ticket assigned to ${agentName}.`);
      onClose();
    } catch (e) {
      const msg = e?.response?.data || "Failed to assign ticket.";
      toast.error(typeof msg === "string" ? msg : JSON.stringify(msg));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalWrap onClose={onClose}>
      <MHead title={`Assign ${ticketId}`} onClose={onClose} icon={UserPlus} />
      <div style={{ padding: 24 }}>
        <FF label="Assign To Agent">
          <select style={s.select} value={agentName} onChange={e => setAgentName(e.target.value)}>
            {agents.map(a => <option key={a.name || a.id} value={a.name || a.username}>{a.name || a.username} ({a.role || "Agent"})</option>)}
          </select>
        </FF>
        <FF label="Reason (optional)"><textarea style={s.textarea} value={reason} onChange={e => setReason(e.target.value)} placeholder="Reason for assignment..." /></FF>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button style={s.btnSecondary} onClick={onClose}>Cancel</button>
          <button style={s.btnPrimary} onClick={submit} disabled={loading}>
            <UserPlus size={14} /> {loading ? "Assigning..." : "Assign Ticket"}
          </button>
        </div>
      </div>
    </ModalWrap>
  );
}

// ─── REASSIGN MODAL ───────────────────────────────────────────────────────────
function ReassignModal({ ticketId, agents, onClose, onReassign }) {
  const firstAgent = agents[0]?.name || agents[0]?.username || "";
  const [form, setForm] = useState({ agent: firstAgent, reason: "" });
  const upd = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!form.agent) { toast.warning("Please select an agent."); return; }
    if (!form.reason.trim()) { toast.warning("Please provide a reason for reassignment."); return; }
    setLoading(true);
    try {
      await apiReassignTicket(ticketId, form.agent, form.reason);
      onReassign(form.agent);
      toast.success("Ticket reassigned successfully.");
      onClose();
    } catch (e) {
      const msg = e?.response?.data || "Failed to reassign ticket.";
      toast.error(typeof msg === "string" ? msg : JSON.stringify(msg));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalWrap onClose={onClose}>
      <MHead title={`Reassign ${ticketId}`} onClose={onClose} icon={UserCog} />
      <div style={{ padding: 24 }}>
        <FF label="Reassign To">
          <select style={s.select} value={form.agent} onChange={upd("agent")}>
            {agents.map(a => <option key={a.name || a.id} value={a.name || a.username}>{a.name || a.username}</option>)}
          </select>
        </FF>
        <FF label="Reason for Reassignment *"><textarea style={s.textarea} value={form.reason} onChange={upd("reason")} placeholder="Required: briefly explain the reason..." /></FF>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button style={s.btnSecondary} onClick={onClose}>Cancel</button>
          <button style={s.btnPrimary} onClick={submit} disabled={loading}>
            <CheckCircle size={14} /> {loading ? "Reassigning..." : "Confirm Reassign"}
          </button>
        </div>
      </div>
    </ModalWrap>
  );
}

// ─── UNASSIGN MODAL ───────────────────────────────────────────────────────────
function UnassignModal({ ticketId, currentAgent, onClose, onUnassign }) {
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!reason.trim()) { toast.warning("Please provide a reason for unassignment."); return; }
    setLoading(true);
    try {
      await apiUnassignTicket(ticketId, reason);
      onUnassign();
      toast.success("Ticket unassigned successfully.");
      onClose();
    } catch (e) {
      const msg = e?.response?.data || "Failed to unassign ticket.";
      toast.error(typeof msg === "string" ? msg : JSON.stringify(msg));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalWrap onClose={onClose} maxWidth={420}>
      <MHead title={`Unassign ${ticketId}`} onClose={onClose} icon={UserMinus} />
      <div style={{ padding: 24 }}>
        <div style={{ background: C.amberLight, border: `1px solid #FDE68A`, borderRadius: 10, padding: "12px 16px", marginBottom: 18, display: "flex", alignItems: "center", gap: 10 }}>
          <AlertCircle size={15} color={C.amber} />
          <span style={{ fontSize: 13, color: C.amber, fontWeight: 600 }}>This will remove <b>{currentAgent}</b> from the ticket.</span>
        </div>
        <FF label="Reason for Unassignment *"><textarea style={s.textarea} value={reason} onChange={e => setReason(e.target.value)} placeholder="Required: explain why this agent is being removed..." /></FF>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button style={s.btnSecondary} onClick={onClose}>Cancel</button>
          <button style={{ ...s.btnDanger, background: C.red, color: C.white, border: "none" }} onClick={submit} disabled={loading}>
            <UserMinus size={14} /> {loading ? "Unassigning..." : "Confirm Unassign"}
          </button>
        </div>
      </div>
    </ModalWrap>
  );
}

// ─── ADMIN ASSIGN MODAL ───────────────────────────────────────────────────────
// Full role-filtered assignment modal for Administrators only
const ASSIGNABLE_ROLES = [
  { label: "Data Administrator", value: "Data Administrator", dbRole: "ROLE_DATA_ADMINISTRATOR" },
  { label: "Support Agent",      value: "Support Agent",      dbRole: "ROLE_SUPPORT_AGENT" },
  { label: "Employee",           value: "Employee",           dbRole: "ROLE_EMPLOYEE" },
  { label: "Manager",            value: "Manager",            dbRole: "ROLE_IT_MANAGER" },
];

function AdminAssignModal({ ticket, currentUser, onClose, onAssigned }) {
  const [selectedRole, setSelectedRole] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const [roleUsers, setRoleUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [step, setStep] = useState("select"); // "select" | "confirm"
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");

  const ticketId = ticket?.id || "";
  const ticketTitle = ticket?.title || "";
  const currentAgent = ticket?.agent || "Unassigned";
  const isAlreadyAssigned = currentAgent && currentAgent !== "Unassigned";

  // Fetch users when role changes
  useEffect(() => {
    if (!selectedRole) { setRoleUsers([]); setSelectedUser(null); setLoadError(""); return; }
    setLoadingUsers(true);
    setSelectedUser(null);
    setLoadError("");
    apiGetUsersByRole(selectedRole)
      .then(data => {
        const active = (data || []).filter(u =>
          u.status && (u.status.toLowerCase() === "approved" || u.status.toLowerCase() === "active")
        );
        setRoleUsers(active);
        if (active.length === 0) setLoadError(`No active users found for role: ${selectedRole}`);
      })
      .catch(err => {
        console.error("Failed to load users by role:", err);
        setLoadError("Failed to load users. Please try again.");
        setRoleUsers([]);
      })
      .finally(() => setLoadingUsers(false));
  }, [selectedRole]);

  const filteredUsers = roleUsers.filter(u => {
    if (!userSearch.trim()) return true;
    const q = userSearch.toLowerCase();
    return (
      (u.name && u.name.toLowerCase().includes(q)) ||
      (u.username && u.username.toLowerCase().includes(q)) ||
      (u.email && u.email.toLowerCase().includes(q))
    );
  });

  const canConfirm = selectedRole && selectedUser && selectedUser.id;
  const displayName = u => u.name || u.username || u.email || "Unknown";

  const handleConfirm = async () => {
    if (!canConfirm) return;
    setLoading(true);
    try {
      const dbId = ticket?.originalId || String(ticketId).replace(/^TKT-/i, "");
      let result;
      if (isAlreadyAssigned) {
        result = await apiAdminReassignTicket(dbId, selectedUser.id, selectedRole, "");
      } else {
        result = await apiAdminAssignTicket(dbId, selectedUser.id, selectedRole, "");
      }
      const assigneeName = result?.assigneeName || displayName(selectedUser);
      toast.success(`${ticketId} has been assigned to ${assigneeName}.`);
      onAssigned(assigneeName);
      onClose();
    } catch (err) {
      const msg = err?.response?.data || "Unable to assign the ticket. Please try again.";
      const friendly = typeof msg === "string" ? friendlyAssignError(msg) : "Unable to assign the ticket. Please try again.";
      toast.error(friendly);
    } finally {
      setLoading(false);
    }
  };

  function friendlyAssignError(msg) {
    if (!msg) return "Unable to assign the ticket. Please try again.";
    if (msg.toLowerCase().includes("forbidden") || msg.toLowerCase().includes("permission"))
      return "You do not have permission to assign tickets.";
    if (msg.toLowerCase().includes("inactive") || msg.toLowerCase().includes("not active"))
      return "This user is inactive and cannot be assigned tickets.";
    if (msg.toLowerCase().includes("role mismatch"))
      return "The selected assignee role is not valid.";
    if (msg.toLowerCase().includes("not found"))
      return "The selected user is no longer available.";
    if (msg.toLowerCase().includes("themselves"))
      return "Administrators cannot assign tickets to themselves.";
    if (msg.toLowerCase().includes("ticket") && msg.toLowerCase().includes("exist"))
      return "This ticket no longer exists.";
    return msg;
  }

  return (
    <ModalWrap onClose={onClose} maxWidth={560}>
      <MHead title={`${isAlreadyAssigned ? "Reassign" : "Assign"} Ticket`} onClose={onClose} icon={UserPlus} />

      {/* Ticket Info Header */}
      <div style={{ padding: "14px 24px", borderBottom: `1px solid ${C.border}`, background: C.surface }}>
        <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 2 }}>Ticket</div>
            <div style={{ fontSize: 13.5, fontWeight: 700, color: C.blue }}>{ticketId}</div>
          </div>
          <div style={{ flex: 1, minWidth: 120 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 2 }}>Title</div>
            <div style={{ fontSize: 13, fontWeight: 600, color: C.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{ticketTitle}</div>
          </div>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 2 }}>Current Assignee</div>
            <div style={{ fontSize: 13, fontWeight: 600, color: isAlreadyAssigned ? C.textSecondary : C.muted }}>{currentAgent}</div>
          </div>
        </div>
      </div>

      <div style={{ padding: 24 }}>
        {step === "select" ? (
          <>
            {/* Role Selector */}
            <FF label="Assign To — Role">
              <select
                id="admin-assign-role-select"
                style={s.select}
                value={selectedRole}
                onChange={e => { setSelectedRole(e.target.value); setSelectedUser(null); setUserSearch(""); }}
              >
                <option value="">Select role...</option>
                {ASSIGNABLE_ROLES.map(r => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
            </FF>

            {/* User Search */}
            {selectedRole && (
              <FF label="Search Assignee">
                <div style={{ display: "flex", alignItems: "center", gap: 8, background: C.white, border: `1px solid ${C.border}`, borderRadius: 8, padding: "0 12px" }}>
                  <Search size={14} color={C.muted} />
                  <input
                    id="admin-assign-user-search"
                    style={{ background: "transparent", border: "none", outline: "none", fontSize: 13.5, padding: "9px 6px", flex: 1, color: C.text }}
                    placeholder="Search by name or email..."
                    value={userSearch}
                    onChange={e => setUserSearch(e.target.value)}
                  />
                </div>
              </FF>
            )}

            {/* User List */}
            {selectedRole && (
              <div style={{ marginBottom: 16 }}>
                <label style={s.label}>Available Users</label>
                <div style={{ border: `1px solid ${C.border}`, borderRadius: 8, overflow: "hidden", maxHeight: 220, overflowY: "auto" }}>
                  {loadingUsers ? (
                    <div style={{ padding: "20px", textAlign: "center", color: C.muted, fontSize: 13 }}>Loading users...</div>
                  ) : loadError ? (
                    <div style={{ padding: "20px", textAlign: "center", color: C.amber, fontSize: 13 }}>{loadError}</div>
                  ) : filteredUsers.length === 0 ? (
                    <div style={{ padding: "20px", textAlign: "center", color: C.muted, fontSize: 13 }}>
                      No active users found for this role.
                    </div>
                  ) : filteredUsers.map(u => {
                    const name = displayName(u);
                    const isSelected = selectedUser?.id === u.id;
                    return (
                      <div
                        key={u.id}
                        id={`assign-user-${u.id}`}
                        onClick={() => setSelectedUser(u)}
                        style={{
                          display: "flex", alignItems: "center", gap: 12,
                          padding: "11px 16px",
                          borderBottom: `1px solid ${C.border}`,
                          cursor: "pointer",
                          background: isSelected ? C.blueLight : "transparent",
                          transition: "background 0.1s",
                        }}
                        onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = C.surface; }}
                        onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = "transparent"; }}
                      >
                        <div style={{ width: 10, height: 10, borderRadius: "50%", border: `2px solid ${isSelected ? C.blue : C.border}`, background: isSelected ? C.blue : "transparent", flexShrink: 0 }} />
                        <Av name={name} size={28} g1={isSelected ? C.blue : C.muted} g2={isSelected ? "#0891B2" : C.placeholder} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 13.5, fontWeight: 600, color: isSelected ? C.blue : C.text }}>{name}</div>
                          <div style={{ fontSize: 12, color: C.muted }}>{u.email || u.department || ""}</div>
                        </div>
                        {isSelected && <CheckCircle size={14} color={C.blue} />}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Selected Assignee Preview */}
            {selectedUser && (
              <div style={{ background: C.blueLight, border: `1px solid ${C.blue}30`, borderRadius: 10, padding: "12px 16px", marginBottom: 16, display: "flex", alignItems: "center", gap: 12 }}>
                <Av name={displayName(selectedUser)} size={34} />
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: C.blue }}>{displayName(selectedUser)}</div>
                  <div style={{ fontSize: 12, color: C.textSecondary }}>Role: {selectedRole}</div>
                </div>
                <CheckCircle size={16} color={C.blue} style={{ marginLeft: "auto" }} />
              </div>
            )}

            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", paddingTop: 4 }}>
              <button style={s.btnSecondary} onClick={onClose} id="admin-assign-cancel">Cancel</button>
              <button
                id="admin-assign-next"
                style={{
                  ...s.btnPrimary,
                  opacity: canConfirm ? 1 : 0.5,
                  cursor: canConfirm ? "pointer" : "not-allowed",
                }}
                disabled={!canConfirm}
                onClick={() => setStep("confirm")}
              >
                <UserPlus size={14} /> Review Assignment
              </button>
            </div>
          </>
        ) : (
          // ── Confirmation Step ──
          <>
            <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: 20, marginBottom: 20 }}>
              <div style={{ fontSize: 13.5, fontWeight: 700, color: C.text, marginBottom: 16 }}>
                {isAlreadyAssigned ? "Reassign" : "Assign"} {ticketId} to {displayName(selectedUser)}?
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {[[
                  "Ticket", ticketId
                ], [
                  "Title", ticketTitle
                ], [
                  isAlreadyAssigned ? "Previous Assignee" : "Current Assignee", currentAgent
                ], [
                  "New Assignee", displayName(selectedUser)
                ], [
                  "Role", selectedRole
                ]].map(([label, val]) => (
                  <div key={label} style={{ display: "flex", gap: 12, alignItems: "baseline" }}>
                    <span style={{ fontSize: 12, color: C.muted, width: 130, flexShrink: 0 }}>{label}</span>
                    <span style={{ fontSize: 13, fontWeight: 600, color: C.text }}>{val}</span>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 14, fontSize: 12.5, color: C.textSecondary, display: "flex", alignItems: "center", gap: 6 }}>
                <AlertCircle size={13} color={C.amber} />
                This action will change the ticket assignee and create an audit record.
              </div>
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button style={s.btnSecondary} onClick={() => setStep("select")} id="admin-assign-back">Back</button>
              <button
                id="admin-assign-confirm"
                style={{ ...s.btnPrimary, opacity: loading ? 0.7 : 1 }}
                disabled={loading}
                onClick={handleConfirm}
              >
                <CheckCircle size={14} /> {loading ? "Assigning..." : "Confirm Assignment"}
              </button>
            </div>
          </>
        )}
      </div>
    </ModalWrap>
  );
}

// ─── NEW ARTICLE MODAL ────────────────────────────────────────────────────────
function NewArticleModal({ prefillTitle = "", prefillCat = "", onClose, onPublish }) {
  const [form, setForm] = useState({ title: prefillTitle, category: prefillCat || "Hardware", audience: "All Users", content: "", tags: "", status: "Published" });
  const upd = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));
  const submit = async () => {
    if (!form.title || !form.content) { toast.warning("Please fill in all required fields."); return; }
    try {
      const created = await apiCreateArticle({
        title: form.title,
        category: form.category,
        audience: form.audience,
        preview: form.content.slice(0, 120) + "...",
        content: form.content,
        tags: form.tags,
        status: form.status,
        views: 0,
        helpful: 90
      });
      const mapped = {
        id: created.id,
        title: created.title,
        category: created.category,
        preview: created.preview,
        views: created.views || 0,
        helpful: created.helpful || 90,
        date: new Date(created.createdAt || Date.now()).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
        content: Array.isArray(created.content) ? created.content : [{ heading: "Article Content", body: created.content || form.content }]
      };
      onPublish(mapped);
      toast.success("Article published to Knowledge Base.");
      onClose();
    } catch (e) {
      console.error("Failed to create article:", e);
      toast.error("Failed to publish article.");
    }
  };
  return (
    <ModalWrap onClose={onClose}>
      <MHead title="New KB Article" onClose={onClose} icon={BookMarked} />
      <div style={{ padding: 24 }}>
        <FF label="Article Title *"><input style={s.input} value={form.title} onChange={upd("title")} placeholder="Enter article title" /></FF>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <FF label="Category">
            <select style={s.select} value={form.category} onChange={upd("category")}>
              {["Hardware", "Software", "Network", "Access"].map(c => <option key={c}>{c}</option>)}
            </select>
          </FF>
          <FF label="Target Audience">
            <select style={s.select} value={form.audience} onChange={upd("audience")}>
              {["All Users", "IT Staff Only", "Managers"].map(a => <option key={a}>{a}</option>)}
            </select>
          </FF>
        </div>
        <FF label="Article Content *"><textarea style={{ ...s.textarea, minHeight: 140 }} value={form.content} onChange={upd("content")} placeholder="Write the article content here..." /></FF>
        <FF label="Tags"><input style={s.input} value={form.tags} onChange={upd("tags")} placeholder="e.g. windows, driver, network" /></FF>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button style={s.btnSecondary} onClick={onClose}>Cancel</button>
          <button style={s.btnPrimary} onClick={submit}><Send size={14} /> Publish Article</button>
        </div>
      </div>
    </ModalWrap>
  );
}

// ─── EXPORT MODAL ─────────────────────────────────────────────────────────────
function ExportModal({ onClose }) {
  const [fmt, setFmt] = useState("CSV Data");
  const [period, setPeriod] = useState("Last 30 Days");
  const [checks, setChecks] = useState({ tickets: true, sla: true, team: true, ai: false });
  const toggle = (k) => setChecks(p => ({ ...p, [k]: !p[k] }));
  const doExport = async () => {
    onClose();
    toast.success(`Generating ${fmt} for ${period}...`);
    try {
        const data = await apiGetTickets();
        const csv = "ID,Title,Category,Priority,Status\n" + data.map(t => `${t.id},"${t.title}",${t.category || ""},${t.priority},${t.status}`).join("\n");
        const a = document.createElement("a"); a.href = "data:text/csv;charset=utf-8," + encodeURIComponent(csv); a.download = `helpdesk-report-${Date.now()}.csv`; a.click();
    } catch (e) {
        toast.error("Failed to export data.");
    }
  };
  return (
    <ModalWrap onClose={onClose}>
      <MHead title="Export Report" onClose={onClose} icon={Download} />
      <div style={{ padding: 24 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <FF label="Format">
            <select style={s.select} value={fmt} onChange={e => setFmt(e.target.value)}>
              {["PDF Report", "CSV Data", "Excel Spreadsheet"].map(f => <option key={f}>{f}</option>)}
            </select>
          </FF>
          <FF label="Period">
            <select style={s.select} value={period} onChange={e => setPeriod(e.target.value)}>
              {["Last 7 Days", "Last 30 Days", "This Quarter", "Custom Range"].map(p => <option key={p}>{p}</option>)}
            </select>
          </FF>
        </div>
        <div style={{ marginBottom: 20 }}>
          <label style={s.label}>Include Sections</label>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {[["tickets", "Ticket Summary", FileText], ["sla", "SLA Compliance", Clock], ["team", "Team Performance", Users], ["ai", "AI Accuracy", Brain]].map(([k, lbl, Icon]) => (
              <label key={k} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 8, border: `1px solid ${checks[k] ? C.blue : C.border}`, background: checks[k] ? C.blueLight : C.white, cursor: "pointer", fontSize: 13, color: C.text, fontWeight: 500 }}>
                <input type="checkbox" checked={checks[k]} onChange={() => toggle(k)} style={{ accentColor: C.blue }} />
                <Icon size={13} color={checks[k] ? C.blue : C.muted} />
                {lbl}
              </label>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button style={s.btnSecondary} onClick={onClose}>Cancel</button>
          <button style={s.btnPrimary} onClick={doExport}><Download size={14} /> Download Report</button>
        </div>
      </div>
    </ModalWrap>
  );
}


// ─── STATUS UPDATE MODAL ──────────────────────────────────────────────────────
function StatusUpdateModal({ ticketId, currentStatus, onClose, onUpdate }) {
  const [status, setStatus] = useState(currentStatus);
  const submit = () => { onUpdate(status); toast.success(`Status updated to ${status}.`); onClose(); };
  return (
    <ModalWrap onClose={onClose} maxWidth={380}>
      <MHead title={`Update Status — #${ticketId}`} onClose={onClose} icon={RefreshCw} />
      <div style={{ padding: 24 }}>
        <FF label="New Status">
          <select style={s.select} value={status} onChange={e => setStatus(e.target.value)}>
            {["Open", "In Progress", "Awaiting Response", "Resolved", "Closed"].map(st => <option key={st}>{st}</option>)}
          </select>
        </FF>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button style={s.btnSecondary} onClick={onClose}>Cancel</button>
          <button style={s.btnPrimary} onClick={submit}><CheckCircle size={14} /> Update Status</button>
        </div>
      </div>
    </ModalWrap>
  );
}

// ─── AUTH SCREEN ──────────────────────────────────────────────────────────────
function AuthScreen({ onLogin }) {
  const [tab, setTab] = useState("signin");
  const [role, setRole] = useState("Employee");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [reg, setReg] = useState({ name: "", email: "", dept: "", phone: "", role: "Employee", pass: "", confirm: "" });

  const handleSignIn = async () => {
    if (!email || !pass) { toast.warning("Please enter email and password."); return; }
    
    // DEMO MOCK LOGIN AS REQUESTED
    const demoAccounts = {
      "employee@smarthelpdesk.com": "Employee",
      "agent@smarthelpdesk.com": "Support Agent",
      "manager@smarthelpdesk.com": "IT Manager",
      "admin@smarthelpdesk.com": "Administrator"
    };
    
    if (demoAccounts[email.toLowerCase()]) {
      const mockRole = demoAccounts[email.toLowerCase()];
      onLogin(mockRole, "Demo " + mockRole, email);
      toast.success(`Welcome back, Demo ${mockRole}!`);
      return;
    }
    
    // STRICT FRONTEND CHECK FOR ADMINISTRATOR ROLE
    if (role === "Administrator") {
      const allowedAdmins = ["ajayoffical2007", "ajayoffical2007@gmail.com", "aswin2006@gmail.com"];
      if (!allowedAdmins.includes(email.trim().toLowerCase())) {
        toast.error("Access Denied: You are not an authorized Administrator.");
        return;
      }
    }

    try {
      const res = await apiLogin({ username: email, password: pass });
      
      // Strict backend role verification for ALL roles
      const expectedRole = "ROLE_" + role.toUpperCase().replace(" ", "_");
      if (res.role !== expectedRole && res.role !== role && normalizeRole(res.role) !== role) {
         toast.error("This account is not registered for this role.");
         return;
      }

      if (res.token) {
        localStorage.setItem("token", res.token);
        const name = res.name || res.username || res.email || email;
        const normalized = normalizeRole(res.role || role);
        onLogin(normalized, name, email);
        toast.success(`Welcome back, ${name.split(" ")[0]}!`);
      }
    } catch (err) {
      if (err.response && err.response.status === 401) {
        toast.error("Invalid email or password.");
      } else if (err.response && err.response.status === 404) {
        toast.error("No account found with this email. Please sign up first.");
      } else {
        toast.error("Unable to connect to the server. Please try again.");
      }
    }
  };

  const handleSignUp = async () => {
    if (!reg.name || !reg.email || !reg.dept || !reg.phone || !reg.pass || !reg.confirm) { toast.warning("Please fill in all required fields."); return; }
    if (reg.pass !== reg.confirm) { toast.error("Passwords do not match."); return; }
    try {
      await apiRegister({ username: reg.email, email: reg.email, password: reg.pass, role: reg.role, name: reg.name, department: reg.dept, phone: reg.phone });
      // Automatically login after successful signup
      const res = await apiLogin({ username: reg.email, password: reg.pass });
      if (res.token) {
        localStorage.setItem("token", res.token);
        const name = res.username || res.email || reg.email;
        onLogin(res.role || reg.role, name, reg.email);
        toast.success("Account created and logged in successfully!");
      }
    } catch (err) {
      if (err.response && err.response.status === 409) {
        toast.error("An account with this email already exists. Please sign in instead.");
      } else {
        toast.error("Unable to connect to the server. Please try again.");
      }
    }
  };

  const roles = [
    { label: "Employee", icon: User, desc: "Submit & track tickets" },
    { label: "Support Agent", icon: Headphones, desc: "Handle & resolve tickets" },
    { label: "IT Manager", icon: BarChart3, desc: "Monitor & report" },
    { label: "Administrator", icon: ShieldCheck, desc: "Manage system & users" },
  ];
  const updReg = (k) => (e) => setReg(p => ({ ...p, [k]: e.target.value }));

  return (
    <div style={{ minHeight: "100vh", background: "#F8FAFC", display: "flex", fontFamily: "'Inter', sans-serif" }}>
      {/* Left Panel */}
      <div style={{ width: 480, background: "linear-gradient(145deg, #1E40AF 0%, #1D4ED8 40%, #2563EB 70%, #0891B2 100%)", display: "flex", flexDirection: "column", justifyContent: "center", padding: "60px 56px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -80, right: -80, width: 320, height: 320, borderRadius: "50%", background: "rgba(255,255,255,0.05)" }} />
        <div style={{ position: "absolute", bottom: -60, left: -40, width: 240, height: 240, borderRadius: "50%", background: "rgba(255,255,255,0.04)" }} />
        <div style={{ position: "relative" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 48 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Shield size={22} color="#fff" />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 18, color: "#fff", letterSpacing: "-0.3px" }}>Smart Helpdesk</div>
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", marginTop: 1 }}>IT Support Platform</div>
            </div>
          </div>
          <h1 style={{ fontSize: 36, fontWeight: 800, color: "#fff", lineHeight: 1.15, marginBottom: 16, letterSpacing: "-1px" }}>
            Enterprise IT<br />Support, Simplified.
          </h1>
          <p style={{ fontSize: 15, color: "rgba(255,255,255,0.75)", lineHeight: 1.7, marginBottom: 48 }}>
            Streamline ticket management, automate classifications, and deliver faster resolutions — all in one platform.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {[
              { icon: Zap, label: "AI-powered ticket classification" },
              { icon: Clock, label: "Automated SLA tracking" },
              { icon: BarChart3, label: "Advanced analytics & reporting" },
            ].map(({ icon: Icon, label }) => (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Icon size={15} color="#fff" />
                </div>
                <span style={{ fontSize: 13.5, color: "rgba(255,255,255,0.85)", fontWeight: 500 }}>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 60px" }}>
        <div style={{ width: "100%", maxWidth: 440 }}>
          <div style={{ marginBottom: 32 }}>
            <h2 style={{ fontSize: 26, fontWeight: 800, color: C.text, marginBottom: 6, letterSpacing: "-0.5px" }}>
              {tab === "signin" ? "Welcome back" : "Create an account"}
            </h2>
            <p style={{ fontSize: 14, color: C.textSecondary }}>
              {tab === "signin" ? "Sign in to your workspace to continue." : "Register to access Smart Helpdesk."}
            </p>
          </div>

          {/* Tab Toggle */}
          <div style={{ display: "flex", background: C.surface, borderRadius: 10, padding: 4, marginBottom: 28 }}>
            {["signin", "signup"].map(t => (
              <button key={t} onClick={() => setTab(t)} style={{ flex: 1, background: tab === t ? C.white : "transparent", color: tab === t ? C.text : C.muted, border: "none", borderRadius: 7, padding: "9px 0", fontSize: 13.5, fontWeight: tab === t ? 600 : 500, cursor: "pointer", transition: "all 0.2s", boxShadow: tab === t ? "0 1px 3px rgba(0,0,0,0.08)" : "none" }}>
                {t === "signin" ? "Sign In" : "Sign Up"}
              </button>
            ))}
          </div>

          {tab === "signin" ? (
            <>
              <div style={{ marginBottom: 20 }}>
                <label style={s.label}>Sign in as</label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  {roles.map(r => {
                    const Icon = r.icon;
                    const active = role === r.label;
                    return (
                      <button key={r.label} onClick={() => setRole(r.label)} style={{ background: active ? C.blueLight : C.white, border: `1.5px solid ${active ? C.blue : C.border}`, borderRadius: 10, padding: "10px 12px", cursor: "pointer", textAlign: "left", transition: "all 0.15s" }}>
                        <Icon size={16} color={active ? C.blue : C.muted} style={{ marginBottom: 4, display: "block" }} />
                        <div style={{ fontSize: 12.5, fontWeight: 600, color: active ? C.blue : C.text }}>{r.label}</div>
                        <div style={{ fontSize: 11, color: active ? C.blue : C.muted, marginTop: 1 }}>{r.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
              <FF label="Email Address">
                <input style={s.input} value={email} onChange={e => setEmail(e.target.value)} placeholder="Enter your email" />
              </FF>
              <FF label="Password">
                <input style={s.input} type="password" value={pass} onChange={e => setPass(e.target.value)} placeholder="Enter your password" onKeyDown={e => e.key === "Enter" && handleSignIn()} />
              </FF>
              <div style={{ textAlign: "right", marginTop: "-8px", marginBottom: "20px" }}>
                <button style={{ background: "none", border: "none", color: C.blue, cursor: "pointer", fontSize: 13, fontWeight: 500 }} onClick={() => toast.info("Password reset link sent to your email (Demo).")}>Forgot Password?</button>
              </div>
              <button onClick={handleSignIn} style={{ ...s.btnPrimary, width: "100%", padding: "12px 0", fontSize: 14.5, justifyContent: "center", marginBottom: 16, borderRadius: 10 }}>
                Sign In <ChevronRight size={16} />
              </button>
              <div style={{ textAlign: "center", fontSize: 13.5, color: C.textSecondary }}>
                {"Don't have an account? "}
                <button style={{ background: "none", border: "none", color: C.blue, cursor: "pointer", fontSize: 13.5, fontWeight: 600 }} onClick={() => setTab("signup")}>Sign Up</button>
              </div>
            </>
          ) : (
            <>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                <FF label="Full Name *"><input style={s.input} value={reg.name} onChange={updReg("name")} placeholder="Your full name" /></FF>
                <FF label="Email Address *"><input style={s.input} value={reg.email} onChange={updReg("email")} placeholder="Your official email" /></FF>
                <FF label="Department *"><input style={s.input} value={reg.dept} onChange={updReg("dept")} placeholder="e.g. CSE, ECE, AD" /></FF>
                <FF label="Phone Number *"><input style={s.input} value={reg.phone} onChange={updReg("phone")} placeholder="Enter phone number" /></FF>
                <FF label="Password *"><input style={s.input} type="password" value={reg.pass} onChange={updReg("pass")} placeholder="Create a password" /></FF>
                <FF label="Confirm Password *"><input style={s.input} type="password" value={reg.confirm} onChange={updReg("confirm")} placeholder="Re-enter password" /></FF>
              </div>
              <FF label="Role">
                <select style={s.select} value={reg.role} onChange={updReg("role")}>
                  {["Employee", "Support Agent", "IT Manager"].map(r => <option key={r}>{r}</option>)}
                </select>
              </FF>
              <button onClick={handleSignUp} style={{ ...s.btnPrimary, width: "100%", padding: "12px 0", fontSize: 14.5, justifyContent: "center", marginBottom: 16, borderRadius: 10 }}>
                Create Account <ChevronRight size={16} />
              </button>
              <div style={{ textAlign: "center", fontSize: 13.5, color: C.textSecondary }}>
                Already have an account?{" "}
                <button style={{ background: "none", border: "none", color: C.blue, cursor: "pointer", fontSize: 13.5, fontWeight: 600 }} onClick={() => setTab("signin")}>Sign In</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── AI PANEL ─────────────────────────────────────────────────────────────────
function AIPanel({ result }) {
  return (
    <div style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 12, padding: 18, boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 30, height: 30, borderRadius: 8, background: C.purpleLight, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Brain size={14} color={C.purple} />
          </div>
          <span style={{ fontWeight: 700, fontSize: 13, color: C.text }}>AI Classification</span>
        </div>
        <span style={{ background: C.purpleLight, color: C.purple, borderRadius: 6, padding: "3px 9px", fontSize: 11, fontWeight: 700, display: "flex", alignItems: "center", gap: 4 }}>
          <Zap size={10} />LIVE
        </span>
      </div>
      {result ? (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 14 }}>
            {[["Category", result.category], ["Sub-type", result.sub], ["Confidence", `${result.confidence}%`], ["Routing", result.team]].map(([k, v]) => (
              <div key={k} style={{ background: C.surface, borderRadius: 8, padding: "9px 12px" }}>
                <div style={{ fontSize: 10.5, color: C.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 3 }}>{k}</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: k === "Confidence" ? C.purple : C.text }}>{v}</div>
              </div>
            ))}
          </div>
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
              <span style={{ fontSize: 12, color: C.textSecondary, fontWeight: 500 }}>AI Confidence</span>
              <span style={{ fontSize: 12, color: C.purple, fontWeight: 700 }}>{result.confidence}%</span>
            </div>
            <ProgressBar value={result.confidence} color={C.purple} h={6} />
          </div>
        </>
      ) : (
        <div style={{ background: C.surface, borderRadius: 10, padding: "18px 16px", textAlign: "center" }}>
          <Brain size={24} color={C.muted} style={{ margin: "0 auto 8px", display: "block" }} />
          <div style={{ fontSize: 13, color: C.textSecondary, lineHeight: 1.6 }}>Start typing your issue — AI will auto-classify and suggest routing</div>
        </div>
      )}
    </div>
  );
}

// ─── KNOWLEDGE BASE ───────────────────────────────────────────────────────────
// ─── ARTICLE EDITOR COMPONENT (ADMIN ONLY) ──────────────────────────────────
function ArticleEditor({ article, onBack, onSaveSuccess, currentUser = "Administrator" }) {
  // Parse initial content
  const initialContent = typeof article.content === "string" 
    ? article.content 
    : (Array.isArray(article.content) ? article.content.map(c => (c.heading ? `### ${c.heading}\n` : '') + (c.body || '')).join("\n\n") : "");

  let initialSteps = [];
  try {
    if (article.troubleshootingSteps) {
      initialSteps = typeof article.troubleshootingSteps === "string" 
        ? JSON.parse(article.troubleshootingSteps) 
        : article.troubleshootingSteps;
      if (!Array.isArray(initialSteps)) initialSteps = [String(article.troubleshootingSteps)];
    }
  } catch {
    initialSteps = (article.troubleshootingSteps || "").split("\n").filter(Boolean);
  }
  if (initialSteps.length === 0) initialSteps = ["Check physical connections and power indicator", "Run built-in diagnostic test", "Restart the system and verify resolution"];

  let initialIssues = [];
  try {
    if (article.relatedIssues) {
      initialIssues = typeof article.relatedIssues === "string" 
        ? JSON.parse(article.relatedIssues) 
        : article.relatedIssues;
      if (!Array.isArray(initialIssues)) initialIssues = [String(article.relatedIssues)];
    }
  } catch {
    initialIssues = (article.relatedIssues || "").split(",").map(s => s.trim()).filter(Boolean);
  }

  // State
  const [title, setTitle] = useState(article.title || "");
  const [category, setCategory] = useState(article.category || "Hardware");
  const [audience, setAudience] = useState(article.audience || "All Users");
  const [tags, setTags] = useState(article.tags || "");
  const [content, setContent] = useState(initialContent);
  const [steps, setSteps] = useState(initialSteps);
  const [newStepText, setNewStepText] = useState("");
  const [issues, setIssues] = useState(initialIssues);
  const [newIssueText, setNewIssueText] = useState("");
  
  // Autosave & draft state
  const [autosaveStatus, setAutosaveStatus] = useState("saved"); // 'saved' | 'saving' | 'unsaved' | 'error'
  const [lastSavedTime, setLastSavedTime] = useState(article.draftUpdatedAt ? new Date(article.draftUpdatedAt).toLocaleTimeString() : "Just now");
  const [showDraftBanner, setShowDraftBanner] = useState(Boolean(article.hasDraft && article.draftTitle));
  const [previewMode, setPreviewMode] = useState(false);
  const isDirtyRef = useRef(false);

  // Versions state
  const [versions, setVersions] = useState([]);
  const [loadingVersions, setLoadingVersions] = useState(true);
  const [viewVersion, setViewVersion] = useState(null);
  const [compareVersion, setCompareVersion] = useState(null);
  const [restoreTarget, setRestoreTarget] = useState(null);
  const [restoring, setRestoring] = useState(false);

  // Publish Modal state
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [changeSummary, setChangeSummary] = useState("");
  const [publishing, setPublishing] = useState(false);

  const textareaRef = useRef(null);

  // Load versions on mount
  const fetchVersions = useCallback(async () => {
    if (!article?.id) return;
    try {
      setLoadingVersions(true);
      const data = await apiGetArticleVersions(article.id);
      setVersions(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load article versions:", err);
    } finally {
      setLoadingVersions(false);
    }
  }, [article?.id]);

  useEffect(() => {
    fetchVersions();
  }, [fetchVersions]);

  // Check localStorage for crash recovery
  useEffect(() => {
    try {
      const cached = localStorage.getItem(`kb_draft_${article.id}`);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && parsed.title && parsed.title !== article.title) {
          setShowDraftBanner(true);
        }
      }
    } catch {}
  }, [article.id, article.title]);

  // Autosave logic (debounced 3.5 seconds after changes)
  const triggerDraftSave = useCallback(async (customPayload = null) => {
    if (!article?.id) return;
    setAutosaveStatus("saving");
    try {
      const payload = customPayload || {
        draftTitle: title,
        draftCategory: category,
        draftContent: content,
        draftTags: tags,
        draftTroubleshootingSteps: JSON.stringify(steps),
        draftRelatedIssues: JSON.stringify(issues),
      };
      await apiSaveArticleDraft(article.id, payload);
      try {
        localStorage.setItem(`kb_draft_${article.id}`, JSON.stringify({ ...payload, updatedAt: Date.now() }));
      } catch {}
      setAutosaveStatus("saved");
      setLastSavedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      isDirtyRef.current = false;
    } catch (err) {
      console.error("Autosave draft failed:", err);
      setAutosaveStatus("error");
    }
  }, [article?.id, title, category, content, tags, steps, issues]);

  useEffect(() => {
    if (!isDirtyRef.current) return;
    setAutosaveStatus("unsaved");
    const timer = setTimeout(() => {
      triggerDraftSave();
    }, 3500);
    return () => clearTimeout(timer);
  }, [title, category, audience, tags, content, steps, issues, triggerDraftSave]);

  const markDirty = () => {
    isDirtyRef.current = true;
    setAutosaveStatus("unsaved");
  };

  // Restore draft handler
  const handleLoadDraft = () => {
    try {
      const cached = localStorage.getItem(`kb_draft_${article.id}`);
      const parsed = cached ? JSON.parse(cached) : null;
      if (article.draftTitle || parsed?.draftTitle || parsed?.title) {
        setTitle(article.draftTitle || parsed?.draftTitle || parsed?.title || title);
        if (article.draftCategory || parsed?.draftCategory) setCategory(article.draftCategory || parsed.draftCategory);
        if (article.draftContent || parsed?.draftContent) setContent(article.draftContent || parsed.draftContent);
        if (article.draftTags || parsed?.draftTags) setTags(article.draftTags || parsed.draftTags);
        if (article.draftTroubleshootingSteps || parsed?.draftTroubleshootingSteps) {
          try {
            const raw = article.draftTroubleshootingSteps || parsed.draftTroubleshootingSteps;
            const parsedSteps = typeof raw === "string" ? JSON.parse(raw) : raw;
            if (Array.isArray(parsedSteps)) setSteps(parsedSteps);
          } catch {}
        }
        toast.success("Draft content restored into editor.");
      }
    } catch (e) {
      toast.error("Could not load draft.");
    }
    setShowDraftBanner(false);
  };

  const handleDiscardDraft = () => {
    try {
      localStorage.removeItem(`kb_draft_${article.id}`);
    } catch {}
    setShowDraftBanner(false);
    toast.info("Draft banner dismissed.");
  };

  // Markdown format insertion helpers
  const insertFormatting = (prefix, suffix = "") => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = content.substring(start, end) || "text";
    const replacement = `${prefix}${selected}${suffix}`;
    const newContent = content.substring(0, start) + replacement + content.substring(end);
    setContent(newContent);
    markDirty();
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + prefix.length, start + prefix.length + selected.length);
    }, 0);
  };

  // Steps handling
  const handleAddStep = () => {
    if (!newStepText.trim()) return;
    setSteps(prev => [...prev, newStepText.trim()]);
    setNewStepText("");
    markDirty();
  };

  const handleRemoveStep = (idx) => {
    setSteps(prev => prev.filter((_, i) => i !== idx));
    markDirty();
  };

  // Issues handling
  const handleAddIssue = () => {
    if (!newIssueText.trim()) return;
    if (!issues.includes(newIssueText.trim())) {
      setIssues(prev => [...prev, newIssueText.trim()]);
      markDirty();
    }
    setNewIssueText("");
  };

  const handleRemoveIssue = (idx) => {
    setIssues(prev => prev.filter((_, i) => i !== idx));
    markDirty();
  };

  // Publish handler
  const handleConfirmPublish = async () => {
    if (!changeSummary.trim()) {
      toast.warning("Please provide a change summary for version history.");
      return;
    }
    setPublishing(true);
    try {
      const payload = {
        title,
        category,
        audience,
        content,
        tags,
        troubleshootingSteps: JSON.stringify(steps),
        relatedIssues: JSON.stringify(issues),
        changeSummary: changeSummary.trim(),
      };
      const updatedArticle = await apiPublishArticleDraft(article.id, payload);
      try {
        localStorage.removeItem(`kb_draft_${article.id}`);
      } catch {}
      toast.success(`Published as Version ${updatedArticle.currentVersion || (article.currentVersion || 1) + 1}!`);
      setShowPublishModal(false);
      onSaveSuccess({
        ...updatedArticle,
        id: updatedArticle.id || article.id,
        title: updatedArticle.title || title,
        category: updatedArticle.category || category,
        content: updatedArticle.content || content,
        preview: content.slice(0, 120) + "...",
        currentVersion: updatedArticle.currentVersion || (article.currentVersion || 1) + 1,
        date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      });
    } catch (err) {
      console.error("Publish failed:", err);
      const msg = err?.response?.data?.message || err?.response?.data || "Failed to publish article changes.";
      toast.error(typeof msg === "string" ? msg : JSON.stringify(msg));
    } finally {
      setPublishing(false);
    }
  };

  // Restore version handler
  const handleConfirmRestore = async () => {
    if (!restoreTarget) return;
    setRestoring(true);
    try {
      const restored = await apiRestoreArticleVersion(article.id, restoreTarget.id);
      toast.success(`Restored Version ${restoreTarget.versionNumber} as new Version ${restored.currentVersion}!`);
      setRestoreTarget(null);
      setViewVersion(null);
      setCompareVersion(null);
      fetchVersions();
      // Update form with restored content
      setTitle(restored.title || restoreTarget.title);
      setCategory(restored.category || restoreTarget.category);
      setContent(restored.content || restoreTarget.content);
      setTags(restored.tags || restoreTarget.tags || "");
      if (restored.troubleshootingSteps || restoreTarget.troubleshootingSteps) {
        try {
          const raw = restored.troubleshootingSteps || restoreTarget.troubleshootingSteps;
          const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
          if (Array.isArray(parsed)) setSteps(parsed);
        } catch {}
      }
      onSaveSuccess({
        ...restored,
        id: restored.id || article.id,
        title: restored.title || restoreTarget.title,
        category: restored.category || restoreTarget.category,
        content: restored.content || restoreTarget.content,
        preview: (restored.content || restoreTarget.content || "").slice(0, 120) + "...",
        currentVersion: restored.currentVersion,
        date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      });
    } catch (err) {
      console.error("Restore failed:", err);
      toast.error("Failed to restore version.");
    } finally {
      setRestoring(false);
    }
  };

  return (
    <div>
      {/* Top Header & Navigation */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button style={{ ...s.btnSecondary, padding: "7px 14px", display: "flex", alignItems: "center", gap: 6 }} onClick={onBack}>
            <ChevronLeft size={15} /> Back to Article
          </button>
          <ChevronRight size={14} color={C.muted} />
          <span style={{ fontSize: 13.5, color: C.textSecondary, fontWeight: 500 }}>
            Editing <strong style={{ color: C.text }}>{article.title}</strong>
          </span>
          <span style={{ fontSize: 11.5, fontWeight: 700, color: C.blue, background: C.blueLight, padding: "3px 9px", borderRadius: 6 }}>
            v{article.currentVersion || 1}
          </span>
        </div>

        {/* Autosave Status Pill & Actions */}
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, padding: "6px 12px", background: C.white, border: `1px solid ${C.border}`, borderRadius: 8 }}>
            {autosaveStatus === "saving" && (
              <>
                <RefreshCw size={13} color={C.blue} className="spin" />
                <span style={{ color: C.blue, fontWeight: 600 }}>Autosaving draft...</span>
              </>
            )}
            {autosaveStatus === "saved" && (
              <>
                <CheckCircle2 size={13} color={C.green} />
                <span style={{ color: C.green, fontWeight: 600 }}>Draft saved ({lastSavedTime})</span>
              </>
            )}
            {autosaveStatus === "unsaved" && (
              <>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: C.amber, display: "inline-block" }} />
                <span style={{ color: C.amber, fontWeight: 600 }}>Unsaved edits</span>
              </>
            )}
            {autosaveStatus === "error" && (
              <>
                <AlertCircle size={13} color={C.red} />
                <span style={{ color: C.red, fontWeight: 600 }}>Autosave failed</span>
              </>
            )}
          </div>

          <button style={{ ...s.btnSecondary, padding: "8px 14px" }} onClick={() => triggerDraftSave()}>
            <Save size={14} /> Save Draft
          </button>

          <button 
            style={{ ...s.btnSecondary, padding: "8px 14px", background: previewMode ? C.blueLight : C.white, color: previewMode ? C.blue : C.textSecondary, borderColor: previewMode ? C.blue : C.border }} 
            onClick={() => setPreviewMode(!previewMode)}
          >
            <Eye size={14} /> {previewMode ? "Editor View" : "Live Preview"}
          </button>

          <button style={{ ...s.btnPrimary, padding: "8px 16px" }} onClick={() => setShowPublishModal(true)}>
            <Send size={14} /> Publish Changes
          </button>
        </div>
      </div>

      {/* Draft Recovery Notification Banner */}
      {showDraftBanner && (
        <div style={{ background: C.amberLight, border: `1px solid ${C.amber}40`, borderRadius: 10, padding: "12px 18px", marginBottom: 20, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <AlertTriangle size={18} color={C.amber} />
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 700, color: "#92400E" }}>Unpublished Draft Found</div>
              <div style={{ fontSize: 12.5, color: "#78350F" }}>
                An unpublished draft was detected from {article.draftUpdatedAt ? new Date(article.draftUpdatedAt).toLocaleString() : "a recent session"}.
              </div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button style={{ ...s.btnPrimary, background: C.amber, color: C.white, border: "none", fontSize: 12.5, padding: "6px 12px" }} onClick={handleLoadDraft}>
              Resume Draft
            </button>
            <button style={{ ...s.btnSecondary, fontSize: 12.5, padding: "6px 12px" }} onClick={handleDiscardDraft}>
              Discard
            </button>
          </div>
        </div>
      )}

      {/* Main Two-Column Layout */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 24, alignItems: "start" }}>
        {/* Left Column: Editor Workspace */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <Card>
            {/* Title Input */}
            <div style={{ marginBottom: 18 }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 6 }}>
                Article Title *
              </label>
              <input 
                style={{ ...s.input, fontSize: 18, fontWeight: 700, padding: "12px 14px", border: `1px solid ${C.border}` }} 
                value={title} 
                onChange={e => { setTitle(e.target.value); markDirty(); }} 
                placeholder="Enter clear, actionable article title..." 
              />
            </div>

            {/* Category, Audience, Tags Row */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1.2fr", gap: 14, marginBottom: 20 }}>
              <div>
                <label style={{ display: "block", fontSize: 11.5, fontWeight: 700, color: C.muted, textTransform: "uppercase", marginBottom: 6 }}>
                  Category
                </label>
                <select style={s.select} value={category} onChange={e => { setCategory(e.target.value); markDirty(); }}>
                  {["Hardware", "Software", "Network", "Access", "Security"].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label style={{ display: "block", fontSize: 11.5, fontWeight: 700, color: C.muted, textTransform: "uppercase", marginBottom: 6 }}>
                  Audience
                </label>
                <select style={s.select} value={audience} onChange={e => { setAudience(e.target.value); markDirty(); }}>
                  {["All Users", "IT Staff Only", "Support Agents", "Managers"].map(a => <option key={a}>{a}</option>)}
                </select>
              </div>
              <div>
                <label style={{ display: "block", fontSize: 11.5, fontWeight: 700, color: C.muted, textTransform: "uppercase", marginBottom: 6 }}>
                  Tags (comma separated)
                </label>
                <input 
                  style={s.input} 
                  value={tags} 
                  onChange={e => { setTags(e.target.value); markDirty(); }} 
                  placeholder="e.g. windows, driver, vpn, wifi" 
                />
              </div>
            </div>

            {/* Troubleshooting Steps Checklist Builder */}
            <div style={{ marginBottom: 24, padding: 16, background: C.surface, borderRadius: 10, border: `1px solid ${C.border}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <ListPlus size={16} color={C.blue} />
                  <span style={{ fontSize: 13.5, fontWeight: 700, color: C.text }}>Troubleshooting Steps (Ordered Checklist)</span>
                </div>
                <span style={{ fontSize: 12, color: C.muted }}>{steps.length} steps configured</span>
              </div>
              
              <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 12 }}>
                {steps.map((step, idx) => (
                  <div key={idx} style={{ display: "flex", alignItems: "center", gap: 10, background: C.white, padding: "8px 12px", borderRadius: 8, border: `1px solid ${C.border}` }}>
                    <span style={{ width: 22, height: 22, borderRadius: "50%", background: C.blueLight, color: C.blue, fontSize: 11.5, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      {idx + 1}
                    </span>
                    <input 
                      style={{ flex: 1, border: "none", outline: "none", fontSize: 13, color: C.text, background: "transparent" }}
                      value={step}
                      onChange={e => {
                        const updated = [...steps];
                        updated[idx] = e.target.value;
                        setSteps(updated);
                        markDirty();
                      }}
                    />
                    <button 
                      onClick={() => handleRemoveStep(idx)}
                      style={{ background: "none", border: "none", cursor: "pointer", color: C.muted, padding: 4 }}
                      title="Remove step"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", gap: 8 }}>
                <input 
                  style={{ ...s.input, flex: 1, background: C.white, fontSize: 13 }}
                  placeholder="Add a new troubleshooting step..."
                  value={newStepText}
                  onChange={e => setNewStepText(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); handleAddStep(); } }}
                />
                <button style={{ ...s.btnSecondary, padding: "8px 14px" }} onClick={handleAddStep}>
                  <Plus size={14} /> Add Step
                </button>
              </div>
            </div>

            {/* Related Issues & Error Codes */}
            <div style={{ marginBottom: 24 }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: C.muted, textTransform: "uppercase", marginBottom: 6 }}>
                Related Issue Codes / Keywords
              </label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
                {issues.map((issue, idx) => (
                  <span key={idx} style={{ display: "inline-flex", alignItems: "center", gap: 6, background: C.surface, border: `1px solid ${C.border}`, padding: "4px 10px", borderRadius: 6, fontSize: 12, color: C.textSecondary }}>
                    <span>{issue}</span>
                    <button onClick={() => handleRemoveIssue(idx)} style={{ background: "none", border: "none", cursor: "pointer", color: C.muted, padding: 0 }}>
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
              <div style={{ display: "flex", gap: 8, maxWidth: 400 }}>
                <input 
                  style={{ ...s.input, fontSize: 12.5 }}
                  placeholder="e.g. ERR_SSL_PROTOCOL, 0x80070005"
                  value={newIssueText}
                  onChange={e => setNewIssueText(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); handleAddIssue(); } }}
                />
                <button style={{ ...s.btnSecondary, padding: "6px 12px" }} onClick={handleAddIssue}>
                  Add
                </button>
              </div>
            </div>

            {/* Main Article Content & Formatting Tools */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <label style={{ fontSize: 12, fontWeight: 700, color: C.muted, textTransform: "uppercase" }}>
                  Article Content (Markdown Supported) *
                </label>
                <div style={{ display: "flex", gap: 4 }}>
                  {[
                    { label: "B", title: "Bold", act: () => insertFormatting("**", "**") },
                    { label: "I", title: "Italic", act: () => insertFormatting("*", "*") },
                    { label: "Code", title: "Inline Code", act: () => insertFormatting("`", "`") },
                    { label: "Block", title: "Code Block", act: () => insertFormatting("\n```bash\n", "\n```\n") },
                    { label: "H3", title: "Section Heading", act: () => insertFormatting("\n### ", "\n") },
                    { label: "List", title: "Bullet List", act: () => insertFormatting("\n- ", "") },
                  ].map(tool => (
                    <button
                      key={tool.label}
                      type="button"
                      title={tool.title}
                      onClick={tool.act}
                      style={{ padding: "4px 8px", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 5, fontSize: 11.5, fontWeight: 700, color: C.textSecondary, cursor: "pointer" }}
                    >
                      {tool.label}
                    </button>
                  ))}
                </div>
              </div>

              {previewMode ? (
                <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, padding: 20, minHeight: 340, fontSize: 13.5, color: C.text, lineHeight: 1.8 }}>
                  <div style={{ fontWeight: 800, fontSize: 18, marginBottom: 14 }}>{title || "Untitled Article"}</div>
                  <div style={{ whiteSpace: "pre-wrap", fontFamily: "inherit" }}>
                    {content.split("\n").map((line, lIdx) => {
                      if (line.startsWith("### ")) {
                        return <h4 key={lIdx} style={{ fontSize: 15, fontWeight: 700, marginTop: 16, marginBottom: 8, color: C.blue }}>{line.replace("### ", "")}</h4>;
                      }
                      if (line.startsWith("- ")) {
                        return <div key={lIdx} style={{ paddingLeft: 16, marginBottom: 4 }}>• {line.replace("- ", "")}</div>;
                      }
                      if (line.startsWith("```")) {
                        return <div key={lIdx} style={{ fontFamily: "monospace", background: "#1E293B", color: "#F8FAFC", padding: "6px 10px", borderRadius: 6, margin: "6px 0", fontSize: 12.5 }}>{line}</div>;
                      }
                      return <p key={lIdx} style={{ marginBottom: 6 }}>{line}</p>;
                    })}
                  </div>
                </div>
              ) : (
                <textarea 
                  ref={textareaRef}
                  style={{ ...s.textarea, minHeight: 340, fontSize: 13.5, lineHeight: 1.8, fontFamily: "inherit" }}
                  value={content}
                  onChange={e => { setContent(e.target.value); markDirty(); }}
                  placeholder="Provide comprehensive details, diagnostic commands, root cause explanation, and resolution steps..."
                />
              )}
            </div>
          </Card>
        </div>

        {/* Right Column: Metadata & Version History Drawer */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {/* Article Info Card */}
          <Card>
            <div style={{ fontWeight: 800, fontSize: 14, color: C.text, marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
              <FileText size={16} color={C.blue} /> Article Publication Status
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 12.5, color: C.muted }}>Current Live Version</span>
                <span style={{ fontSize: 13, fontWeight: 800, color: C.blue, background: C.blueLight, padding: "2px 8px", borderRadius: 5 }}>
                  v{article.currentVersion || 1}
                </span>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 12.5, color: C.muted }}>Target Next Version</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: C.green }}>
                  v{(article.currentVersion || 1) + 1}
                </span>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 12.5, color: C.muted }}>Author</span>
                <span style={{ fontSize: 12.5, fontWeight: 600, color: C.text }}>
                  {article.createdBy || currentUser}
                </span>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 12.5, color: C.muted }}>Last Published</span>
                <span style={{ fontSize: 12.5, color: C.textSecondary }}>
                  {article.date || "Jan 2025"}
                </span>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 12.5, color: C.muted }}>Views / Helpful</span>
                <span style={{ fontSize: 12.5, fontWeight: 600, color: C.text }}>
                  {article.views || 0} / {article.helpful || 90}%
                </span>
              </div>
            </div>
          </Card>

          {/* Version History Drawer */}
          <Card>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <div style={{ fontWeight: 800, fontSize: 14, color: C.text, display: "flex", alignItems: "center", gap: 8 }}>
                <History size={16} color={C.purple} /> Version History
              </div>
              <span style={{ fontSize: 11.5, fontWeight: 700, color: C.purple, background: C.purpleLight, padding: "2px 7px", borderRadius: 5 }}>
                {versions.length} versions
              </span>
            </div>

            {loadingVersions ? (
              <div style={{ textAlign: "center", padding: 24, color: C.muted, fontSize: 13 }}>Loading history...</div>
            ) : versions.length === 0 ? (
              <div style={{ textAlign: "center", padding: 24, color: C.muted, fontSize: 12.5 }}>
                No previous versions recorded. Versions are created automatically whenever published.
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10, maxHeight: 420, overflowY: "auto" }}>
                {versions.map((ver) => {
                  const isCurrent = ver.versionNumber === (article.currentVersion || 1);
                  return (
                    <div 
                      key={ver.id} 
                      style={{ 
                        padding: 12, 
                        background: isCurrent ? C.blueLight + "30" : C.surface, 
                        border: `1px solid ${isCurrent ? C.blue + "40" : C.border}`, 
                        borderRadius: 8 
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <span style={{ fontSize: 12, fontWeight: 800, color: isCurrent ? C.blue : C.text }}>
                            v{ver.versionNumber}
                          </span>
                          {isCurrent && (
                            <span style={{ fontSize: 10, fontWeight: 700, color: C.blue, background: C.blueLight, padding: "1px 5px", borderRadius: 4 }}>
                              LIVE
                            </span>
                          )}
                        </div>
                        <span style={{ fontSize: 11, color: C.muted }}>
                          {ver.createdAt ? new Date(ver.createdAt).toLocaleDateString() : ""}
                        </span>
                      </div>

                      <div style={{ fontSize: 12, color: C.textSecondary, marginBottom: 8, fontStyle: ver.changeSummary ? "normal" : "italic", lineHeight: 1.4 }}>
                        {ver.changeSummary ? `"${ver.changeSummary}"` : "Initial publication"}
                      </div>

                      <div style={{ fontSize: 11, color: C.muted, marginBottom: 8 }}>
                        By: <strong style={{ color: C.text }}>{ver.publishedBy || "Administrator"}</strong>
                      </div>

                      <div style={{ display: "flex", gap: 6 }}>
                        <button 
                          style={{ ...s.btnSecondary, padding: "4px 8px", fontSize: 11, flex: 1, justifyContent: "center" }}
                          onClick={() => setViewVersion(ver)}
                        >
                          <Eye size={11} /> View
                        </button>
                        <button 
                          style={{ ...s.btnSecondary, padding: "4px 8px", fontSize: 11, flex: 1, justifyContent: "center" }}
                          onClick={() => setCompareVersion(ver)}
                        >
                          <GitCompare size={11} /> Diff
                        </button>
                        {!isCurrent && (
                          <button 
                            style={{ ...s.btnSecondary, padding: "4px 8px", fontSize: 11, color: C.blue, borderColor: C.blueLight, flex: 1, justifyContent: "center" }}
                            onClick={() => setRestoreTarget(ver)}
                          >
                            <RotateCcw size={11} /> Restore
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* PUBLISH CONFIRMATION MODAL */}
      {showPublishModal && (
        <ModalWrap onClose={() => !publishing && setShowPublishModal(false)}>
          <MHead title="Publish Knowledge Base Update" onClose={() => !publishing && setShowPublishModal(false)} icon={Send} />
          <div style={{ padding: 24 }}>
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 4 }}>
                Ready to publish changes to {title}?
              </div>
              <div style={{ fontSize: 13, color: C.textSecondary, lineHeight: 1.6 }}>
                Publishing will make this article live to all employees and create a permanent, non-destructive snapshot <strong>v{(article.currentVersion || 1) + 1}</strong> in the Version History.
              </div>
            </div>

            <FF label="Change Summary / Release Notes *">
              <input 
                style={s.input}
                placeholder="e.g. Added Windows 11 driver steps and updated download URL"
                value={changeSummary}
                onChange={e => setChangeSummary(e.target.value)}
                autoFocus
              />
            </FF>

            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 20 }}>
              <button style={s.btnSecondary} onClick={() => setShowPublishModal(false)} disabled={publishing}>
                Cancel
              </button>
              <button style={s.btnPrimary} onClick={handleConfirmPublish} disabled={publishing}>
                <Send size={14} /> {publishing ? "Publishing v" + ((article.currentVersion || 1) + 1) + "..." : "Confirm & Publish"}
              </button>
            </div>
          </div>
        </ModalWrap>
      )}

      {/* VIEW VERSION SNAPSHOT MODAL */}
      {viewVersion && (
        <ModalWrap onClose={() => setViewVersion(null)} maxWidth={640}>
          <MHead title={`Version v${viewVersion.versionNumber} Snapshot`} onClose={() => setViewVersion(null)} icon={History} />
          <div style={{ padding: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, paddingBottom: 12, borderBottom: `1px solid ${C.border}` }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: 800, color: C.text }}>{viewVersion.title}</div>
                <div style={{ fontSize: 12.5, color: C.muted, marginTop: 2 }}>
                  Published by {viewVersion.publishedBy || "Administrator"} on {viewVersion.createdAt ? new Date(viewVersion.createdAt).toLocaleString() : "Unknown date"}
                </div>
              </div>
              <span style={{ fontSize: 12, fontWeight: 700, color: C.blue, background: C.blueLight, padding: "3px 8px", borderRadius: 5 }}>
                {viewVersion.category}
              </span>
            </div>

            {viewVersion.changeSummary && (
              <div style={{ background: C.surface, padding: "10px 14px", borderRadius: 8, marginBottom: 16, fontSize: 13, color: C.textSecondary }}>
                <strong>Summary:</strong> {viewVersion.changeSummary}
              </div>
            )}

            <div style={{ maxHeight: 360, overflowY: "auto", fontSize: 13.5, color: C.text, lineHeight: 1.8, whiteSpace: "pre-wrap", marginBottom: 20 }}>
              {viewVersion.content}
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 12, borderTop: `1px solid ${C.border}` }}>
              <button style={s.btnSecondary} onClick={() => setViewVersion(null)}>
                Close Snapshot
              </button>
              <button 
                style={{ ...s.btnPrimary, background: C.purple, color: C.white, border: "none" }}
                onClick={() => { setViewVersion(null); setRestoreTarget(viewVersion); }}
              >
                <RotateCcw size={14} /> Restore This Version
              </button>
            </div>
          </div>
        </ModalWrap>
      )}

      {/* COMPARE VERSIONS DIFF MODAL */}
      {compareVersion && (
        <ModalWrap onClose={() => setCompareVersion(null)} maxWidth={800}>
          <MHead title={`Compare: Version v${compareVersion.versionNumber} vs. Current Editor`} onClose={() => setCompareVersion(null)} icon={GitCompare} />
          <div style={{ padding: 24 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
              <div style={{ background: C.surface, padding: 12, borderRadius: 8, border: `1px solid ${C.border}` }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: C.muted, textTransform: "uppercase" }}>
                  Historical: v{compareVersion.versionNumber} ({new Date(compareVersion.createdAt || Date.now()).toLocaleDateString()})
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, color: C.text, marginTop: 4 }}>{compareVersion.title}</div>
                <div style={{ fontSize: 12, color: C.blue, marginTop: 2 }}>Category: {compareVersion.category}</div>
              </div>
              <div style={{ background: C.blueLight + "30", padding: 12, borderRadius: 8, border: `1px solid ${C.blue}40` }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: C.blue, textTransform: "uppercase" }}>
                  Current Editor Content
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, color: C.text, marginTop: 4 }}>{title}</div>
                <div style={{ fontSize: 12, color: C.blue, marginTop: 2 }}>Category: {category}</div>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, maxHeight: 380, overflowY: "auto", border: `1px solid ${C.border}`, borderRadius: 8, padding: 14 }}>
              <div style={{ fontSize: 12.5, color: C.textSecondary, lineHeight: 1.8, whiteSpace: "pre-wrap", borderRight: `1px solid ${C.border}`, paddingRight: 14 }}>
                {compareVersion.content}
              </div>
              <div style={{ fontSize: 12.5, color: C.text, lineHeight: 1.8, whiteSpace: "pre-wrap" }}>
                {content}
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 20 }}>
              <button style={s.btnSecondary} onClick={() => setCompareVersion(null)}>
                Close Comparison
              </button>
              <button 
                style={{ ...s.btnPrimary, background: C.purple, color: C.white, border: "none" }}
                onClick={() => { setCompareVersion(null); setRestoreTarget(compareVersion); }}
              >
                <RotateCcw size={14} /> Restore Version v{compareVersion.versionNumber}
              </button>
            </div>
          </div>
        </ModalWrap>
      )}

      {/* RESTORE CONFIRMATION MODAL */}
      {restoreTarget && (
        <ModalWrap onClose={() => !restoring && setRestoreTarget(null)} maxWidth={440}>
          <MHead title="Confirm Version Restoration" onClose={() => !restoring && setRestoreTarget(null)} icon={RotateCcw} />
          <div style={{ padding: 24, textAlign: "center" }}>
            <div style={{ width: 56, height: 56, borderRadius: "50%", background: C.purpleLight, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
              <RotateCcw size={24} color={C.purple} />
            </div>
            <div style={{ fontSize: 16, fontWeight: 800, color: C.text, marginBottom: 8 }}>
              Restore Version v{restoreTarget.versionNumber}?
            </div>
            <div style={{ fontSize: 13, color: C.textSecondary, lineHeight: 1.6, marginBottom: 20 }}>
              This will create a new Version <strong>v{(article.currentVersion || 1) + 1}</strong> containing the content from Version v{restoreTarget.versionNumber}. All existing history is strictly preserved.
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
              <button style={s.btnSecondary} onClick={() => setRestoreTarget(null)} disabled={restoring}>
                Cancel
              </button>
              <button 
                style={{ ...s.btnPrimary, background: C.purple, color: C.white, border: "none" }}
                onClick={handleConfirmRestore}
                disabled={restoring}
              >
                {restoring ? "Restoring..." : "Confirm Restore"}
              </button>
            </div>
          </div>
        </ModalWrap>
      )}
    </div>
  );
}

// ─── KNOWLEDGE BASE SCREEN ───────────────────────────────────────────────────
function KBScreen({ articles, setArticles, canWrite, isAdmin = false, currentUser = "Administrator" }) {
  const [view, setView] = useState("grid");
  const [sel, setSel] = useState(null);
  const [editingArticle, setEditingArticle] = useState(null);
  const [activeTab, setActiveTab] = useState("All Articles");
  const [search, setSearch] = useState("");
  const [showNew, setShowNew] = useState(false);
  const tabs = ["All Articles", "Hardware", "Software", "Network", "Access"];

  const handleTabChange = async (t) => {
    setActiveTab(t);
    try {
      let data = [];
      if (t === "All Articles") {
        data = await apiGetArticles();
      } else {
        data = await apiGetArticlesByCategory(t);
      }
      if (data && Array.isArray(data)) {
        const mapped = data.map(a => ({
          id: a.id,
          title: a.title,
          category: a.category,
          preview: a.preview,
          views: a.views || 0,
          helpful: a.helpful || 90,
          date: a.createdAt ? new Date(a.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "Jan 2025",
          content: typeof a.content === "string" ? [{ heading: "Article Content", body: a.content }] : (a.content || []),
          currentVersion: a.currentVersion || 1,
          createdBy: a.createdBy,
          hasDraft: a.hasDraft,
          draftTitle: a.draftTitle,
          draftContent: a.draftContent,
          draftCategory: a.draftCategory,
          draftTags: a.draftTags,
          draftTroubleshootingSteps: a.draftTroubleshootingSteps,
          draftUpdatedAt: a.draftUpdatedAt,
        }));
        setArticles(mapped);
      }
    } catch (err) {
      console.error("Failed to fetch category articles:", err);
    }
  };

  const handleOpenArticle = async (article) => {
    try {
      const data = await apiGetArticleById(article.id);
      if (data) {
        const mapped = {
          ...data,
          id: data.id,
          title: data.title,
          category: data.category,
          audience: data.audience || "All Users",
          preview: data.preview,
          views: data.views || 0,
          helpful: data.helpful || 90,
          date: data.createdAt ? new Date(data.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "Jan 2025",
          content: typeof data.content === "string" ? [{ heading: "Article Content", body: data.content }] : (data.content || article.content || []),
          currentVersion: data.currentVersion || 1,
          createdBy: data.createdBy || "Administrator",
          updatedBy: data.updatedBy,
          updatedAt: data.updatedAt ? new Date(data.updatedAt).toLocaleString() : null,
          troubleshootingSteps: data.troubleshootingSteps,
          relatedIssues: data.relatedIssues,
          hasDraft: data.hasDraft,
          draftTitle: data.draftTitle,
          draftContent: data.draftContent,
          draftCategory: data.draftCategory,
          draftTags: data.draftTags,
          draftTroubleshootingSteps: data.draftTroubleshootingSteps,
          draftUpdatedAt: data.draftUpdatedAt,
        };
        setSel(mapped);
        setView("detail");
        return;
      }
    } catch (err) {
      console.error("Failed to fetch article details from backend:", err);
    }
    setSel(article);
    setView("detail");
  };

  const filtered = (articles || []).filter(a => (activeTab === "All Articles" || a.category === activeTab) && (search === "" || (a.title || "").toLowerCase().includes(search.toLowerCase())));

  const catIcon = { Hardware: HardDrive, Software: Monitor, Network: Wifi, Access: KeyRound };
  const catColor = { Hardware: C.amber, Software: C.blue, Network: C.cyan, Access: C.purple };

  // If in editor view and editing article
  if (view === "editor" && editingArticle) {
    return (
      <ArticleEditor 
        article={editingArticle} 
        currentUser={currentUser}
        onBack={() => setView("detail")} 
        onSaveSuccess={(updated) => {
          setSel(updated);
          setEditingArticle(null);
          setArticles(prev => prev.map(a => a.id === updated.id ? { ...a, ...updated } : a));
          setView("detail");
        }} 
      />
    );
  }

  if (view === "detail" && sel) return (
    <div>
      {showNew && <NewArticleModal onClose={() => setShowNew(false)} onPublish={a => setArticles(p => [a, ...p])} />}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
        <button style={{ ...s.btnSecondary, padding: "8px 14px" }} onClick={() => setView("grid")}>
          <ChevronLeft size={15} /> Back to Knowledge Base
        </button>
        <ChevronRight size={14} color={C.muted} />
        <span style={{ fontSize: 14, color: C.textSecondary }}>{sel.title}</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 280px", gap: 24 }}>
        <Card>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                {(() => { const Icon = catIcon[sel.category] || FileText; return <Icon size={14} color={catColor[sel.category] || C.blue} />; })()}
                <span style={{ fontSize: 12, fontWeight: 600, color: catColor[sel.category] || C.blue, background: (catColor[sel.category] || C.blue) + "15", padding: "2px 8px", borderRadius: 5 }}>{sel.category}</span>
                {sel.currentVersion && (
                  <span style={{ fontSize: 11, fontWeight: 700, color: C.blue, background: C.blueLight, padding: "2px 6px", borderRadius: 4 }}>
                    v{sel.currentVersion}
                  </span>
                )}
                {sel.hasDraft && isAdmin && (
                  <span style={{ fontSize: 11, fontWeight: 700, color: C.amber, background: C.amberLight, padding: "2px 6px", borderRadius: 4 }}>
                    Draft Available
                  </span>
                )}
              </div>
              <h2 style={{ fontSize: 18, fontWeight: 800, color: C.text, margin: 0, letterSpacing: "-0.3px" }}>{sel.title}</h2>
            </div>
            {isAdmin && (
              <button 
                style={{ ...s.btnPrimary, padding: "8px 16px", display: "inline-flex", alignItems: "center", gap: 6 }} 
                onClick={() => { setEditingArticle(sel); setView("editor"); }}
              >
                <Edit size={14} /> Edit Article
              </button>
            )}
          </div>
          {Array.isArray(sel.content) ? sel.content.map((section, i) => (
            <div key={i} style={{ marginBottom: 24 }}>
              <h3 style={{ fontSize: 14.5, fontWeight: 700, color: C.text, marginBottom: 12, paddingBottom: 8, borderBottom: `1px solid ${C.border}` }}>{section.heading}</h3>
              <div style={{ fontSize: 13.5, color: C.textSecondary, lineHeight: 1.9 }}>
                {(section.body || "").split("\n").map((line, j) => (
                  <div key={j} style={{ marginBottom: 4 }}>
                    {line.includes("`") ? <span dangerouslySetInnerHTML={{ __html: line.replace(/`([^`]+)`/g, `<code style="font-family:monospace;background:#F1F5F9;color:${C.blue};padding:2px 6px;border-radius:4px;font-size:12px">$1</code>`) }} /> : <span>{line}</span>}
                  </div>
                ))}
              </div>
            </div>
          )) : (
            <div style={{ marginBottom: 24 }}>
              <div style={{ fontSize: 13.5, color: C.textSecondary, lineHeight: 1.9, whiteSpace: "pre-wrap" }}>
                {typeof sel.content === "string" ? sel.content : JSON.stringify(sel.content)}
              </div>
            </div>
          )}
          {!canWrite && (
            <div style={{ marginTop: 16, paddingTop: 16, borderTop: `1px solid ${C.border}` }}>
              <button style={s.btnPrimary} onClick={() => toast.info("Navigate to Raise New Ticket.")}>Still having issues? Raise a Ticket</button>
            </div>
          )}
        </Card>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Card>
            <div style={{ fontWeight: 700, fontSize: 13, color: C.text, marginBottom: 16 }}>Article Info</div>
            {[
              ["Version", `v${sel.currentVersion || 1}`, History],
              ["Views", sel.views, Eye],
              ["Helpfulness", `${sel.helpful}%`, ThumbsUp],
              ["Published", sel.date, Clock],
              ["Author", sel.createdBy || "Administrator", User]
            ].map(([k, v, Icon]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Icon size={13} color={C.muted} />
                  <span style={{ fontSize: 13, color: C.textSecondary }}>{k}</span>
                </div>
                <span style={{ fontSize: 13, fontWeight: 600, color: C.text }}>{v}</span>
              </div>
            ))}
          </Card>
          <Card>
            <div style={{ fontWeight: 700, fontSize: 13, color: C.text, marginBottom: 14 }}>Was this helpful?</div>
            <div style={{ display: "flex", gap: 8 }}>
              <button style={{ ...s.btnSuccess, flex: 1, justifyContent: "center" }} onClick={() => toast.success("Thank you for your feedback!")}><ThumbsUp size={14} /> Yes</button>
              <button style={{ ...s.btnDanger, flex: 1, justifyContent: "center" }} onClick={() => toast.info("We'll improve this article.")}><ThumbsDown size={14} /> No</button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );

  return (
    <div>
      {showNew && <NewArticleModal onClose={() => setShowNew(false)} onPublish={a => setArticles(p => [a, ...p])} />}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: C.text, margin: 0, letterSpacing: "-0.3px" }}>Knowledge Base</h2>
          <div style={{ fontSize: 13, color: C.textSecondary, marginTop: 3 }}>{filtered.length} articles available</div>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, background: C.white, border: `1px solid ${C.border}`, borderRadius: 8, padding: "0 12px", width: 220 }}>
            <Search size={14} color={C.muted} />
            <input style={{ background: "transparent", border: "none", outline: "none", color: C.text, fontSize: 13.5, padding: "9px 6px", flex: 1 }} placeholder="Search articles..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          {canWrite && <button style={s.btnPrimary} onClick={() => setShowNew(true)}><Plus size={14} /> New Article</button>}
        </div>
      </div>
      <div style={{ display: "flex", gap: 6, marginBottom: 24, flexWrap: "wrap" }}>
        {tabs.map(t => (
          <button key={t} onClick={() => handleTabChange(t)} style={{ padding: "7px 14px", borderRadius: 8, border: `1px solid ${activeTab === t ? C.blue : C.border}`, background: activeTab === t ? C.blueLight : C.white, color: activeTab === t ? C.blue : C.textSecondary, fontSize: 13, fontWeight: activeTab === t ? 600 : 500, cursor: "pointer" }}>
            {t}
          </button>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }}>
        {filtered.map(article => {
          const Icon = catIcon[article.category] || FileText;
          const color = catColor[article.category] || C.blue;
          return (
            <div key={article.id} onClick={() => handleOpenArticle(article)}
              style={{ ...s.card, padding: 20, cursor: "pointer", transition: "box-shadow 0.2s, transform 0.15s" }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow = "0 4px 16px rgba(0,0,0,0.08)"; e.currentTarget.style.transform = "translateY(-2px)"; }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow = s.card.boxShadow; e.currentTarget.style.transform = "none"; }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 9, background: color + "18", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Icon size={16} color={color} />
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 600, color, background: color + "15", padding: "3px 8px", borderRadius: 5 }}>{article.category}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  {article.hasDraft && isAdmin && (
                    <span style={{ fontSize: 10.5, fontWeight: 700, color: C.amber, background: C.amberLight, padding: "2px 6px", borderRadius: 4 }}>
                      Draft
                    </span>
                  )}
                  <span style={{ fontSize: 11, fontWeight: 700, color: C.blue, background: C.blueLight, padding: "2px 6px", borderRadius: 4 }}>
                    v{article.currentVersion || 1}
                  </span>
                </div>
              </div>
              <h3 style={{ fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 8, lineHeight: 1.4 }}>{article.title}</h3>
              <p style={{ fontSize: 12.5, color: C.textSecondary, lineHeight: 1.6, marginBottom: 16 }}>{article.preview}</p>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: C.muted }}>
                <div style={{ display: "flex", gap: 12 }}>
                  <span style={{ display: "flex", alignItems: "center", gap: 4 }}><Eye size={11} />{article.views}</span>
                  <span style={{ display: "flex", alignItems: "center", gap: 4 }}><ThumbsUp size={11} />{article.helpful}%</span>
                </div>
                <span style={{ display: "flex", alignItems: "center", gap: 4 }}><Clock size={11} />{article.date}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── AI TICKET SUMMARY COMPONENTS ─────────────────────────────────────────────

function parseSummarySections(summaryText) {
  if (!summaryText || typeof summaryText !== "string") return null;
  const sections = [
    { key: "issue", label: "Issue", icon: AlertCircle, color: "#2563EB" },
    { key: "rootSymptoms", label: "Root symptoms", icon: Activity, color: "#D97706" },
    { key: "actionsTried", label: "Actions to try", icon: ListTodo, color: "#7C3AED" },

    { key: "businessImpact", label: "Business impact", icon: AlertTriangle, color: "#DC2626" },
    { key: "currentStatus", label: "Current status", icon: CheckCircle2, color: "#16A34A" },
  ];

  const map = {};
  const lines = summaryText.split("\n");
  let currentKey = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const lower = line.toLowerCase();
    if (lower.startsWith("issue:")) {
      currentKey = "issue";
      map[currentKey] = line.substring(line.indexOf(":") + 1).trim();
    } else if (lower.startsWith("root symptoms:") || lower.startsWith("root symptom:")) {
      currentKey = "rootSymptoms";
      map[currentKey] = line.substring(line.indexOf(":") + 1).trim();
    } else if (lower.startsWith("actions to try:") || lower.startsWith("actions tried:") || lower.startsWith("action tried:")) {

      currentKey = "actionsTried";
      map[currentKey] = line.substring(line.indexOf(":") + 1).trim();
    } else if (lower.startsWith("business impact:") || lower.startsWith("impact:")) {
      currentKey = "businessImpact";
      map[currentKey] = line.substring(line.indexOf(":") + 1).trim();
    } else if (lower.startsWith("current status:") || lower.startsWith("status:")) {
      currentKey = "currentStatus";
      map[currentKey] = line.substring(line.indexOf(":") + 1).trim();
    } else if (currentKey) {
      map[currentKey] = (map[currentKey] ? map[currentKey] + "\n" : "") + line;
    }
  }

  if (Object.keys(map).length >= 2) {
    return sections.map(s => ({
      label: s.label,
      value: map[s.key] || "Not provided",
      icon: s.icon,
      color: s.color
    }));
  }

  return null;
}

function TicketSummaryView({ summary }) {
  if (!summary) return null;
  const parsed = parseSummarySections(summary);

  if (parsed) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {parsed.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div key={idx} style={{
              display: "flex",
              gap: 12,
              padding: "12px 14px",
              background: C.surface,
              borderRadius: 8,
              borderLeft: `3px solid ${item.color}`
            }}>
              <div style={{ marginTop: 2, flexShrink: 0 }}>
                <Icon size={15} color={item.color} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 11.5, fontWeight: 700, color: item.color, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 3 }}>
                  {item.label}
                </div>
                <div style={{ fontSize: 13.5, color: C.text, lineHeight: 1.55, whiteSpace: "pre-wrap" }}>
                  {item.value}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div style={{
      background: C.surface,
      padding: "14px 16px",
      borderRadius: 8,
      fontSize: 13.5,
      color: C.text,
      lineHeight: 1.6,
      whiteSpace: "pre-wrap"
    }}>
      {summary}
    </div>
  );
}

function SummaryModal({ ticket, onClose, onRegenerate, isRegenerating, canRegenerate }) {
  if (!ticket) return null;
  return (
    <ModalWrap onClose={onClose} maxWidth={620}>
      <MHead title={`AI Summary — ${ticket.id}`} onClose={onClose} icon={Brain} />
      <div style={{ padding: 24, maxHeight: "75vh", overflowY: "auto" }}>
        <div style={{ marginBottom: 18, padding: "12px 14px", background: C.surface, borderRadius: 8, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: C.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {ticket.title}
            </div>
            <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>
              {ticket.category || "General"} • Reported by {ticket.employee || "Anonymous"}
            </div>
          </div>
          <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
            {ticket.priority && <PriorityPill priority={ticket.priority} />}
            {ticket.status && <StatusPill status={ticket.status} />}
          </div>
        </div>

        <TicketSummaryView summary={ticket.summary} />

        <div style={{ display: "flex", gap: 10, justifyContent: "space-between", alignItems: "center", marginTop: 20, paddingTop: 16, borderTop: `1px solid ${C.border}` }}>
          <div>
            {canRegenerate && onRegenerate && (
              <button
                disabled={isRegenerating}
                style={{
                  ...s.btnSecondary,
                  fontSize: 12.5,
                  padding: "7px 12px",
                  color: C.purple,
                  opacity: isRegenerating ? 0.7 : 1,
                  cursor: isRegenerating ? "not-allowed" : "pointer"
                }}
                onClick={onRegenerate}
              >
                {isRegenerating ? <><RefreshCw size={13} className="spin" /> Regenerating...</> : <><RefreshCw size={13} /> Regenerate Summary</>}
              </button>
            )}
          </div>
          <button style={s.btnPrimary} onClick={onClose}>Close</button>
        </div>
      </div>
    </ModalWrap>
  );
}

// ─── TICKET TABLE ─────────────────────────────────────────────────────────────
function TicketTable({ tickets, onView, userRole, currentUser, userProfile, onTicketUpdated }) {
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterPriority, setFilterPriority] = useState("All");
  const [serverTickets, setServerTickets] = useState(null);

  const [assignTarget, setAssignTarget] = useState(null);
  const [unassignTarget, setUnassignTarget] = useState(null);
  const [summarizingId, setSummarizingId] = useState(null);
  const [summaryModalTicket, setSummaryModalTicket] = useState(null);

  const activeRole = normalizeRole(userRole);
  const canAssign = can(activeRole, "ticket.assign");
  const canReassign = can(activeRole, "ticket.reassign");
  const canUnassign = can(activeRole, "ticket.unassign");

  const canSummarizeTicket = (t) => {
    if (activeRole === "Administrator" || activeRole === "Support Agent" || activeRole === "IT Manager") {
      return true;
    }
    if (activeRole === "Employee") {
      const e = (t.employee || "").toLowerCase();
      const u = (currentUser || "").toLowerCase();
      const pName = (userProfile?.name || "").toLowerCase();
      const pEmail = (userProfile?.email || "").toLowerCase();
      return e === u || (pName && e === pName) || (pEmail && e === pEmail);
    }
    return false;
  };

  const handleSummarize = async (ticketItem, forceRegenerate = false) => {
    // If ticket already has a summary and user did not request regeneration, show existing summary without calling OpenAI
    if (ticketItem.summary && !forceRegenerate) {
      setSummaryModalTicket(ticketItem);
      return;
    }

    if (ticketItem.summary && forceRegenerate) {
      const confirmed = window.confirm("Regenerate summary? This will replace the existing AI summary.");
      if (!confirmed) return;
    }

    if (!canSummarizeTicket(ticketItem)) {
      toast.error("You don't have permission to summarize this ticket.");
      return;
    }

    setSummarizingId(ticketItem.id);
    try {
      const payload = {
        id: ticketItem.originalId || ticketItem.id,
        title: ticketItem.title,
        description: ticketItem.description,
        symptoms: ticketItem.symptoms || null,
        actionsTried: ticketItem.actionsTried || null,
        impact: ticketItem.impact || null,
        status: ticketItem.status,
        assignedTo: ticketItem.agent,
        comments: []
      };

      const res = await apiSummarizeTicket(payload);
      const newSummary = res?.summary;
      if (!newSummary) throw new Error("No summary returned");

      const updatedTicket = { ...ticketItem, summary: newSummary };

      setServerTickets(prev => {
        if (!prev) return prev;
        return prev.map(t => (t.id === ticketItem.id || t.originalId === ticketItem.originalId) ? updatedTicket : t);
      });

      if (onTicketUpdated) {
        onTicketUpdated(updatedTicket);
      }

      setSummaryModalTicket(updatedTicket);
      toast.success("AI summary generated successfully!");
    } catch (err) {
      console.error("Summarization error:", err);
      const status = err?.response?.status || err?.status;
      const msg = err?.response?.data?.message || err?.message || "";
      if (status === 403 || msg.includes("permission")) {
        toast.error("You don't have permission to summarize this ticket.");
      } else if (msg.includes("Connection") || err?.code === "ERR_NETWORK" || !navigator.onLine) {
        toast.error("Connection failed. Please try again.");
      } else {
        toast.error("Unable to generate summary right now. Please try again.");
      }
    } finally {
      setSummarizingId(null);
    }
  };

  const fetchTicketsFiltered = async (status, priority, q) => {
    try {
      const data = await apiGetTickets({
        status: status !== "All" ? status : undefined,
        priority: priority !== "All" ? priority : undefined,
        search: q ? q : undefined
      });
      if (data && Array.isArray(data)) {
        const mapped = data.map(t => ({
          id: `TKT-${t.id}`,
          originalId: t.id,
          title: t.title,
          description: t.description,
          status: t.status || "Open",
          priority: t.priority || "Medium",
          category: t.category || "General",
          employee: t.employee || "Anonymous",
          agent: t.agent || "Unassigned",
          created: t.createdAt ? new Date(t.createdAt).toLocaleDateString() : "Just now",
          summary: t.summary || null,
          symptoms: t.symptoms || null,
          actionsTried: t.actionsTried || null,
          impact: t.impact || null
        }));
        setServerTickets(mapped);
      }
    } catch (err) {
      console.error("Failed to fetch filtered tickets:", err);
    }
  };

  const handleSearchChange = (val) => {
    setSearch(val);
    fetchTicketsFiltered(filterStatus, filterPriority, val);
  };

  const handleStatusChange = (val) => {
    setFilterStatus(val);
    fetchTicketsFiltered(val, filterPriority, search);
  };

  const handlePriorityChange = (val) => {
    setFilterPriority(val);
    fetchTicketsFiltered(filterStatus, val, search);
  };

  const rawList = serverTickets !== null ? serverTickets : (tickets || []);
  const filtered = rawList.filter(t => {
    if (serverTickets !== null) return true; // already filtered by backend
    const ms = filterStatus === "All" || t.status === filterStatus;
    const mp = filterPriority === "All" || t.priority === filterPriority;
    const mq = !search || t.title.toLowerCase().includes(search.toLowerCase()) || t.id.toLowerCase().includes(search.toLowerCase());
    return ms && mp && mq;
  });

  return (
    <div>
      {assignTarget && (
        <AdminAssignModal
          ticket={assignTarget}
          currentUser={currentUser}
          onClose={() => setAssignTarget(null)}
          onAssigned={() => {
            setAssignTarget(null);
            fetchTicketsFiltered(filterStatus, filterPriority, search);
            if (onTicketUpdated) onTicketUpdated();
          }}
        />
      )}
      {unassignTarget && (
        <UnassignModal
          ticketId={unassignTarget.id}
          currentAgent={unassignTarget.agent}
          onClose={() => setUnassignTarget(null)}
          onUnassign={() => {
            setUnassignTarget(null);
            fetchTicketsFiltered(filterStatus, filterPriority, search);
            if (onTicketUpdated) onTicketUpdated();
          }}
        />
      )}

      <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, background: C.white, border: `1px solid ${C.border}`, borderRadius: 8, padding: "0 12px", flex: "1 1 200px", minWidth: 200 }}>
          <Search size={14} color={C.muted} />
          <input style={{ background: "transparent", border: "none", outline: "none", fontSize: 13.5, padding: "9px 6px", flex: 1, color: C.text }} placeholder="Search tickets..." value={search} onChange={e => handleSearchChange(e.target.value)} />
        </div>
        <select style={{ ...s.select, width: "auto", minWidth: 130 }} value={filterStatus} onChange={e => handleStatusChange(e.target.value)}>
          {["All", "Open", "In Progress", "Resolved", "Closed", "Awaiting Response"].map(s => <option key={s}>{s}</option>)}
        </select>
        <select style={{ ...s.select, width: "auto", minWidth: 130 }} value={filterPriority} onChange={e => handlePriorityChange(e.target.value)}>
          {["All", "Critical", "High", "Medium", "Low"].map(p => <option key={p}>{p}</option>)}
        </select>
        <div style={{ marginLeft: "auto", fontSize: 13, color: C.muted, fontWeight: 500 }}>{filtered.length} ticket{filtered.length !== 1 ? "s" : ""}</div>
      </div>
      <Card style={{ padding: 0, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: C.surface }}>
              {["ID", "Title", "Category", "Priority", "Status", "Agent", "Created", "Actions"].map(h => (
                <th key={h} style={{ padding: "11px 16px", textAlign: "left", fontSize: 11.5, fontWeight: 700, color: C.muted, letterSpacing: "0.04em", textTransform: "uppercase", borderBottom: `1px solid ${C.border}` }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((t, i) => {
              const isUnassigned = !t.agent || t.agent === "Unassigned";
              const isSummarizingThis = summarizingId === t.id;
              return (
                <tr key={t.id} style={{ borderBottom: i < filtered.length - 1 ? `1px solid ${C.border}` : "none", transition: "background 0.1s" }}
                  onMouseEnter={e => e.currentTarget.style.background = "#F8FAFC"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                  <td style={{ padding: "13px 16px", fontSize: 12.5, fontWeight: 700, color: C.blue }}>{t.id}</td>
                  <td style={{ padding: "13px 16px", fontSize: 13, color: C.text, fontWeight: 500, maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.title}</td>
                  <td style={{ padding: "13px 16px", fontSize: 12.5, color: C.textSecondary }}>{t.category}</td>
                  <td style={{ padding: "13px 16px" }}><PriorityPill priority={t.priority} /></td>
                  <td style={{ padding: "13px 16px" }}><StatusPill status={t.status} /></td>
                  <td style={{ padding: "13px 16px", fontSize: 12.5, color: C.textSecondary }}>{t.agent}</td>
                  <td style={{ padding: "13px 16px", fontSize: 12, color: C.muted }}>{t.created}</td>
                  <td style={{ padding: "13px 16px" }}>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                      <button style={{ ...s.btnSecondary, padding: "5px 10px", fontSize: 12 }} onClick={() => onView(t)}>
                        <Eye size={13} /> View
                      </button>
                      {canSummarizeTicket(t) && (
                        <button
                          disabled={summarizingId === t.id}
                          style={{
                            ...s.btnSecondary,
                            padding: "5px 10px",
                            fontSize: 12,
                            color: t.summary ? C.blue : C.purple,
                            borderColor: t.summary ? C.blueLight : C.purpleLight,
                            background: t.summary ? "#F0F9FF" : "#FAF5FF",
                            opacity: summarizingId === t.id ? 0.7 : 1,
                            cursor: summarizingId === t.id ? "not-allowed" : "pointer"
                          }}
                          onClick={() => handleSummarize(t, false)}
                          title={t.summary ? "View AI Summary" : "Generate AI Summary"}
                        >
                          {summarizingId === t.id ? (
                            <><RefreshCw size={13} className="spin" /> Summarizing...</>
                          ) : (
                            <><Brain size={13} color={t.summary ? C.blue : C.purple} /> Summarize</>
                          )}
                        </button>
                      )}
                      {isUnassigned && canAssign && (
                        <button style={{ ...s.btnSuccess, padding: "5px 10px", fontSize: 12 }} onClick={() => setAssignTarget(t)}>
                          <UserPlus size={13} /> Assign
                        </button>
                      )}
                      {!isUnassigned && canReassign && (
                        <button style={{ ...s.btnSecondary, padding: "5px 10px", fontSize: 12 }} onClick={() => setAssignTarget(t)}>
                          <UserCog size={13} /> Reassign
                        </button>
                      )}
                      {!isUnassigned && canUnassign && (
                        <button style={{ ...s.btnDanger, padding: "5px 10px", fontSize: 12 }} onClick={() => setUnassignTarget(t)}>
                          <UserMinus size={13} /> Unassign
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>

      {summaryModalTicket && (
        <SummaryModal
          ticket={summaryModalTicket}
          onClose={() => setSummaryModalTicket(null)}
          onRegenerate={() => handleSummarize(summaryModalTicket, true)}
          isRegenerating={summarizingId === summaryModalTicket.id}
          canRegenerate={canSummarizeTicket(summaryModalTicket)}
        />
      )}
    </div>
  );
}

// ─── NEW TICKET SCREEN (WITH MULTI-PHOTO EVIDENCES) ───────────────────────────
const MAX_PHOTO_SIZE = 5 * 1024 * 1024; // 5 MB per photo
const MAX_PHOTOS = 5;
const ALLOWED_TYPES = ["image/jpeg", "image/png"];

function NewTicketScreen({ onNavigate, onAdd, userName }) {
  const [form, setForm] = useState({ title: "", category: "Hardware", priority: "Medium", description: "" });
  const upd = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));
  const ai = classifyText(form.title + " " + form.description);

  // Photo evidence state: [{ file, previewUrl, name, size, status, progress }]
  const [photos, setPhotos] = useState([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  // Revoke object URLs when photos change or component unmounts to prevent memory leaks
  useEffect(() => {
    return () => {
      photos.forEach(p => { if (p.previewUrl) URL.revokeObjectURL(p.previewUrl); });
    };
  }, [photos]);

  const handleFilesSelected = (fileList) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    const remaining = MAX_PHOTOS - photos.length;

    if (remaining <= 0) {
      toast.warning(`Maximum ${MAX_PHOTOS} photos allowed per ticket.`);
      return;
    }

    let accepted = 0;
    const newPhotos = [];

    for (const file of files) {
      if (accepted >= remaining) {
        toast.warning(`Only ${remaining} more photo(s) can be added (limit: ${MAX_PHOTOS}).`);
        break;
      }

      // 1. Check file type
      if (!ALLOWED_TYPES.includes(file.type)) {
        toast.error(`"${file.name}" — Unsupported file type. Please upload JPG, JPEG, or PNG images.`);
        continue;
      }

      // 2. Check file size
      if (file.size > MAX_PHOTO_SIZE) {
        toast.error(`"${file.name}" is too large. Maximum size is 5 MB per photo.`);
        continue;
      }

      // 3. Duplicate check by filename + size
      const isDuplicate = photos.some(p => p.name === file.name && p.size === file.size);
      if (isDuplicate) {
        toast.warning(`"${file.name}" is already selected.`);
        continue;
      }

      const previewUrl = URL.createObjectURL(file);
      newPhotos.push({
        file,
        previewUrl,
        name: file.name,
        size: file.size,
        status: "pending",
        progress: 0
      });
      accepted++;
    }

    if (newPhotos.length > 0) {
      setPhotos(prev => [...prev, ...newPhotos]);
    }
    // Clear input so same files can be re-selected if removed
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleRemovePhoto = (idx) => {
    setPhotos(prev => {
      const removed = prev[idx];
      if (removed?.previewUrl) URL.revokeObjectURL(removed.previewUrl);
      return prev.filter((_, i) => i !== idx);
    });
  };

  const formatBytes = (bytes) => {
    if (!bytes) return "";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const submit = async () => {
    if (!form.title || !form.description) {
      toast.warning("Please fill in title and description.");
      return;
    }

    setUploading(true);
    try {
      // Step 1: Create the ticket first (photos are optional)
      const ticketPayload = {
        title: form.title,
        description: form.description,
        priority: form.priority,
        category: form.category,
        employee: userName,
        agent: "Unassigned",
        aiConfidence: ai?.confidence || 70,
        slaDeadline: new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 16).replace("T", " ")
      };

      const response = await apiCreateTicket(ticketPayload);
      const ticketDbId = response.id;

      // Step 2: Upload photo attachments sequentially (if any)
      let uploadFailed = false;
      if (photos.length > 0) {
        for (let i = 0; i < photos.length; i++) {
          const photo = photos[i];
          setPhotos(prev => prev.map((p, idx) => idx === i ? { ...p, status: "uploading", progress: 0 } : p));
          try {
            await apiUploadAttachment(ticketDbId, photo.file, (evt) => {
              if (evt && evt.total) {
                const pct = Math.round((evt.loaded / evt.total) * 100);
                setPhotos(prev => prev.map((p, idx) => idx === i ? { ...p, progress: pct } : p));
              }
            });
            setPhotos(prev => prev.map((p, idx) => idx === i ? { ...p, status: "done", progress: 100 } : p));
          } catch (uploadErr) {
            console.error(`Failed to upload ${photo.name}:`, uploadErr);
            setPhotos(prev => prev.map((p, idx) => idx === i ? { ...p, status: "error", progress: 0 } : p));
            toast.error(`Failed to upload "${photo.name}".`);
            uploadFailed = true;
          }
        }
      }

      // Step 3: Format created ticket for UI state & navigate
      const mappedTicket = {
        id: `TKT-${response.id}`,
        originalId: response.id,
        title: response.title,
        description: response.description,
        priority: response.priority,
        status: response.status,
        category: response.category || "General",
        employee: response.employee || userName,
        agent: response.agent || "Unassigned",
        created: new Date(response.createdAt || Date.now()).toLocaleString(),
        slaDeadline: response.slaDeadline || "Not set",
        aiConfidence: response.aiConfidence || 0,
        solutions: response.solutions || []
      };

      if (onAdd) onAdd(mappedTicket);
      toast.success(photos.length > 0 && uploadFailed ? "Ticket created with some attachment errors." : "Ticket created successfully.");
      onNavigate("my-tickets");
    } catch (e) {
      console.error("Failed to create ticket:", e);
      toast.error("Failed to submit ticket. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{ maxWidth: 900, margin: "0 auto" }}>
      <div style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 20, fontWeight: 800, color: C.text, margin: 0, letterSpacing: "-0.3px" }}>Raise New Ticket</h2>
        <div style={{ fontSize: 13, color: C.textSecondary, marginTop: 4 }}>Describe your issue and let AI assist with classification</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 20 }}>
        <Card>
          <FF label="Issue Title *">
            <input style={s.input} value={form.title} onChange={upd("title")} placeholder="Briefly describe the issue in one line" />
          </FF>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <FF label="Category">
              <select style={s.select} value={form.category} onChange={upd("category")}>
                {["Hardware", "Software", "Network", "Access"].map(c => <option key={c}>{c}</option>)}
              </select>
            </FF>
            <FF label="Priority">
              <select style={s.select} value={form.priority} onChange={upd("priority")}>
                {["Low", "Medium", "High", "Critical"].map(p => <option key={p}>{p}</option>)}
              </select>
            </FF>
          </div>
          <FF label="Detailed Description *">
            <textarea style={{ ...s.textarea, minHeight: 140 }} value={form.description} onChange={upd("description")} placeholder="Provide as much detail as possible: steps to reproduce, error messages, affected users..." />
          </FF>

          {/* ── Photo Evidence (Optional) Section ── */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 4 }}>
              <label style={s.label}>Attachment / Photo Evidence (Optional)</label>
              <span style={{ fontSize: 12, color: C.muted }}>Accepted: JPG, JPEG, PNG • Max 5 MB each</span>
            </div>
            <div style={{ fontSize: 12.5, color: C.textSecondary, marginBottom: 12 }}>
              Add photos that help explain the issue.
            </div>

            {/* Hidden File Input */}
            <input
              type="file"
              ref={fileInputRef}
              accept="image/jpeg,image/png"
              multiple
              style={{ display: "none" }}
              aria-label="Add photo evidence"
              onChange={e => handleFilesSelected(e.target.files)}
            />

            {/* Upload Button */}
            <button
              type="button"
              style={{
                ...s.btnSecondary,
                padding: "8px 14px",
                fontSize: 13,
                marginBottom: photos.length > 0 ? 14 : 6,
                borderColor: C.border,
                cursor: uploading ? "not-allowed" : "pointer",
                opacity: uploading ? 0.6 : 1
              }}
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              aria-label="Add photos"
            >
              <Upload size={14} color={C.blue} />
              + Add Photos
            </button>

            {/* Selected Photos List & Thumbnails */}
            {photos.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 10, marginBottom: 12 }}>
                {photos.map((photo, idx) => (
                  <div
                    key={`${photo.name}-${idx}`}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      padding: "10px 12px",
                      background: C.surface,
                      borderRadius: 8,
                      border: `1px solid ${photo.status === "error" ? C.redLight : C.border}`
                    }}
                  >
                    {/* Thumbnail Preview */}
                    <div style={{
                      width: 48,
                      height: 48,
                      borderRadius: 6,
                      overflow: "hidden",
                      background: C.white,
                      border: `1px solid ${C.border}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0
                    }}>
                      {photo.previewUrl ? (
                        <img
                          src={photo.previewUrl}
                          alt={photo.name}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                      ) : (
                        <ImageIcon size={20} color={C.muted} />
                      )}
                    </div>

                    {/* Photo Info & Status */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: photo.status === "error" ? C.red : C.text,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        marginBottom: 2
                      }}>
                        {photo.name}
                      </div>
                      <div style={{ fontSize: 11.5, color: C.muted, marginBottom: photo.status === "uploading" ? 6 : 0 }}>
                        {formatBytes(photo.size)}
                        {photo.status === "done" && <span style={{ color: C.green, fontWeight: 600, marginLeft: 6 }}>✓ Uploaded</span>}
                        {photo.status === "error" && <span style={{ color: C.red, fontWeight: 600, marginLeft: 6 }}>Upload failed</span>}
                        {photo.status === "uploading" && <span style={{ color: C.blue, marginLeft: 6 }}>Uploading... {photo.progress}%</span>}
                      </div>

                      {/* Progress bar */}
                      {photo.status === "uploading" && (
                        <div style={{ height: 4, background: C.border, borderRadius: 4, overflow: "hidden" }}>
                          <div style={{ height: "100%", width: `${photo.progress}%`, background: C.blue, borderRadius: 4, transition: "width 0.2s" }} />
                        </div>
                      )}
                    </div>

                    {/* Remove button */}
                    <button
                      type="button"
                      aria-label={`Remove ${photo.name}`}
                      onClick={() => handleRemovePhoto(idx)}
                      disabled={photo.status === "uploading"}
                      style={{
                        background: C.redLight,
                        color: C.red,
                        border: "none",
                        borderRadius: 6,
                        width: 28,
                        height: 28,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: photo.status === "uploading" ? "not-allowed" : "pointer",
                        flexShrink: 0,
                        opacity: photo.status === "uploading" ? 0.5 : 1
                      }}
                    >
                      <X size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {photos.length === 0 && (
              <div style={{ fontSize: 12, color: C.muted, marginTop: 4 }}>
                Evidence is optional.
              </div>
            )}
          </div>

          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <button style={s.btnSecondary} onClick={() => onNavigate("my-tickets")} disabled={uploading}><X size={14} /> Cancel</button>
            <button style={{ ...s.btnPrimary, opacity: uploading ? 0.7 : 1 }} onClick={submit} disabled={uploading}>
              {uploading ? <><RefreshCw size={14} /> Submitting...</> : <><Send size={14} /> Submit Ticket</>}
            </button>
          </div>
        </Card>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <AIPanel result={ai} />
          <Card>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
              <div style={{ width: 30, height: 30, borderRadius: 8, background: C.amberLight, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Clock size={14} color={C.amber} />
              </div>
              <div style={{ fontSize: 13, fontWeight: 700, color: C.text }}>SLA Estimate</div>
            </div>
            {[["Critical", "4 hours", C.red], ["High", "8 hours", C.amber], ["Medium", "24 hours", C.blue], ["Low", "48 hours", C.green]].map(([p, t, c]) => (
              <div key={p} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <PriorityPill priority={p} />
                <span style={{ fontSize: 13, fontWeight: 600, color: c }}>{t}</span>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </div>
  );
}

// ─── TICKET DETAIL SCREEN ─────────────────────────────────────────────────────
function TicketDetailScreen({ ticket, onBack, onUpdate, isAgent, isReadOnly, userName, userRole, users, userProfile }) {
  const [showReassign, setShowReassign] = useState(false);
  const [showStatus, setShowStatus] = useState(false);
  const [showAssign, setShowAssign] = useState(false);
  const [showUnassign, setShowUnassign] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [comment, setComment] = useState("");
  const [comments, setComments] = useState([]);
  const [myPermissions, setMyPermissions] = useState([]);
  const [summarizing, setSummarizing] = useState(false);

  const activeRole = normalizeRole(userRole);
  const isAdmin = activeRole === "Administrator";
  const agentUsers = (users || []).filter(u => normalizeRole(u.role) === "Support Agent" || normalizeRole(u.role) === "Administrator");

  useEffect(() => {
    if (userProfile?.id) {
      apiGetUserPermissions(userProfile.id)
        .then(perms => setMyPermissions((perms || []).map(p => p.permissionName)))
        .catch(() => {});
    }
  }, [userProfile?.id]);

  const canAssign = can(activeRole, "ticket.assign") && (isAdmin || myPermissions.includes("TICKET_ASSIGN"));
  const canReassign = can(activeRole, "ticket.reassign") && (isAdmin || myPermissions.includes("TICKET_REASSIGN"));
  const canUnassign = can(activeRole, "ticket.unassign") && (isAdmin || myPermissions.includes("TICKET_UNASSIGN"));

  const [localTicket, setLocalTicket] = useState(ticket);

  const canSummarize = activeRole === "Administrator" || activeRole === "Support Agent" || activeRole === "IT Manager" ||
    (activeRole === "Employee" && (
      (localTicket.employee || "").toLowerCase() === (userName || "").toLowerCase() ||
      (userProfile?.name && (localTicket.employee || "").toLowerCase() === userProfile.name.toLowerCase()) ||
      (userProfile?.email && (localTicket.employee || "").toLowerCase() === userProfile.email.toLowerCase())
    ));

  const handleDetailSummarize = async (forceRegenerate = false) => {
    if (localTicket.summary && !forceRegenerate) {
      return;
    }
    if (localTicket.summary && forceRegenerate) {
      const confirmed = window.confirm("Regenerate summary? This will replace the existing AI summary.");
      if (!confirmed) return;
    }
    if (!canSummarize) {
      toast.error("You don't have permission to summarize this ticket.");
      return;
    }

    setSummarizing(true);
    try {
      const commentTexts = comments.map(c => typeof c === "string" ? c : `${c.author}: ${c.text}`);
      const payload = {
        id: localTicket.originalId || localTicket.id,
        title: localTicket.title,
        description: localTicket.description,
        symptoms: localTicket.symptoms || null,
        actionsTried: localTicket.actionsTried || null,
        impact: localTicket.impact || null,
        status: localTicket.status,
        assignedTo: localTicket.agent,
        comments: commentTexts
      };

      const res = await apiSummarizeTicket(payload);
      const newSummary = res?.summary;
      if (!newSummary) throw new Error("No summary returned");

      const updated = { ...localTicket, summary: newSummary };
      setLocalTicket(updated);
      if (onUpdate) onUpdate(updated);
      toast.success("AI summary generated successfully!");
    } catch (err) {
      console.error("Summarization error in detail screen:", err);
      const status = err?.response?.status || err?.status;
      const msg = err?.response?.data?.message || err?.message || "";
      if (status === 403 || msg.includes("permission")) {
        toast.error("You don't have permission to summarize this ticket.");
      } else if (msg.includes("Connection") || err?.code === "ERR_NETWORK" || !navigator.onLine) {
        toast.error("Connection failed. Please try again.");
      } else {
        toast.error("Unable to generate summary right now. Please try again.");
      }
    } finally {
      setSummarizing(false);
    }
  };

  const addComment = () => {
    if (!comment.trim()) return;
    setComments(p => [...p, { author: userName, text: comment, time: new Date().toLocaleTimeString() }]);
    setComment("");
    toast.success("Comment added.");
  };

  useEffect(() => {
    const fetchTicket = async () => {
      try {
        const targetId = ticket.originalId || ticket.id;
        const data = await apiGetTicketById(targetId);
        if (data) {
           setLocalTicket(prev => ({
             ...prev,
             ...data,
             id: `TKT-${data.id}`,
             originalId: data.id,
             category: data.category || prev.category,
             agent: data.agent || prev.agent,
             status: data.status || prev.status,
             priority: data.priority || prev.priority,
             summary: data.summary || prev.summary,
             symptoms: data.symptoms || prev.symptoms,
             actionsTried: data.actionsTried || prev.actionsTried,
             impact: data.impact || prev.impact
           }));
        }
      } catch (err) {
        console.error("Failed to fetch ticket detail:", err);
      }
    };
    fetchTicket();
  }, [ticket.id, ticket.originalId]);

  return (
    <div>
      {showAssign && <AdminAssignModal ticket={localTicket} currentUser={userName} onClose={() => setShowAssign(false)} onAssigned={(a) => { setLocalTicket(prev => ({ ...prev, agent: a })); onUpdate({ ...localTicket, agent: a }); }} />}
      {showReassign && <AdminAssignModal ticket={localTicket} currentUser={userName} onClose={() => setShowReassign(false)} onAssigned={(a) => { setLocalTicket(prev => ({ ...prev, agent: a })); onUpdate({ ...localTicket, agent: a }); }} />}
      {showUnassign && <UnassignModal ticketId={localTicket.id} currentAgent={localTicket.agent} onClose={() => setShowUnassign(false)} onUnassign={() => { setLocalTicket(prev => ({ ...prev, agent: "Unassigned" })); onUpdate({ ...localTicket, agent: "Unassigned" }); }} />}
      {showHistory && <AssignmentHistoryModal ticket={localTicket} onClose={() => setShowHistory(false)} />}
      {showStatus && <StatusUpdateModal ticketId={localTicket.id} currentStatus={localTicket.status} onClose={() => setShowStatus(false)} onUpdate={async (st) => { 
          try {
              const targetId = localTicket.originalId || localTicket.id;
              await apiUpdateTicketStatus(targetId, st);
              setLocalTicket(prev => ({ ...prev, status: st }));
              onUpdate({ ...localTicket, status: st }); 
              setShowStatus(false);
              toast.success("Status updated.");
          } catch (e) {
              console.error("Failed to update status:", e);
              toast.error("Failed to update status.");
          }
      }} />}

      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
        <button style={{ ...s.btnSecondary, padding: "8px 14px" }} onClick={onBack}><ChevronLeft size={15} /> Back</button>
        <ChevronRight size={14} color={C.muted} />
        <span style={{ fontSize: 13, color: C.textSecondary }}>Tickets</span>
        <ChevronRight size={14} color={C.muted} />
        <span style={{ fontSize: 13, fontWeight: 600, color: C.text }}>{localTicket.id}</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 8, alignItems: "center" }}>
          {canSummarize && (
            <button
              disabled={summarizing}
              style={{
                ...s.btnSecondary,
                padding: "8px 14px",
                color: localTicket.summary ? C.blue : C.purple,
                borderColor: localTicket.summary ? C.blueLight : C.purpleLight,
                background: localTicket.summary ? "#F0F9FF" : "#FAF5FF",
                opacity: summarizing ? 0.7 : 1,
                cursor: summarizing ? "not-allowed" : "pointer"
              }}
              onClick={() => handleDetailSummarize(!!localTicket.summary)}
              title={localTicket.summary ? "Regenerate AI Summary" : "Generate AI Summary"}
            >
              {summarizing ? (
                <><RefreshCw size={14} className="spin" /> Summarizing...</>
              ) : localTicket.summary ? (
                <><RefreshCw size={14} /> Regenerate Summary</>
              ) : (
                <><Brain size={14} color={C.purple} /> Summarize</>
              )}
            </button>
          )}
          {/* Employee: no assignment controls */}
          {activeRole !== "Employee" && (
            <>
              {/* Assign — only if ticket is Unassigned */}
              {canAssign && (localTicket.agent === "Unassigned" || !localTicket.agent) && (
                <button style={s.btnSuccess} onClick={() => setShowAssign(true)}><UserPlus size={14} /> Assign</button>
              )}
              {/* Reassign — only if ticket is already assigned */}
              {canReassign && localTicket.agent && localTicket.agent !== "Unassigned" && (
                <button style={s.btnSecondary} onClick={() => setShowReassign(true)}><UserCog size={14} /> Reassign</button>
              )}
              {/* Unassign — only if ticket is assigned */}
              {canUnassign && localTicket.agent && localTicket.agent !== "Unassigned" && (
                <button style={s.btnDanger} onClick={() => setShowUnassign(true)}><UserMinus size={14} /> Unassign</button>
              )}
              {/* Assignment History */}
              <button style={s.btnSecondary} onClick={() => setShowHistory(true)}><History size={14} /> Assignment History</button>
              {/* Status update for agents/admins */}
              {(isAgent || isAdmin) && !isReadOnly && (
                <button style={s.btnPrimary} onClick={() => setShowStatus(true)}><RefreshCw size={14} /> Update Status</button>
              )}
            </>
          )}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 20 }}>
        {/* Main */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Card>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 16 }}>
              <StatusPill status={localTicket.status} />
              <PriorityPill priority={localTicket.priority} />
              <span style={{ fontSize: 12.5, color: C.muted, background: C.surface, padding: "3px 9px", borderRadius: 5, fontWeight: 500 }}>{localTicket.category}</span>
            </div>
            <h2 style={{ fontSize: 20, fontWeight: 800, color: C.text, marginBottom: 16, letterSpacing: "-0.3px" }}>{localTicket.title}</h2>
            <div style={{ fontSize: 14, color: C.textSecondary, lineHeight: 1.8 }}>{localTicket.description}</div>
          </Card>

          {/* AI Summary Card in Detail View */}
          {localTicket.summary && (
            <Card style={{ borderLeft: `4px solid ${C.purple}` }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: C.purpleLight, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Brain size={16} color={C.purple} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14, color: C.text }}>AI Ticket Summary</div>
                    <div style={{ fontSize: 12, color: C.muted }}>Structured operational summary</div>
                  </div>
                </div>
                {canSummarize && (
                  <button
                    disabled={summarizing}
                    style={{ ...s.btnSecondary, padding: "5px 10px", fontSize: 12, color: C.purple }}
                    onClick={() => handleDetailSummarize(true)}
                  >
                    {summarizing ? <><RefreshCw size={12} className="spin" /> Regenerating...</> : <><RefreshCw size={12} /> Regenerate</>}
                  </button>
                )}
              </div>
              <TicketSummaryView summary={localTicket.summary} />
            </Card>
          )}

          {localTicket.solutions?.length > 0 && (
            <Card>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: C.purpleLight, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Brain size={15} color={C.purple} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14, color: C.text }}>AI Suggested Solutions</div>
                  <div style={{ fontSize: 12, color: C.muted }}>Confidence: {localTicket.aiConfidence}%</div>
                </div>
                <ProgressBar value={localTicket.aiConfidence} color={C.purple} h={4} />
              </div>
              {localTicket.solutions.map((sol, i) => (
                <div key={i} style={{ display: "flex", gap: 12, padding: "12px 14px", background: C.surface, borderRadius: 9, marginBottom: 8 }}>
                  <div style={{ width: 22, height: 22, borderRadius: "50%", background: C.blueLight, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 11, fontWeight: 700, color: C.blue }}>{i + 1}</div>
                  <span style={{ fontSize: 13.5, color: C.textSecondary, lineHeight: 1.6 }}>{sol}</span>
                </div>
              ))}
            </Card>
          )}

          {/* Comments */}
          <Card>
            <div style={{ fontWeight: 700, fontSize: 14, color: C.text, marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
              <MessageSquare size={15} color={C.blue} /> Activity & Comments
            </div>
            <div style={{ marginBottom: 14 }}>
              {comments.map((c, i) => (
                <div key={i} style={{ display: "flex", gap: 10, marginBottom: 14 }}>
                  <Av name={c.author} size={32} />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 4 }}>
                      <span style={{ fontWeight: 600, fontSize: 13, color: C.text }}>{c.author}</span>
                      <span style={{ fontSize: 11.5, color: C.muted }}>{c.time}</span>
                    </div>
                    <div style={{ fontSize: 13.5, color: C.textSecondary, background: C.surface, padding: "10px 12px", borderRadius: 8, lineHeight: 1.6 }}>{c.text}</div>
                  </div>
                </div>
              ))}
            </div>
            {!isReadOnly && (
              <div style={{ display: "flex", gap: 10 }}>
                <textarea style={{ ...s.textarea, minHeight: 70, flex: 1 }} value={comment} onChange={e => setComment(e.target.value)} placeholder="Add a comment or note..." />
                <button style={{ ...s.btnPrimary, alignSelf: "flex-end" }} onClick={addComment}><Send size={14} /></button>
              </div>
            )}
          </Card>
        </div>

        {/* Sidebar */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Card>
            <div style={{ fontWeight: 700, fontSize: 13.5, color: C.text, marginBottom: 16 }}>Ticket Details</div>
            {[
              ["Ticket ID", localTicket.id, Hash],
              ["Status", localTicket.status, Activity],
              ["Priority", localTicket.priority, AlertTriangle],
              ["Category", localTicket.category, Tag],
              ["Created", localTicket.created, Clock],
              ["SLA Deadline", localTicket.slaDeadline, Target],
            ].map(([k, v, Icon]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, paddingBottom: 12, borderBottom: `1px solid ${C.border}` }}>
                <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                  <Icon size={13} color={C.muted} />
                  <span style={{ fontSize: 12.5, color: C.textSecondary }}>{k}</span>
                </div>
                <span style={{ fontSize: 12.5, fontWeight: 600, color: C.text }}>{v}</span>
              </div>
            ))}
          </Card>

          <Card>
            <div style={{ fontWeight: 700, fontSize: 13.5, color: C.text, marginBottom: 14 }}>Assigned Agent</div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Av name={localTicket.agent === "Unassigned" ? "UA" : localTicket.agent} size={40} />
              <div>
                <div style={{ fontWeight: 700, fontSize: 13.5, color: C.text }}>{localTicket.agent}</div>
                <div style={{ fontSize: 12, color: C.muted }}>Support Agent</div>
              </div>
            </div>
          </Card>

          <Card>
            <div style={{ fontWeight: 700, fontSize: 13.5, color: C.text, marginBottom: 14 }}>Reporter</div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Av name={localTicket.employee} size={40} g1={C.purple} g2="#DB2777" />
              <div>
                <div style={{ fontWeight: 700, fontSize: 13.5, color: C.text }}>{localTicket.employee}</div>
                <div style={{ fontSize: 12, color: C.muted }}>Employee</div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

// ─── EMPLOYEE DASHBOARD ───────────────────────────────────────────────────────

function EmployeeDashboard({ userName, tickets, onNavigate, userEmail }) {
  const myTickets = tickets.filter(t => t.employee === userName);
  const open = myTickets.filter(t => t.status === "Open" || t.status === "In Progress").length;
  const resolved = myTickets.filter(t => t.status === "Resolved").length;
  
  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 24, fontWeight: 800, color: C.text, margin: 0, letterSpacing: "-0.5px" }}>Employee Dashboard</h2>
        <div style={{ fontSize: 14, color: C.textSecondary, marginTop: 4 }}>Welcome back, {userName}. Here is an overview of your support requests.</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 28 }}>
        <KpiCard label="My Tickets" val={myTickets.length} icon={FileText} color={C.blue} />
        <KpiCard label="Open/Pending" val={open} icon={Activity} color={C.amber} />
        <KpiCard label="Resolved" val={resolved} icon={CheckCircle} color={C.green} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 20 }}>
        <Card>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <div style={{ fontWeight: 700, fontSize: 15, color: C.text }}>Recent Tickets</div>
            <button style={{ ...s.btnSecondary, padding: "6px 12px", fontSize: 12 }} onClick={() => onNavigate("my-tickets")}>View All <ChevronRight size={12} /></button>
          </div>
          {myTickets.length === 0 ? (
             <div style={{ textAlign: "center", padding: 40, color: C.muted }}>
                <ClipboardList size={32} style={{ marginBottom: 16, opacity: 0.5 }} />
                <div>No tickets found.</div>
                <button style={{ ...s.btnPrimary, marginTop: 16, fontSize: 13 }} onClick={() => onNavigate("raise-ticket")}>Raise a Ticket</button>
             </div>
          ) : (
            myTickets.slice(0, 5).map((t, i, arr) => (
              <div key={t.id} style={{ display: "flex", gap: 12, alignItems: "center", padding: "11px 0", borderBottom: i < arr.length - 1 ? `1px solid ${C.border}` : "none" }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 600, color: C.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.title}</div>
                  <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{t.id} • {t.category}</div>
                </div>
                <StatusPill status={t.status} />
              </div>
            ))
          )}
        </Card>
      </div>
    </div>
  );
}

// ─── AGENT DASHBOARD ──────────────────────────────────────────────────────────
function AgentDashboard({ userName, tickets, onNavigate, onAssignMe }) {
  const mine = tickets.filter(t => t.agent === userName || (userName && t.agent && t.agent.toLowerCase() === userName.toLowerCase()));
  const open = tickets.filter(t => t.status === "Open" || t.status === "In Progress").length;
  const unassigned = tickets.filter(t => t.agent === "Unassigned").length;
  const resolved = tickets.filter(t => t.status === "Resolved").length;
  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 24, fontWeight: 800, color: C.text, margin: 0, letterSpacing: "-0.5px" }}>Agent Dashboard</h2>
        <div style={{ fontSize: 14, color: C.textSecondary, marginTop: 4 }}>Manage and resolve support tickets</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 28 }}>
        <KpiCard label="My Open Tickets" val={mine.length} icon={Inbox} color={C.blue} />
        <KpiCard label="Total Open" val={open} icon={Activity} color={C.amber} />
        <KpiCard label="Unassigned" val={unassigned} icon={AlertCircle} color={C.red} />
        <KpiCard label="Resolved Today" val={resolved} icon={CheckCircle} color={C.green} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 20 }}>
        <Card>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <div style={{ fontWeight: 700, fontSize: 15, color: C.text }}>Unassigned Tickets</div>
            <button style={{ ...s.btnSecondary, padding: "6px 12px", fontSize: 12 }} onClick={() => onNavigate("all-tickets")}>View All <ChevronRight size={12} /></button>
          </div>
          {tickets.filter(t => t.agent === "Unassigned").slice(0, 5).map((t, i, arr) => (
            <div key={t.id} style={{ display: "flex", gap: 12, alignItems: "center", padding: "11px 0", borderBottom: i < arr.length - 1 ? `1px solid ${C.border}` : "none" }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13.5, fontWeight: 600, color: C.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.title}</div>
                <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{t.id} · {t.category}</div>
              </div>
              <PriorityPill priority={t.priority} />
              {can("Support Agent", "ticket.assignToSelf") && (
                <button onClick={() => onAssignMe(t.id)} style={{ ...s.btnSuccess, padding: "6px 12px", fontSize: 12 }}><UserCheck size={12} /> Assign to Me</button>
              )}
              <button onClick={() => onNavigate("ticket-detail", t.id)} style={{ ...s.btnSecondary, padding: "6px 10px", fontSize: 12 }}><Eye size={12} /></button>
            </div>
          ))}
        </Card>
        <Card>
          <div style={{ fontWeight: 700, fontSize: 15, color: C.text, marginBottom: 18 }}>My Active Tickets</div>
          {mine.filter(t => t.status !== "Closed").slice(0, 5).map((t, i, arr) => (
            <div key={t.id} onClick={() => onNavigate("ticket-detail", t.id)} style={{ display: "flex", gap: 10, alignItems: "center", padding: "10px 0", borderBottom: i < arr.length - 1 ? `1px solid ${C.border}` : "none", cursor: "pointer" }}>
              <StatusPill status={t.status} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 500, color: C.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.title}</div>
              </div>
              <ChevronRight size={13} color={C.muted} />
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

// ─── MANAGER DASHBOARD ────────────────────────────────────────────────────────
function ManagerDashboard({ onNavigate, tickets }) {
  const statusData = ["Open", "In Progress", "Resolved", "Closed"].map(s => ({ name: s, count: tickets.filter(t => t.status === s).length }));
  const catData = ["Hardware", "Network", "Software", "Access"].map(c => ({ name: c, count: tickets.filter(t => t.category === c).length }));
  const COLORS = [C.blue, C.amber, C.green, C.purple];

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 24, fontWeight: 800, color: C.text, margin: 0, letterSpacing: "-0.5px" }}>IT Manager Overview</h2>
        <div style={{ fontSize: 14, color: C.textSecondary, marginTop: 4 }}>Monitor team performance and SLA compliance</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 28 }}>
        <KpiCard label="Total Tickets" val={tickets.length} icon={ClipboardList} color={C.blue} change="+7 this week" trendUp />
        <KpiCard label="Open & Active" val={tickets.filter(t => t.status !== "Closed" && t.status !== "Resolved").length} icon={Activity} color={C.amber} />
        <KpiCard label="SLA Compliance" val="89%" icon={Target} color={C.green} change="+2%" trendUp />
        <KpiCard label="Avg Resolution" val="4.6h" icon={Clock} color={C.purple} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 28 }}>
        <Card>
          <div style={{ fontWeight: 700, fontSize: 15, color: C.text, marginBottom: 20 }}>Tickets by Status</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={statusData} barSize={32}>
              <XAxis dataKey="name" tick={{ fill: C.muted, fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: C.muted, fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 8, fontSize: 13, boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }} />
              <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                {statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <div style={{ fontWeight: 700, fontSize: 15, color: C.text, marginBottom: 20 }}>Tickets by Category</div>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <ResponsiveContainer width="50%" height={180}>
              <PieChart>
                <Pie data={catData} dataKey="count" cx="50%" cy="50%" outerRadius={80} innerRadius={50}>
                  {catData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 8, fontSize: 13 }} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ flex: 1 }}>
              {catData.map((d, i) => (
                <div key={d.name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 10, height: 10, borderRadius: "50%", background: COLORS[i] }} />
                    <span style={{ fontSize: 13, color: C.textSecondary }}>{d.name}</span>
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 700, color: C.text }}>{d.count}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

// ─── ADMIN DASHBOARD ──────────────────────────────────────────────────────────
function AdminDashboard({ users, onNavigate }) {
  const pendingUsersCount = users.filter(u => u.status === "PENDING").length;

  return (
    <div>
      <div style={{ marginBottom: 28, display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
        <div>
          <h2 style={{ fontSize: 24, fontWeight: 800, color: C.text, margin: 0, letterSpacing: "-0.5px" }}>Administrator Dashboard</h2>
          <div style={{ fontSize: 14, color: C.textSecondary, marginTop: 4 }}>System overview and user management</div>
        </div>
        {onNavigate && (
          <button 
            style={{ ...s.btnPrimary, background: C.blueDark }}
            onClick={() => onNavigate("pending-registrations")}
          >
            <UserCheck size={16} /> Review Pending Accounts
          </button>
        )}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 28 }}>
        <KpiCard label="Total Users" val={users.length} icon={Users} color={C.blue} change="+2 this month" trendUp />
        <KpiCard 
          label="Pending Approvals" 
          val={pendingUsersCount} 
          icon={UserCheck} 
          color={pendingUsersCount > 0 ? C.amber : C.green} 
          change={pendingUsersCount > 0 ? `${pendingUsersCount} awaiting review` : "All reviewed"} 
        />
        <KpiCard label="System Health" val="99.8%" icon={Server} color={C.purple} />
        <KpiCard label="DB Uptime" val="30d" icon={Database} color={C.cyan} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <Card>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <div style={{ fontWeight: 700, fontSize: 15, color: C.text }}>Recent Users</div>
            {onNavigate && (
              <button 
                onClick={() => onNavigate("user-management")}
                style={{ background: "none", border: "none", color: C.blue, fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}
              >
                View All
              </button>
            )}
          </div>
          {users.slice(0, 5).map((u, i) => (
            <div key={u.id} style={{ display: "flex", gap: 12, alignItems: "center", padding: "11px 0", borderBottom: i < Math.min(users.length, 5) - 1 ? `1px solid ${C.border}` : "none" }}>
              <Av name={u.name} size={38} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13.5, fontWeight: 600, color: C.text }}>{u.name}</div>
                <div style={{ fontSize: 12, color: C.muted }}>{u.email}</div>
              </div>
              <span style={{ 
                fontSize: 11.5, 
                fontWeight: 600, 
                color: u.status === 'PENDING' ? '#92400E' : C.blue, 
                background: u.status === 'PENDING' ? C.amberLight : C.blueLight, 
                padding: "3px 8px", 
                borderRadius: 5,
                border: u.status === 'PENDING' ? '1px solid #FDE68A' : 'none'
              }}>
                {u.status === 'PENDING' ? 'Pending' : u.role}
              </span>
            </div>
          ))}
        </Card>
        <Card>
          <div style={{ fontWeight: 700, fontSize: 15, color: C.text, marginBottom: 18 }}>System Status</div>
          {[["API Gateway", "Operational", C.green], ["Auth Service", "Operational", C.green], ["User Service", "Operational", C.green], ["MySQL Database", "Operational", C.green], ["Eureka Registry", "Operational", C.green]].map(([svc, status, color]) => (
            <div key={svc} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: `1px solid ${C.border}` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: color }} />
                <span style={{ fontSize: 13.5, color: C.text, fontWeight: 500 }}>{svc}</span>
              </div>
              <span style={{ fontSize: 12.5, fontWeight: 600, color, background: color + "15", padding: "3px 9px", borderRadius: 5 }}>{status}</span>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

// ─── AI CLASSIFICATION SCREEN ─────────────────────────────────────────────────
function AIClassificationScreen() {
  const [input, setInput] = useState("");
  const result = classifyText(input);
  return (
    <div style={{ maxWidth: 800, margin: "0 auto" }}>
      <div style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 20, fontWeight: 800, color: C.text, margin: 0, letterSpacing: "-0.3px" }}>AI Classification Engine</h2>
        <div style={{ fontSize: 13, color: C.textSecondary, marginTop: 4 }}>Paste a ticket description and let AI classify it in real-time</div>
      </div>
      <Card style={{ marginBottom: 20 }}>
        <FF label="Ticket Description">
          <textarea style={{ ...s.textarea, minHeight: 140 }} value={input} onChange={e => setInput(e.target.value)} placeholder="Enter ticket description to classify..." />
        </FF>
        {result && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
            {[["Category", result.category, Tag, C.blue], ["Sub-type", result.sub, Layers, C.cyan], ["Confidence", `${result.confidence}%`, BarChart3, C.purple], ["Routing", result.team, Users, C.green]].map(([k, v, Icon, color]) => (
              <div key={k} style={{ background: color + "10", border: `1px solid ${color}30`, borderRadius: 10, padding: "14px 16px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
                  <Icon size={14} color={color} />
                  <span style={{ fontSize: 11.5, fontWeight: 700, color, textTransform: "uppercase", letterSpacing: "0.04em" }}>{k}</span>
                </div>
                <div style={{ fontSize: 15, fontWeight: 800, color: C.text }}>{v}</div>
              </div>
            ))}
          </div>
        )}
        {!result && input.length > 0 && (
          <div style={{ background: C.amberLight, border: `1px solid #FDE68A`, borderRadius: 10, padding: "14px 16px", display: "flex", alignItems: "center", gap: 10 }}>
            <AlertTriangle size={16} color={C.amber} />
            <span style={{ fontSize: 13.5, color: C.amber, fontWeight: 600 }}>Unable to classify. Try adding more specific keywords.</span>
          </div>
        )}
      </Card>
    </div>
  );
}


// ─── ANALYTICS SCREEN ─────────────────────────────────────────────────────────
function AnalyticsScreen({ onNavigate, tickets = [] }) {
  const [showExport, setShowExport] = useState(false);
  const weekData = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(d => ({ day: d, created: Math.floor(Math.random() * 10) + 2, resolved: Math.floor(Math.random() * 8) + 1 }));
  const catData = ["Hardware", "Network", "Software", "Access"].map((c, i) => ({ name: c, value: [42, 28, 38, 22][i] }));
  const COLORS = [C.blue, C.amber, C.purple, C.green];

  return (
    <div>
      {showExport && <ExportModal onClose={() => setShowExport(false)} />}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: C.text, margin: 0, letterSpacing: "-0.3px" }}>Analytics & Reporting</h2>
          <div style={{ fontSize: 13, color: C.textSecondary, marginTop: 4 }}>Performance insights for the last 30 days</div>
        </div>
        <button style={s.btnPrimary} onClick={() => setShowExport(true)}><Download size={14} /> Export Report</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
        <KpiCard label="Total Created" val={130} icon={Ticket} color={C.blue} change="+12%" trendUp />
        <KpiCard label="Resolved" val={112} icon={CheckCircle} color={C.green} change="+8%" trendUp />
        <KpiCard label="Avg Resolution" val="4.6h" icon={Clock} color={C.purple} change="-0.4h" trendUp />
        <KpiCard label="Customer Sat." val="94%" icon={Star} color={C.amber} change="+2%" trendUp />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 20, marginBottom: 24 }}>
        <Card>
          <div style={{ fontWeight: 700, fontSize: 15, color: C.text, marginBottom: 20 }}>Ticket Volume — This Week</div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={weekData} barGap={4} barCategoryGap="30%">
              <XAxis dataKey="day" tick={{ fill: C.muted, fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: C.muted, fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 8, fontSize: 13, boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }} />
              <Bar dataKey="created" fill={C.blue} radius={[5, 5, 0, 0]} name="Created" />
              <Bar dataKey="resolved" fill={C.green} radius={[5, 5, 0, 0]} name="Resolved" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <div style={{ fontWeight: 700, fontSize: 15, color: C.text, marginBottom: 20 }}>By Category</div>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={catData} dataKey="value" cx="50%" cy="50%" outerRadius={70} innerRadius={40}>
                {catData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 8, fontSize: 13 }} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
            {catData.map((d, i) => (
              <div key={d.name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: COLORS[i] }} />
                  <span style={{ fontSize: 13, color: C.textSecondary }}>{d.name}</span>
                </div>
                <span style={{ fontSize: 13, fontWeight: 700, color: C.text }}>{d.value}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

// ─── TEAM PERFORMANCE SCREEN ──────────────────────────────────────────────────
function TeamPerformanceScreen({ agents }) {
  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 20, fontWeight: 800, color: C.text, margin: 0, letterSpacing: "-0.3px" }}>Team Performance</h2>
        <div style={{ fontSize: 13, color: C.textSecondary, marginTop: 4 }}>Agent productivity and SLA metrics</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
        {agents.map(agent => (
          <Card key={agent.id}>
            <div style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 20 }}>
              <Av name={agent.name} size={48} g1={agent.gradFrom} g2={agent.gradTo} />
              <div>
                <div style={{ fontWeight: 800, fontSize: 15, color: C.text }}>{agent.name}</div>
                <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{agent.designation}</div>
                <div style={{ display: "flex", gap: 4, marginTop: 6 }}>
                  {agent.skills.map(sk => (
                    <span key={sk} style={{ fontSize: 11, fontWeight: 600, color: C.blue, background: C.blueLight, padding: "2px 8px", borderRadius: 5 }}>{sk}</span>
                  ))}
                </div>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
              {[["Open Tickets", agent.open, Activity, C.amber], ["Resolved", agent.resolved, CheckCircle, C.green]].map(([k, v, Icon, color]) => (
                <div key={k} style={{ background: C.surface, borderRadius: 9, padding: "12px 14px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                    <Icon size={12} color={color} />
                    <span style={{ fontSize: 11, color: C.muted, fontWeight: 600 }}>{k}</span>
                  </div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: C.text }}>{v}</div>
                </div>
              ))}
            </div>
            <div style={{ marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontSize: 12.5, color: C.textSecondary, fontWeight: 500, display: "flex", alignItems: "center", gap: 5 }}><Target size={12} color={C.muted} /> SLA Compliance</span>
                <span style={{ fontSize: 12.5, fontWeight: 700, color: agent.sla >= 90 ? C.green : C.amber }}>{agent.sla}%</span>
              </div>
              <ProgressBar value={agent.sla} color={agent.sla >= 90 ? C.green : C.amber} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 12.5, color: C.textSecondary, display: "flex", alignItems: "center", gap: 5 }}><Star size={12} color={C.amber} fill={C.amber} /> Rating</span>
              <span style={{ fontSize: 14, fontWeight: 800, color: C.text }}>{agent.rating}</span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ─── USER MANAGEMENT SCREEN ───────────────────────────────────────────────────
function UserManagementScreen({ users, setUsers }) {
  const [showAdd, setShowAdd] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [search, setSearch] = useState("");

  const filtered = users.filter(u => (u.name || u.username || "").toLowerCase().includes(search.toLowerCase()) || (u.email || "").toLowerCase().includes(search.toLowerCase()));
  const roleColor = { Employee: C.blue, "Support Agent": C.purple, "IT Manager": C.amber, Administrator: C.red };

  return (
    <div>
      {showAdd && <AddUserModal onClose={() => setShowAdd(false)} onAdd={u => setUsers(p => [...p, u])} existingEmails={users.map(u => u.email)} />}
      {editUser && <EditUserModal user={editUser} onClose={() => setEditUser(null)} onSave={u => { setUsers(p => p.map(x => x.id === u.id ? u : x)); setEditUser(null); }} />}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: C.text, margin: 0, letterSpacing: "-0.3px" }}>User Management</h2>
          <div style={{ fontSize: 13, color: C.textSecondary, marginTop: 4 }}>{users.length} users registered</div>
        </div>
        <button style={s.btnPrimary} onClick={() => setShowAdd(true)}><Plus size={14} /> Add User</button>
      </div>
      <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, background: C.white, border: `1px solid ${C.border}`, borderRadius: 8, padding: "0 12px", flex: 1, maxWidth: 300 }}>
          <Search size={14} color={C.muted} />
          <input style={{ background: "transparent", border: "none", outline: "none", fontSize: 13.5, padding: "9px 6px", flex: 1, color: C.text }} placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>
      <Card style={{ padding: 0, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: C.surface }}>
              {["User", "Email", "Role", "Department", "Phone", "Status", "Actions"].map(h => (
                <th key={h} style={{ padding: "11px 16px", textAlign: "left", fontSize: 11.5, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.04em", borderBottom: `1px solid ${C.border}` }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((u, i) => {
              const color = roleColor[u.role] || C.blue;
              return (
                <tr key={u.id} style={{ borderBottom: i < filtered.length - 1 ? `1px solid ${C.border}` : "none" }}
                  onMouseEnter={e => e.currentTarget.style.background = "#F8FAFC"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                  <td style={{ padding: "13px 16px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <Av name={u.name} size={34} g1={color} g2={color + "aa"} />
                      <div>
                        <div style={{ fontSize: 13.5, fontWeight: 600, color: C.text }}>{u.name}</div>
                        <div style={{ fontSize: 11.5, color: C.muted }}>Since {u.registered}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: "13px 16px", fontSize: 13, color: C.textSecondary }}>{u.email}</td>
                  <td style={{ padding: "13px 16px" }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color, background: color + "15", padding: "3px 9px", borderRadius: 5 }}>{u.role}</span>
                  </td>
                  <td style={{ padding: "13px 16px", fontSize: 13, color: C.textSecondary }}>{u.dept}</td>
                  <td style={{ padding: "13px 16px", fontSize: 13, color: C.textSecondary }}>{u.phone}</td>
                  <td style={{ padding: "13px 16px" }}>
                    <span style={{ 
                      fontSize: 12, 
                      fontWeight: 600, 
                      color: u.status === 'PENDING' ? '#92400E' : u.status === 'REJECTED' ? C.red : C.green, 
                      background: u.status === 'PENDING' ? C.amberLight : u.status === 'REJECTED' ? C.redLight : C.greenLight, 
                      padding: "3px 9px", 
                      borderRadius: 5, 
                      display: "inline-flex", 
                      alignItems: "center", 
                      gap: 4,
                      border: u.status === 'PENDING' ? '1px solid #FDE68A' : u.status === 'REJECTED' ? '1px solid #FECACA' : 'none'
                    }}>
                      {u.status === 'PENDING' ? <Clock size={11} color={C.amber} /> : u.status === 'REJECTED' ? <X size={11} color={C.red} /> : <CheckCircle size={11} />} 
                      {u.status === 'PENDING' ? 'Pending' : u.status === 'REJECTED' ? 'Rejected' : (u.status || 'Active')}
                    </span>
                  </td>
                  <td style={{ padding: "13px 16px" }}>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button style={{ ...s.btnSecondary, padding: "5px 10px", fontSize: 12 }} onClick={() => setEditUser(u)}><Edit size={12} /> Edit</button>
                      <button style={{ ...s.btnDanger, padding: "5px 10px", fontSize: 12 }} onClick={async () => { 
                          try {
                              await apiDeleteUser(u.id);
                              setUsers(p => p.filter(x => x.id !== u.id)); 
                              toast.success("User removed."); 
                          } catch(e) {
                              toast.error("Failed to delete user.");
                          }
                      }}><X size={12} /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

// ─── SYSTEM CONFIG SCREEN ─────────────────────────────────────────────────────
function SystemConfigScreen() {
  return (
    <div style={{ maxWidth: 720, margin: "0 auto" }}>
      <div style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 20, fontWeight: 800, color: C.text, margin: 0, letterSpacing: "-0.3px" }}>System Configuration</h2>
        <div style={{ fontSize: 13, color: C.textSecondary, marginTop: 4 }}>Manage backend service connections and application settings</div>
      </div>
      {[
        { icon: Server, label: "Service Registry", value: "http://localhost:8761", color: C.green, status: "Connected" },
        { icon: Globe, label: "API Gateway", value: "http://localhost:8080", color: C.blue, status: "Connected" },
        { icon: ShieldCheck, label: "Auth Service", value: "http://localhost:8081", color: C.purple, status: "Connected" },
        { icon: Users, label: "User Service", value: "http://localhost:8082", color: C.cyan, status: "Connected" },
        { icon: Database, label: "MySQL Database", value: "localhost:3306 / microservices_db", color: C.amber, status: "Connected" },
      ].map(({ icon: Icon, label, value, color, status }) => (
        <Card key={label} style={{ marginBottom: 12, padding: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 42, height: 42, borderRadius: 11, background: color + "15", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Icon size={20} color={color} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 14, color: C.text }}>{label}</div>
              <div style={{ fontSize: 12.5, color: C.muted, fontFamily: "monospace", marginTop: 2 }}>{value}</div>
            </div>
            <span style={{ fontSize: 12.5, fontWeight: 600, color: C.green, background: C.greenLight, padding: "4px 12px", borderRadius: 6, display: "flex", alignItems: "center", gap: 5 }}>
              <CheckCircle size={12} /> {status}
            </span>
          </div>
        </Card>
      ))}
    </div>
  );
}

// ─── MANAGE USER PERMISSIONS MODAL (ADMIN ONLY) ─────────────────────────────
function ManageUserPermissionsModal({ user, users, onClose, onSave }) {
  const [selectedRole, setSelectedRole] = useState(normalizeRole(user.role) || "Employee");
  const [selectedStatus, setSelectedStatus] = useState(user.status === "DEACTIVATED" ? "DEACTIVATED" : "Active");
  const [selectedPerms, setSelectedPerms] = useState([]);
  const [initialPerms, setInitialPerms] = useState([]);
  const [reason, setReason] = useState("");
  const [loadingPerms, setLoadingPerms] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showElevationPrompt, setShowElevationPrompt] = useState(false);

  useEffect(() => {
    if (!user?.id) return;
    setLoadingPerms(true);
    apiGetUserPermissions(user.id)
      .then(res => {
        const names = (res || []).map(p => p.permissionName);
        setSelectedPerms(names);
        setInitialPerms(names);
      })
      .catch(() => {})
      .finally(() => setLoadingPerms(false));
  }, [user?.id]);

  // Last Active Admin Check
  const activeAdmins = (users || []).filter(u => 
    normalizeRole(u.role) === "Administrator" && (u.status === "Active" || u.status === "APPROVED")
  );
  const isCurrentAdmin = normalizeRole(user.role) === "Administrator";
  const isLastActiveAdmin = isCurrentAdmin && activeAdmins.length <= 1;
  const isDemotingAdmin = isLastActiveAdmin && selectedRole !== "Administrator";
  const isDeactivatingAdmin = isLastActiveAdmin && selectedStatus === "DEACTIVATED";
  const isBlocked = isDemotingAdmin || isDeactivatingAdmin;

  // Elevation Check
  const isElevatingToAdmin = selectedRole === "Administrator" && normalizeRole(user.role) !== "Administrator";

  const togglePerm = (perm) => {
    setSelectedPerms(prev => prev.includes(perm) ? prev.filter(p => p !== perm) : [...prev, perm]);
  };

  const handleSaveClick = () => {
    if (isBlocked) {
      toast.error("Cannot demote or deactivate the last active Administrator.");
      return;
    }
    if (isElevatingToAdmin && !showElevationPrompt) {
      setShowElevationPrompt(true);
      return;
    }
    executeSave();
  };

  const executeSave = async () => {
    setSaving(true);
    try {
      // 1. Role update if changed
      if (selectedRole !== normalizeRole(user.role)) {
        await apiChangeUserRole(user.id, selectedRole, reason.trim() || `Admin updated role to ${selectedRole}`);
      }

      // 2. Status update if changed
      const originalStatus = user.status === "DEACTIVATED" ? "DEACTIVATED" : "Active";
      if (selectedStatus !== originalStatus) {
        await apiChangeUserStatus(user.id, selectedStatus, reason.trim() || `Admin updated status to ${selectedStatus}`);
      }

      // 3. Ticket permissions update
      const TICKET_PERMS = ["TICKET_ASSIGN", "TICKET_REASSIGN", "TICKET_UNASSIGN"];
      for (const perm of TICKET_PERMS) {
        const wasGranted = initialPerms.includes(perm);
        const nowGranted = selectedPerms.includes(perm);
        if (!wasGranted && nowGranted) {
          await apiGrantPermission(user.id, perm);
        } else if (wasGranted && !nowGranted) {
          await apiRevokePermission(user.id, perm);
        }
      }

      toast.success(`Access permissions updated for ${user.name || user.username}.`);
      onSave({
        ...user,
        role: selectedRole,
        status: selectedStatus,
      });
      onClose();
    } catch (err) {
      console.error("Failed to update user access:", err);
      const msg = err?.response?.data?.message || err?.response?.data || "Failed to update permissions.";
      toast.error(typeof msg === "string" ? msg : JSON.stringify(msg));
    } finally {
      setSaving(false);
      setShowElevationPrompt(false);
    }
  };

  const roleCapabilities = {
    Administrator: [
      "Full unrestricted system access",
      "Employee role & permission assignment",
      "Knowledge base article authoring & publishing",
      "System audit log inspection & export",
      "Ticket triage, assignment & reassignment"
    ],
    "IT Manager": [
      "Analytics & executive SLA reports",
      "Team performance & compliance monitor",
      "View all tickets across organization (read-only)",
      "Knowledge base self-service browsing"
    ],
    "Support Agent": [
      "Handle assigned tickets & update status",
      "Ticket deadline & timer alerts",
      "Knowledge base reading & search"
    ],
    Employee: [
      "Raise new IT support tickets",
      "Track status of personal tickets",
      "Browse self-help Knowledge Base articles"
    ]
  };

  const roleColors = {
    Administrator: C.red,
    "IT Manager": C.amber,
    "Support Agent": C.purple,
    Employee: C.blue,
  };

  return (
    <ModalWrap onClose={onClose} maxWidth={580}>
      <MHead title="Manage Employee Access & Permissions" onClose={onClose} icon={UserCog} />
      <div style={{ padding: 24 }}>
        {/* User Card Header */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: 14, background: C.surface, borderRadius: 10, marginBottom: 20, border: `1px solid ${C.border}` }}>
          <Av name={user.name || user.username} size={42} g1={roleColors[selectedRole] || C.blue} g2={C.blueMid} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14.5, fontWeight: 700, color: C.text }}>{user.name || user.username}</div>
            <div style={{ fontSize: 12.5, color: C.textSecondary }}>{user.email} • {user.dept || "IT"}</div>
          </div>
          <span style={{ fontSize: 12, fontWeight: 700, color: roleColors[normalizeRole(user.role)] || C.blue, background: (roleColors[normalizeRole(user.role)] || C.blue) + "18", padding: "4px 10px", borderRadius: 6 }}>
            {normalizeRole(user.role)}
          </span>
        </div>

        {/* Safeguard Alert: Last Active Admin Protection */}
        {isBlocked && (
          <div style={{ background: C.redLight, border: `1px solid ${C.red}50`, borderRadius: 8, padding: "12px 14px", marginBottom: 18, display: "flex", alignItems: "flex-start", gap: 10 }}>
            <ShieldAlert size={18} color={C.red} style={{ flexShrink: 0, marginTop: 2 }} />
            <div style={{ fontSize: 12.5, color: "#991B1B", lineHeight: 1.5 }}>
              <strong>Action Blocked:</strong> {user.name || user.username} is currently the only active Administrator in the system. The platform requires at least one active Administrator to maintain operational security.
            </div>
          </div>
        )}

        {/* Elevation Alert */}
        {isElevatingToAdmin && !isBlocked && (
          <div style={{ background: C.amberLight, border: `1px solid ${C.amber}50`, borderRadius: 8, padding: "12px 14px", marginBottom: 18, display: "flex", alignItems: "flex-start", gap: 10 }}>
            <ShieldAlert size={18} color={C.amber} style={{ flexShrink: 0, marginTop: 2 }} />
            <div style={{ fontSize: 12.5, color: "#92400E", lineHeight: 1.5 }}>
              <strong>Elevation Notice:</strong> Granting Administrator privileges provides full system access, including employee role modifications, system configuration, and audit logs.
            </div>
          </div>
        )}

        {/* Role Selector & Capabilities Preview */}
        <div style={{ marginBottom: 18 }}>
          <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: C.muted, textTransform: "uppercase", marginBottom: 6 }}>
            Assigned Role *
          </label>
          <select 
            style={{ ...s.select, fontSize: 13.5, fontWeight: 600 }}
            value={selectedRole}
            onChange={e => setSelectedRole(e.target.value)}
          >
            {["Employee", "Support Agent", "IT Manager", "Administrator"].map(r => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>

          {/* Dynamic Role Privileges */}
          <div style={{ marginTop: 10, padding: "10px 12px", background: C.surface, borderRadius: 8, border: `1px solid ${C.border}` }}>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: C.textSecondary, textTransform: "uppercase", marginBottom: 6, display: "flex", alignItems: "center", gap: 6 }}>
              <ShieldCheck size={13} color={roleColors[selectedRole] || C.blue} /> Effective Privileges for {selectedRole}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {(roleCapabilities[selectedRole] || []).map((cap, idx) => (
                <div key={idx} style={{ fontSize: 12, color: C.text, display: "flex", alignItems: "center", gap: 6 }}>
                  <CheckCircle size={11} color={C.green} /> {cap}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Account Status Toggle */}
        <div style={{ marginBottom: 18 }}>
          <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: C.muted, textTransform: "uppercase", marginBottom: 6 }}>
            Account Status
          </label>
          <div style={{ display: "flex", gap: 10 }}>
            {[
              { val: "Active", label: "Active", desc: "Full system login and task execution permitted" },
              { val: "DEACTIVATED", label: "Deactivated", desc: "Login blocked, credentials temporarily suspended" }
            ].map(st => (
              <button
                key={st.val}
                type="button"
                onClick={() => setSelectedStatus(st.val)}
                style={{
                  flex: 1,
                  padding: "10px 12px",
                  borderRadius: 8,
                  textAlign: "left",
                  border: `1px solid ${selectedStatus === st.val ? (st.val === "Active" ? C.green : C.red) : C.border}`,
                  background: selectedStatus === st.val ? (st.val === "Active" ? C.greenLight : C.redLight) : C.white,
                  cursor: "pointer"
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 700, color: selectedStatus === st.val ? (st.val === "Active" ? C.green : C.red) : C.text }}>
                  {st.label}
                </div>
                <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>{st.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Individual Ticket Assignment Rights */}
        <div style={{ marginBottom: 18 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <label style={{ fontSize: 12, fontWeight: 700, color: C.muted, textTransform: "uppercase" }}>
              Ticket Assignment Capabilities
            </label>
            <span style={{ fontSize: 11, color: C.muted }}>Support Agents & Admins</span>
          </div>

          {loadingPerms ? (
            <div style={{ padding: 12, textAlign: "center", fontSize: 12.5, color: C.muted }}>Loading permissions...</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {[
                { id: "TICKET_ASSIGN", label: "TICKET_ASSIGN", desc: "Can assign unassigned tickets to agents or self" },
                { id: "TICKET_REASSIGN", label: "TICKET_REASSIGN", desc: "Can reassign tickets between different support agents" },
                { id: "TICKET_UNASSIGN", label: "TICKET_UNASSIGN", desc: "Can unassign agents from active tickets" },
              ].map(p => {
                const granted = selectedPerms.includes(p.id);
                return (
                  <div 
                    key={p.id}
                    onClick={() => togglePerm(p.id)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "9px 12px",
                      background: granted ? C.blueLight + "35" : C.surface,
                      border: `1px solid ${granted ? C.blue + "40" : C.border}`,
                      borderRadius: 8,
                      cursor: "pointer"
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 12.5, fontWeight: 700, color: granted ? C.blue : C.text }}>{p.label}</div>
                      <div style={{ fontSize: 11, color: C.muted }}>{p.desc}</div>
                    </div>
                    <div style={{ 
                      width: 18, 
                      height: 18, 
                      borderRadius: 4, 
                      border: `1.5px solid ${granted ? C.blue : C.muted}`, 
                      background: granted ? C.blue : C.white, 
                      display: "flex", 
                      alignItems: "center", 
                      justifyContent: "center",
                      color: C.white,
                      fontSize: 12,
                      fontWeight: 800
                    }}>
                      {granted && "✓"}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Reason for Audit Log */}
        <div style={{ marginBottom: 20 }}>
          <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: C.muted, textTransform: "uppercase", marginBottom: 6 }}>
            Change Reason (Recorded in Security Audit Log)
          </label>
          <input 
            style={s.input}
            placeholder="e.g. Promoted to Support Agent / Transferred to AD Team"
            value={reason}
            onChange={e => setReason(e.target.value)}
          />
        </div>

        {/* Action Buttons */}
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button style={s.btnSecondary} onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button 
            style={{ ...s.btnPrimary, opacity: isBlocked ? 0.5 : 1 }}
            onClick={handleSaveClick}
            disabled={saving || isBlocked}
          >
            <CheckCircle size={14} /> {saving ? "Saving Changes..." : "Save Role & Permissions"}
          </button>
        </div>
      </div>

      {/* Elevation Confirmation Modal */}
      {showElevationPrompt && (
        <ModalWrap onClose={() => setShowElevationPrompt(false)} maxWidth={420}>
          <MHead title="Confirm Administrator Elevation" onClose={() => setShowElevationPrompt(false)} icon={ShieldAlert} />
          <div style={{ padding: 24, textAlign: "center" }}>
            <div style={{ width: 56, height: 56, borderRadius: "50%", background: C.redLight, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
              <ShieldAlert size={28} color={C.red} />
            </div>
            <div style={{ fontSize: 16, fontWeight: 800, color: C.text, marginBottom: 8 }}>
              Elevate {user.name || user.username} to Administrator?
            </div>
            <div style={{ fontSize: 13, color: C.textSecondary, lineHeight: 1.6, marginBottom: 20 }}>
              This will grant unrestricted administrative control across all departments, user profiles, KB articles, and audit logs.
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
              <button style={s.btnSecondary} onClick={() => setShowElevationPrompt(false)}>
                Cancel
              </button>
              <button 
                style={{ ...s.btnPrimary, background: C.red, color: C.white, border: "none" }}
                onClick={executeSave}
              >
                Confirm Elevation
              </button>
            </div>
          </div>
        </ModalWrap>
      )}
    </ModalWrap>
  );
}

// ─── ROLES & PERMISSIONS SCREEN ───────────────────────────────────────────────
function RolesPermissionsScreen({ users, setUsers }) {
  const TICKET_PERMS = ["TICKET_ASSIGN", "TICKET_REASSIGN", "TICKET_UNASSIGN"];
  const [agentPerms, setAgentPerms] = useState({});
  const [loadingPerm, setLoadingPerm] = useState({});
  const [managingUser, setManagingUser] = useState(null);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const agents = (users || []).filter(u => normalizeRole(u.role) === "Support Agent");

  useEffect(() => {
    (users || []).forEach(u => {
      apiGetUserPermissions(u.id)
        .then(perms => setAgentPerms(prev => ({ ...prev, [u.id]: (perms || []).map(p => p.permissionName) })))
        .catch(() => {});
    });
  }, [users]);

  const togglePerm = async (agentId, perm) => {
    const key = `${agentId}-${perm}`;
    const hasPerm = (agentPerms[agentId] || []).includes(perm);
    setLoadingPerm(p => ({ ...p, [key]: true }));
    try {
      if (hasPerm) {
        await apiRevokePermission(agentId, perm);
        setAgentPerms(prev => ({ ...prev, [agentId]: (prev[agentId] || []).filter(p => p !== perm) }));
        toast.success(`${perm} revoked.`);
      } else {
        await apiGrantPermission(agentId, perm);
        setAgentPerms(prev => ({ ...prev, [agentId]: [...(prev[agentId] || []), perm] }));
        toast.success(`${perm} granted.`);
      }
    } catch (e) {
      const msg = e?.response?.data?.message || e?.response?.data || "Permission change failed.";
      toast.error(typeof msg === "string" ? msg : JSON.stringify(msg));
    } finally {
      setLoadingPerm(p => ({ ...p, [key]: false }));
    }
  };

  const roleDefs = [
    { role: "Administrator", icon: ShieldCheck, color: C.red, perms: ["Full system access", "User management", "System configuration", "All RBAC controls", "Audit log access"] },
    { role: "IT Manager", icon: BarChart3, color: C.amber, perms: ["Analytics & reports", "Team performance", "View all tickets (read-only)"] },
    { role: "Support Agent", icon: Headphones, color: C.purple, perms: ["Handle assigned tickets", "Update ticket status", "Browse Knowledge Base"] },
    { role: "Employee", icon: User, color: C.blue, perms: ["Raise tickets", "Track own tickets", "Browse Knowledge Base"] },
  ];

  const roleColors = {
    Administrator: C.red,
    "IT Manager": C.amber,
    "Support Agent": C.purple,
    Employee: C.blue,
  };

  // Filtered users for the directory
  const filteredUsers = (users || []).filter(u => {
    const normRole = normalizeRole(u.role);
    const matchesRole = roleFilter === "All" || normRole === roleFilter;
    const isDeact = u.status === "DEACTIVATED";
    const matchesStatus = statusFilter === "All"
      || (statusFilter === "Active" && !isDeact && u.status !== "PENDING")
      || (statusFilter === "Deactivated" && isDeact)
      || (statusFilter === "Pending" && u.status === "PENDING");
    const q = search.toLowerCase();
    const matchesSearch = !q 
      || (u.name || "").toLowerCase().includes(q)
      || (u.username || "").toLowerCase().includes(q)
      || (u.email || "").toLowerCase().includes(q)
      || (u.dept || "").toLowerCase().includes(q);
    return matchesRole && matchesStatus && matchesSearch;
  });

  return (
    <div>
      {managingUser && (
        <ManageUserPermissionsModal 
          user={managingUser} 
          users={users} 
          onClose={() => setManagingUser(null)} 
          onSave={updated => {
            setUsers(prev => prev.map(u => u.id === updated.id ? { ...u, ...updated } : u));
            setManagingUser(null);
          }} 
        />
      )}

      <div style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 20, fontWeight: 800, color: C.text, margin: 0, letterSpacing: "-0.3px" }}>Roles & Permissions</h2>
        <div style={{ fontSize: 13, color: C.textSecondary, marginTop: 4 }}>
          Access control matrix & employee directory — manage roles, account status, and ticket assignment capabilities
        </div>
      </div>

      {/* Role Matrix Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16, marginBottom: 28 }}>
        {roleDefs.map(({ role, icon: Icon, color, perms }) => (
          <Card key={role}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: color + "15", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon size={18} color={color} />
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: 14, color: C.text }}>{role}</div>
                <div style={{ fontSize: 11.5, color: C.muted }}>{perms.length} core privileges</div>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {perms.map(p => (
                <div key={p} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 10px", background: C.surface, borderRadius: 7 }}>
                  <CheckCircle size={12} color={C.green} />
                  <span style={{ fontSize: 12, color: C.text, fontWeight: 500 }}>{p}</span>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>

      {/* Employee Directory & Access Management Section */}
      <div style={{ marginBottom: 28 }}>
        <Card style={{ padding: 0, overflow: "hidden" }}>
          {/* Header & Filter Controls */}
          <div style={{ padding: "20px 24px", borderBottom: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 14 }}>
            <div>
              <div style={{ fontSize: 16, fontWeight: 800, color: C.text, display: "flex", alignItems: "center", gap: 8 }}>
                <Users size={18} color={C.blue} /> Employee Directory & Access Control
              </div>
              <div style={{ fontSize: 12.5, color: C.muted, marginTop: 2 }}>
                {filteredUsers.length} of {users.length} users displayed
              </div>
            </div>

            {/* Filter Bar */}
            <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, padding: "0 10px", width: 220 }}>
                <Search size={14} color={C.muted} />
                <input 
                  style={{ background: "transparent", border: "none", outline: "none", fontSize: 13, padding: "8px 4px", flex: 1, color: C.text }} 
                  placeholder="Search directory..." 
                  value={search} 
                  onChange={e => setSearch(e.target.value)} 
                />
              </div>

              <select 
                style={{ ...s.select, width: "auto", minWidth: 140, padding: "7px 12px", fontSize: 12.5 }}
                value={roleFilter}
                onChange={e => setRoleFilter(e.target.value)}
              >
                <option value="All">All Roles</option>
                <option value="Administrator">Administrator</option>
                <option value="IT Manager">IT Manager</option>
                <option value="Support Agent">Support Agent</option>
                <option value="Employee">Employee</option>
              </select>

              <select 
                style={{ ...s.select, width: "auto", minWidth: 130, padding: "7px 12px", fontSize: 12.5 }}
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Deactivated">Deactivated</option>
                <option value="Pending">Pending</option>
              </select>
            </div>
          </div>

          {/* Directory Table */}
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: C.surface }}>
                {["Employee", "Email", "Department", "Role", "Status", "Ticket Rights", "Action"].map(h => (
                  <th key={h} style={{ padding: "10px 16px", textAlign: "left", fontSize: 11, fontWeight: 700, color: C.muted, letterSpacing: "0.05em", textTransform: "uppercase", borderBottom: `1px solid ${C.border}` }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: 40, textAlign: "center", color: C.muted }}>
                    No users matching criteria.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u, idx) => {
                  const normRole = normalizeRole(u.role);
                  const color = roleColors[normRole] || C.blue;
                  const isDeact = u.status === "DEACTIVATED";
                  const perms = agentPerms[u.id] || [];

                  return (
                    <tr 
                      key={u.id} 
                      style={{ borderBottom: idx < filteredUsers.length - 1 ? `1px solid ${C.border}` : "none" }}
                      onMouseEnter={e => e.currentTarget.style.background = "#F8FAFC"}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                    >
                      <td style={{ padding: "12px 16px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <Av name={u.name || u.username} size={32} g1={color} g2={color + "aa"} />
                          <div>
                            <div style={{ fontSize: 13, fontWeight: 700, color: C.text }}>{u.name || u.username}</div>
                            <div style={{ fontSize: 11, color: C.muted }}>@{u.username || u.name?.toLowerCase().replace(/\s+/g, '')}</div>
                          </div>
                        </div>
                      </td>

                      <td style={{ padding: "12px 16px", fontSize: 12.5, color: C.textSecondary }}>
                        {u.email}
                      </td>

                      <td style={{ padding: "12px 16px", fontSize: 12.5, color: C.textSecondary }}>
                        {u.dept || "IT"}
                      </td>

                      <td style={{ padding: "12px 16px" }}>
                        <span style={{ fontSize: 11.5, fontWeight: 700, color, background: color + "15", padding: "3px 9px", borderRadius: 5 }}>
                          {normRole}
                        </span>
                      </td>

                      <td style={{ padding: "12px 16px" }}>
                        <span style={{
                          fontSize: 11,
                          fontWeight: 700,
                          color: isDeact ? C.red : (u.status === "PENDING" ? C.amber : C.green),
                          background: isDeact ? C.redLight : (u.status === "PENDING" ? C.amberLight : C.greenLight),
                          padding: "2px 8px",
                          borderRadius: 4
                        }}>
                          {isDeact ? "Deactivated" : (u.status === "PENDING" ? "Pending" : "Active")}
                        </span>
                      </td>

                      <td style={{ padding: "12px 16px" }}>
                        <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                          {perms.length === 0 ? (
                            <span style={{ fontSize: 11, color: C.muted }}>Default</span>
                          ) : (
                            perms.map(p => (
                              <span key={p} style={{ fontSize: 10, fontWeight: 700, color: C.blue, background: C.blueLight, padding: "1px 6px", borderRadius: 4 }}>
                                {p.replace("TICKET_", "")}
                              </span>
                            ))
                          )}
                        </div>
                      </td>

                      <td style={{ padding: "12px 16px" }}>
                        <button 
                          style={{ ...s.btnPrimary, padding: "6px 12px", fontSize: 12, display: "inline-flex", alignItems: "center", gap: 5 }}
                          onClick={() => setManagingUser(u)}
                        >
                          <UserCog size={13} /> Manage
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </Card>
      </div>

      {/* Per-Agent Permission Quick-Toggle Table */}
      <Card>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
          <div style={{ width: 36, height: 36, borderRadius: 9, background: C.purpleLight, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Key size={16} color={C.purple} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14, color: C.text }}>Agent Ticket Assignment Matrix</div>
            <div style={{ fontSize: 12, color: C.muted }}>Quick-toggle assignment capabilities for active Support Agents</div>
          </div>
        </div>

        {agents.length === 0 ? (
          <div style={{ textAlign: "center", padding: 32, color: C.muted }}>
            <Users size={28} style={{ marginBottom: 8, opacity: 0.4 }} />
            <div>No Support Agents found.</div>
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: C.surface }}>
                {["Agent", "TICKET_ASSIGN", "TICKET_REASSIGN", "TICKET_UNASSIGN"].map(h => (
                  <th key={h} style={{ padding: "10px 14px", textAlign: "left", fontSize: 11, fontWeight: 700, color: C.muted, letterSpacing: "0.05em", textTransform: "uppercase", borderBottom: `1px solid ${C.border}` }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {agents.map((agent, i) => (
                <tr key={agent.id} style={{ borderBottom: i < agents.length - 1 ? `1px solid ${C.border}` : "none" }}>
                  <td style={{ padding: "13px 14px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                      <Av name={agent.name} size={32} g1={C.purple} g2="#DB2777" />
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: C.text }}>{agent.name}</div>
                        <div style={{ fontSize: 11, color: C.muted }}>{agent.email}</div>
                      </div>
                    </div>
                  </td>
                  {TICKET_PERMS.map(perm => {
                    const hasPerm = (agentPerms[agent.id] || []).includes(perm);
                    const key = `${agent.id}-${perm}`;
                    const isLoading = loadingPerm[key];
                    return (
                      <td key={perm} style={{ padding: "13px 14px" }}>
                        <button
                          onClick={() => togglePerm(agent.id, perm)}
                          disabled={isLoading}
                          style={{
                            display: "inline-flex", alignItems: "center", gap: 6,
                            padding: "6px 12px", borderRadius: 7, fontSize: 12, fontWeight: 600, cursor: "pointer",
                            border: "none", transition: "all 0.15s",
                            background: hasPerm ? C.greenLight : C.surface,
                            color: hasPerm ? C.green : C.muted,
                          }}
                        >
                          {hasPerm ? <ToggleRight size={14} /> : <ToggleLeft size={14} />}
                          {isLoading ? "..." : (hasPerm ? "Granted" : "Revoked")}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}

// ─── AUDIT LOG SCREEN ─────────────────────────────────────────────────────────
function AuditLogScreen() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterAction, setFilterAction] = useState("All");
  const [search, setSearch] = useState("");

  const ACTION_COLORS = {
    TICKET_ASSIGN: C.green,
    TICKET_REASSIGN: C.blue,
    TICKET_UNASSIGN: C.amber,
    USER_ROLE_CHANGE: C.purple,
    USER_STATUS_CHANGE: C.amber,
    USER_ACTIVATED: C.green,
    USER_DEACTIVATED: C.red,
    USER_DELETE: C.red,
    PERMISSION_GRANT: C.cyan,
    PERMISSION_REVOKE: C.amber,
    ARTICLE_CREATE: C.green,
    ARTICLE_EDIT: C.blue,
    ARTICLE_DRAFT_SAVE: C.purple,
    ARTICLE_PUBLISH: C.green,
    VERSION_RESTORE: C.cyan,
    ARTICLE_DELETE: C.red,
  };

  useEffect(() => {
    apiGetAuditLogs()
      .then(data => setLogs(data || []))
      .catch(() => toast.error("Failed to load audit logs."))
      .finally(() => setLoading(false));
  }, []);

  const actionTypes = ["All", ...new Set(logs.map(l => l.action))];
  const filtered = logs.filter(l => {
    const matchAction = filterAction === "All" || l.action === filterAction;
    const matchSearch = !search || (l.actorUsername || "").toLowerCase().includes(search.toLowerCase()) ||
      (l.entityId || "").includes(search) || (l.newValue || "").toLowerCase().includes(search.toLowerCase());
    return matchAction && matchSearch;
  });

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 800, color: C.text, margin: 0, letterSpacing: "-0.3px" }}>Audit Log</h2>
        <div style={{ fontSize: 13, color: C.textSecondary, marginTop: 4 }}>Complete record of all system-sensitive actions</div>
      </div>
      <div style={{ display: "flex", gap: 10, marginBottom: 18, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, background: C.white, border: `1px solid ${C.border}`, borderRadius: 8, padding: "0 12px", flex: "1 1 220px" }}>
          <Search size={14} color={C.muted} />
          <input style={{ background: "transparent", border: "none", outline: "none", fontSize: 13.5, padding: "9px 6px", flex: 1, color: C.text }} placeholder="Search by actor or value..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select style={{ ...s.select, width: "auto", minWidth: 160 }} value={filterAction} onChange={e => setFilterAction(e.target.value)}>
          {actionTypes.map(a => <option key={a}>{a}</option>)}
        </select>
        <button style={s.btnSecondary} onClick={() => { setLoading(true); apiGetAuditLogs().then(data => setLogs(data || [])).finally(() => setLoading(false)); }}>
          <RefreshCw size={13} /> Refresh
        </button>
      </div>
      {loading ? (
        <div style={{ textAlign: "center", padding: 60, color: C.muted }}>Loading audit logs...</div>
      ) : (
        <Card style={{ padding: 0, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: C.surface }}>
                {["Actor", "Action", "Entity", "Old Value", "New Value", "Reason", "Time"].map(h => (
                  <th key={h} style={{ padding: "10px 14px", textAlign: "left", fontSize: 11, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.04em", borderBottom: `1px solid ${C.border}` }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={7} style={{ padding: 48, textAlign: "center", color: C.muted }}>No audit log entries found.</td></tr>
              ) : filtered.map((log, i) => {
                const color = ACTION_COLORS[log.action] || C.blue;
                return (
                  <tr key={log.id} style={{ borderBottom: i < filtered.length - 1 ? `1px solid ${C.border}` : "none" }}
                    onMouseEnter={e => e.currentTarget.style.background = "#F8FAFC"}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                    <td style={{ padding: "12px 14px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                        <Av name={log.actorUsername || "S"} size={26} />
                        <span style={{ fontSize: 12.5, fontWeight: 600, color: C.text }}>{log.actorUsername}</span>
                      </div>
                    </td>
                    <td style={{ padding: "12px 14px" }}>
                      <span style={{ fontSize: 11.5, fontWeight: 700, color, background: color + "15", padding: "3px 8px", borderRadius: 5 }}>{log.action}</span>
                    </td>
                    <td style={{ padding: "12px 14px", fontSize: 12.5, color: C.textSecondary }}>
                      {log.entityType} #{log.entityId}
                    </td>
                    <td style={{ padding: "12px 14px", fontSize: 12, color: C.muted, maxWidth: 120 }}>
                      <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{log.oldValue || "—"}</div>
                    </td>
                    <td style={{ padding: "12px 14px", fontSize: 12, color: C.text, maxWidth: 140 }}>
                      <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{log.newValue || "—"}</div>
                    </td>
                    <td style={{ padding: "12px 14px", fontSize: 12, color: C.textSecondary, maxWidth: 160 }}>
                      <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{log.reason || "—"}</div>
                    </td>
                    <td style={{ padding: "12px 14px", fontSize: 11.5, color: C.muted, whiteSpace: "nowrap" }}>
                      {log.timestamp ? new Date(log.timestamp).toLocaleString() : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}

// ─── PROFILE SCREEN ───────────────────────────────────────────────────────────
function ProfileScreen({ userProfile, onSave }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ 
    name: userProfile?.name || userProfile?.username || "", 
    phone: userProfile?.phone || "", 
    department: userProfile?.department || "" 
  });

  useEffect(() => {
    if (userProfile) {
      setForm({
        name: userProfile.name || userProfile.username || "",
        phone: userProfile.phone || "",
        department: userProfile.department || ""
      });
    }
  }, [userProfile]);

  const handleSave = async () => {
    try {
      const updated = await apiUpdateProfile({ 
        name: form.name, 
        phone: form.phone, 
        department: form.department 
      });
      onSave(updated);
      setEditing(false);
      toast.success("Profile updated successfully.");
    } catch(e) {
      console.error("Failed to update profile:", e);
      toast.error("Failed to update profile.");
    }
  };

  return (
    <div style={{ maxWidth: 640, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 28 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: C.text, margin: 0, letterSpacing: "-0.3px" }}>My Profile</h2>
          <div style={{ fontSize: 13, color: C.textSecondary, marginTop: 4 }}>Manage your personal account settings</div>
        </div>
        {!editing ? (
          <button style={s.btnPrimary} onClick={() => setEditing(true)}>Edit Profile</button>
        ) : (
          <div style={{ display: "flex", gap: 10 }}>
            <button style={s.btnSecondary} onClick={() => { setEditing(false); setForm({ name: userProfile?.name || userProfile?.username || "", phone: userProfile?.phone || "", department: userProfile?.department || "" }); }}>Cancel</button>
            <button style={s.btnPrimary} onClick={handleSave}>Save</button>
          </div>
        )}
      </div>
      <Card style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", gap: 20, alignItems: "center", paddingBottom: 20, borderBottom: `1px solid ${C.border}`, marginBottom: 20 }}>
          <Av name={userProfile?.name || userProfile?.username || "U"} size={72} />
          <div>
            <div style={{ fontSize: 22, fontWeight: 800, color: C.text, letterSpacing: "-0.3px" }}>{userProfile?.name || userProfile?.username}</div>
            <div style={{ fontSize: 14, color: C.textSecondary, marginTop: 4 }}>{userProfile?.role}</div>
            <div style={{ fontSize: 13, color: C.muted, marginTop: 2, display: "flex", alignItems: "center", gap: 5 }}><Mail size={12} />{userProfile?.email}</div>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          {[
            ["Full Name", form.name, User, "name"],
            ["Phone", form.phone, Phone, "phone"],
            ["Department", form.department, Building2, "department"],
            ["Role", userProfile?.role, ShieldCheck, null],
            ["Email", userProfile?.email, Mail, null],
            ["Member Since", new Date(userProfile?.createdAt).toLocaleDateString() || "N/A", Clock, null]
          ].map(([k, v, Icon, field]) => (
            <div key={k} style={{ background: C.surface, borderRadius: 10, padding: "14px 16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                <Icon size={12} color={C.muted} />
                <span style={{ fontSize: 11.5, color: C.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.03em" }}>{k}</span>
              </div>
              {editing && field ? (
                <input style={{ ...s.input, padding: "6px 10px", fontSize: 14, marginTop: 4 }} value={v} onChange={e => setForm({ ...form, [field]: e.target.value })} />
              ) : (
                <div style={{ fontSize: 14, fontWeight: 600, color: C.text }}>{v || "Not set"}</div>
              )}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ─── APP SHELL ────────────────────────────────────────────────────────────────
const TITLES = {
  dashboard: "Dashboard", "raise-ticket": "Raise New Ticket", "my-tickets": "My Tickets",
  "all-tickets": "All Tickets", kb: "Knowledge Base",
  analytics: "Analytics", "team-performance": "Team Performance",
  "user-management": "User Management", "system-config": "System Config", "roles-permissions": "Roles & Permissions",
  "audit-logs": "Audit Log", profile: "My Profile", "ticket-detail": "Ticket Details",
};





function AppShell({ screen, userRole, userName, tickets = [], setShowSignOut, children }) {
  const activeRole = normalizeRole(userRole);

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: C.bg, fontFamily: "'Inter', sans-serif" }}>
      {/* Sidebar */}
      <div style={{ width: 248, background: C.sidebar, borderRight: `1px solid ${C.border}`, display: "flex", flexDirection: "column", position: "fixed", top: 0, bottom: 0, left: 0, zIndex: 100, overflow: "hidden" }}>
        {/* Logo */}
        <div style={{ padding: "18px 20px 14px", borderBottom: `1px solid ${C.border}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 9, background: "linear-gradient(135deg, #2563EB, #0891B2)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Shield size={18} color="#fff" />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 14.5, color: C.text, letterSpacing: "-0.3px" }}>Smart Helpdesk</div>
              <div style={{ fontSize: 11, color: C.muted }}>IT Support Platform</div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <RoleBasedNav activeRole={activeRole} tickets={tickets} />

        {/* User Footer */}
        <div style={{ padding: "12px 14px", borderTop: `1px solid ${C.border}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 10px", borderRadius: 9, background: C.surface }}>
            <Av name={userName} size={32} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: C.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{userName}</div>
              <div style={{ fontSize: 11, color: C.muted }}>{activeRole}</div>
            </div>
            <button style={{ background: "none", border: "none", cursor: "pointer", color: C.muted, width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 6, transition: "all 0.1s" }} onClick={() => setShowSignOut(true)} title="Sign Out"
              onMouseEnter={e => { e.currentTarget.style.background = C.redLight; e.currentTarget.style.color = C.red; }}
              onMouseLeave={e => { e.currentTarget.style.background = "none"; e.currentTarget.style.color = C.muted; }}>
              <LogOut size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Area */}
      <div style={{ marginLeft: 248, flex: 1, display: "flex", flexDirection: "column", minHeight: "100vh" }}>
        {/* Topbar */}
        <div style={{ height: 58, background: C.white, borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", padding: "0 28px", gap: 14, position: "sticky", top: 0, zIndex: 50 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 15.5, color: C.text, letterSpacing: "-0.2px" }}>{TITLES[screen] || "Smart Helpdesk"}</div>
          </div>
          <div style={{ position: "relative" }}>
            <button style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, padding: "8px 10px", cursor: "pointer", color: C.textSecondary, display: "flex", alignItems: "center" }}>
              <Bell size={15} />
            </button>
            <span style={{ position: "absolute", top: 7, right: 7, width: 7, height: 7, borderRadius: "50%", background: C.red, border: `2px solid ${C.white}` }} />
          </div>
        </div>

        {/* Page Content */}
        <div style={{ padding: "28px 32px", flex: 1 }}>{children}</div>
      </div>
    </div>
  );
}

// ─── ROOT APP ─────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

function AppContent() {
  const navigateTo = useNavigate();
  const location = useLocation();
  const screen = location.pathname.substring(1).split("/")[0] || "dashboard";

  const [authChecked, setAuthChecked] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState("Employee");
  const [userName, setUserName] = useState("Ajay Sharma S");
  const [userEmail, setUserEmail] = useState("");
  const [selectedTicketId, setSelectedTicketId] = useState("TKT-1042");
  const [tickets, setTickets] = useState(() => {
    const saved = localStorage.getItem("smart_tickets");
    return saved ? JSON.parse(saved) : [];
  });
  useEffect(() => {
    localStorage.setItem("smart_tickets", JSON.stringify(tickets));
  }, [tickets]);
  const [articles, setArticles] = useState(INIT_ARTICLES);
  const [agents] = useState(INIT_AGENTS);
  const [users, setUsers] = useState([]);
  const [userProfile, setUserProfile] = useState(null);

  const fetchData = useCallback(async () => {
    if (!loggedIn) return;
    
    const needsTickets = ["dashboard", "admin-monitoring", "data-administrators", "ticket-assignments", "analytics", "my-tickets", "all-tickets", "ticket-detail", "raise-ticket", "team-performance", "kb"].includes(screen);
    const needsUsers = ["dashboard", "admin-monitoring", "data-administrators", "ticket-assignments", "analytics", "user-management", "pending-registrations", "team-performance", "roles-permissions", "system-config"].includes(screen);
    const needsProfile = ["profile", "dashboard", "admin-monitoring"].includes(screen);

    if (needsTickets) {
      apiGetTickets().then(ticketsData => {
        const mappedTickets = (ticketsData || []).map(t => ({
          id: `TKT-${t.id}`,
          originalId: t.id,
          title: t.title,
          description: t.description,
          priority: t.priority,
          status: t.status,
          category: t.category || "General",
          employee: t.employee || "Unknown",
          agent: t.agent || "Unassigned",
          created: new Date(t.createdAt).toLocaleString(),
          slaDeadline: t.slaDeadline || "Not set",
          aiConfidence: t.aiConfidence || 0,
          solutions: t.solutions || [],
          summary: t.summary || null,
          symptoms: t.symptoms || null,
          actionsTried: t.actionsTried || null,
          impact: t.impact || null
        }));
        setTickets(mappedTickets);
      }).catch(err => console.error("Failed to fetch tickets:", err));
    }

    if (needsUsers) {
      apiGetUsers().then(usersData => {
        const mappedUsers = (usersData || []).map(u => ({
          id: u.id,
          name: u.name || u.username,
          email: u.email,
          role: u.role,
          dept: u.department || "IT",
          phone: u.phone || "N/A",
          status: u.status || "APPROVED",
          registered: u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "Jan 2025"
        }));
        setUsers(mappedUsers);
      }).catch(err => console.error("Failed to fetch users:", err));
    }

    if (needsProfile) {
      apiGetProfile().then(profileData => {
        setUserProfile(profileData);
        if (profileData) {
          if (profileData.name || profileData.username) {
            setUserName(profileData.name || profileData.username);
          }
          if (profileData.role) {
            setUserRole(normalizeRole(profileData.role));
          }
        }
      }).catch(err => console.error("Failed to fetch profile:", err));
    }

    const needsArticles = ["kb", "dashboard"].includes(screen);
    if (needsArticles) {
      apiGetArticles().then(articlesData => {
        if (articlesData && articlesData.length > 0) {
          const mappedArticles = articlesData.map(a => ({
            id: a.id,
            title: a.title,
            category: a.category,
            preview: a.preview,
            views: a.views || 0,
            helpful: a.helpful || 90,
            date: a.createdAt ? new Date(a.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "Jan 2025",
            content: typeof a.content === "string" ? [{ heading: "Overview", body: a.content }] : (a.content || [])
          }));
          setArticles(mappedArticles);
        }
      }).catch(err => console.error("Failed to fetch articles:", err));
    }
  }, [loggedIn, screen, authChecked]);

  useEffect(() => {
    if (loggedIn && authChecked) {
      fetchData();
    }
  }, [loggedIn, screen, fetchData, authChecked]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      apiGetProfile().then(profileData => {
        if (profileData) {
          setUserProfile(profileData);
          setUserName(profileData.name || profileData.username);
          setUserRole(normalizeRole(profileData.role));
          setUserEmail(profileData.email);
          setLoggedIn(true);
        }
      }).catch(err => {
        console.error("Token verification failed", err);
        localStorage.removeItem("token");
      }).finally(() => {
        setAuthChecked(true);
      });
    } else {
      setAuthChecked(true);
    }
  }, []);

  // Periodic presence heartbeat: sends /tickets/presence/heartbeat every 60s while logged in
  useEffect(() => {
    if (!loggedIn || !authChecked) return;
    sendPresenceHeartbeat().catch(() => {});
    const heartbeatTimer = setInterval(() => {
      if (document.visibilityState === "visible") {
        sendPresenceHeartbeat().catch(() => {});
      }
    }, 60000);
    return () => clearInterval(heartbeatTimer);
  }, [loggedIn, authChecked]);

  const [showSignOut, setShowSignOut] = useState(false);

  const navigate = useCallback((s, id) => { 
    if (id) setSelectedTicketId(id); 
    navigateTo("/" + s); 
  }, [navigateTo]);

  const handleLogin = async (role, name, email) => {
    const cleanRole = normalizeRole(role);
    setUserRole(cleanRole); 
    setUserName(name); 
    setUserEmail(email); 
    setLoggedIn(true);
    navigateTo("/dashboard");
  };
  const handleSignOut = async () => {
    try {
      await apiLogout();
    } catch (e) {
      console.error("Sign out backend error:", e);
    }
    setLoggedIn(false);
    setShowSignOut(false);
    setUserProfile(null);
    localStorage.removeItem("token");
    toast.info("Signed out successfully.");
  };
  const handleAssignMe = async (ticketId) => {
    if (!can(activeRole, "ticket.assignToSelf")) {
      toast.error("Assignment permission denied. Support Agents cannot assign or unassign tickets.");
      return;
    }
    const assignedAgent = userName || userProfile?.name || userProfile?.username || userEmail || "Support Agent";
    const targetTicket = tickets.find(t => t.id === ticketId || t.originalId === ticketId);
    const dbId = targetTicket?.originalId || (typeof ticketId === "string" ? ticketId.replace("TKT-", "") : ticketId);
    
    try {
      await apiUpdateTicket(dbId, { agent: assignedAgent });
      setTickets(prev => prev.map(t => (t.id === ticketId || t.originalId === ticketId || t.id === `TKT-${dbId}`) ? { ...t, agent: assignedAgent } : t));
      toast.success(`Ticket #${ticketId} assigned to you.`);
    } catch (e) {
      console.error("Failed to assign ticket in backend:", e);
      const msg = e?.response?.data?.message || e?.response?.data || "Failed to assign ticket in backend.";
      toast.error(typeof msg === "string" ? msg : JSON.stringify(msg));
    }
  };

  const activeRole = normalizeRole(userRole);
  const selectedTicket = tickets.find(t => t.id === selectedTicketId) || tickets[0];

  // ── Admin Assignment Modal state ─────────────────────────────────────────
  const [adminAssignTicket, setAdminAssignTicket] = useState(null); // ticket object being assigned

  const handleAdminAssign = (ticketObj) => {
    if (activeRole !== "Administrator") {
      toast.error("You do not have permission to assign tickets.");
      return;
    }
    setAdminAssignTicket(ticketObj);
  };

  const handleAdminAssigned = (assigneeName) => {
    if (!adminAssignTicket) return;
    // Update ticket list immediately without a full refresh
    setTickets(prev => prev.map(t =>
      (t.id === adminAssignTicket.id || t.originalId === adminAssignTicket.originalId)
        ? { ...t, agent: assigneeName }
        : t
    ));
    setAdminAssignTicket(null);
  };
  const canWriteKB = can(activeRole, "knowledgeBase.create");
  const isAgent = activeRole === "Support Agent";
  const isReadOnly = activeRole === "IT Manager";

  const renderScreen = () => {
    const myTickets = activeRole === "Employee" 
      ? tickets.filter(t => t.employee === userName || t.employee === userEmail || (userProfile && (t.employee === userProfile.name || t.employee === userProfile.username || t.employee === userProfile.email)))
      : tickets;
      
    const agentTickets = tickets.filter(t => 
      t.agent === userName || 
      t.agent === userEmail || 
      (userProfile && (t.agent === userProfile.name || t.agent === userProfile.username || t.agent === userProfile.email)) ||
      (userName && t.agent && t.agent.toLowerCase() === userName.toLowerCase()) ||
      (userEmail && t.agent && t.agent.toLowerCase() === userEmail.toLowerCase())
    );

    if (screen === "ticket-detail") return (
      <TicketDetailScreen ticket={selectedTicket} onBack={() => navigate(activeRole === "Employee" ? "my-tickets" : "all-tickets")} onUpdate={updated => setTickets(prev => prev.map(t => t.id === updated.id ? updated : t))} isAgent={isAgent} isReadOnly={isReadOnly} userName={userName} userRole={userRole} users={users} userProfile={userProfile} />
    );

    // Strict Access Control Check
    const allowedForEmployee = ["dashboard", "raise-ticket", "my-tickets", "kb", "profile", "ticket-detail"];
    const allowedForAgent = ["dashboard", "all-tickets", "my-tickets", "kb", "profile", "ticket-detail"];
    const allowedForManager = ["dashboard", "analytics", "team-performance", "all-tickets", "kb", "profile", "ticket-detail"];
    const allowedForAdmin = [
      "dashboard", "admin-monitoring", "data-administrators", "ticket-assignments", 
      "pending-registrations", "admin/pending-users", "user-management", "roles-permissions", 
      "system-config", "analytics", "all-tickets", "kb", "profile", "ticket-detail", "audit-logs"
    ];

    let hasAccess = false;
    if (activeRole === "Employee") hasAccess = allowedForEmployee.includes(screen);
    else if (activeRole === "Support Agent" || activeRole === "Data Administrator") hasAccess = allowedForAgent.includes(screen);
    else if (activeRole === "IT Manager") hasAccess = allowedForManager.includes(screen);
    else if (activeRole === "Administrator") hasAccess = allowedForAdmin.includes(screen);

    if (!hasAccess) {
      return (
        <div style={{ padding: 40, textAlign: "center" }}>
          <ShieldAlert size={48} color={C.red} style={{ marginBottom: 16 }} />
          <h2 style={{ fontSize: 24, fontWeight: 700, color: C.text, marginBottom: 8 }}>Access Denied</h2>
          <p style={{ color: C.textSecondary, marginBottom: 24 }}>You do not have permission to view this page.</p>
          <button style={s.btnPrimary} onClick={() => navigate("dashboard")}>Return to Dashboard</button>
        </div>
      );
    }

    switch (screen) {
      case "dashboard":
        if (activeRole === "Employee") return <EmployeeDashboard userName={userName} tickets={tickets} onNavigate={navigate} />;
        if (activeRole === "Support Agent" || activeRole === "Data Administrator") return <AgentDashboard userName={userName} tickets={tickets} onNavigate={navigate} onAssignMe={handleAssignMe} />;
        if (activeRole === "IT Manager") return <ManagerDashboard onNavigate={navigate} tickets={tickets} />;
        return <AdminMonitoringView onNavigate={navigate} allTickets={tickets} />;
      case "admin-monitoring":
      case "data-administrators":
      case "ticket-assignments":
        return <AdminMonitoringView onNavigate={navigate} allTickets={tickets} />;
      case "pending-registrations":
      case "admin/pending-users":
        return <PendingUsersScreen onUserApproved={() => fetchData()} />;
      case "raise-ticket": return <NewTicketScreen onNavigate={navigate} onAdd={t => setTickets(prev => [t, ...prev])} userName={userName} />;
      case "my-tickets": return <TicketTable tickets={activeRole === "Employee" ? myTickets : agentTickets} onView={t => navigate("ticket-detail", typeof t === "object" ? t.id : t)} userRole={userRole} currentUser={userName} userProfile={userProfile} onTicketUpdated={() => fetchData()} />;
      case "all-tickets": return <TicketTable tickets={tickets} onView={t => navigate("ticket-detail", typeof t === "object" ? t.id : t)} userRole={userRole} currentUser={userName} userProfile={userProfile} onTicketUpdated={() => fetchData()} />;
      case "kb": return <KBScreen articles={articles} setArticles={setArticles} canWrite={canWriteKB} isAdmin={activeRole === "Administrator"} currentUser={userName} />;
      case "ai-classification": return <AIClassificationScreen />;
      case "analytics": return <AnalyticsScreen onNavigate={navigate} tickets={tickets} />;
      case "team-performance": return <TeamPerformanceScreen agents={agents} />;
      case "user-management": return <UserManagementScreen users={users} setUsers={setUsers} />;
      case "system-config": return <SystemConfigScreen />;
      case "roles-permissions": return <RolesPermissionsScreen users={users} setUsers={setUsers} />;
      case "audit-logs": return <AuditLogScreen />;
      case "profile": return <ProfileScreen userProfile={userProfile} onSave={(updated) => { setUserProfile(updated); setUserName(updated.name || updated.username); }} />;
      default: return <div style={{ color: C.muted, textAlign: "center", padding: 40 }}>Page not found.</div>;
    }
  };

  if (!authChecked) {
    return <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: C.bg }}>Loading workspace...</div>;
  }

  return (
    <>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap'); *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; } body { font-family: 'Inter', sans-serif; background: #F8FAFC; }`}</style>
      <Toaster position="bottom-right" toastOptions={{ style: { background: C.white, color: C.text, border: `1px solid ${C.border}`, fontFamily: "'Inter', sans-serif", fontSize: 13.5, borderRadius: 10, boxShadow: "0 8px 24px rgba(0,0,0,0.1)" }, duration: 3500 }} />
      <Routes>
        <Route path="/" element={loggedIn ? <Navigate to="/dashboard" /> : <LandingPage />} />
        <Route path="/login" element={loggedIn ? <Navigate to="/dashboard" /> : <LoginScreen onLoginSuccess={handleLogin} />} />
        <Route path="/signup" element={loggedIn ? <Navigate to="/dashboard" /> : <SignupScreen />} />
        <Route path="/register" element={loggedIn ? <Navigate to="/dashboard" /> : <SignupScreen />} />
        
        <Route element={<ProtectedRoute loggedIn={loggedIn} userRole={activeRole} allowedRoles={["Employee", "Support Agent", "Data Administrator", "IT Manager", "Administrator"]} />}>
          <Route path="/*" element={
            <>
              {showSignOut && <SignOutModal onClose={() => setShowSignOut(false)} onConfirm={handleSignOut} />}
              {adminAssignTicket && (
                <AdminAssignModal
                  ticket={adminAssignTicket}
                  currentUser={userName}
                  onClose={() => setAdminAssignTicket(null)}
                  onAssigned={handleAdminAssigned}
                />
              )}
              <AppShell screen={screen} userRole={userRole} userName={userName} tickets={tickets} setShowSignOut={setShowSignOut}>
                {renderScreen()}
              </AppShell>
            </>
          } />
        </Route>
      </Routes>
    </>
  );
}
