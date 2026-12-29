# -*- coding: utf-8 -*-
"""
SmartHelpDesk SRS Data - Part 2
SRS Cover Table, Revision History, Section 1 (Introduction), Section 2 (Overall Description)
"""

SRS_COVER_TABLE_HTML = """
<div class="page">
    <div class="header-band">
        <h1 class="srs-header-title">SYSTEM REQUIREMENTS SPECIFICATION</h1>
        <div class="srs-header-sub">Full Stack Java (AI-Integrated) Training Programme</div>
    </div>
    
    <table class="meta-table">
        <tbody>
            <tr>
                <td class="meta-label">Project Title</td>
                <td class="meta-value"><strong>Smart Helpdesk Ticketing Solution for IT Services</strong></td>
            </tr>
            <tr>
                <td class="meta-label">SIH Problem Statement ID</td>
                <td class="meta-value"><strong>SIH25 FSJ28-INTERN-072</strong></td>
            </tr>
            <tr>
                <td class="meta-label">Ministry / Organisation</td>
                <td class="meta-value">Ministry of Electronics and Information Technology (MeitY) / Defence &amp; Security Support</td>
            </tr>
            <tr>
                <td class="meta-label">Domain Category</td>
                <td class="meta-value">Defence &amp; Security / Enterprise IT Infrastructure</td>
            </tr>
            <tr>
                <td class="meta-label">Team Name</td>
                <td class="meta-value"><strong>Team Dracarys</strong></td>
            </tr>
            <tr>
                <td class="meta-label">Team Members</td>
                <td class="meta-value">
                    1. Ajay Sharma S (717824I204)<br/>
                    2. Aswin R A (717824I208)<br/>
                    3. Bhuvaneswaran U (717824I212)
                </td>
            </tr>
            <tr>
                <td class="meta-label">Institution</td>
                <td class="meta-value">KARPAGAM COLLEGE OF ENGINEERING, COIMBATORE</td>
            </tr>
            <tr>
                <td class="meta-label">Project Type</td>
                <td class="meta-value">[&#10003;] Software only</td>
            </tr>
            <tr>
                <td class="meta-label">Version</td>
                <td class="meta-value">v2.0</td>
            </tr>
            <tr>
                <td class="meta-label">Date</td>
                <td class="meta-value">13 August 2026</td>
            </tr>
            <tr>
                <td class="meta-label">Faculty Mentor</td>
                <td class="meta-value">Dr. Arul Antran Vijay S / Dr. Jothi Prakash V / Mr. Jegathesh P / Mr. Navaneetha Krishnan M / Dr. Castro S.</td>
            </tr>
        </tbody>
    </table>
    
    <div class="note-box">
        <strong>Academic Note:</strong> This SRS document has been prepared in accordance with the IEEE Std 830-1998 standard as part of the Full Stack Java (AI-Integrated) Training Programme. It consolidates architectural design, functional specifications, Groq AI LLM integration parameters, database models, and deployment configurations for evaluation at the Internal Review (Day 22) and Industry Mentor Review.
    </div>
</div>
"""

REVISION_HISTORY_HTML = """
<div class="page">
    <div class="section-banner">DOCUMENT REVISION HISTORY</div>
    
    <table class="data-table">
        <thead>
            <tr>
                <th style="width: 12%;">Version</th>
                <th style="width: 18%;">Date</th>
                <th style="width: 20%;">Author</th>
                <th>Description of Changes</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td><strong>v1.0</strong></td>
                <td>13-Aug-2026</td>
                <td>Team Dracarys</td>
                <td>Initial draft &mdash; SRS skeleton completed, domain model and core requirements established.</td>
            </tr>
            <tr>
                <td><strong>v1.1</strong></td>
                <td>20-Aug-2026</td>
                <td>Team Dracarys</td>
                <td>Refined microservices decomposition (Eureka, Spring Cloud Gateway, Auth Service, User Service), relational schema updates, and REST endpoint contracts.</td>
            </tr>
            <tr>
                <td><strong>v2.0</strong></td>
                <td>28-Aug-2026</td>
                <td>Team Dracarys</td>
                <td>Post Internal Review &mdash; Fully updated with Groq LLM integration (LLaMA 3.3 70B zero-shot summarization), knowledge base versioning, ticket attachment constraints, granular RBAC matrices, audit logging, complete sample codes, and UI specifications matching institutional guidelines.</td>
            </tr>
        </tbody>
    </table>
</div>
"""

