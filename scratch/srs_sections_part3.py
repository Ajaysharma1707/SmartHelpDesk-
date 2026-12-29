# -*- coding: utf-8 -*-
"""
SmartHelpDesk SRS Data - Part 3
Section 3 (System Architecture), Section 4 (External Interface Requirements)
"""

SECTION_3_HTML = """
<div class="page">
    <div class="section-banner">3. SYSTEM ARCHITECTURE</div>
    
    <h3>3.1 High-Level Architecture Description</h3>
    <p>
        The <strong>Smart Helpdesk Ticketing Solution</strong> employs a modern cloud-native microservices architecture designed for resilience, modular maintainability, and horizontal scalability. The frontend React Single-Page Application (SPA) communicates strictly through a single entry point: the <strong>Spring Cloud API Gateway</strong> running on port 8080. The gateway decrypts inbound TLS traffic, validates JSON Web Tokens (JWT), verifies caller role claims, and transparently routes requests to downstream microservices using dynamic client-side load balancing facilitated by the <strong>Netflix Eureka Service Registry</strong> (port 8761).
    </p>
    <p>
        The service tier comprises decoupled Spring Boot services: the <strong>Auth Service</strong> (port 8081) which handles user credential management, registration gating, and BCrypt-secured token issuance; and the <strong>User &amp; Ticket Service</strong> (port 8082) which manages ticket lifecycles, attachment storage, SLA monitors, Knowledge Base versioning, and technician audit logging. For advanced cognitive intelligence, the User Service incorporates an AI Controller and Service that connects asynchronously to the <strong>Groq Cloud Inference API</strong> via low-latency HTTP/2 REST calls to execute high-speed LLM summarization.
    </p>
    
    <div class="arch-box">
        <div class="arch-layer-title">ARCHITECTURE LAYERS</div>
        <div class="arch-layer">[ PRESENTATION LAYER ] React 18 SPA (Vite, port 5173) &rarr; Axios HTTP Client &rarr; Recharts UI</div>
        <div class="arch-arrow">&darr;</div>
        <div class="arch-layer">[ GATEWAY &amp; ROUTING LAYER ] Spring Cloud Gateway (port 8080) &rarr; JWT Auth Filter &rarr; CORS Handler &rarr; Dynamic Path Rewrite</div>
        <div class="arch-arrow">&darr;</div>
        <div class="arch-layer">[ SERVICE DISCOVERY ] Netflix Eureka Server (port 8761) &rarr; Heartbeat Health Check &rarr; Dynamic Registry</div>
        <div class="arch-arrow">&darr;</div>
        <div class="arch-layer">[ CORE SERVICE LAYER ] Auth Service (8081) | User &amp; Ticket Service (8082) | Groq AI LLM Service (Port 8082 &rarr; Groq Cloud LPU)</div>
        <div class="arch-arrow">&darr;</div>
        <div class="arch-layer">[ PERSISTENCE &amp; STORAGE LAYER ] MySQL 8.0 Relational DB (microservices_db) &bull; Local File System (/uploads/ticket-attachments)</div>
        <div class="arch-arrow">&darr;</div>
        <div class="arch-layer">[ RUNTIME &amp; DEVOPS LAYER ] Docker Containers &bull; Docker Compose &bull; Jenkins CI/CD Pipeline &bull; start-everything.ps1 Orchestrator</div>
    </div>
    
    <h3>3.2 Microservices Breakdown</h3>
    <table class="data-table">
        <thead>
            <tr>
                <th style="width: 5%;">#</th>
                <th style="width: 22%;">Microservice Name</th>
                <th style="width: 10%;">Port</th>
                <th style="width: 18%;">Database / Storage</th>
                <th>Responsibility &amp; Domain Boundary</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>1</td>
                <td><strong>Service Registry</strong> (Eureka)</td>
                <td>8761</td>
                <td>In-Memory Cache</td>
                <td>Maintains live registry of all active microservices instances, provides automated heartbeat monitoring, failover discovery, and client-side load balancing metadata.</td>
            </tr>
            <tr>
                <td>2</td>
                <td><strong>API Gateway Service</strong></td>
                <td>8080</td>
                <td>Stateless</td>
                <td>Single unified ingress entrypoint; enforces global CORS policies, validates Authorization Bearer JWT headers, rewrites URL paths, and forwards requests to downstream services.</td>
            </tr>
            <tr>
                <td>3</td>
                <td><strong>Auth Service</strong></td>
                <td>8081</td>
                <td>MySQL (<code>users</code>)</td>
                <td>User self-registration, BCrypt password hashing, authentication endpoint, JWT token generation, role verification, and admin approval/rejection workflows for pending accounts.</td>
            </tr>
            <tr>
                <td>4</td>
                <td><strong>User &amp; Ticket Service</strong></td>
                <td>8082</td>
                <td>MySQL (<code>tickets</code>, <code>articles</code>, <code>audit_logs</code>, etc.)</td>
                <td>Manages complete ticket lifecycle, attachments, ticket assignments, SLA calculations, Knowledge Base articles with version history, user activity tracking, and presence heartbeats.</td>
            </tr>
            <tr>
                <td>5</td>
                <td><strong>AI Summarization &amp; NLP Engine</strong></td>
                <td>8082 / Groq</td>
                <td>External LPU / Memory</td>
                <td>Integrated within User Service; exposes <code>/api/summarize</code>, calls Groq Cloud API (LLaMA 3.3 70B &amp; GPT-OSS) to produce structured 5-part ticket summaries, and performs NLP categorization.</td>
            </tr>
        </tbody>
    </table>
    
    <h3>3.3 Technology Stack</h3>
    <table class="data-table">
        <thead>
            <tr>
                <th style="width: 20%;">Layer</th>
                <th style="width: 30%;">Technology / Framework</th>
                <th>Purpose in SmartHelpDesk Project</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td><strong>Frontend Framework</strong></td>
                <td>React 18.3 + Vite 5.x</td>
                <td>High-performance Single-Page Application (SPA) with lightning-fast Hot Module Replacement (HMR).</td>
            </tr>
            <tr>
                <td><strong>Frontend UI &amp; Icons</strong></td>
                <td>Vanilla CSS / Lucide React / Sonner</td>
                <td>Responsive custom design system, modern micro-interactions, rich SVG icons, and contextual toast alerts.</td>
            </tr>
            <tr>
                <td><strong>Data Visualization</strong></td>
                <td>Recharts 2.x</td>
                <td>Interactive SVG-based KPI charts, ticket volume trends, SLA compliance pies, and agent performance graphs.</td>
            </tr>
            <tr>
                <td><strong>API Gateway</strong></td>
                <td>Spring Cloud Gateway 2023.0.1</td>
                <td>Reactive, non-blocking API reverse proxy, URL routing, CORS resolution, and request filtering.</td>
            </tr>
            <tr>
                <td><strong>Service Registry</strong></td>
                <td>Netflix Eureka Server</td>
                <td>Dynamic registration and discovery of distributed microservice instances.</td>
            </tr>
            <tr>
                <td><strong>Backend Framework</strong></td>
                <td>Java 17 LTS / Spring Boot 3.2.4</td>
                <td>Enterprise-grade microservices foundation with Spring Data JPA, Spring Web, and Spring Security.</td>
            </tr>
            <tr>
                <td><strong>Security &amp; Auth</strong></td>
                <td>Spring Security + jjwt 0.11.5 + BCrypt</td>
                <td>Stateless authentication, Bearer JWT generation and role validation, salt-based password encryption.</td>
            </tr>
            <tr>
                <td><strong>Relational Database</strong></td>
                <td>MySQL 8.0+ Community Server</td>
                <td>Primary relational persistence engine storing users, tickets, attachments, articles, and audit logs.</td>
            </tr>
            <tr>
                <td><strong>AI / LLM Engine</strong></td>
                <td>Groq Cloud LPU API (LLaMA 3.3 70B / GPT-OSS)</td>
                <td>Sub-second LLM inference delivering zero-shot ticket summarization and root symptom extraction.</td>
            </tr>
            <tr>
                <td><strong>NLP / ML Libraries</strong></td>
                <td>Scikit-learn 1.3+ / Python 3.11 / NLTK</td>
                <td>TF-IDF feature extraction, multi-class text categorization, and resolver team mapping.</td>
            </tr>
            <tr>
                <td><strong>Build Automation</strong></td>
                <td>Apache Maven 3.9+ (Backend) &bull; npm 10+ (Frontend)</td>
                <td>Multi-module dependency resolution, package lifecycle management, and production bundling.</td>
            </tr>
            <tr>
                <td><strong>Containerization</strong></td>
                <td>Docker Engine 24+ &amp; Docker Compose</td>
                <td>Immutable application packaging across isolated network containers.</td>
            </tr>
            <tr>
                <td><strong>Continuous Integration</strong></td>
                <td>Jenkins Automation Server</td>
                <td>Automated webhook-triggered testing, code quality checks, container builds, and deployment.</td>
            </tr>
            <tr>
                <td><strong>Version Control</strong></td>
                <td>Git + GitHub</td>
                <td>Source code tracking, pull request code reviews, issue logging, and tagged release management.</td>
            </tr>
        </tbody>
    </table>
    
    <h3>3.4 Hardware Component Specification</h3>
    <table class="data-table">
        <thead>
            <tr>
                <th>Component</th>
                <th>Model / Spec</th>
                <th>Function</th>
                <th>Est. Cost (&#8377;)</th>
                <th>Interface to Backend</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td><strong>Not Applicable</strong></td>
                <td>&mdash;</td>
                <td>Software-only enterprise web application. No physical IoT or embedded hardware required.</td>
                <td>&#8377;0</td>
                <td>&mdash;</td>
            </tr>
        </tbody>
    </table>
    
    <h3>3.5 Data Flow Description</h3>
    <table class="data-table">
        <thead>
            <tr>
                <th style="width: 8%;">Step</th>
                <th>End-to-End Data Flow Description</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td><strong>1</strong></td>
                <td><strong>User Interaction &amp; Request Dispatch:</strong> The user initiates an action (e.g., ticket submission, status update, AI summarization request) in the React 18 frontend. Axios packages the request payload, attaches the Bearer JWT from <code>localStorage</code>, and dispatches an HTTP request to the Spring Cloud Gateway on port 8080.</td>
            </tr>
            <tr>
                <td><strong>2</strong></td>
                <td><strong>Gateway Authentication &amp; Routing:</strong> The Spring Cloud Gateway intercepts the request. The gateway's security filter validates the JWT's digital signature and expiration. If valid, the gateway extracts the user's role claim, checks path permissions, and forwards the request to the appropriate microservice registered in Netflix Eureka (Auth Service on 8081 or User Service on 8082).</td>
            </tr>
            <tr>
                <td><strong>3</strong></td>
                <td><strong>Service Controller &amp; RBAC Validation:</strong> The target microservice receives the forwarded request. The internal Spring Security filter extracts the user identity and authorities into the <code>SecurityContextHolder</code>. The REST Controller verifies method-level security (e.g., verifying that an Employee owns the ticket or that a Support Agent is assigned).</td>
            </tr>
            <tr>
                <td><strong>4</strong></td>
                <td><strong>Business Logic &amp; NLP Processing:</strong> The Service layer executes business rules. For new tickets, the NLP classification logic parses the ticket title and description to detect key domain tokens, assigns a category (Hardware, Software, Network, Access), computes an SLA deadline based on priority, and maps the ticket to a resolver team.</td>
            </tr>
            <tr>
                <td><strong>5</strong></td>
                <td><strong>AI Engine Invocation (Groq LLM):</strong> If the user triggers AI ticket summarization (via <code>POST /api/summarize</code>), <code>OpenAiSummarizeService</code> compiles a strictly constrained system prompt and user ticket payload. It dispatches a non-blocking HTTPS POST to the Groq Cloud API (<code>https://api.groq.com/openai/v1/chat/completions</code>), streaming or returning a 5-part structured analysis in under 1.5 seconds.</td>
            </tr>
            <tr>
                <td><strong>6</strong></td>
                <td><strong>Database Persistence &amp; File Storage:</strong> The microservice interacts with MySQL 8.0 via Spring Data JPA / Hibernate repositories. Ticket mutations, user profiles, or Knowledge Base articles are committed in transactional boundaries. If file attachments are included, files are verified for size/MIME type, saved to disk under <code>uploads/ticket-attachments/</code>, and file metadata is saved to the database.</td>
            </tr>
            <tr>
                <td><strong>7</strong></td>
                <td><strong>Audit Logging &amp; Presence Update:</strong> The User Activity and Audit Log service records the mutation event in the <code>audit_logs</code> table with caller username, action type, IP address, and timestamp for administrative traceability.</td>
            </tr>
            <tr>
                <td><strong>8</strong></td>
                <td><strong>Response Delivery &amp; UI Re-rendering:</strong> The microservice serializes the updated domain entity into a clean JSON DTO and returns an HTTP 200/201 response through the Gateway back to React. The React component state updates, triggers a Sonner success toast, and dynamically updates the dashboard and ticket tables.</td>
            </tr>
        </tbody>
    </table>
</div>
"""

