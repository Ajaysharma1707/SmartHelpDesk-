# -*- coding: utf-8 -*-
"""
SmartHelpDesk SRS Data - Part 5
Section 6 (AI/ML Module Specification), Section 7 (Non-Functional Requirements),
Section 8 (Database Design)
"""

SECTION_6_HTML = """
<div class="page">
    <div class="section-banner">6. AI / ML MODULE SPECIFICATION</div>
    <p>
        In strict compliance with the Full Stack Java (AI-Integrated) curriculum standards, this section defines the specifications for both the Primary and Secondary AI/ML modules integrated into the SmartHelpDesk platform, covering all 6 phases of the Capstone AI Integration lifecycle.
    </p>
    
    <h3>6.1 AI Module 1 &mdash; (Primary AI Feature): AI-Powered Automated Ticket Summarization</h3>
    <table class="meta-table">
        <tbody>
            <tr>
                <td class="meta-label" style="width: 25%;">Module Name</td>
                <td class="meta-value"><strong>AI-Powered Automated Ticket Summarization &amp; Root Symptom Extractor</strong></td>
            </tr>
            <tr>
                <td class="meta-label">AI Phase</td>
                <td class="meta-value">Phase 1 (Plan) &rarr; Phase 2 (Prototype) &rarr; Phase 3 (Build) &rarr; Phase 4 (Integrate) &rarr; Phase 5 (Deploy) &rarr; Phase 6 (Present)</td>
            </tr>
            <tr>
                <td class="meta-label">Problem AI Solves</td>
                <td class="meta-value">Support technicians spend 20&ndash;35% of their time reading lengthy, unorganized user descriptions to decipher core technical issues. This module uses ultra-fast LLM inference to instantly extract root symptoms, synthesize an objective summary, evaluate business impact, and recommend actionable diagnostic steps in under 2 seconds.</td>
            </tr>
            <tr>
                <td class="meta-label">Input Data</td>
                <td class="meta-value">Structured JSON payload containing ticket title, textual description, status, priority, category, and historical troubleshooting comments submitted in the ticket thread.</td>
            </tr>
            <tr>
                <td class="meta-label">Output / Prediction</td>
                <td class="meta-value">Strictly formatted 5-point structured text block:<br/>
                &bull; <strong>Issue:</strong> Concise statement of problem<br/>
                &bull; <strong>Root symptoms:</strong> Observable technical anomalies (not guessed causes)<br/>
                &bull; <strong>Actions to try:</strong> Actionable steps to diagnose or remediate<br/>
                &bull; <strong>Business impact:</strong> Severity and affected operations<br/>
                &bull; <strong>Current status:</strong> Unaltered operational state</td>
            </tr>
            <tr>
                <td class="meta-label">Algorithm / Model</td>
                <td class="meta-value">Meta LLaMA 3.3 70B Versatile / GPT-OSS 20B hosted on Groq LPU (Language Processing Unit), utilizing zero-shot constrained system prompting with temperature=0.2 for deterministic fidelity.</td>
            </tr>
            <tr>
                <td class="meta-label">Training Dataset</td>
                <td class="meta-value">Pre-trained open-weights foundational model running on Groq Cloud; fine-tuned in-context via few-shot enterprise ITSM prompt engineering based on ITIL incident management patterns.</td>
            </tr>
            <tr>
                <td class="meta-label">Implementation Approach</td>
                <td class="meta-value">[ ] scikit-learn (local training) [ ] TensorFlow/Keras [X] OpenAI-compatible Hosted Inference (Groq Cloud API) [ ] Rule-based engine</td>
            </tr>
            <tr>
                <td class="meta-label">Integration Point</td>
                <td class="meta-value">Spring Boot User Service: <code>POST /api/summarize</code> (port 8082). Internally, <code>OpenAiSummarizeService</code> sends an asynchronous HTTP/2 request to <code>https://api.groq.com/openai/v1/chat/completions</code>.</td>
            </tr>
            <tr>
                <td class="meta-label">Expected Accuracy / Metric</td>
                <td class="meta-value">ROUGE-L similarity score &gt; 0.65 against human-curated expert summaries; zero hallucination tolerance on ticket status or user identities; latency &lt; 2.5s for 95th percentile.</td>
            </tr>
            <tr>
                <td class="meta-label">Fallback if AI Fails</td>
                <td class="meta-value">If Groq API times out (&gt;30s), is unreachable, or encounters quota exhaustion, service catches the exception and returns a deterministic rule-based heuristic summary extracted directly from title and first 150 characters of description with an advisory badge.</td>
            </tr>
            <tr>
                <td class="meta-label">AI Ethical Considerations</td>
                <td class="meta-value">Advisory assistance only &mdash; human support agents retain final authority over ticket updates and diagnostic actions. The system prompt strictly prohibits inferring non-provided personal attributes or guessing medical/financial data. Data minimization ensures sensitive user tokens are masked before dispatch to external API.</td>
            </tr>
            <tr>
                <td class="meta-label">Sprint Target (AI Phase)</td>
                <td class="meta-value">Week 1-2: Prompt engineering &amp; prototype testing | Week 3-4: Groq API client &amp; Spring Boot integration | Week 5: React modal UI integration | Week 6: End-to-end stress testing &amp; fallback validation.</td>
            </tr>
        </tbody>
    </table>
    
    <h3>6.2 AI Module 2 &mdash; (Secondary AI Feature): Intelligent Ticket Categorization &amp; Routing</h3>
    <table class="meta-table">
        <tbody>
            <tr>
                <td class="meta-label" style="width: 25%;">Module Name</td>
                <td class="meta-value"><strong>Intelligent Ticket Categorization &amp; Resolver Routing Engine</strong></td>
            </tr>
            <tr>
                <td class="meta-label">AI Phase</td>
                <td class="meta-value">Phase 1 (Plan) &rarr; Phase 2 (Prototype) &rarr; Phase 3 (Build) &rarr; Phase 4 (Integrate) &rarr; Phase 5 (Deploy) &rarr; Phase 6 (Present)</td>
            </tr>
            <tr>
                <td class="meta-label">Problem AI Solves</td>
                <td class="meta-value">Users frequently misclassify tickets (e.g., labeling a network outage as a software issue), leading to bounced tickets between departments and delayed resolutions. This module automates multi-class text categorization to ensure tickets immediately land in the correct specialist team queue.</td>
            </tr>
            <tr>
                <td class="meta-label">Input Data</td>
                <td class="meta-value">Raw text of ticket title and incident description submitted by employee.</td>
            </tr>
            <tr>
                <td class="meta-label">Output / Prediction</td>
                <td class="meta-value">Predicted primary category (Hardware, Software, Network, Access &amp; Permissions), suggested resolver team, and integer confidence score (0&ndash;100%).</td>
            </tr>
            <tr>
                <td class="meta-label">Algorithm / Model</td>
                <td class="meta-value">TF-IDF (Term Frequency-Inverse Document Frequency) Vectorization combined with Multinomial Naive Bayes / Random Forest Classifier, boosted by regex-based domain token matching.</td>
            </tr>
            <tr>
                <td class="meta-label">Training Dataset</td>
                <td class="meta-value">ITSM Incident Dataset (curated Kaggle IT Helpdesk tickets containing 10,000+ labeled support descriptions across ITIL categories).</td>
            </tr>
            <tr>
                <td class="meta-label">Implementation Approach</td>
                <td class="meta-value">[X] scikit-learn (local training / Python pipeline) [ ] TensorFlow/Keras [ ] OpenAI/HuggingFace API [X] Rule-based booster</td>
            </tr>
            <tr>
                <td class="meta-label">Integration Point</td>
                <td class="meta-value">Integrated as client-side and backend triage utility: <code>classifyText()</code> in React and Spring Boot ticket creation lifecycle on <code>POST /api/tickets</code>.</td>
            </tr>
            <tr>
                <td class="meta-label">Expected Accuracy / Metric</td>
                <td class="meta-value">Classification Accuracy &gt; 88%, Precision &gt; 85%, Recall &gt; 86% across the 4 core IT categories on validation test split.</td>
            </tr>
            <tr>
                <td class="meta-label">Fallback if AI Fails</td>
                <td class="meta-value">If confidence score falls below 60% or text contains ambiguous jargon, category defaults to "General IT Support" and ticket is routed to the central Dispatch Queue for manual assignment.</td>
            </tr>
            <tr>
                <td class="meta-label">AI Ethical Considerations</td>
                <td class="meta-value">Ensures fair routing without technician department bias; algorithms are transparent and rule adjustments can be inspected and updated by IT Operations Managers.</td>
            </tr>
            <tr>
                <td class="meta-label">Sprint Target (AI Phase)</td>
                <td class="meta-value">Week 2-3: Dataset acquisition, text cleaning &amp; model training | Week 4: Pipeline deployment | Week 5: UI auto-suggestion linking | Week 6: Accuracy benchmarking.</td>
            </tr>
        </tbody>
    </table>
</div>
"""

