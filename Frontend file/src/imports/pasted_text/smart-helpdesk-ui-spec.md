# Smart Helpdesk IT Ticketing System — MODIFIED Figma Make Prompt
# (Role-Based Access Control + New User Registration — ALL BUTTONS FUNCTIONAL)

---

Design a complete, fully interactive, production-ready UI/UX for a Smart Helpdesk IT Ticketing System web application.
SIH 2025 project | Problem ID: FSJ28-INTERN-072 | Karpagam College of Engineering
Team: Ajay Sharma S (Frontend), Aswin R A (AI), Bhuvaneswaran U (Backend)

CRITICAL RULE: Every single button, link, dropdown, form, pill, card must be 100% functional.
No dead buttons. No placeholder actions. Every click must produce a visible result.

---

## 🎨 DESIGN SYSTEM

Colors:
- Background: #0F1C2E
- Surface/Card: #162033
- Surface2/Input: #1E2D42
- Border: #1E3A5F
- Primary Blue: #2563EB
- Light Blue: #3B82F6
- Cyan: #06B6D4
- Green: #10B981
- Amber: #F59E0B
- Red: #EF4444
- Purple: #8B5CF6
- Text Primary: #E2E8F0
- Text Muted: #94A3B8

Typography: Inter (400/500/600/700/800) for UI. JetBrains Mono for ticket IDs and code.
Border radius: 10px cards, 8px buttons/inputs, 20px pills.

---

## 🔐 AUTHENTICATION SYSTEM — COMPLETE FLOW

### ════════════════════════════════════
### SCREEN A — WELCOME / AUTH LANDING PAGE
### ════════════════════════════════════

Full dark gradient background. Center card (420px wide, 16px radius).

Two tab buttons at top of card:
- "Sign In" tab (default active, blue underline)
- "Sign Up" tab (inactive)
INTERACTION: Clicking Sign In tab shows login form. Clicking Sign Up tab shows registration form.

---

### SIGN IN FORM (shown when Sign In tab active):

Contents:
- Logo icon (blue→cyan gradient, 48px) + "Smart Helpdesk" (20px bold) + "IT Ticketing Solution" subtitle
- SIH badge: "🏆 SIH 2025 — FSJ28-INTERN-072" (cyan border)
- "Sign in as:" label
- 4 role buttons (2x2 grid):
  - 👤 Employee
  - 🛠 Support Agent
  - 📊 IT Manager
  - ⚙️ Administrator
  Default state: dark surface, muted text, dark border
  Selected state: blue tinted bg, blue border, blue text
  INTERACTION: Click any role → deselects others → highlights clicked one
- Email input field (placeholder: "Enter your email")
- Password input field (placeholder: "Enter your password")
- "Sign In →" full-width blue button
  INTERACTION:
  - If email/password empty → toast "Please enter email and password." (amber)
  - If valid → navigate to that role's specific dashboard
  - Sidebar updates: shows logged-in user's name, role, avatar
- "Don't have an account? Sign Up" link below button
  INTERACTION: Click → switches to Sign Up tab/form
- Footer: "Karpagam College of Engineering · Ajay · Aswin · Bhuvaneswaran"

---

### SIGN UP / REGISTRATION FORM (shown when Sign Up tab active):

Title: "Create New Account"
Subtitle: "Register to access Smart Helpdesk"

Fields (all required):
- Full Name input (placeholder: "Enter your full name")
- Email input (placeholder: "Enter your official email")
- Department input (placeholder: "e.g. CSE, ECE, AD")
- Phone Number input (placeholder: "Enter phone number")
- Role dropdown: Employee | Support Agent | IT Manager | Administrator
  (selected role determines which dashboard they access after login)
- Password input (placeholder: "Create a strong password")
- Confirm Password input (placeholder: "Re-enter your password")
- "Create Account" full-width blue button

INTERACTIONS for Sign Up:
- If any field empty → toast "Please fill in all required fields." (amber)
- If passwords don't match → toast "Passwords do not match. Please retry." (red)
- If email already exists → toast "This email is already registered. Please sign in." (amber)
- If all valid:
  → toast "Account created successfully! Please sign in." (green)
  → automatically switches back to Sign In tab
  → email field pre-filled with just-registered email
  → user can now sign in with their new credentials

"Already have an account? Sign In" link below button
INTERACTION: Click → switches to Sign In tab

---

### SIGN OUT FLOW:

Every dashboard has sidebar with logout icon (⏏) next to user name at bottom.
INTERACTION for Sign Out:
- Click logout icon → confirmation appears: "Are you sure you want to sign out?" with "Cancel" and "Sign Out" buttons
- Click "Sign Out" → clears session → navigates back to Welcome/Auth Landing Page (Sign In tab shown)
- Toast: "You have been signed out successfully." (blue)
- After sign out, pressing browser back button must NOT go back to dashboard (session cleared)

---

## 🔒 STRICT ROLE-BASED ACCESS CONTROL

CRITICAL RULE: Each role sees ONLY their own pages. No cross-role access. No exceptions.

After login, sidebar navigation shows ONLY that role's pages.
If someone tries to access another role's URL → redirect to their own dashboard with toast "Access denied. You don't have permission to view this page." (red)

---

## 👤 EMPLOYEE ROLE — COMPLETE DASHBOARD