SECTION_4_HTML = """
<div class="page">
    <div class="section-banner">4. EXTERNAL INTERFACE REQUIREMENTS</div>
    
    <h3>4.1 User Interfaces</h3>
    <table class="data-table">
        <thead>
            <tr>
                <th style="width: 5%;">#</th>
                <th style="width: 25%;">Screen / Page</th>
                <th style="width: 18%;">User Role</th>
                <th>Description &amp; Key Interface Elements</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>1</td>
                <td><strong>Landing Page / Welcome Portal</strong></td>
                <td>Public / All users</td>
                <td>Modern hero section introducing SmartHelpDesk, platform highlights (AI triaging, SLA tracking, KB search), call-to-action buttons for Sign In and Account Registration.</td>
            </tr>
            <tr>
                <td>2</td>
                <td><strong>Login Screen</strong></td>
                <td>All registered users</td>
                <td>Role selection tabs (Employee, Support Agent, IT Manager, Administrator), email and password input fields, password visibility toggle, error alert displays, and JWT token acquisition.</td>
            </tr>
            <tr>
                <td>3</td>
                <td><strong>User Registration Screen</strong></td>
                <td>Public / New users</td>
                <td>Registration form capturing Full Name, Official Email, Department, Phone Number, Requested Role, and Password with real-time field validation and confirmation dialog.</td>
            </tr>
            <tr>
                <td>4</td>
                <td><strong>Pending Users Approval Screen</strong></td>
                <td>Administrator</td>
                <td>Dedicated table displaying newly registered staff/agent accounts awaiting verification; includes one-click "Approve" and "Reject" buttons with reason prompt.</td>
            </tr>
            <tr>
                <td>5</td>
                <td><strong>Employee Dashboard</strong></td>
                <td>Employee</td>
                <td>Personalized home showing active ticket count, resolved tickets, recent activity timeline, "New Ticket" primary action button, and Knowledge Base quick-search bar.</td>
            </tr>
            <tr>
                <td>6</td>
                <td><strong>Support Agent Workspace</strong></td>
                <td>Support Agent</td>
                <td>Multi-tab workspace displaying "Assigned to Me", "Unassigned Queue", and "Resolved"; shows ticket cards with priority pills, SLA timers, and one-click self-assignment buttons.</td>
            </tr>
            <tr>
                <td>7</td>
                <td><strong>IT Operations Manager Dashboard</strong></td>
                <td>IT Operations Manager</td>
                <td>High-level operational queue showing all enterprise tickets, team workload distribution, SLA breach warnings, technician reassignment dropdowns, and batch status filters.</td>
            </tr>
            <tr>
                <td>8</td>
                <td><strong>Administrator Control Center</strong></td>
                <td>Administrator</td>
                <td>System administration overview showing total user count, microservices health, audit log summary, department management, and quick navigation to security settings.</td>
            </tr>
            <tr>
                <td>9</td>
                <td><strong>Ticket Submission Screen</strong></td>
                <td>Employee / All users</td>
                <td>Modal/form with fields for Title, Detailed Description, Category dropdown, Priority selection, and drag-and-drop attachment upload (max 5 photos, 5MB each) with instant preview.</td>
            </tr>
            <tr>
                <td>10</td>
                <td><strong>Ticket Detail &amp; Management View</strong></td>
                <td>All authorized roles</td>
                <td>Comprehensive view showing full ticket thread, status dropdown, assignee avatar, SLA countdown clock, uploaded attachments gallery with full-screen zoom, and activity log.</td>
            </tr>
            <tr>
                <td>11</td>
                <td><strong>AI Ticket Summarizer Modal</strong></td>
                <td>Support Agent, Manager, Admin, Ticket Owner</td>
                <td>Interactive popup triggered by "Summarize with AI"; displays real-time Groq LLM analysis structured into Issue, Root symptoms, Actions to try, Business impact, and Status.</td>
            </tr>
            <tr>
                <td>12</td>
                <td><strong>Knowledge Base Portal</strong></td>
                <td>All users</td>
                <td>Searchable technical repository with category filters (Hardware, Network, Software, Access), search query highlighting, helpful vote counters, and article viewer.</td>
            </tr>
            <tr>
                <td>13</td>
                <td><strong>Article Editor &amp; Version History</strong></td>
                <td>Support Agent, Admin</td>
                <td>Rich markdown/text editor supporting article creation, draft saving, publishing, side-by-side version comparison, and one-click restoration of previous revisions.</td>
            </tr>
            <tr>
                <td>14</td>
                <td><strong>SLA Monitoring &amp; Analytics View</strong></td>
                <td>IT Manager, Admin</td>
                <td>Interactive Recharts data visualizations depicting ticket resolution velocity, MTTR by category, SLA breach percentages, priority distributions, and daily ticket trends.</td>
            </tr>
            <tr>
                <td>15</td>
                <td><strong>User Management &amp; RBAC Screen</strong></td>
                <td>Administrator</td>
                <td>Paginated table of all organizational users, role change selectors, account activation/suspension toggles, and granular permission checkboxes.</td>
            </tr>
            <tr>
                <td>16</td>
                <td><strong>Audit Log &amp; Security Trail View</strong></td>
                <td>Administrator</td>
                <td>Chronological audit log showing user logins, ticket status transitions, reassignments, permission changes, IP addresses, and exact timestamps with export controls.</td>
            </tr>
        </tbody>
    </table>
    
    <h3>4.2 Hardware Interfaces</h3>
    <p>Not Applicable &mdash; The system does not interface with physical hardware, sensors, or robotics.</p>
    
    <h3>4.3 Software Interfaces &mdash; Third-Party APIs</h3>
    <table class="data-table">
        <thead>
            <tr>
                <th style="width: 25%;">API / Service</th>
                <th style="width: 20%;">Provider</th>
                <th style="width: 20%;">Authentication Method</th>
                <th>Purpose in This Project</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td><strong>Groq Cloud API</strong> (<code>/openai/v1/chat/completions</code>)</td>
                <td>Groq Inc.</td>
                <td>API Key (HTTP Bearer header)</td>
                <td>Executes sub-second Generative AI inference using LLaMA 3.3 70B &amp; GPT-OSS models for ticket summarization, root symptom extraction, and troubleshooting suggestions.</td>
            </tr>
            <tr>
                <td><strong>Netflix Eureka REST API</strong> (<code>/eureka/apps</code>)</td>
                <td>Spring Cloud Netflix</td>
                <td>None (Intra-cluster HTTP)</td>
                <td>Enables microservices to register instance IPs and discover endpoint locations dynamically without static hardcoding.</td>
            </tr>
            <tr>
                <td><strong>MySQL Connector/J</strong></td>
                <td>Oracle / MySQL AB</td>
                <td>Database credentials (username / password via JDBC pool)</td>
                <td>High-throughput JDBC connection pooling via HikariCP for relational ACID transactions and Hibernate ORM persistence.</td>
            </tr>
            <tr>
                <td><strong>Spring Boot Actuator</strong> (<code>/actuator/health</code>)</td>
                <td>Spring Framework</td>
                <td>Role-based JWT / Whitelisted localhost</td>
                <td>Exposes real-time microservice health, liveness, readiness probes, and JVM metric telemetry for monitoring.</td>
            </tr>
        </tbody>
    </table>
    
    <h3>4.4 Communication Interfaces</h3>
    <ul>
        <li><strong>REST over HTTPS (TLS 1.3):</strong> All client-to-gateway and service-to-service communication occurs over standard HTTP REST APIs encrypted using TLS 1.3 with JSON data payloads.</li>
        <li><strong>Stateless JWT Bearer Tokens:</strong> API authorization is transmitted via the standard HTTP <code>Authorization: Bearer &lt;token&gt;</code> header on all authenticated endpoints.</li>
        <li><strong>Multipart / Form-Data:</strong> Binary file attachments (photos, screenshots) are transferred using standard RFC 7578 multipart/form-data encoding with server-side MIME verification.</li>
        <li><strong>WebSocket / STOMP:</strong> Optional real-time socket channel for instant push updates of ticket queue notifications and SLA alerts without browser polling.</li>
    </ul>
</div>
"""