SECTION_7_HTML = """
<div class="page">
    <div class="section-banner">7. NON-FUNCTIONAL REQUIREMENTS</div>
    <p>
        Non-Functional Requirements (NFRs) specify the qualitative benchmarks, performance bounds, operational thresholds, and compliance constraints that the Smart Helpdesk Ticketing Solution must satisfy. Each requirement is defined with an unambiguous identifier and measurable criteria.
    </p>
    
    <table class="data-table">
        <thead>
            <tr>
                <th style="width: 14%;">NFR ID</th>
                <th style="width: 14%;">Category</th>
                <th style="width: 18%;">NFR Name</th>
                <th>Measurable Requirement Specification</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td><strong>NFR-PERF-001</strong></td>
                <td>Performance</td>
                <td>API Response Latency</td>
                <td>All standard REST API endpoints (CRUD on tickets, users, articles) must return responses within <strong>1.5 seconds</strong> under normal load (up to 50 concurrent users) on a standard 100Mbps local network.</td>
            </tr>
            <tr>
                <td><strong>NFR-PERF-002</strong></td>
                <td>Performance</td>
                <td>AI Inference Speed</td>
                <td>AI ticket summarization via the Groq Cloud LPU API must return completed structured output within <strong>3.0 seconds</strong> for 95% of requests. A UI loading spinner must display during execution.</td>
            </tr>
            <tr>
                <td><strong>NFR-PERF-003</strong></td>
                <td>Performance</td>
                <td>Dashboard Load Time</td>
                <td>The React 18 dashboard, including all Recharts SVG charts, ticket tables, and statistics cards, must fully render within <strong>2.5 seconds</strong> on a 4G mobile broadband connection.</td>
            </tr>
            <tr>
                <td><strong>NFR-SEC-001</strong></td>
                <td>Security</td>
                <td>Stateless Authentication</td>
                <td>All private API endpoints must require a cryptographically valid HMAC-SHA256 signed JSON Web Token (JWT) transmitted via HTTP Bearer header. Tokens must expire exactly after <strong>24 hours</strong>.</td>
            </tr>
            <tr>
                <td><strong>NFR-SEC-002</strong></td>
                <td>Security</td>
                <td>Password Cryptography</td>
                <td>All user passwords must be hashed using the adaptive BCrypt algorithm with a minimum cost factor of 10 prior to persistence. Plaintext passwords must never be stored, cached, or emitted to server logs.</td>
            </tr>
            <tr>
                <td><strong>NFR-SEC-003</strong></td>
                <td>Security</td>
                <td>Server-Side Validation</td>
                <td>All inbound inputs must be strictly validated server-side using Spring Validation (JSR-380). SQL injection must be completely mitigated via parameterized Hibernate queries; XSS mitigated by React DOM sanitization.</td>
            </tr>
            <tr>
                <td><strong>NFR-SEC-004</strong></td>
                <td>Security</td>
                <td>Attachment Security</td>
                <td>Uploaded ticket attachments must be restricted to image MIME types (JPEG, PNG, GIF, WebP), strictly capped at <strong>5MB per file</strong>, renamed with random UUIDs, and stored outside the web root.</td>
            </tr>
            <tr>
                <td><strong>NFR-SCAL-001</strong></td>
                <td>Scalability</td>
                <td>Concurrent Capacity</td>
                <td>The microservice backend must support a minimum of <strong>100 concurrent active users</strong> with zero 5xx server errors and linear connection pool scaling via HikariCP (max pool size 5 per service).</td>
            </tr>
            <tr>
                <td><strong>NFR-REL-001</strong></td>
                <td>Reliability</td>
                <td>System Uptime</td>
                <td>The platform must maintain <strong>99.5% operational uptime</strong> during demonstration and production testing windows. Scheduled maintenance windows must not exceed 30 minutes.</td>
            </tr>
            <tr>
                <td><strong>NFR-REL-002</strong></td>
                <td>Reliability</td>
                <td>Graceful Error Handling</td>
                <td>All REST endpoints must return standardized RFC 7807 problem details JSON payloads (status, timestamp, error, message, path). No unhandled Java stack traces may be exposed to the client.</td>
            </tr>
            <tr>
                <td><strong>NFR-USE-001</strong></td>
                <td>Usability</td>
                <td>Mobile Responsiveness</td>
                <td>All React UI screens must be fully responsive across display viewports from <strong>375px</strong> (compact smartphones) to 4K ultra-wide monitors, maintaining full touch usability without horizontal scrolling.</td>
            </tr>
            <tr>
                <td><strong>NFR-USE-002</strong></td>
                <td>Usability</td>
                <td>Accessibility (a11y)</td>
                <td>The user interface must adhere to <strong>WCAG 2.1 Level AA</strong> guidelines, maintaining a color contrast ratio &ge; 4.5:1 for all text elements, keyboard navigation, and descriptive ARIA labels.</td>
            </tr>
            <tr>
                <td><strong>NFR-MAINT-001</strong></td>
                <td>Maintainability</td>
                <td>Layered Architecture</td>
                <td>All Spring Boot microservices must strictly follow the Controller &rarr; Service &rarr; Repository three-tier pattern. Controllers must remain thin, containing no business logic or database queries.</td>
            </tr>
            <tr>
                <td><strong>NFR-MAINT-002</strong></td>
                <td>Maintainability</td>
                <td>OpenAPI Documentation</td>
                <td>All REST controllers must be fully documented using springdoc-openapi, providing an interactive Swagger UI accessible at <code>/swagger-ui.html</code> for every active microservice port.</td>
            </tr>
            <tr>
                <td><strong>NFR-COMP-001</strong></td>
                <td>Compliance</td>
                <td>Data Privacy (DPDPA)</td>
                <td>User data collection and storage must comply with India's <strong>Digital Personal Data Protection Act 2023</strong>. Personal phone numbers and emails must only be accessible to authorized IT staff.</td>
            </tr>
        </tbody>
    </table>
</div>
"""

