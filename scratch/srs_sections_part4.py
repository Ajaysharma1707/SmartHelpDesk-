# -*- coding: utf-8 -*-
"""
SmartHelpDesk SRS Data - Part 4
Section 5 (Functional Requirements - Microservices Use Case Tables)
"""

def make_uc_table(fr_id, name, actors, desc, pre, main_flow, alt_flow, post):
    main_items = "".join([f"<li>{step}</li>" for step in main_flow])
    alt_items = "".join([f"<li><strong>{k}:</strong> {v}</li>" for k, v in alt_flow.items()])
    
    return f"""
    <div class="uc-card">
        <table class="uc-table">
            <tbody>
                <tr>
                    <td class="uc-header" style="width: 22%;">FR ID</td>
                    <td class="uc-val" style="width: 28%;"><strong>{fr_id}</strong></td>
                    <td class="uc-header" style="width: 20%;">FR Name</td>
                    <td class="uc-val" style="width: 30%;"><strong>{name}</strong></td>
                </tr>
                <tr>
                    <td class="uc-header">Actor(s)</td>
                    <td class="uc-val" colspan="3">{actors}</td>
                </tr>
                <tr>
                    <td class="uc-header">Description</td>
                    <td class="uc-val" colspan="3">{desc}</td>
                </tr>
                <tr>
                    <td class="uc-header">Pre-condition</td>
                    <td class="uc-val" colspan="3">{pre}</td>
                </tr>
                <tr>
                    <td class="uc-header">Main Flow</td>
                    <td class="uc-val" colspan="3">
                        <ol class="flow-list">
                            {main_items}
                        </ol>
                    </td>
                </tr>
                <tr>
                    <td class="uc-header">Alternate Flow</td>
                    <td class="uc-val" colspan="3">
                        <ul class="alt-list">
                            {alt_items}
                        </ul>
                    </td>
                </tr>
                <tr>
                    <td class="uc-header">Post-condition</td>
                    <td class="uc-val" colspan="3">{post}</td>
                </tr>
            </tbody>
        </table>
    </div>
    """