SECTION_1_HTML = """
<div class="page">
    <div class="section-banner">1. INTRODUCTION</div>
    
    <h3>1.1 Purpose</h3>
    <p>
        This System Requirements Specification (SRS) document defines the complete functional, non-functional, interface, and architectural requirements for the <strong>Smart Helpdesk Ticketing Solution for IT Services</strong>, developed under Smart India Hackathon 2025 Problem Statement <strong>SIH25 FSJ28-INTERN-072</strong>. Prepared in strict accordance with <strong>IEEE Std 830-1998</strong> (Recommended Practice for Software Requirements Specifications), this document serves as the formal technical contract and specification baseline among development team members (Ajay Sharma S, Aswin R A, Bhuvaneswaran U), academic mentors, technical evaluators, and industry reviewers. It details the complete system scope, component interaction patterns, AI/ML inference pipelines, security controls, and operational parameters.
    </p>
    
    <h3>1.2 Scope</h3>
    <p><strong>System Name:</strong> Smart Helpdesk Ticketing Solution for IT Services (SmartHelpDesk)</p>
    
    <p><strong>What the system does:</strong></p>
    <ul>
        <li>Provides a unified, responsive multi-role web portal for employees to report IT incidents and track resolution progress in real time.</li>
        <li>Integrates Groq-accelerated Generative AI (LLaMA 3.3 70B &amp; GPT-OSS) to automatically extract root symptoms, synthesize concise summaries, assess business impact, and suggest actionable troubleshooting steps directly on ticket dashboards.</li>
        <li>Executes intelligent NLP-based multi-class categorization (Hardware, Software, Network, Access Control) and automatically assigns incoming tickets to dedicated resolver teams.</li>
        <li>Implements automated Service Level Agreement (SLA) calculations with priority-weighted countdown clocks, dynamic threshold tracking, and proactive breach alerts.</li>
        <li>Maintains an enterprise Knowledge Base article system supporting rich text authoring, draft/publish lifecycle states, full version history tracking, and one-click version rollbacks.</li>
        <li>Supports multi-file photo and screenshot attachments (up to 5 images per ticket, 5MB each) stored securely with MIME verification.</li>
        <li>Enforces granular Role-Based Access Control (RBAC) across 4 distinct roles (Employee, Support Agent, IT Operations Manager, Administrator) with user registration approval gates.</li>
        <li>Delivers real-time operational analytics, presence heartbeats, technician productivity KPIs, and comprehensive audit logs.</li>
    </ul>
    
    <p><strong>What the system does NOT do (out of scope):</strong></p>
    <ul>
        <li>Will not process commercial financial payments or hardware billing transactions.</li>
        <li>Native iOS and Android binary mobile applications are out of scope; mobile access is fully supported via responsive HTML5/CSS3 web design.</li>
        <li>Will not directly control physical data center hardware or IoT environmental sensors (operates strictly as a software service desk layer).</li>
        <li>Does not perform automated destructive device remediations (e.g., automated BIOS flashing or OS reinstallation over network without technician authorization).</li>
        <li>Cross-organizational federated multi-tenancy across separate enterprises is out of scope; system is tailored for an enterprise intranet or sovereign defense/public-sector installation.</li>
    </ul>
    
    <h3>1.3 Definitions, Acronyms &amp; Abbreviations</h3>
    <table class="data-table">
        <thead>
            <tr>
                <th style="width: 25%;">Term / Acronym</th>
                <th>Definition</th>
            </tr>
        </thead>
        <tbody>
            <tr><td><strong>SRS</strong></td><td>System Requirements Specification &mdash; this IEEE 830-1998 compliant document.</td></tr>
            <tr><td><strong>SIH</strong></td><td>Smart India Hackathon 2025 nationwide innovation initiative.</td></tr>
            <tr><td><strong>API</strong></td><td>Application Programming Interface &mdash; HTTP REST interface for system communication.</td></tr>
            <tr><td><strong>REST</strong></td><td>Representational State Transfer &mdash; architectural style for networked web services.</td></tr>
            <tr><td><strong>JWT</strong></td><td>JSON Web Token &mdash; cryptographically signed token for stateless authentication and RBAC.</td></tr>
            <tr><td><strong>ML / AI</strong></td><td>Machine Learning / Artificial Intelligence &mdash; algorithmic computational intelligence.</td></tr>
            <tr><td><strong>NLP</strong></td><td>Natural Language Processing &mdash; text parsing, tokenization, and linguistic classification.</td></tr>
            <tr><td><strong>LLM</strong></td><td>Large Language Model &mdash; deep neural network for natural language understanding and generation.</td></tr>
            <tr><td><strong>Groq LPU</strong></td><td>Language Processing Unit &mdash; ultra-high speed inference engine powering real-time AI summaries.</td></tr>
            <tr><td><strong>CRUD</strong></td><td>Create, Read, Update, Delete &mdash; fundamental database storage operations.</td></tr>
            <tr><td><strong>CI/CD</strong></td><td>Continuous Integration / Continuous Deployment &mdash; automated build, test, and delivery pipeline.</td></tr>
            <tr><td><strong>FR / NFR</strong></td><td>Functional Requirement / Non-Functional Requirement.</td></tr>
            <tr><td><strong>UC</strong></td><td>Use Case &mdash; structured behavioral scenario between actor and software.</td></tr>
            <tr><td><strong>ER</strong></td><td>Entity-Relationship &mdash; conceptual and logical database structural design.</td></tr>
            <tr><td><strong>SLA</strong></td><td>Service Level Agreement &mdash; contractual response and resolution time targets based on priority.</td></tr>
            <tr><td><strong>MTTR</strong></td><td>Mean Time to Resolution &mdash; average duration required to resolve an IT ticket.</td></tr>
            <tr><td><strong>RBAC</strong></td><td>Role-Based Access Control &mdash; authorization model restricting privileges based on user role.</td></tr>
            <tr><td><strong>Eureka</strong></td><td>Netflix Eureka &mdash; cloud-native service registry and dynamic discovery server.</td></tr>
            <tr><td><strong>Spring Cloud Gateway</strong></td><td>Non-blocking API reverse proxy handling unified routing, SSL termination, and CORS.</td></tr>
            <tr><td><strong>JPA / Hibernate</strong></td><td>Java Persistence API &mdash; object-relational mapping standard for relational persistence.</td></tr>
            <tr><td><strong>BCrypt</strong></td><td>Adaptive cryptographic hash function used for salt-protected user password hashing.</td></tr>
            <tr><td><strong>DPDPA 2023</strong></td><td>Digital Personal Data Protection Act 2023 &mdash; Government of India data privacy statute.</td></tr>
            <tr><td><strong>ITIL</strong></td><td>Information Technology Infrastructure Library &mdash; industry standard ITSM best practices.</td></tr>
            <tr><td><strong>Audit Trail</strong></td><td>Tamper-evident chronological log recording critical system mutations and security events.</td></tr>
        </tbody>
    </table>
    
    <h3>1.4 References</h3>
    <ul>
        <li>IEEE Std 830-1998: IEEE Recommended Practice for Software Requirements Specifications.</li>
        <li>Smart India Hackathon 2025 Problem Statement &mdash; SIH25 FSJ28-INTERN-072: Smart Helpdesk Ticketing Solution for IT Services.</li>
        <li>Spring Boot 3.2.x Documentation &amp; Reference Guide: <a href="https://docs.spring.io/spring-boot/">https://docs.spring.io/spring-boot/</a></li>
        <li>Spring Cloud Gateway 2023.0.x Reference Guide: <a href="https://docs.spring.io/spring-cloud-gateway/reference/">https://docs.spring.io/spring-cloud-gateway/reference/</a></li>
        <li>React 18 Documentation: <a href="https://react.dev/">https://react.dev/</a></li>
        <li>ITIL v4 Service Management Best Practice Framework &mdash; AXELOS: <a href="https://www.axelos.com/best-practice-solutions/itil">https://www.axelos.com/best-practice-solutions/itil</a></li>
        <li>ISO/IEC 20000-1:2018 Information Technology &mdash; Service Management System Requirements: <a href="https://www.iso.org/standard/70636.html">https://www.iso.org/standard/70636.html</a></li>
        <li>OWASP Application Security Verification Standard (ASVS 4.0): <a href="https://owasp.org/www-project-application-security-verification-standard/">https://owasp.org/www-project-application-security-verification-standard/</a></li>
        <li>Groq Cloud API Documentation &amp; LPU Inference Reference: <a href="https://console.groq.com/docs">https://console.groq.com/docs</a></li>
        <li>Digital Personal Data Protection Act (DPDPA) 2023, Ministry of Law and Justice, Government of India.</li>
    </ul>
    
    <h3>1.5 Document Overview</h3>
    <p>
        The remainder of this SRS is structured as follows: <strong>Section 2</strong> presents an overall product perspective, user personas, operating constraints, and system dependencies. <strong>Section 3</strong> establishes the system architecture, microservices topology, technology stack, and end-to-end data flows. <strong>Section 4</strong> details external interfaces covering UI screens, hardware, third-party APIs, and communication protocols. <strong>Section 5</strong> specifies complete functional requirements grouped by microservice in formal use-case format. <strong>Section 6</strong> defines comprehensive AI/ML specifications for ticket summarization and intelligent classification. <strong>Section 7</strong> covers measurable non-functional requirements. <strong>Section 8</strong> delivers database schemas and entity relationships. <strong>Section 9</strong> provides complete REST API design tables. <strong>Section 10</strong> covers DevOps and CI/CD pipelines. <strong>Sections 11 &ndash; 13</strong> present the project timeline, team ownership matrix, and risk register. <strong>Section 14</strong> contains the appendix, followed by representative sample codes and sample output screens.
    </p>
</div>
"""