### WHO IS AN EMPLOYEE?
A staff member or student who faces IT problems and raises support tickets.
They CANNOT see agent queues, team management, admin settings, or other users' data.
They CAN only see their own tickets and their status.

### EMPLOYEE SIDEBAR NAVIGATION:
- 🏠 My Dashboard
- ➕ Raise New Ticket
- 🎫 My Tickets
- 📚 Knowledge Base (self-help articles)
- 👤 My Profile

NO access to: AI Classification Engine, SLA Monitor, Analytics, Team Management, Admin Panel

---

### EMPLOYEE PAGE 1 — MY DASHBOARD

Header: "Welcome back, [Employee Name]! 👋"
Subtext: "Here's an overview of your IT support requests."

4 KPI Cards (employee-specific):
- My Total Tickets: 12 | blue border | "Raised since joining"
- Open/Pending: 2 | amber border | "Awaiting agent response"
- Resolved: 9 | green border | "Successfully fixed"
- Avg Resolution Time: 3.8h | cyan border | "Your tickets avg"

My Recent Tickets section:
Table with columns: Ticket ID (cyan mono), Issue Title, Category, Priority pill, Status pill, Raised On, Action (View button)

5 rows of employee's OWN tickets:
1. #TKT-1042 | Laptop screen flickering | Hardware | High | In Progress | 2h ago | View
2. #TKT-1039 | Outlook crashes | Software | High | In Progress | 1d ago | View
3. #TKT-1037 | SharePoint access denied | Access | Medium | Resolved | 2d ago | View
4. #TKT-1035 | WiFi slow in lab | Network | Low | Resolved | 4d ago | View
5. #TKT-1031 | Keyboard not working | Hardware | Low | Closed | 1w ago | View

INTERACTION: View button → opens that ticket's detail page showing employee's communication with agent

My Active Ticket Updates (right side card):
Shows real-time status of open tickets with agent name handling it:
- "#TKT-1042 — Being handled by Aswin R A | Last update: 1.5h ago | Status: In Progress"
- "#TKT-1039 — Being handled by Aswin R A | Last update: 2h ago | Status: In Progress"
Message below: "Your support agent is working on your issue. You'll be notified when resolved."

Quick Help card:
- "Need help now? Check our Knowledge Base first!"
- "➕ Raise New Ticket" button → navigates to Raise New Ticket page
- "📚 Browse Solutions" button → navigates to Knowledge Base

---

### EMPLOYEE PAGE 2 — RAISE NEW TICKET

Header: "Report an IT Issue"
Subtitle: "Describe your problem and our AI will route it to the right team instantly."

2-column layout:

LEFT — Form card "Issue Details":
- Issue Title input (full width, placeholder: "e.g. My laptop screen is flickering")
- Detailed Description textarea (full width, tall, placeholder: "Describe exactly what's happening, when it started, what you've tried...")
- Category dropdown: Auto-detect via AI | Hardware | Software | Network | Access & Permissions | Email & Communication
- Priority dropdown: Low | Medium (default) | High | Critical
  Small helper text below: "Critical = system down, High = work blocked, Medium = workaround available, Low = minor issue"
- Attachment input (optional, "Upload screenshot or error log")
- Two buttons: "Save Draft" (secondary) + "Submit Ticket →" (primary blue)

INTERACTIONS:
- Submit with empty title/description → toast "Please fill in the issue title and description." (amber)
- Submit with valid data:
  → toast "✅ Ticket submitted successfully! #TKT-1043 has been created. Our team will respond shortly." (green)
  → navigate to My Tickets page
  → new ticket appears at top of My Tickets table

RIGHT — 3 stacked cards:

AI Assistant Panel (gradient blue border, "⚡ AI Assistant" cyan badge):
INTERACTION: As employee types in Title OR Description (500ms delay):
- "laptop/screen/display/flickering/monitor/printer/keyboard/mouse/hardware" → shows:
  Category: Hardware → Display | Confidence: 91% | Assigned to: Hardware Team
- "vpn/wifi/network/internet/connection/slow/connectivity" → shows:
  Category: Network → Connectivity | Confidence: 88% | Assigned to: Network Operations
- "outlook/teams/office/crash/software/install/update/application" → shows:
  Category: Software → Email/Apps | Confidence: 85% | Assigned to: Software Team
- "access/sharepoint/permission/login/password/account/denied" → shows:
  Category: Access & Permissions | Confidence: 80% | Assigned to: Access Team
- Confidence bar: blue→cyan gradient at matching percentage
- Before typing: "Start typing your issue above — AI will instantly classify and suggest solutions"

Similar Issues card (3 rows, clickable):
- "📄 Laptop display issue after driver update"
- "📄 Screen resolution changed automatically"
- "📄 Monitor flickering on docking station"
INTERACTION: Click any → opens that KB article

Guidelines card:
- 🔴 Critical — System-wide outage, cannot work at all
- 🟠 High — Your work completely blocked
- 🟡 Medium — Workaround available but annoying
- 🟢 Low — Minor inconvenience

---

### EMPLOYEE PAGE 3 — MY TICKETS

Header: "My Support Tickets"
Subtitle: "Track all your IT support requests and their current status."

Filter row:
- Status dropdown: All | Open | In Progress | Resolved | Closed
- Category dropdown: All | Hardware | Software | Network | Access
INTERACTION: Filters work in real-time on the table below

Full table of employee's OWN tickets (7 rows):
Columns: Ticket ID (cyan mono) | Issue Title | Category pill | Priority pill | Status pill | Raised On | Agent Handling | Action