SECTION_8_HTML = """
<div class="page">
    <div class="section-banner">8. DATABASE DESIGN</div>
    
    <h3>8.1 Entity-Relationship Overview</h3>
    <p>
        The Smart Helpdesk platform uses an ACID-compliant relational database schema hosted on <strong>MySQL 8.0</strong> named <code>microservices_db</code>. While individual microservices maintain domain encapsulation, relational integrity is preserved using foreign keys and strategic indexing for high query throughput.
    </p>
    
    <div class="code-box">
<pre>
+---------------------------------------------------------------------------------------------------+
|                                  ENTITY RELATIONSHIP DIAGRAM                                      |
+---------------------------------------------------------------------------------------------------+

   +-------------------------+                     +-------------------------------+
   |         USERS           | 1                 * |            TICKETS            |
   |-------------------------|---------------------|-------------------------------|
   | PK id (BIGINT)          |  creates / submits  | PK id (BIGINT)                |
   | UK username (VARCHAR)   |                     |    title (VARCHAR)            |
   | UK email (VARCHAR)      |                     |    description (TEXT)         |
   |    password_hash (VAR)  |                     |    status (VARCHAR)           |
   |    role (VARCHAR)       |                     |    priority (VARCHAR)         |
   |    status (VARCHAR)     |                     |    category (VARCHAR)         |
   |    name, phone, dept    |                     | FK user_id (BIGINT)           |
   |    created_at, last_seen|                     | FK assigned_to (BIGINT)       |
   +-------------------------+                     |    created_at, updated_at     |
         | 1                                       |    assigned_at, resolved_at   |
         |                                         +-------------------------------+
         | grants/owns                                    | 1               | 1
         v *                                              |                 |
   +-------------------------+                            |                 |
   |    USER_PERMISSIONS     |                            v *               v *
   |-------------------------|                     +---------------+  +-----------------------------+
   | PK id (BIGINT)          |                     |  ATTACHMENTS  |  |     TICKET_ASSIGNMENTS      |
   | FK user_id (BIGINT)     |                     |---------------|  |-----------------------------|
   |    permission (VARCHAR) |                     | PK id (BIGINT)|  | PK id (BIGINT)              |
   +-------------------------+                     | FK ticket_id  |  | FK ticket_id (BIGINT)       |
                                                   |    file_name  |  | FK assigned_to (BIGINT)     |
         +-------------------+                     |    file_path  |  |    assigned_by (VARCHAR)    |
         |    AUDIT_LOGS     |                     |    file_size  |  |    assigned_at (DATETIME)   |
         |-------------------|                     |    uploaded_by|  |    reassignment_reason (TXT)|
         | PK id (BIGINT)    |                     +---------------+  +-----------------------------+
         |    username (VAR) |
         |    action (VAR)   |                     +-------------------------------+
         |    details (TEXT) |                     |           ARTICLES            |
         |    timestamp (DT) |                     |-------------------------------|
         +-------------------+                     | PK id (BIGINT)                |
                                                   |    title (VARCHAR)            |
                                                   |    category (VARCHAR)         |
                                                   |    preview (TEXT)             |
                                                   |    status (VARCHAR)           |
                                                   |    author (VARCHAR)           |
                                                   |    views, helpful_count (INT) |
                                                   |    created_at, updated_at     |
                                                   +-------------------------------+
                                                                  | 1
                                                                  v *
                                                   +-------------------------------+
                                                   |       ARTICLE_VERSIONS        |
                                                   |-------------------------------|
                                                   | PK id (BIGINT)                |
                                                   | FK article_id (BIGINT)        |
                                                   |    version_number (INT)       |
                                                   |    content_snapshot (LONGTEXT)|
                                                   |    change_summary (VARCHAR)   |
                                                   |    created_at, author (VAR)   |
                                                   +-------------------------------+
</pre>
    </div>
    
    <p><strong>Key Relationships:</strong></p>
    <ul>
        <li><strong>USERS to TICKETS (1:N):</strong> One user creates zero or more tickets as an employee. A ticket is optionally assigned to one support agent user via <code>assigned_to</code>.</li>
        <li><strong>TICKETS to ATTACHMENTS (1:N):</strong> A ticket can have up to 5 uploaded photo attachments stored in <code>ticket_attachments</code>. Deleting a ticket cascades to delete associated attachments.</li>
        <li><strong>TICKETS to TICKET_ASSIGNMENTS (1:N):</strong> Maintains an immutable assignment history every time a ticket is claimed, delegated, or reassigned by an IT manager.</li>
        <li><strong>ARTICLES to ARTICLE_VERSIONS (1:N):</strong> Each published knowledge base article maintains multiple historical version snapshots, allowing one-click comparison and rollbacks.</li>
        <li><strong>USERS to USER_PERMISSIONS (1:N):</strong> Enables fine-grained capability toggles per user beyond the coarse role definition.</li>
        <li><strong>AUDIT_LOGS (Standalone):</strong> Chronological append-only operational log recording actor, action type, IP address, and timestamp.</li>
    </ul>
    
    <h3>8.2 Entity Descriptions</h3>
""" + \
"""
    <div class="entity-title">ENTITY: Users (users table) &mdash; Service: Auth Service</div>
    <table class="data-table">
        <thead><tr><th>Column Name</th><th>Data Type</th><th>Constraints</th><th>Key</th><th>Description</th></tr></thead>
        <tbody>
            <tr><td><code>id</code></td><td>BIGINT</td><td>NOT NULL, AUTO_INCREMENT</td><td>PRIMARY KEY</td><td>Unique internal identifier for user.</td></tr>
            <tr><td><code>username</code></td><td>VARCHAR(50)</td><td>NOT NULL, UNIQUE</td><td>UNIQUE</td><td>Unique alphanumeric username for login.</td></tr>
            <tr><td><code>email</code></td><td>VARCHAR(100)</td><td>NOT NULL, UNIQUE</td><td>UNIQUE</td><td>User's official institutional/company email.</td></tr>
            <tr><td><code>password_hash</code></td><td>VARCHAR(255)</td><td>NOT NULL</td><td>&mdash;</td><td>BCrypt hashed password string.</td></tr>
            <tr><td><code>role</code></td><td>VARCHAR(50)</td><td>NOT NULL, DEFAULT 'ROLE_USER'</td><td>&mdash;</td><td>Primary security role (ROLE_USER, ROLE_AGENT, etc.).</td></tr>
            <tr><td><code>status</code></td><td>VARCHAR(20)</td><td>NOT NULL, DEFAULT 'APPROVED'</td><td>&mdash;</td><td>Account status (APPROVED, PENDING, SUSPENDED).</td></tr>
            <tr><td><code>name</code></td><td>VARCHAR(100)</td><td>NULLABLE</td><td>&mdash;</td><td>Full display name of user.</td></tr>
            <tr><td><code>phone</code></td><td>VARCHAR(20)</td><td>NULLABLE</td><td>&mdash;</td><td>Contact phone number.</td></tr>
            <tr><td><code>department</code></td><td>VARCHAR(100)</td><td>NULLABLE</td><td>&mdash;</td><td>Department code or department name.</td></tr>
            <tr><td><code>created_at</code></td><td>DATETIME</td><td>NOT NULL, DEFAULT CURRENT_TIMESTAMP</td><td>&mdash;</td><td>Account creation timestamp.</td></tr>
            <tr><td><code>last_active</code></td><td>DATETIME</td><td>NULLABLE</td><td>&mdash;</td><td>Heartbeat timestamp indicating last user presence.</td></tr>
            <tr><td><code>last_login</code></td><td>DATETIME</td><td>NULLABLE</td><td>&mdash;</td><td>Timestamp of most recent successful login.</td></tr>
        </tbody>
    </table>

    <div class="entity-title">ENTITY: Tickets (tickets table) &mdash; Service: User &amp; Ticket Service</div>
    <table class="data-table">
        <thead><tr><th>Column Name</th><th>Data Type</th><th>Constraints</th><th>Key</th><th>Description</th></tr></thead>
        <tbody>
            <tr><td><code>id</code></td><td>BIGINT</td><td>NOT NULL, AUTO_INCREMENT</td><td>PRIMARY KEY</td><td>Unique numeric ticket identifier.</td></tr>
            <tr><td><code>title</code></td><td>VARCHAR(150)</td><td>NOT NULL</td><td>&mdash;</td><td>Summary title describing the IT incident.</td></tr>
            <tr><td><code>description</code></td><td>TEXT</td><td>NOT NULL</td><td>&mdash;</td><td>Comprehensive narrative of problem, symptoms, errors.</td></tr>
            <tr><td><code>status</code></td><td>VARCHAR(30)</td><td>NOT NULL, DEFAULT 'OPEN'</td><td>INDEX</td><td>Current state: OPEN, IN_PROGRESS, RESOLVED, CLOSED.</td></tr>
            <tr><td><code>priority</code></td><td>VARCHAR(20)</td><td>NOT NULL, DEFAULT 'MEDIUM'</td><td>&mdash;</td><td>Urgency level: LOW, MEDIUM, HIGH, CRITICAL.</td></tr>
            <tr><td><code>category</code></td><td>VARCHAR(50)</td><td>NULLABLE</td><td>&mdash;</td><td>Domain: Hardware, Network, Software, Access.</td></tr>
            <tr><td><code>user_id</code></td><td>BIGINT</td><td>NULLABLE</td><td>FOREIGN KEY</td><td>ID of employee who created the ticket.</td></tr>
            <tr><td><code>assigned_to</code></td><td>BIGINT</td><td>NULLABLE</td><td>FOREIGN KEY</td><td>ID of Support Agent currently assigned.</td></tr>
            <tr><td><code>agent</code></td><td>VARCHAR(255)</td><td>NULLABLE</td><td>&mdash;</td><td>Denormalized full name of assigned agent.</td></tr>
            <tr><td><code>employee</code></td><td>VARCHAR(255)</td><td>NULLABLE</td><td>&mdash;</td><td>Denormalized username/name of employee.</td></tr>
            <tr><td><code>created_at</code></td><td>DATETIME</td><td>NOT NULL, DEFAULT CURRENT_TIMESTAMP</td><td>&mdash;</td><td>Ticket creation timestamp.</td></tr>
            <tr><td><code>updated_at</code></td><td>DATETIME</td><td>NULLABLE, ON UPDATE CURRENT_TIMESTAMP</td><td>&mdash;</td><td>Last modification timestamp.</td></tr>
            <tr><td><code>assigned_at</code></td><td>DATETIME</td><td>NULLABLE</td><td>&mdash;</td><td>Timestamp when ticket was claimed/assigned.</td></tr>
            <tr><td><code>resolved_at</code></td><td>DATETIME</td><td>NULLABLE</td><td>&mdash;</td><td>Timestamp when ticket status moved to RESOLVED.</td></tr>
        </tbody>
    </table>

    <div class="entity-title">ENTITY: Ticket Assignments (ticket_assignments table) &mdash; Service: User Service</div>
    <table class="data-table">
        <thead><tr><th>Column Name</th><th>Data Type</th><th>Constraints</th><th>Key</th><th>Description</th></tr></thead>
        <tbody>
            <tr><td><code>id</code></td><td>BIGINT</td><td>NOT NULL, AUTO_INCREMENT</td><td>PRIMARY KEY</td><td>Unique assignment record ID.</td></tr>
            <tr><td><code>ticket_id</code></td><td>BIGINT</td><td>NOT NULL</td><td>FOREIGN KEY</td><td>References tickets.id.</td></tr>
            <tr><td><code>assigned_to</code></td><td>BIGINT</td><td>NULLABLE</td><td>FOREIGN KEY</td><td>References users.id of assigned agent.</td></tr>
            <tr><td><code>assignee_name</code></td><td>VARCHAR(100)</td><td>NULLABLE</td><td>&mdash;</td><td>Full name of the assigned technician.</td></tr>
            <tr><td><code>assigned_by</code></td><td>VARCHAR(100)</td><td>NOT NULL</td><td>&mdash;</td><td>Username of agent who claimed or manager who assigned.</td></tr>
            <tr><td><code>assigned_at</code></td><td>DATETIME</td><td>NOT NULL</td><td>&mdash;</td><td>Timestamp when assignment occurred.</td></tr>
            <tr><td><code>reassignment_reason</code></td><td>TEXT</td><td>NULLABLE</td><td>&mdash;</td><td>Explanation if ticket was reassigned from another agent.</td></tr>
        </tbody>
    </table>

    <div class="entity-title">ENTITY: Ticket Attachments (ticket_attachments table) &mdash; Service: User Service</div>
    <table class="data-table">
        <thead><tr><th>Column Name</th><th>Data Type</th><th>Constraints</th><th>Key</th><th>Description</th></tr></thead>
        <tbody>
            <tr><td><code>id</code></td><td>BIGINT</td><td>NOT NULL, AUTO_INCREMENT</td><td>PRIMARY KEY</td><td>Unique attachment identifier.</td></tr>
            <tr><td><code>ticket_id</code></td><td>BIGINT</td><td>NOT NULL</td><td>FOREIGN KEY</td><td>References tickets.id.</td></tr>
            <tr><td><code>file_name</code></td><td>VARCHAR(255)</td><td>NOT NULL</td><td>&mdash;</td><td>Original file name uploaded by user.</td></tr>
            <tr><td><code>file_path</code></td><td>VARCHAR(500)</td><td>NOT NULL</td><td>&mdash;</td><td>Storage path on disk (uploads/ticket-attachments/...).</td></tr>
            <tr><td><code>file_size</code></td><td>BIGINT</td><td>NOT NULL</td><td>&mdash;</td><td>File size in bytes (&le; 5,242,880 bytes).</td></tr>
            <tr><td><code>content_type</code></td><td>VARCHAR(100)</td><td>NOT NULL</td><td>&mdash;</td><td>MIME type (image/png, image/jpeg, etc.).</td></tr>
            <tr><td><code>uploaded_by</code></td><td>VARCHAR(100)</td><td>NOT NULL</td><td>&mdash;</td><td>Username of uploader.</td></tr>
            <tr><td><code>uploaded_at</code></td><td>DATETIME</td><td>NOT NULL, DEFAULT CURRENT_TIMESTAMP</td><td>&mdash;</td><td>Timestamp of upload.</td></tr>
        </tbody>
    </table>

    <div class="entity-title">ENTITY: Knowledge Base Articles (articles table) &mdash; Service: User Service</div>
    <table class="data-table">
        <thead><tr><th>Column Name</th><th>Data Type</th><th>Constraints</th><th>Key</th><th>Description</th></tr></thead>
        <tbody>
            <tr><td><code>id</code></td><td>BIGINT</td><td>NOT NULL, AUTO_INCREMENT</td><td>PRIMARY KEY</td><td>Unique article identifier.</td></tr>
            <tr><td><code>title</code></td><td>VARCHAR(200)</td><td>NOT NULL</td><td>&mdash;</td><td>Article headline / issue title.</td></tr>
            <tr><td><code>category</code></td><td>VARCHAR(50)</td><td>NOT NULL</td><td>&mdash;</td><td>Hardware, Software, Network, Access.</td></tr>
            <tr><td><code>preview</code></td><td>TEXT</td><td>NULLABLE</td><td>&mdash;</td><td>Short summary preview displayed in listings.</td></tr>
            <tr><td><code>content</code></td><td>LONGTEXT</td><td>NOT NULL</td><td>&mdash;</td><td>Full structured solution text / JSON sections.</td></tr>
            <tr><td><code>status</code></td><td>VARCHAR(20)</td><td>NOT NULL, DEFAULT 'PUBLISHED'</td><td>&mdash;</td><td>Status: DRAFT, PUBLISHED, ARCHIVED.</td></tr>
            <tr><td><code>author</code></td><td>VARCHAR(100)</td><td>NOT NULL</td><td>&mdash;</td><td>Username of creating technician.</td></tr>
            <tr><td><code>views</code></td><td>INT</td><td>NOT NULL, DEFAULT 0</td><td>&mdash;</td><td>Total page view counter.</td></tr>
            <tr><td><code>helpful_count</code></td><td>INT</td><td>NOT NULL, DEFAULT 0</td><td>&mdash;</td><td>Positive feedback counter.</td></tr>
            <tr><td><code>created_at</code></td><td>DATETIME</td><td>NOT NULL, DEFAULT CURRENT_TIMESTAMP</td><td>&mdash;</td><td>Article creation timestamp.</td></tr>
        </tbody>
    </table>

    <div class="entity-title">ENTITY: Article Versions (article_versions table) &mdash; Service: User Service</div>
    <table class="data-table">
        <thead><tr><th>Column Name</th><th>Data Type</th><th>Constraints</th><th>Key</th><th>Description</th></tr></thead>
        <tbody>
            <tr><td><code>id</code></td><td>BIGINT</td><td>NOT NULL, AUTO_INCREMENT</td><td>PRIMARY KEY</td><td>Unique version record identifier.</td></tr>
            <tr><td><code>article_id</code></td><td>BIGINT</td><td>NOT NULL</td><td>FOREIGN KEY</td><td>References articles.id.</td></tr>
            <tr><td><code>version_number</code></td><td>INT</td><td>NOT NULL</td><td>&mdash;</td><td>Sequential revision number (1, 2, 3...).</td></tr>
            <tr><td><code>content_snapshot</code></td><td>LONGTEXT</td><td>NOT NULL</td><td>&mdash;</td><td>Complete serialized snapshot of article content.</td></tr>
            <tr><td><code>change_summary</code></td><td>VARCHAR(255)</td><td>NULLABLE</td><td>&mdash;</td><td>Description of changes made in this revision.</td></tr>
            <tr><td><code>author</code></td><td>VARCHAR(100)</td><td>NOT NULL</td><td>&mdash;</td><td>Username who committed this version.</td></tr>
            <tr><td><code>created_at</code></td><td>DATETIME</td><td>NOT NULL, DEFAULT CURRENT_TIMESTAMP</td><td>&mdash;</td><td>Timestamp when version snapshot was saved.</td></tr>
        </tbody>
    </table>

    <div class="entity-title">ENTITY: Audit Logs (audit_logs table) &mdash; Service: User Service</div>
    <table class="data-table">
        <thead><tr><th>Column Name</th><th>Data Type</th><th>Constraints</th><th>Key</th><th>Description</th></tr></thead>
        <tbody>
            <tr><td><code>id</code></td><td>BIGINT</td><td>NOT NULL, AUTO_INCREMENT</td><td>PRIMARY KEY</td><td>Unique audit log record ID.</td></tr>
            <tr><td><code>username</code></td><td>VARCHAR(100)</td><td>NOT NULL</td><td>&mdash;</td><td>Username who triggered the action.</td></tr>
            <tr><td><code>action</code></td><td>VARCHAR(80)</td><td>NOT NULL</td><td>&mdash;</td><td>Action type (LOGIN, TICKET_STATUS, USER_ROLE, etc.).</td></tr>
            <tr><td><code>details</code></td><td>TEXT</td><td>NULLABLE</td><td>&mdash;</td><td>Contextual description of event or mutation.</td></tr>
            <tr><td><code>ip_address</code></td><td>VARCHAR(45)</td><td>NULLABLE</td><td>&mdash;</td><td>Client IPv4 or IPv6 address.</td></tr>
            <tr><td><code>timestamp</code></td><td>DATETIME</td><td>NOT NULL, DEFAULT CURRENT_TIMESTAMP</td><td>&mdash;</td><td>Exact timestamp of event.</td></tr>
        </tbody>
    </table>
</div>
"""