SECTION_5_HTML = """
<div class="page">
    <div class="section-banner">5. FUNCTIONAL REQUIREMENTS</div>
    <p>
        This section specifies all functional requirements for the Smart Helpdesk Ticketing Solution, organized by microservice domain. Each requirement is formally specified in IEEE 830 Use Case tabular format containing unique identifiers, primary actors, detailed execution flows, alternate/exception scenarios, and post-conditions.
    </p>
    
    <h3>5.1 Auth Service &mdash; Functional Requirements</h3>
""" + \
make_uc_table(
    "FR-AUTH-001",
    "User Registration & Pending Approval Workflow",
    "Unregistered User / Employee / Support Agent",
    "The system shall allow new users to register an account by submitting their username, full name, official email, department, phone number, password, and requested role. Employee accounts are auto-activated, whereas Agent and Manager accounts enter a PENDING status awaiting Admin approval.",
    "User is not previously registered with the given username or email address.",
    [
        "User navigates to the Registration page (/signup).",
        "User fills all required fields: username, full name, official email, department, contact number, requested role, and password.",
        "Frontend validates formatting rules (email syntax, 10-digit mobile, minimum 6-character password).",
        "User clicks 'Create Account'. Frontend dispatches POST /api/auth/register.",
        "Auth Service verifies that username and email are unique across the database.",
        "Password is encrypted using BCrypt hash (cost factor 10).",
        "If role is Employee, status is set to APPROVED; if Support Agent or Manager, status is set to PENDING.",
        "User record is persisted in MySQL and confirmation response is returned to frontend."
    ],
    {
        "AF1 (Duplicate Username/Email)": "System returns HTTP 409 Conflict with message 'Username or email already exists'. User is prompted to sign in or use another email.",
        "AF2 (Validation Failure)": "If mandatory fields are missing or empty, system returns HTTP 400 Bad Request with error details.",
        "AF3 (Database Unreachable)": "System logs connection exception and returns HTTP 503 Service Unavailable with user-friendly retry message."
    },
    "New user record created in MySQL users table. If Employee, account is ready for immediate login; if staff role, account is flagged as PENDING."
) + \
make_uc_table(
    "FR-AUTH-002",
    "User Login & JWT Issuance",
    "Registered User (Employee, Support Agent, IT Manager, Administrator)",
    "The system shall authenticate registered users using their username (or email) and password, verify account active status, and issue a signed JSON Web Token (JWT) with user ID, role, and 24-hour expiration.",
    "User account exists in the database and is in APPROVED/ACTIVE status.",
    [
        "User navigates to /login, selects their persona tab, and enters username/email and password.",
        "User clicks 'Sign In'. Frontend dispatches POST /api/auth/login.",
        "Auth Service retrieves user entity from MySQL by username or email.",
        "BCrypt.matches() validates the plaintext password against the stored password hash.",
        "System verifies user status is APPROVED (not PENDING or SUSPENDED).",
        "JwtUtils generates a signed HMAC-SHA256 JWT containing username, role, and 24h expiration timestamp.",
        "System updates user's last_login timestamp and records presence.",
        "Auth Service returns HTTP 200 with JWT token, user ID, role, and profile metadata.",
        "React frontend stores token in localStorage and redirects to role-specific dashboard."
    ],
    {
        "AF1 (Invalid Credentials)": "Password does not match. System returns HTTP 401 Unauthorized with message 'Invalid username or password'.",
        "AF2 (Account Pending)": "User account is still in PENDING status awaiting Admin review. System returns HTTP 403 with message 'Account pending administrator approval'.",
        "AF3 (Account Suspended)": "User account status is SUSPENDED. System returns HTTP 403 with message 'Account suspended. Contact IT Administrator.'",
        "AF4 (Brute Force Protection)": "5 consecutive failed login attempts trigger a 15-minute temporary lockout on the username."
    },
    "User is authenticated, valid JWT is stored client-side, and subsequent API requests include Authorization: Bearer <JWT>."
) + \
make_uc_table(
    "FR-AUTH-003",
    "Role-Based Access Control (RBAC) Verification",
    "System (JWT Filter), All Users",
    "The system shall enforce role-based access control on every incoming API request and frontend view to ensure users can only perform actions authorized for their assigned role.",
    "User is authenticated and provides an HTTP Authorization Bearer token header.",
    [
        "Client dispatches an API request with Bearer JWT to the Spring Cloud Gateway.",
        "Gateway filter parses token, validates cryptographic signature using secret key, and inspects expiry.",
        "Gateway and microservice SecurityFilterChain extract authorities (e.g., ROLE_EMPLOYEE, ROLE_AGENT, ROLE_ADMIN).",
        "Method-level and endpoint security rules evaluate whether caller authority matches required role.",
        "If permitted, request executes and returns response to user."
    ],
    {
        "AF1 (Expired JWT)": "System returns HTTP 401 Unauthorized. Client automatically clears localStorage and redirects to login page.",
        "AF2 (Insufficient Privileges)": "User attempts unauthorized operation (e.g., Employee trying to approve users). System returns HTTP 403 Forbidden and logs security warning.",
        "AF3 (Malformed Token)": "Invalid token structure returns HTTP 401 with message 'Malformed authorization token'."
    },
    "Access granted only to permitted operations; unauthorized access attempts are blocked and logged in audit trails."
) + \
make_uc_table(
    "FR-AUTH-004",
    "User Profile Management & Status Governance",
    "Registered User, Administrator",
    "The system shall allow users to view and update their personal profile (phone, department) and allow Administrators to modify user roles, account approval statuses, or deactivate accounts.",
    "User is authenticated with a valid JWT token.",
    [
        "User opens Profile page. Frontend calls GET /api/auth/users/me.",
        "System returns user details (name, email, department, role, created date).",
        "User modifies contact number or department and clicks 'Save Changes' (PUT /api/auth/users/me).",
        "System validates inputs and updates MySQL record.",
        "If Admin modifies another user's role or status (PUT /api/auth/users/{id}/role), system validates Admin privilege, persists change, and writes to audit log."
    ],
    {
        "AF1 (Unauthorized Status Modification)": "Non-admin attempts to change their own role &rarr; HTTP 403 Forbidden.",
        "AF2 (User Not Found)": "Specified user ID does not exist &rarr; HTTP 404 Not Found."
    },
    "User profile or administrative status updated in database and reflected immediately on subsequent requests."
) + """
    <h3>5.2 Ticket Management Service &mdash; Functional Requirements</h3>
""" + \
make_uc_table(
    "FR-TKT-001",
    "Ticket Submission & Initial Categorization",
    "Employee (End User), Support Agent",
    "The system shall allow users to submit IT service tickets specifying title, detailed description, priority (Low, Medium, High, Critical), and category (Hardware, Network, Software, Access). System assigns unique Ticket ID and computes initial SLA.",
    "User is logged in and holds an active account.",
    [
        "User clicks 'New Ticket' button to open ticket submission modal.",
        "User inputs Title (e.g., 'VPN disconnection every 30 mins') and Description.",
        "User selects Category and Priority level.",
        "User optionally attaches diagnostic photos/screenshots (up to 5 images).",
        "User submits ticket. Frontend dispatches POST /api/tickets.",
        "User Service validates required fields (title, description).",
        "System sets status to 'OPEN', records employee username/ID, sets creation timestamp, and calculates SLA target deadline based on priority.",
        "Ticket is saved to MySQL tickets table and created ticket object returned to frontend."
    ],
    {
        "AF1 (Missing Required Fields)": "Title or description is blank &rarr; HTTP 400 with validation error message.",
        "AF2 (Session Expired)": "JWT expired during form composition &rarr; prompt user to re-authenticate without losing composed text."
    },
    "New ticket record created in MySQL with status OPEN, unique numeric ID, SLA deadline, and ready for assignment."
) + \
make_uc_table(
    "FR-TKT-002",
    "Ticket File Attachment Upload & Validation",
    "Employee, Support Agent",
    "The system shall allow users to attach image files (PNG, JPG, GIF, WebP) to a ticket for visual error demonstration, enforcing a limit of 5 photos per ticket and 5MB per file.",
    "Ticket exists and caller is either the ticket owner, assigned agent, or administrator.",
    [
        "User selects image files via file chooser or drag-and-drop on ticket modal.",
        "Frontend checks file size (&le; 5MB) and type (image/*).",
        "Frontend calls POST /api/tickets/{id}/attachments with multipart/form-data payload.",
        "User Service verifies total attachment count for ticket does not exceed 5.",
        "System verifies binary content type and generates a unique stored filename (UUID_timestamp).",
        "File is written to server storage directory (uploads/ticket-attachments/).",
        "Attachment metadata (file name, path, content type, size, upload timestamp, uploaded_by) is persisted in database.",
        "HTTP 200 returned with attachment object list."
    ],
    {
        "AF1 (File Exceeds 5MB)": "System rejects upload with HTTP 400 'File size exceeds maximum permitted limit of 5MB'.",
        "AF2 (Max 5 Attachments Exceeded)": "System returns HTTP 400 'Maximum attachment limit of 5 photos per ticket reached'.",
        "AF3 (Disallowed File Type)": "User attempts to upload executable (.exe, .sh) &rarr; HTTP 415 Unsupported Media Type."
    },
    "Attachment files safely persisted to storage and metadata linked to ticket ID in MySQL."
) + \
make_uc_table(
    "FR-TKT-003",
    "Ticket Lifecycle Status Transition",
    "Support Agent, IT Manager, Ticket Owner",
    "The system shall enable authorized users to transition ticket statuses through defined lifecycle states: OPEN &rarr; IN PROGRESS &rarr; RESOLVED &rarr; CLOSED, or AWAITING RESPONSE, with mandatory comments and timestamp recording.",
    "Ticket exists and user holds appropriate permissions for target status transition.",
    [
        "User opens ticket details view.",
        "User selects new status from status dropdown (e.g., Support Agent changes status to IN PROGRESS).",
        "User enters resolution comments or progress notes.",
        "Frontend sends PUT /api/tickets/{id}/status with new status payload.",
        "User Service verifies status transition validity according to ITIL lifecycle rules.",
        "If transitioning to RESOLVED, system sets resolved_at timestamp and records resolver identity.",
        "Status update is committed to MySQL and recorded in audit activity log.",
        "Frontend updates ticket status pill and refreshes queue."
    ],
    {
        "AF1 (Unauthorized Transition)": "Employee attempts to mark an unassigned ticket as IN PROGRESS &rarr; HTTP 403 Forbidden.",
        "AF2 (Invalid State Transition)": "Attempt to move directly from CLOSED to IN PROGRESS without reopening &rarr; HTTP 400 Invalid State Transition."
    },
    "Ticket status updated in database, resolved_at timestamp recorded if applicable, and status pill updated across all dashboards."
) + \
make_uc_table(
    "FR-TKT-004",
    "Ticket Search, Filtering & Queue Views",
    "All Users",
    "The system shall provide comprehensive ticket querying with multi-criteria filtering by status (All, Open, In Progress, Resolved, Closed), priority (Low, Medium, High, Critical), category, and full-text keyword search across title and description.",
    "User is authenticated.",
    [
        "User navigates to Tickets screen or Dashboard.",
        "User inputs search keywords in search bar or selects filter pills (e.g., status='Open', priority='Critical').",
        "Frontend dispatches GET /api/tickets with query parameters (?status=OPEN&priority=CRITICAL&search=vpn).",
        "User Service generates dynamic Spring Data JPA Specification query with parameterized predicates.",
        "If caller is Employee, results are automatically scoped to tickets created by that employee; if Agent/Manager, full queue is queried.",
        "Paginated results returned and rendered in interactive table with priority pills and SLA indicators."
    ],
    {
        "AF1 (No Matching Tickets)": "Query yields zero matches &rarr; UI displays empty state illustration with 'No tickets found matching your filter criteria'."
    },
    "Filtered list of ticket records rendered in UI without page reload."
) + \
make_uc_table(
    "FR-TKT-005",
    "Ticket Assignment, Self-Claiming & Reassignment",
    "Support Agent, IT Operations Manager, Administrator",
    "The system shall allow Support Agents to claim unassigned tickets ('Assign to Me') and permit IT Managers/Administrators to reassign tickets to any qualified support agent with reason tracking.",
    "Ticket is in OPEN or IN PROGRESS status.",
    [
        "Support Agent views unassigned queue and clicks 'Assign to Me'.",
        "Frontend dispatches POST /api/tickets/{id}/assign with agent username.",
        "User Service assigns agent to ticket, records assigned_at timestamp, and moves status to IN PROGRESS.",
        "If IT Manager reassigns ticket (POST /api/tickets/{id}/reassign), manager selects new technician from dropdown and provides reassignment rationale.",
        "Assignment record is saved in ticket_assignments table and audit log.",
        "Ticket reflects new assignee name and notification is generated."
    ],
    {
        "AF1 (Ticket Already Assigned)": "Another agent claimed ticket simultaneously &rarr; HTTP 409 Conflict with notice 'Ticket already claimed by Agent X'.",
        "AF2 (Target Agent Inactive)": "Reassignment target agent account is suspended &rarr; HTTP 400 'Target agent is currently inactive'."
    },
    "Ticket assigned_to field updated in MySQL and logged in assignment history."
) + """
    <h3>5.3 AI Summarization &amp; NLP Service &mdash; Functional Requirements</h3>
""" + \
make_uc_table(
    "FR-AI-001",
    "Automated Ticket Summarization & Symptom Extraction",
    "Support Agent, IT Manager, Administrator, Ticket Owner",
    "The system shall analyze ticket title, description, and history via Groq Cloud LLMs (LLaMA 3.3 70B & GPT-OSS) to automatically synthesize a concise, objective 5-part summary comprising: Issue, Root symptoms, Actions to try, Business impact, and Current status.",
    "Ticket exists and caller has permission to view ticket details. Groq API key is configured.",
    [
        "User opens ticket details and clicks the 'Summarize with AI' button.",
        "Frontend calls POST /api/summarize with ticket payload (id, title, description, status, priority, category).",
        "SummarizeController verifies user authentication and ownership permissions.",
        "OpenAiSummarizeService constructs constrained system prompt enforcing strict 5-section format and factual grounding rules.",
        "Service issues HTTPS POST request to Groq Cloud API (/openai/v1/chat/completions) with temperature=0.2 and 30s timeout.",
        "Groq LPU executes model inference and returns completed response in under 2 seconds.",
        "Service parses JSON response, extracts assistant text, and returns { summary: text } to frontend.",
        "Frontend renders structured AI Summary Card in an interactive modal with copy-to-clipboard functionality."
    ],
    {
        "AF1 (Groq API Key Missing/Invalid)": "Service detects missing GROQ_API_KEY &rarr; returns HTTP 503 with helpful setup instructions. Fallback heuristic summary generated.",
        "AF2 (Groq Service Timeout / Network Error)": "Remote API call times out (>30s) &rarr; service catches exception and serves local rule-based summary: 'Issue: [Title] | Status: [Status] | Note: AI inference temporarily unavailable'.",
        "AF3 (Permission Denied)": "Employee attempts to summarize a ticket owned by another employee &rarr; HTTP 403 Forbidden."
    },
    "Structured 5-point AI summary generated and displayed to technician, accelerating triage comprehension."
) + \
make_uc_table(
    "FR-AI-002",
    "Automatic Multi-Class Ticket Categorization",
    "AI/NLP Inference Engine, Employee",
    "The system shall automatically analyze textual incident descriptions upon ticket creation and categorize the incident into Hardware, Software, Network, or Access Control with confidence scoring.",
    "Ticket submission form contains non-empty description text.",
    [
        "User enters ticket description in submission form.",
        "NLP categorization engine extracts word tokens, removes stop words, and computes TF-IDF vector.",
        "Trained classification model / domain keyword matcher computes class probability distribution.",
        "Category with highest confidence score is selected (e.g., 'Network' with 92% confidence).",
        "Suggested category is automatically populated in category selector for user review.",
        "When ticket is saved, category and confidence score are stored."
    ],
    {
        "AF1 (Low Confidence < 60%)": "Text does not contain recognizable domain indicators &rarr; category defaults to 'General Support' and flagged for manual review by dispatcher."
    },
    "Ticket assigned optimal category, enabling accurate resolver queue routing."
) + \
make_uc_table(
    "FR-AI-003",
    "Solution Recommendation from Knowledge Base",
    "AI/NLP Engine, Support Agent, Employee",
    "The system shall perform semantic similarity matching between newly submitted tickets and published Knowledge Base articles to suggest pre-existing solutions before technician intervention.",
    "Ticket has been classified and published Knowledge Base articles exist.",
    [
        "System receives ticket description and assigned category.",
        "Engine queries Knowledge Base repository filtering by category and keywords.",
        "Top 3 most relevant articles with highest semantic overlap are retrieved.",
        "Suggested articles are displayed in ticket sidebar under 'Recommended Solutions'.",
        "User or technician clicks article preview to view step-by-step resolution instructions."
    ],
    {
        "AF1 (No Relevant Solutions Found)": "No articles exceed 60% similarity threshold &rarr; section displays 'No automated solution found. Support Agent will investigate shortly'."
    },
    "Recommended solution articles displayed, fostering employee self-service and reducing technician workload."
) + """
    <h3>5.4 Knowledge Base Service &mdash; Functional Requirements</h3>
""" + \
make_uc_table(
    "FR-KB-001",
    "Article Creation, Draft Saving & Publishing",
    "Support Agent, Administrator",
    "The system shall allow Support Agents and Administrators to author troubleshooting articles, save incremental drafts, categorize articles, and publish them to the global organization knowledge repository.",
    "User is authenticated with Support Agent or Administrator role.",
    [
        "User navigates to Knowledge Base and clicks 'Create Article'.",
        "User inputs Title, Category, Summary Preview, and Content Sections (heading + body).",
        "User can click 'Save as Draft' (POST /api/articles/draft) to preserve work privately.",
        "When ready, user clicks 'Publish Article' (POST /api/articles).",
        "ArticleService validates fields, creates initial version record (version 1.0), and marks status as PUBLISHED.",
        "Article is indexed for immediate search and confirmation toast appears."
    ],
    {
        "AF1 (Empty Content)": "User attempts to publish article without content &rarr; HTTP 400 'Article content cannot be empty'.",
        "AF2 (Unauthorized Role)": "Employee attempts to publish article &rarr; HTTP 403 Forbidden."
    },
    "Article saved and published to Knowledge Base repository with version 1.0."
) + \
make_uc_table(
    "FR-KB-002",
    "Article Version History & Rollback Tracking",
    "Support Agent, Administrator",
    "The system shall automatically archive an immutable snapshot of an article whenever it is updated, maintain a complete version history, and allow authorized users to restore any previous version.",
    "Target article exists in the database.",
    [
        "Author updates an existing article and clicks 'Save Update' (PUT /api/articles/{id}).",
        "ArticleService copies current state into article_versions table with incremented version number, change summary, and author ID.",
        "Article record is updated with new content and bumped version count.",
        "User navigates to 'Version History' tab and views list of past revisions.",
        "User can click 'Restore Version' (POST /api/articles/{id}/versions/{vId}/restore).",
        "System overwrites live article content with selected historical snapshot and logs rollback event."
    ],
    {
        "AF1 (Version Not Found)": "Specified version ID does not exist &rarr; HTTP 404 Not Found."
    },
    "Historical version snapshot preserved; article safely updated or restored to prior revision."
) + \
make_uc_table(
    "FR-KB-003",
    "Contextual Search & Keyword Indexing",
    "All Users",
    "The system shall provide high-speed full-text search across article titles, keywords, and section contents with real-time category filtering and helpfulness ratings.",
    "Knowledge Base contains published articles.",
    [
        "User enters search terms (e.g. 'Outlook crash', 'display driver') in KB search bar.",
        "Frontend calls GET /api/articles with search query.",
        "Database executes full-text query matching against title, category, and body text.",
        "Matched articles are returned sorted by relevance and helpfulness score.",
        "User clicks article to view full details and can click 'Helpful / Not Helpful' to submit feedback."
    ],
    {
        "AF1 (No Search Matches)": "Search yields no results &rarr; system shows suggestions and option to 'Submit a Support Ticket'."
    },
    "Matching articles displayed with search term highlights and view counter incremented."
) + """
    <h3>5.5 SLA &amp; Operations Service &mdash; Functional Requirements</h3>
""" + \
make_uc_table(
    "FR-SLA-001",
    "Dynamic SLA Deadline Calculation & Breach Warning",
    "System (Automated), IT Operations Manager",
    "The system shall calculate binding response and resolution deadlines upon ticket creation based on priority level, track elapsed time via countdown timers, and display color-coded visual alerts as tickets approach or breach SLA limits.",
    "Ticket is submitted with priority assigned.",
    [
        "Upon ticket creation, system evaluates priority: Critical (4 hours), High (8 hours), Medium (24 hours), Low (48 hours).",
        "System sets sla_deadline timestamp and stores target in database.",
        "Dashboard calculates remaining duration in real-time.",
        "If remaining time is > 25% of SLA window, display Green indicator.",
        "If remaining time is &le; 25% of SLA window, display Amber warning indicator.",
        "If current time exceeds sla_deadline and ticket is unresolved, display Red BREACHED banner and trigger alert flag on Manager dashboard."
    ],
    {
        "AF1 (Ticket Resolved Prior to Deadline)": "Ticket is marked RESOLVED before deadline &rarr; SLA status recorded as 'MET' and timer stops."
    },
    "SLA timers dynamically tracked; managers receive immediate visual notice of at-risk and breached tickets."
) + \
make_uc_table(
    "FR-SLA-002",
    "SLA Escalation & Priority Elevation",
    "IT Operations Manager, Administrator",
    "The system shall allow IT Managers to manually or automatically escalate approaching SLA breaches by elevating ticket priority and reassigning the incident to senior resolver personnel.",
    "Ticket is approaching SLA breach or flagged as critical blocker.",
    [
        "IT Manager reviews SLA monitoring dashboard and identifies an at-risk ticket.",
        "Manager clicks 'Escalate Ticket'.",
        "System prompts for new priority (e.g., High &rarr; Critical) and target senior technician.",
        "Manager submits escalation with notes.",
        "System recalculates SLA target, updates ticket priority, reassigns ticket, and dispatches high-priority notification.",
        "Action is recorded in audit log."
    ],
    {
        "AF1 (Ticket Already Closed)": "Attempt to escalate closed ticket &rarr; HTTP 400 'Cannot escalate closed ticket'."
    },
    "Ticket elevated to higher priority queue with refreshed SLA tracking."
) + """
    <h3>5.6 Admin &amp; Audit Logging Service &mdash; Functional Requirements</h3>
""" + \
make_uc_table(
    "FR-ADM-001",
    "User Approval, Role Assignment & Account Suspension",
    "Administrator",
    "The system shall provide Administrators with a secure console to approve pending staff accounts, alter user roles (Employee, Agent, Manager, Admin), and suspend or reactivate accounts.",
    "User is authenticated with Administrator role.",
    [
        "Administrator accesses Admin Console &rarr; User Management.",
        "Admin reviews list of users with PENDING status.",
        "Admin clicks 'Approve' (POST /api/auth/users/{id}/approve) or 'Reject'.",
        "To modify existing user, Admin selects user and changes role dropdown (PUT /api/auth/users/{id}/role).",
        "To suspend an account, Admin toggles status to SUSPENDED (PUT /api/auth/users/{id}/status).",
        "Database persists changes and invalidates existing active sessions for suspended accounts."
    ],
    {
        "AF1 (Self-Suspension Prevented)": "Admin attempts to suspend their own account &rarr; HTTP 400 'Administrator cannot suspend own account'."
    },
    "User status/role updated; access permissions immediately enforced on next API invocation."
) + \
make_uc_table(
    "FR-ADM-002",
    "Comprehensive Audit Trail Logging",
    "System (Automated), Administrator",
    "The system shall record an immutable audit entry for every significant security and domain mutation, capturing caller username, action type, target entity, client IP address, and timestamp.",
    "A mutating API action (create, update, delete, status change, login) is executed.",
    [
        "Controller or service method completes transactional operation.",
        "AuditLogService extracts caller identity from SecurityContext and client IP from HTTP servlet request.",
        "Service builds AuditLog entity (action='TICKET_STATUS_CHANGED', details='Ticket #1042 moved to RESOLVED', user='aswin').",
        "Audit record is saved to MySQL audit_logs table.",
        "Administrator can view, filter, and search audit logs via Admin Console (GET /api/audit-logs)."
    ],
    {
        "AF1 (Audit Log Storage Error)": "Audit write failure is caught and logged to server file system to prevent rolling back primary business transaction."
    },
    "Audit record permanently stored, guaranteeing end-to-end operational traceability."
) + \
make_uc_table(
    "FR-ADM-003",
    "Real-Time Operational Analytics & Reporting",
    "IT Operations Manager, Administrator",
    "The system shall compute real-time analytical metrics covering total tickets, open queue size, MTTR, SLA compliance rates, priority breakdowns, and category distributions, rendered in interactive charts.",
    "Ticket data exists in database.",
    [
        "User navigates to Analytics Dashboard.",
        "Frontend calls GET /api/tickets/stats.",
        "User Service executes optimized aggregated queries (GROUP BY category, status, priority, resolution time).",
        "System calculates SLA compliance percentage: (SLA Met Tickets / Total Resolved Tickets) * 100.",
        "Aggregated statistics DTO returned to frontend.",
        "Recharts library renders interactive Bar charts, Pie charts, and KPI summary cards with tooltips."
    ],
    {
        "AF1 (Zero Tickets Data)": "System displays zeroed KPI cards and informative message rather than division-by-zero errors."
    },
    "Real-time operational metrics calculated and visually rendered for management decision-making."
) + """
</div>
"""