7 rows:
1. #TKT-1042 | Laptop screen flickering | Hardware | High | In Progress | 2h ago | Aswin R A | View
2. #TKT-1041 | VPN drops intermittently | Network | Critical | Open | 5h ago | Unassigned | View
3. #TKT-1040 | SharePoint access denied | Access | Medium | Resolved | 1d ago | Bhuvaneswaran U | View
4. #TKT-1039 | Outlook crashes | Software | High | In Progress | 1d ago | Aswin R A | View
5. #TKT-1038 | Printer not detected | Hardware | Low | Resolved | 2d ago | Bhuvaneswaran U | View
6. #TKT-1037 | New account setup | Access | Low | Closed | 3d ago | Ajay Sharma | View
7. #TKT-1036 | Teams audio not working | Software | Medium | Open | 3d ago | Aswin R A | View

INTERACTION for View button:
Each View button opens that specific ticket's detail showing:
- Ticket info specific to THAT ticket
- Communication thread between employee and agent
- Current status, SLA deadline, AI classification
- Employee can add comments to communicate with agent

---

### EMPLOYEE PAGE 4 — TICKET DETAIL (Employee View)

Breadcrumb: "← My Tickets"
Title: "#TKT-XXXX — [ticket title]" (dynamic)
Right: Priority pill + Status pill (dynamic)

2-column layout:

LEFT:
Issue Description card: Employee's original description

Communication Thread card (titled "Messages with Support Agent"):
- Agent messages (left aligned, dark surface bubble)
- Employee messages (right aligned, blue bubble)
- Example thread:
  - Aswin R A (Agent) — "Hello! I've received your ticket. Reviewing the issue now." — 1.5h ago
  - [Employee Name] (You) — "Thanks! Let me know if you need more info." — 1h ago
  - Aswin R A (Agent) — "I've identified the issue as a display driver conflict after the Windows update. Please try rolling back the driver." — 30m ago
- Reply box at bottom (textarea + "Send Reply" blue button)
INTERACTION: Type reply → Send → new message bubble appears in thread → textarea clears → toast "Reply sent."

RIGHT:
Ticket Info card:
- Ticket ID (cyan mono, dynamic)
- Status pill (dynamic)
- Priority pill (dynamic)
- Category
- Raised On
- Agent Assigned (name)
- SLA Deadline (dynamic)

Status Timeline card:
- Visual steps: Submitted ✓ → AI Classified ✓ → Agent Assigned ✓ → In Progress → Resolved
- Current step highlighted in blue, completed in green, pending in gray

Helpful Resources card:
- 3 KB article links related to this ticket's category
- "📄 View related articles" link → opens KB

---

### EMPLOYEE PAGE 5 — KNOWLEDGE BASE (Employee View)

Same as full KB page but read-only. Employee CANNOT create or edit articles.
Header: "Self-Help Knowledge Base"
Subtitle: "Find solutions to common IT problems before raising a ticket."

Search bar + Category tabs (All | Hardware | Software | Network | Access)

6 article cards (same as before):
INTERACTION: Click any card → opens full article with step-by-step solution

Article detail view:
- Full content with steps, commands in JetBrains Mono
- "Was this helpful?" Yes/No buttons
- "Still having issues? Raise a Ticket" button → navigates to Raise New Ticket