SECTION_2_HTML = """
<div class="page">
    <div class="section-banner">2. OVERALL DESCRIPTION</div>
    
    <h3>2.1 Product Perspective</h3>
    <p>
        The <strong>Smart Helpdesk Ticketing Solution for IT Services</strong> is a modern, distributed, web-native enterprise service desk application engineered to modernize IT incident handling across medium-to-large institutions, defense establishments, and corporate departments. In traditional operations, IT support relies on ad-hoc phone calls, unformatted emails, and disparate spreadsheets. Such decentralized mechanisms lack accountability, make SLA adherence unmeasurable, and provide no contextual guidance to technicians resolving intricate technical tickets.
    </p>
    <p>
        SmartHelpDesk establishes an intelligent coordination, automation, and analytics layer across the organization's existing IT infrastructure. Operating as an autonomous software solution, it interfaces seamlessly with existing enterprise identity providers (Active Directory, LDAP, OAuth2/SAML) without necessitating disruptive overhauls to existing network equipment. Employees access a responsive portal to submit tickets, upload diagnostic screenshots, and monitor live status. For support agents and managers, the platform provides AI-driven instant root-symptom extraction via Groq LLMs, auto-categorization into appropriate resolver teams, dynamic SLA countdown tracking, and a verified knowledge base of known resolutions. Administrators receive real-time operational oversight through KPI dashboards, audit logging, and role governance.
    </p>
    
    <h3>2.2 Product Functions &mdash; Feature Summary</h3>
    <table class="data-table">
        <thead>
            <tr>
                <th style="width: 6%;">#</th>
                <th style="width: 28%;">Feature Name</th>
                <th>Description</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>1</td>
                <td><strong>User Registration &amp; Account Approval</strong></td>
                <td>Self-service user registration with department allocation. Support Agent, IT Manager, and Admin roles are held in a PENDING state until approved by an active Administrator.</td>
            </tr>
            <tr>
                <td>2</td>
                <td><strong>JWT Authentication &amp; RBAC</strong></td>
                <td>Stateless authentication issuing 24-hour Bearer JWTs containing identity and role claims, enforcing granular authorization on every API request.</td>
            </tr>
            <tr>
                <td>3</td>
                <td><strong>Ticket Creation &amp; Attachment Management</strong></td>
                <td>Intuitive incident submission supporting title, description, priority, category selection, and multi-file image attachments (up to 5 photos, 5MB each).</td>
            </tr>
            <tr>
                <td>4</td>
                <td><strong>AI-Powered Automated Ticket Summarization</strong></td>
                <td>Integrates Groq-hosted LLMs (LLaMA 3.3 70B &amp; GPT-OSS) to produce structured 5-point summaries: Issue, Root symptoms, Actions to try, Business impact, and Current status.</td>
            </tr>
            <tr>
                <td>5</td>
                <td><strong>Intelligent Multi-Class Ticket Categorization</strong></td>
                <td>Automated text processing engine that classifies tickets into Hardware, Network, Software, or Access categories with associated confidence metrics.</td>
            </tr>
            <tr>
                <td>6</td>
                <td><strong>Automated Resolver Team Routing</strong></td>
                <td>Directs incoming incidents to designated specialist queues (Hardware Team, Network Ops, Software Team, Access Control) based on category classification.</td>
            </tr>
            <tr>
                <td>7</td>
                <td><strong>SLA Countdown Monitoring &amp; Alerts</strong></td>
                <td>Calculates dynamic response and resolution deadlines based on ticket priority (Critical: 4h, High: 8h, Medium: 24h, Low: 48h) with visual SLA breach warnings.</td>
            </tr>
            <tr>
                <td>8</td>
                <td><strong>Ticket Lifecycle &amp; Assignment Governance</strong></td>
                <td>Supports comprehensive status transitions (Open &rarr; In Progress &rarr; Resolved &rarr; Closed &rarr; Awaiting Response), technician self-assignment, and manager reassignment.</td>
            </tr>
            <tr>
                <td>9</td>
                <td><strong>Knowledge Base &amp; Version History</strong></td>
                <td>Technical solution repository featuring draft saving, publishing, article search, contextual tag filtering, full version history diffs, and instant version restoration.</td>
            </tr>
            <tr>
                <td>10</td>
                <td><strong>Technician Presence &amp; Audit Logging</strong></td>
                <td>Heartbeat mechanism tracking real-time user online/offline presence and immutable audit logs detailing ticket status alterations and administrative actions.</td>
            </tr>
            <tr>
                <td>11</td>
                <td><strong>Interactive KPI &amp; Analytics Dashboards</strong></td>
                <td>Executive Recharts dashboards showing ticket volume trends, category distributions, priority breakdowns, SLA compliance ratios, and agent resolution metrics.</td>
            </tr>
            <tr>
                <td>12</td>
                <td><strong>Admin Governance &amp; Permission Customization</strong></td>
                <td>Administrative console enabling user activation/deactivation, role reassignments, pending user verification, and fine-grained permission toggles.</td>
            </tr>
        </tbody>
    </table>
    
    <h3>2.3 User Classes and Characteristics</h3>
    <table class="data-table">
        <thead>
            <tr>
                <th style="width: 18%;">User Role</th>
                <th style="width: 25%;">Description</th>
                <th style="width: 12%;">Technical Expertise</th>
                <th style="width: 30%;">Primary Actions</th>
                <th style="width: 15%;">Access Level</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td><strong>Employee</strong> (End User)</td>
                <td>Corporate staff, faculty, or officers reporting workplace IT issues and service requests.</td>
                <td>Low</td>
                <td>Create tickets, upload attachments, track ticket status, view AI summary, search Knowledge Base, confirm ticket closure.</td>
                <td>Read + Submit (Self-owned data only)</td>
            </tr>
            <tr>
                <td><strong>Support Agent</strong> (Resolver)</td>
                <td>Technical IT support personnel assigned to diagnose, troubleshoot, and resolve incidents.</td>
                <td>Medium &ndash; High</td>
                <td>View assigned ticket queues, update status, generate AI summaries, access &amp; publish KB articles, communicate with users, resolve tickets.</td>
                <td>Read + Write (Assigned domain data)</td>
            </tr>
            <tr>
                <td><strong>IT Operations Manager</strong></td>
                <td>Supervisors overseeing service desk operations, SLA compliance, and support workload distribution.</td>
                <td>High</td>
                <td>Monitor all ticket queues, reassign tickets across technicians, review SLA breach warnings, examine agent productivity KPIs, export reports.</td>
                <td>Elevated Operations (Queue &amp; SLA Admin)</td>
            </tr>
            <tr>
                <td><strong>Administrator</strong> (System Admin)</td>
                <td>System and security administrators managing the helpdesk infrastructure, user accounts, and security.</td>
                <td>High</td>
                <td>Approve pending user accounts, activate/suspend users, grant/revoke permissions, inspect audit logs, configure categories and SLA policies.</td>
                <td>Full System Administrator</td>
            </tr>
            <tr>
                <td><strong>AI / NLP Inference Engine</strong></td>
                <td>Automated Groq/Python cloud inference service performing summarization and NLP classification.</td>
                <td>Automated System</td>
                <td>Ingests ticket text payloads, generates structured 5-part summaries, computes classification confidence scores, returns JSON predictions.</td>
                <td>Internal System / Service-to-Service Only</td>
            </tr>
        </tbody>
    </table>
    
    <h3>2.4 Operating Environment</h3>
    <table class="data-table">
        <thead>
            <tr>
                <th style="width: 25%;">Layer / Component</th>
                <th>Specification / Environment Details</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td><strong>Server / Cloud</strong></td>
                <td>Docker containers deployed on AWS EC2 (t3.xlarge recommended) / local developer workstation.</td>
            </tr>
            <tr>
                <td><strong>Operating System</strong></td>
                <td>Ubuntu Linux 22.04 LTS (Production/Staging Server) / Windows 10/11 or macOS (Developer Machines).</td>
            </tr>
            <tr>
                <td><strong>Backend Runtime</strong></td>
                <td>Java Development Kit (JDK) 17 LTS / Spring Boot 3.2.4 / Spring Cloud 2023.0.1.</td>
            </tr>
            <tr>
                <td><strong>Frontend Runtime</strong></td>
                <td>Node.js 18+ LTS / React 18.3+ / Vite 5.x build environment / ES2022 JavaScript.</td>
            </tr>
            <tr>
                <td><strong>Relational Database</strong></td>
                <td>MySQL 8.0+ Enterprise / Community Server (schema: <code>microservices_db</code>, UTF-8 MB4 charset).</td>
            </tr>
            <tr>
                <td><strong>AI / ML Runtime</strong></td>
                <td>Groq Cloud LPU Inference API (LLaMA 3.3 70B Versatile / OpenAI compatible) + Python 3.11 / Scikit-learn.</td>
            </tr>
            <tr>
                <td><strong>Client Web Browsers</strong></td>
                <td>Google Chrome 100+, Mozilla Firefox 100+, Apple Safari 15+, Microsoft Edge 100+ (Mobile responsive &ge; 375px).</td>
            </tr>
            <tr>
                <td><strong>Hardware Layer</strong></td>
                <td>Not Applicable &mdash; Software-only enterprise web application.</td>
            </tr>
            <tr>
                <td><strong>Networking &amp; Security</strong></td>
                <td>HTTPS (TLS 1.3 encryption), CORS-restricted headers, Bearer JWT authorization, port-isolated microservices.</td>
            </tr>
        </tbody>
    </table>
    
    <h3>2.5 Design and Implementation Constraints</h3>
    <ul>
        <li><strong>Architecture:</strong> All backend domain logic must be partitioned across Spring Boot 3.2.x microservices coordinated through Eureka Service Discovery and an asynchronous Spring Cloud API Gateway.</li>
        <li><strong>Frontend Framework:</strong> The client interface must be implemented as a Single-Page Application (SPA) using React 18, Vite, Lucide React icons, Sonner notifications, and Recharts for data visualization.</li>
        <li><strong>Security &amp; Auth:</strong> Authentication must utilize stateless JSON Web Tokens (JWT) signed using HMAC-SHA256 with an expiration of 24 hours. Passwords must be hashed using BCrypt (work factor 10).</li>
        <li><strong>AI Latency &amp; Fallbacks:</strong> AI summarization requests must execute via the Groq Cloud API with a timeout ceiling of 30 seconds. In case of API quota exhaustion or network downtime, a deterministic rule-based heuristic must provide fallback summaries.</li>
        <li><strong>File Attachments:</strong> Ticket photo uploads are constrained to image types (JPEG, PNG, GIF, WebP), strictly capped at 5MB per individual file and 5 attachments maximum per ticket.</li>
        <li><strong>Containerization:</strong> The entire multi-service ecosystem (Eureka, Gateway, Auth Service, User Service, MySQL) must be fully containerized using Docker and orchestratable via <code>docker-compose.yml</code>.</li>
        <li><strong>Local Demonstrability:</strong> The platform must be fully operational on a developer laptop via automated startup scripts (<code>start-everything.ps1</code> / <code>start.bat</code>) for academic defense and hackathon demonstrations.</li>
        <li><strong>Compliance:</strong> All user demographic and incident records must be managed in strict adherence to India's <strong>Digital Personal Data Protection Act (DPDPA) 2023</strong>.</li>
    </ul>
    
    <h3>2.6 Assumptions and Dependencies</h3>
    <p><strong>Assumptions:</strong></p>
    <ul>
        <li>All organizational users (employees, agents, managers, administrators) possess access to an internet-connected workstation or smartphone browser.</li>
        <li>Employees provide reasonably descriptive textual narratives and relevant error screenshots when reporting technical incidents.</li>
        <li>System administrators actively manage user approval queues and promptly configure department resolver mappings.</li>
        <li>Network infrastructure permits intra-service TCP communication across ports 8080, 8081, 8082, 8761, and 3306.</li>
    </ul>
    <p><strong>Dependencies:</strong></p>
    <ul>
        <li><strong>Groq Cloud API:</strong> Required for ultra-fast, high-accuracy LLM inference for ticket summarization and root-symptom extraction.</li>
        <li><strong>Spring Boot &amp; Spring Cloud Ecosystem:</strong> Required for microservices framework, service registration, dynamic routing, and JPA persistence.</li>
        <li><strong>MySQL 8.0+:</strong> Required as the primary ACID-compliant relational persistence store for users, tickets, attachments, articles, and audit trails.</li>
        <li><strong>Node.js &amp; npm:</strong> Required for building, bundling, and serving the React frontend application via Vite.</li>
        <li><strong>Docker Engine &amp; Docker Compose:</strong> Required for unified local containerized orchestration.</li>
        <li><strong>Jenkins CI/CD:</strong> Required for automated webhook-triggered building, testing, container creation, and staging deployment.</li>
    </ul>
</div>
"""