No "New Article" button (employees cannot create articles — that's agent/admin only)

---

### EMPLOYEE PAGE 6 — MY PROFILE

Header: "My Profile"

2-column layout:

LEFT card (profile summary):
- Large avatar (72px, gradient circle)
- Full name, role "Employee", department
- SIH 2025 badge
- Institution: Karpagam College of Engineering

RIGHT:
Profile Settings card:
- Full Name input (editable)
- Email (read-only, grayed)
- Phone Number input (editable)
- Department input (editable)
- "Save Changes" primary blue button
INTERACTION: Save → toast "Profile updated successfully!" (green)

Change Password card:
- Current Password input
- New Password input
- Confirm New Password input
- "Update Password" button
INTERACTION:
- Wrong current password → toast "Current password is incorrect." (red)
- Passwords don't match → toast "New passwords don't match." (red)
- Valid → toast "Password updated successfully. Please sign in again." (green) → navigate to login

My Activity card:
4 stat boxes: Tickets Raised (12) | Resolved (9) | In Progress (2) | Open (1)

Sign Out button at bottom:
INTERACTION: Click → confirmation modal → Sign Out → navigate to Auth Landing Page

---

## 🛠 SUPPORT AGENT ROLE — COMPLETE DASHBOARD

### WHO IS A SUPPORT AGENT?
IT technician who receives assigned tickets and resolves them.
They see ALL tickets assigned to them, can update status, communicate with employees, use KB.
They CANNOT see admin settings, team management reports, or user management.

### SUPPORT AGENT SIDEBAR NAVIGATION:
- 🏠 Agent Dashboard
- 🎫 My Assigned Tickets
- 🔍 All Tickets (can view all, handle unassigned)
- 📚 Knowledge Base (can read AND create articles)
- 🤖 AI Classification Tool
- 👤 My Profile

NO access to: SLA Monitor, Analytics, Team Management, Admin Panel, User Management

---

### AGENT PAGE 1 — AGENT DASHBOARD

Header: "Agent Dashboard — Welcome, [Agent Name]!"
Subtitle: "Manage your assigned tickets and resolve issues efficiently."

4 KPI Cards (agent-specific):
- My Assigned Tickets: 18 | blue border | "Currently handling"
- Resolved This Week: 12 | green border | "↑ 20% vs last week"
- My SLA Compliance: 94% | cyan border | "On track"
- Pending Response: 3 | amber border | "Awaiting employee reply"

My Tickets Queue card (main section):
Table showing agent's assigned tickets:
Columns: Ticket ID | Employee Name | Issue | Priority | Status | SLA Deadline | Action

5 rows:
1. #TKT-1042 | Ajay Sharma | Laptop flickering | High | In Progress | 45m left | View + Update
2. #TKT-1039 | Priya S | Outlook crashes | High | In Progress | 3h left | View + Update
3. #TKT-1036 | Karthik R | Teams audio | Medium | Open | 8h left | View + Update
4. #TKT-1033 | Divya M | USB not detected | Low | Open | 20h left | View + Update
5. #TKT-1029 | Ravi K | Email sync issue | Medium | Resolved | Met ✓ | View

INTERACTION for View button → opens ticket detail (agent view with full controls)
INTERACTION for Update button → opens quick status update modal

Unassigned Tickets card (right side):
Shows unassigned tickets agent can pick up:
- #TKT-1041 | VPN drops | Network | Critical | Unassigned
- "Assign to Me" button on each
INTERACTION: "Assign to Me" → ticket assigned to this agent → appears in My Tickets Queue → toast "Ticket #TKT-1041 assigned to you."

SLA At-Risk Alert card:
- "#TKT-1042 — Resolution deadline in 45 minutes! Take action now."
- "View Ticket" button → opens that ticket

---

### AGENT PAGE 2 — MY ASSIGNED TICKETS

Full ticket table of all tickets assigned to this agent.
Filter: Status | Priority | Category
Same 7-ticket table but showing agent's perspective with employee info.
View button → opens Agent Ticket Detail page
INTERACTION: All filters work in real-time

---

### AGENT PAGE 3 — ALL TICKETS (Agent View)

Full tickets list (all tickets in system, not just assigned ones).
Agent can see all and pick up unassigned ones.
Same table as All Tickets page but with "Assign to Me" button on unassigned rows.
INTERACTION: "Assign to Me" → ticket gets assigned to this agent → toast shown

---

### AGENT PAGE 4 — TICKET DETAIL (Agent View)

Breadcrumb: "← My Assigned Tickets"
Title: "#TKT-XXXX — [ticket title]" (dynamic)
Right: Priority pill + Status pill

2-column layout:

LEFT:

AI Classification Panel (same as before, gradient border):
- Category, Sub-Category, Confidence %, bar
- Suggested Solutions (3 items, clickable)
  INTERACTION: Click solution → opens related KB article

Issue Description card: Employee's original submission

Communication Thread card (titled "Customer Communication"):
- Shows full message thread with employee
- Agent's own reply box with textarea + "Send to Employee" blue button
INTERACTION: Send reply → appears in thread → toast "Reply sent to employee."

Internal Notes card (agent-only, NOT visible to employee):
- Notes textarea
- "Save Note" secondary button
INTERACTION: Save → note saved internally → toast "Internal note saved."

Activity Log:
- Ticket submitted by employee
- AI classification result
- Agent assigned
- Status updates timeline

RIGHT:

Ticket Info card (8 meta fields):
- ID, Status, Priority, Category, Employee Name, Assigned To (this agent), Created, SLA Deadline

SLA Status card:
- Response SLA: Met ✓ (green)
- Resolution SLA: time remaining (dynamic color: green/amber/red)

Quick Actions card (ALL FUNCTIONAL):
- "🔄 Reassign Ticket" → opens Reassign Modal
- "✅ Mark Resolved" → status changes to Resolved, employee notified, toast shown
- "⬆ Escalate Priority" → priority changes to Critical, toast shown
- "🚫 Close Ticket" → status changes to Closed, toast shown
- "📋 Add to Knowledge Base" → opens New Article modal pre-filled with this ticket's solution

Status Update dropdown:
- Dropdown: Open | In Progress | Awaiting Employee Response | Resolved | Closed
- "Update Status" button
INTERACTION: Select + Update → status changes in real-time → toast "Status updated to [status]."

---

### AGENT PAGE 5 — KNOWLEDGE BASE (Agent View)

Same articles grid but with FULL access:
- Can read all articles (same as employee)
- "➕ New Article" button IS visible and functional
INTERACTION: New Article → modal opens → fill form → publish → card added to grid

Can edit existing articles:
- Edit button visible on article detail page
INTERACTION: Edit → form pre-filled → save → article updated → toast shown

---

### AGENT PAGE 6 — AI CLASSIFICATION TOOL

4 KPI cards (same as AI page):
- Accuracy: 87%, Classify Time: 1.2s, Auto-Resolved: 34%, Model: BERT v2.1

Live Test card:
- Textarea + "Run Classification" button
INTERACTION: Type issue → click → shows category, subcategory, confidence, team suggestion

Model Performance bars (Hardware 91%, Software 88%, Network 82%, Access 79%, Email 85%)

Past Predictions table (agent can see their own classification results)

---

### AGENT PAGE 7 — MY PROFILE

Same as Employee Profile but with agent-specific stats:
- Tickets Resolved: 47
- Current Assigned: 18
- SLA Compliance: 94%
- Avg Resolution Time: 3.2h
- User Rating: 4.6/5

Edit name, phone, skills input (e.g. "Hardware, Network")
Change Password
Sign Out button → confirmation → back to Auth Landing Page

---

## 📊 IT MANAGER ROLE — COMPLETE DASHBOARD

### WHO IS AN IT MANAGER?
Oversees the entire IT support operation. Monitors KPIs, SLA compliance, team performance.
They CANNOT manage individual user accounts or system configuration.

### IT MANAGER SIDEBAR NAVIGATION:
- 🏠 Manager Dashboard
- 🎫 All Tickets (view all, cannot edit)
- ⏱ SLA Monitor
- 📈 Analytics
- 👥 Team Performance
- 📚 Knowledge Base (read only)
- 👤 My Profile

NO access to: Admin Panel, User Management, AI Classification Engine (technical), Raise Ticket

---

### MANAGER PAGE 1 — MANAGER DASHBOARD

Header: "IT Operations Dashboard"
Subtitle: "Real-time overview of IT support performance."

4 KPI Cards:
- Total Tickets: 248 | blue | "↑ 14% this week"
- Open/In Progress: 47 | amber | "↑ 6 from yesterday"
- Resolved Today: 19 | green | "↑ 23% vs avg"
- SLA Breaches: 3 | red | "Needs immediate attention"

Charts row (2 columns):
Left: Bar chart "Ticket Volume — Last 7 Days" (Mon–Sun, 7 colored bars)
Right: Donut chart "Tickets by Category" (Hardware 40%, Software 24%, Network 18%, Access 18%)

Bottom row (2 columns):
Left: Recent Tickets table (5 rows, view-only for manager)
Right:
- SLA Overview card: Response 94% (green bar), Resolution 78% (amber bar), AI Accuracy 87% (blue bar)
- SLA Alerts card: 3 alert rows with Escalate/Reassign buttons (functional)

---

### MANAGER PAGE 2 — ALL TICKETS (Manager View)

Manager can VIEW all tickets but NOT edit ticket data.
Same table with Status/Priority/Category filters.
View button → read-only ticket detail page (cannot change status or add agent notes)

---

### MANAGER PAGE 3 — SLA MONITOR

3 large SLA metric cards: Response 94% (green), Resolution 78% (amber), Breaches 3 (red)

Active SLA Alerts (3 rows):
Row 1 (Red): "#TKT-1041 — Breached by 2h 15m" + "Escalate Now" red button
INTERACTION: Escalate Now → SLA Escalate Modal opens with ticket pre-filled → confirm → toast "Escalation sent to senior team."

Row 2 (Amber): "#TKT-1042 — 45 minutes left" + "Reassign" button
INTERACTION: Reassign → Reassign Modal opens → confirm → toast "Ticket reassigned."

Row 3 (Amber): "#TKT-1039 — 3h 20m left" + "Reassign" button (functional same as above)

SLA Status table (full width):
Columns: Ticket ID | Title | Priority | Response | Resolution Deadline | SLA Status | Time Remaining
Color-coded time remaining: Red (breached), Amber (at risk), Green (on track)

---

### MANAGER PAGE 4 — ANALYTICS

Header with time range selector: Last 7 Days | Last 30 Days | This Quarter
INTERACTION: Select range → KPI numbers update:
- Last 7 Days → 53 tickets, "↑ 8% vs prev week"
- Last 30 Days → 248 tickets, "↑ 12% vs last month"
- This Quarter → 712 tickets, "↑ 18% vs last quarter"

"⬇ Export Report" button
INTERACTION: Click → Export Modal opens → format (PDF/CSV/Excel) + period + sections → Download → actual CSV downloads

4 KPI cards: Tickets (dynamic), Avg Resolution 4.2h, Satisfaction 4.6/5, AI-Assisted 34%

2-column charts: Category bar chart + Team resolution progress bars

Recurring Issues table with "Create KB Article" buttons:
INTERACTION: Click → New Article Modal pre-filled with issue title + category → publish → KB updated → toast

---

### MANAGER PAGE 5 — TEAM PERFORMANCE

Header: "Team Performance Overview"

3 agent cards (same as Team Management page):
- Ajay: 18 open | 94% SLA | 4.8 rating
- Aswin: 12 open | 88% SLA | 4.6 rating
- Bhuvaneswaran: 15 open | 91% SLA | 4.7 rating

Agent performance table:
Agent | Designation | Tickets Resolved | SLA % | Avg Resolution Time | Rating | Status
Manager can VIEW performance but NOT edit agent profiles (that's Admin's job)

Workload Distribution chart: Who has most tickets, who needs rebalancing

---

### MANAGER PAGE 6 — KNOWLEDGE BASE (Manager View)

Read-only. Can view all articles, cannot create/edit.
Same grid + article detail view as before.
No "New Article" button visible.

---

### MANAGER PAGE 7 — MY PROFILE

Name, email (read-only), phone, department — editable
Stats: Tickets Escalated (5), SLA Reviews Done (23), Reports Generated (8)
Change Password
Sign Out → confirmation → Auth Landing Page

---

## ⚙️ ADMINISTRATOR ROLE — COMPLETE DASHBOARD

### WHO IS AN ADMINISTRATOR?
Full system control — manages users, configures categories, sets SLA rules, views system info.
They CANNOT raise tickets or act as support agent.

### ADMINISTRATOR SIDEBAR NAVIGATION:
- 🏠 Admin Dashboard
- 👥 User Management
- ⚙️ System Configuration
- 📊 System Analytics (high-level)
- 🔑 Roles & Permissions
- 📚 Knowledge Base (full access)
- 👤 My Profile

NO access to: Raise Ticket, SLA Monitor, Agent Ticket Queue, Team Performance details

---

### ADMIN PAGE 1 — ADMIN DASHBOARD

Header: "System Administration Dashboard"

4 KPI Cards (system-level):
- Total Users: 24 | blue | "4 new this week"
- Active Sessions: 8 | green | "Currently online"
- System Uptime: 99.8% | cyan | "Last 30 days"
- Pending Approvals: 2 | amber | "New registrations"

User Distribution card:
- Employees: 18 | Agents: 4 | Managers: 1 | Admins: 1
- Visual donut or bar showing distribution

Recent Activity Log card:
- "Ajay Sharma registered as Employee — 2h ago"
- "Aswin R A updated profile — 5h ago"
- "New ticket #TKT-1043 created — 1h ago"
- "SLA rule updated by Admin — 3d ago"

System Health card:
- Database: ✅ Connected (MySQL 8.0)
- AI Service: ✅ Running (BERT v2.1)
- Backend: ✅ Active (Spring Boot)
- Storage: 67% used

---

### ADMIN PAGE 2 — USER MANAGEMENT

Header: "User Management" + "➕ Add User" button

Users table (all 24 users, paginated):
Columns: Avatar+Name | Email | Role | Department | Status | Registered On | Actions

4 sample rows:
1. Ajay Sharma S | ajay@kce.ac.in | Employee | AD Dept | Active | Jan 2025 | Edit | Disable
2. Aswin R A | aswin@kce.ac.in | Support Agent | AD Dept | Active | Jan 2025 | Edit | Disable
3. Bhuvaneswaran U | bhuvan@kce.ac.in | Support Agent | AD Dept | Active | Jan 2025 | Edit | Disable
4. Dr. Arul Antran Vijay | arul@kce.ac.in | Administrator | Faculty | Active | Dec 2024 | Edit | (no disable for self)

INTERACTIONS:

"Add User" button → Add User Modal:
Fields: Full Name, Email, Department, Phone, Role dropdown, Temporary Password
INTERACTION: Create → new row in table → toast "User [name] created successfully!" (green)

"Edit" button → Edit User Modal (pre-filled with THAT user's data):
Fields: Name, Email editable, Role dropdown, Department, Phone
INTERACTION: Save → table row updates → toast "User updated successfully!" (green)

"Disable" button:
INTERACTION:
- Active user → Status pill: green "Active" → gray "Disabled"
- Button changes: "Disable" (red) → "Enable" (green)
- Toast: "[Name] has been disabled." (red)
"Enable" button:
- Disabled user → Status pill: gray "Disabled" → green "Active"
- Button changes: "Enable" (green) → "Disable" (red)
- Toast: "[Name] has been enabled." (green)

Pending Registrations section (below main table):
Shows users who registered via Sign Up but pending admin approval:
- [Name] | [Email] | [Role they selected] | Registered X time ago
- "Approve" (green) button + "Reject" (red) button
INTERACTION:
- Approve → user moved to main table, gets Active status, toast "User approved and activated."
- Reject → user removed from pending list, toast "Registration rejected."

---

### ADMIN PAGE 3 — SYSTEM CONFIGURATION

4-tab strip: Categories | SLA Rules | Email Settings | System Info

TAB 1 — CATEGORIES:
Table: Category | Sub-categories | Default Team | SLA Target | Edit
4 rows: Hardware, Software, Network, Access & Permissions
Edit button → Edit Category Modal → save → toast "Category updated."
"Add Category" button → Add Category Modal

TAB 2 — SLA RULES:
Form:
- Priority Level dropdown (Critical/High/Medium/Low)
- Response Time Target (hours) number input
- Resolution Time Target (hours) number input
- Escalation Threshold % number input
- Notification recipients checkboxes
"Save SLA Rules" button
INTERACTION: Save → toast "SLA rules saved successfully!" (green)

TAB 3 — EMAIL SETTINGS:
- SMTP Server input
- Port input
- From Email input
- "Test Email Connection" button
INTERACTION: Test → toast "Email connection successful!" or "Connection failed. Check settings." (red)
- "Save Email Settings" button → toast "Email settings saved."

TAB 4 — SYSTEM INFO:
8 info cards (2 columns):
- Backend: Spring Boot 3.x · Java 17
- Frontend: React 18 · Redux Toolkit
- AI Service: Python FastAPI · BERT v2.1
- Database: MySQL 8.0 · MongoDB 6.0
- Auth: JWT · Spring Security
- Deployment: Docker · Kubernetes (minikube)
- CI/CD: Jenkins Pipeline
- SIH Problem ID: FSJ28-INTERN-072 (cyan JetBrains Mono)

---

### ADMIN PAGE 4 — SYSTEM ANALYTICS

High-level system metrics only (not operational SLA details):
- Total tickets this month: 248
- Active users: 24
- System response time: 1.2s avg
- AI model accuracy: 87%
- KB articles: 6
- Uptime: 99.8%

User activity chart: Line chart showing daily logins over 30 days
Role distribution chart: Donut chart (Employees/Agents/Managers/Admins)

Export System Report button:
INTERACTION: Opens Export Modal → download system health CSV

---

### ADMIN PAGE 5 — ROLES & PERMISSIONS

Table showing what each role can access:
Columns: Feature | Employee | Support Agent | IT Manager | Administrator

Rows:
| Feature | Employee | Agent | Manager | Admin |
| Raise Ticket | ✅ | ❌ | ❌ | ❌ |
| View Own Tickets | ✅ | ✅ | ✅ | ✅ |
| View All Tickets | ❌ | ✅ | ✅ | ✅ |
| Resolve Tickets | ❌ | ✅ | ❌ | ❌ |
| SLA Monitor | ❌ | ❌ | ✅ | ❌ |
| Analytics | ❌ | ❌ | ✅ | ✅ |
| Team Performance | ❌ | ❌ | ✅ | ❌ |
| User Management | ❌ | ❌ | ❌ | ✅ |
| System Config | ❌ | ❌ | ❌ | ✅ |
| KB — Read | ✅ | ✅ | ✅ | ✅ |
| KB — Write | ❌ | ✅ | ❌ | ✅ |
| AI Tool | ❌ | ✅ | ❌ | ❌ |

Admin can toggle permissions using toggle switches in the table.
"Save Permissions" button → toast "Permissions updated."

---

### ADMIN PAGE 6 — KNOWLEDGE BASE (Admin View)

Full access: read, create, edit, delete articles.
Same grid as before + "New Article" button + Edit/Delete on article detail.

---

### ADMIN PAGE 7 — MY PROFILE

Name, email (read-only), phone editable
System stats: Users Created (24), Configs Updated (8), System Uptime 99.8%
Change Password
Sign Out → confirmation → Auth Landing Page

---

## 🪟 MODALS (ALL FULLY FUNCTIONAL)

All modals: dark surface, border, 14px radius, backdrop blur. Close: X button or click outside.

### MODAL 1 — ADD USER (Admin)
Fields: Full Name, Email, Department, Phone, Role dropdown, Temporary Password
Cancel + "Create User" (primary)
INTERACTION: Empty fields → toast amber. Valid → row added → toast green → modal closes.

### MODAL 2 — EDIT USER (Admin)
Pre-filled with that user's data.
Cancel + "Save Changes" (primary)
INTERACTION: Save → table row updates → toast "User updated successfully!" → closes.

### MODAL 3 — APPROVE/REJECT REGISTRATION (Admin)
Shows new user's registration details.
"Approve" green button + "Reject" red button
INTERACTION: Approve → user activated → toast green. Reject → removed → toast shown.

### MODAL 4 — REASSIGN TICKET (Agent/Manager)
Assign To dropdown, Priority Override dropdown, Reason textarea
Cancel + "Confirm Reassign"
INTERACTION: Confirm → toast "Ticket reassigned successfully!" → closes → Assigned To updates.

### MODAL 5 — STATUS UPDATE (Agent)
Status dropdown: Open/In Progress/Awaiting Response/Resolved/Closed
"Update Status" primary button
INTERACTION: Update → status pill updates everywhere → toast shown → closes.

### MODAL 6 — NEW KB ARTICLE (Agent/Admin)
Title (pre-filled if from Analytics), Category (pre-selected if from Analytics), Audience dropdown, Content textarea (tall), Tags, Status (Draft/Published)
Cancel + "Publish Article"
INTERACTION: Empty → amber toast. Valid → card added to KB grid → count updates → toast green → closes.

### MODAL 7 — EXPORT REPORT (Manager/Admin)
Format dropdown (PDF/CSV/Excel), Period dropdown, Checkboxes for sections
Cancel + "⬇ Download Report"
INTERACTION: Download → modal closes → toast "Generating [format]... Download starting!" → after 1.5s CSV downloads.

### MODAL 8 — SLA ESCALATE (Manager)
Red alert banner: "[Ticket ID] has breached SLA. Immediate action required."
Escalate To dropdown, Priority (Critical default), Notes textarea
Cancel + "🚨 Confirm Escalation" (red)
INTERACTION: Confirm → toast "Escalation sent to IT Manager!" → closes.

### MODAL 9 — SIGN OUT CONFIRMATION (all roles)
Message: "Are you sure you want to sign out?"
"Cancel" + "Sign Out" (red)
INTERACTION: Sign Out → session cleared → navigate to Auth Landing Page → toast "Signed out successfully."

### MODAL 10 — EDIT AGENT (Manager view only — read-only modal showing agent info, no edit)
Shows agent stats for manager reference.

---

## 🔔 TOAST NOTIFICATION SYSTEM

All toasts: bottom-right, dark surface, colored left border (4px), icon + message, 3.5s auto-dismiss.

Complete toast list:
- Sign up success: "✅ Account created! Please sign in." (green)
- Sign up error — empty fields: "⚠️ Please fill in all required fields." (amber)
- Sign up error — password mismatch: "❌ Passwords do not match." (red)
- Sign up error — email exists: "⚠️ Email already registered. Please sign in." (amber)
- Sign in success: "✅ Welcome back, [Name]!" (green)
- Sign in error: "❌ Invalid email or password." (red)
- Sign out: "👋 Signed out successfully." (blue)
- Access denied: "🚫 Access denied. You don't have permission." (red)
- Ticket submitted: "✅ Ticket #TKT-[number] created successfully!" (green)
- Reply sent: "💬 Reply sent to employee." (blue)
- Mark resolved: "✅ Ticket marked as resolved!" (green)
- Escalate priority: "⬆ Priority escalated to Critical!" (red)
- Close ticket: "🚫 Ticket closed." (gray)
- Reassign: "✅ Ticket reassigned successfully!" (green)
- Assign to me: "✅ Ticket assigned to you." (green)
- KB article published: "✅ Article published to Knowledge Base!" (green)
- KB helpful: "👍 Marked as helpful!" (green)
- KB not helpful: "📝 Feedback noted. We will improve." (blue)
- Export download: "⬇ Report downloaded successfully!" (green)
- SLA escalate: "🚨 Escalation sent to senior team!" (red)
- SLA rules saved: "✅ SLA rules saved successfully!" (green)
- User created: "✅ User [name] created successfully!" (green)
- User updated: "✅ User updated successfully!" (green)
- User disabled: "🔴 [Name] has been disabled." (red)
- User enabled: "✅ [Name] has been enabled." (green)
- User approved: "✅ Registration approved. User is now active." (green)
- User rejected: "❌ Registration rejected." (red)
- Profile updated: "✅ Profile updated successfully!" (green)
- Password updated: "✅ Password changed. Please sign in again." (green)
- Password wrong: "❌ Current password is incorrect." (red)
- Internal note saved: "📋 Internal note saved." (blue)
- Status updated: "✅ Status updated to [status]." (green)
- Category updated: "✅ Category updated." (green)
- Email test success: "✅ Email connection successful!" (green)
- Email test fail: "❌ Connection failed. Check settings." (red)
- Required field: "⚠️ Please fill in all required fields." (amber)
- Analytics updated: "📊 Analytics updated for selected period." (blue)
- KB article created from analytics: "✅ Article published from recurring issue!" (green)

---

## 🧩 REUSABLE COMPONENTS

### Status Pills (4 variants with dot):
- Open: #3B82F6 text, #2563EB 15% bg
- In Progress: #F59E0B text, #F59E0B 15% bg
- Resolved: #10B981 text, #10B981 15% bg
- Closed: #94A3B8 text, #64748B 15% bg

### Priority Pills (4 variants):
- Critical: #EF4444 text + 15% bg
- High: #F59E0B text + 15% bg
- Medium: #3B82F6 text + 15% bg
- Low: #10B981 text + 15% bg

### Buttons (5 styles × 2 sizes):
- Primary: #2563EB fill, white text | hover: #1d4ed8
- Secondary: #1E2D42 fill, border #1E3A5F | hover: blue border
- Danger: #EF4444 15% bg, red text | hover: 25% bg
- Success: #10B981 15% bg, green text | hover: 25% bg
- Warning: #F59E0B 15% bg, amber text | hover: 25% bg
- sm: 5px 11px padding | md: 8px 16px padding

### Form Input: dark surface, dark border default, blue border on focus, Inter font
### Avatar: 28/32/52/72px, circular, gradient backgrounds
### KPI Card: colored top border 3px, emoji icon 15% opacity, JetBrains Mono number
### Alert Row: 4 variants (error/warning/info/success) with colored left border 3px
### Progress Bar: 8px height, rounded, green/amber/red fill variants
### Confidence Bar: blue→cyan gradient fill, 6px height
### Nav Item: default (muted text) + active (blue tinted bg, blue text)
### AI Panel: gradient blue→cyan border, cyan badge
### Toast: bottom-right fixed, 4px left border, auto-dismiss 3.5s

---

## 📏 SPACING

- Page padding: 28px
- Card padding: 20-24px
- KPI grid gap: 16px
- Section gap: 20px
- KB grid gap: 14px
- Component gap: 8-12px
- Sidebar: 240px width
- Topbar: 60px height
- Design width: 1440px

---

## ✅ FINAL RULES — READ BEFORE GENERATING

1. FOUR COMPLETELY SEPARATE DASHBOARDS — Employee, Agent, Manager, Administrator. Each is its own isolated experience.
2. Login/Signup page must work as new user registration flow, not just direct sign in.
3. Sign out from ANY role must return to the Auth Landing Page.
4. Zero dead buttons — every single interactive element must produce a visible result.
5. Employee can ONLY see their own tickets — never others'.
6. Agent can see all tickets, resolve, update, communicate — but NOT admin settings.
7. Manager can monitor, escalate, view analytics — but NOT edit user accounts.
8. Administrator can manage users, configure system — but NOT raise tickets.
9. Role pills in login must match sidebar nav exactly.
10. All filter dropdowns must actually filter visible data in real time.
11. All modals: open on trigger, pre-fill if edit, close on cancel/X, submit → data update + toast.
12. Ticket View buttons must each open THAT ticket's unique data.
13. KB article cards must each open THAT article's unique content.
14. Time range selector on Analytics must change the numbers shown.
15. Export Report must trigger actual file download.
16. Disable/Enable toggle must visually update status pill and button text.
17. Comment/reply boxes must clear after posting and show new entry.
18. All ticket IDs: JetBrains Mono, cyan #06B6D4.
19. Confidence bars: blue→cyan gradient.
20. WCAG AA contrast on all text. Design at 1440px.

---

END OF PROMPT — Smart Helpdesk IT Ticketing System MODIFIED v2.0