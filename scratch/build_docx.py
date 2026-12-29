# -*- coding: utf-8 -*-
"""
SmartHelpDesk Word Document (.docx) Generator - Comprehensive Edition
Builds an exhaustive, publication-ready Word document matching Karpagam College of Engineering format.
"""

import docx
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import parse_xml, OxmlElement
from docx.oxml.ns import nsdecls, qn

NAVY = RGBColor(26, 54, 93)        # #1A365D
DARK = RGBColor(15, 23, 42)        # #0F172A
GRAY = RGBColor(71, 85, 105)       # #475569
HEX_NAVY = "1A365D"
HEX_LIGHT_GRAY = "F8FAFC"
HEX_META_LABEL = "F1F5F9"
HEX_CODE_BG = "F1F5F9"

def set_cell_shading(cell, color_hex):
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{color_hex}"/>')
    cell._tc.get_or_add_tcPr().append(shd)

def set_cell_margins(cell, top=100, bottom=100, left=140, right=140):
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = OxmlElement('w:tcMar')
    for m, val in [('top', top), ('bottom', bottom), ('left', left), ('right', right)]:
        node = OxmlElement(f'w:{m}')
        node.set(qn('w:w'), str(val))
        node.set(qn('w:type'), 'dxa')
        tcMar.append(node)
    tcPr.append(tcMar)

def add_banner(doc, text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(14)
    p.paragraph_format.space_after = Pt(8)
    run = p.add_run(f"  {text}  ")
    run.font.size = Pt(13)
    run.font.bold = True
    run.font.color.rgb = RGBColor(255, 255, 255)
    # Set paragraph background shading to Navy
    pPr = p._p.get_or_add_pPr()
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{HEX_NAVY}"/>')
    pPr.append(shd)

def add_subheading(doc, text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(10)
    p.paragraph_format.space_after = Pt(4)
    run = p.add_run(text)
    run.font.size = Pt(11.5)
    run.font.bold = True
    run.font.color.rgb = NAVY

def add_body(doc, text, italic=False, bold=False):
    p = doc.add_paragraph()
    p.paragraph_format.line_spacing = 1.25
    p.paragraph_format.space_after = Pt(6)
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    run = p.add_run(text)
    run.font.size = Pt(10)
    run.font.color.rgb = DARK
    run.font.italic = italic
    run.font.bold = bold
    return p

def add_bullet(doc, text, bold_prefix=None):
    p = doc.add_paragraph(style='List Bullet')
    p.paragraph_format.space_after = Pt(3)
    if bold_prefix:
        r_pre = p.add_run(bold_prefix)
        r_pre.font.bold = True
        r_pre.font.size = Pt(9.5)
        r_pre.font.color.rgb = DARK
    run = p.add_run(text)
    run.font.size = Pt(9.5)
    run.font.color.rgb = DARK

def add_code_block(doc, code_str):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(8)
    pPr = p._p.get_or_add_pPr()
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{HEX_CODE_BG}"/>')
    pPr.append(shd)
    run = p.add_run(code_str)
    run.font.name = 'Consolas'
    run.font.size = Pt(8)
    run.font.color.rgb = DARK

def add_table_data(doc, headers, rows_data, col_widths=None):
    t = doc.add_table(rows=len(rows_data) + 1, cols=len(headers))
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    # Headers
    for c_idx, h_text in enumerate(headers):
        cell = t.rows[0].cells[c_idx]
        cell.text = h_text
        set_cell_shading(cell, HEX_NAVY)
        set_cell_margins(cell, 90, 90, 120, 120)
        p = cell.paragraphs[0]
        for run in p.runs:
            run.font.bold = True
            run.font.color.rgb = RGBColor(255, 255, 255)
            run.font.size = Pt(9)
        if col_widths and c_idx < len(col_widths):
            cell.width = col_widths[c_idx]
            
    # Rows
    for r_idx, r_data in enumerate(rows_data):
        row = t.rows[r_idx + 1]
        bg = HEX_LIGHT_GRAY if (r_idx % 2 == 1) else "FFFFFF"
        for c_idx, val in enumerate(r_data):
            cell = row.cells[c_idx]
            cell.text = str(val)
            set_cell_shading(cell, bg)
            set_cell_margins(cell, 80, 80, 120, 120)
            p = cell.paragraphs[0]
            for run in p.runs:
                run.font.size = Pt(8.5)
                run.font.color.rgb = DARK
            if col_widths and c_idx < len(col_widths):
                cell.width = col_widths[c_idx]
    doc.add_paragraph().paragraph_format.space_after = Pt(8)

def add_use_case_table(doc, fr_id, name, actors, desc, pre, main_flow, alt_flows, post):
    p_lead = doc.add_paragraph()
    p_lead.paragraph_format.space_before = Pt(8)
    p_lead.paragraph_format.space_after = Pt(2)
    r_id = p_lead.add_run(f"Use Case: {fr_id} — {name}")
    r_id.font.bold = True
    r_id.font.size = Pt(10.5)
    r_id.font.color.rgb = NAVY

    data = [
        ("FR ID / Name", f"{fr_id} — {name}"),
        ("Actor(s)", actors),
        ("Description", desc),
        ("Pre-condition", pre),
        ("Main Flow", "\n".join([f"{i+1}. {step}" for i, step in enumerate(main_flow)])),
        ("Alternate Flow", "\n".join([f"• {k}: {v}" for k, v in alt_flows.items()])),
        ("Post-condition", post),
    ]

    t = doc.add_table(rows=len(data), cols=2)
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    for idx, (label, val) in enumerate(data):
        row = t.rows[idx]
        c0, c1 = row.cells[0], row.cells[1]
        c0.text = label
        c1.text = val
        set_cell_shading(c0, HEX_META_LABEL)
        set_cell_margins(c0, 80, 80, 120, 120)
        set_cell_margins(c1, 80, 80, 120, 120)
        c0.paragraphs[0].runs[0].font.bold = True
        c0.paragraphs[0].runs[0].font.size = Pt(8.5)
        for r in c1.paragraphs[0].runs:
            r.font.size = Pt(8.5)
        c0.width = Inches(1.8)
        c1.width = Inches(5.2)
    doc.add_paragraph().paragraph_format.space_after = Pt(6)

def generate_docx(output_path):
    doc = Document()
    for section in doc.sections:
        section.top_margin = Inches(0.75)
        section.bottom_margin = Inches(0.75)
        section.left_margin = Inches(0.75)
        section.right_margin = Inches(0.75)

    # --- COVER PAGE ---
    p_inst = doc.add_paragraph()
    p_inst.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r1 = p_inst.add_run("KARPAGAM COLLEGE OF ENGINEERING\n")
    r1.font.size = Pt(18); r1.font.bold = True; r1.font.color.rgb = NAVY
    r2 = p_inst.add_run("Rediscover | Refine | Redefine\n[ NAAC 'A+' GRADE ACCREDITED | NBA ACCREDITED ]\n\n\n")
    r2.font.size = Pt(9.5); r2.font.color.rgb = GRAY
    
    p_title = doc.add_paragraph()
    p_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    rt = p_title.add_run("INTERNSHIP REPORT\n\n")
    rt.font.size = Pt(24); rt.font.bold = True; rt.font.color.rgb = DARK

    p_sub = doc.add_paragraph()
    p_sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_sub.add_run("Submitted by\n\n").font.color.rgb = GRAY
    r_names = p_sub.add_run("AJAY SHARMA S – 717824I204\nASWIN R A – 717824I208\nBHUVANESWARAN U – 717824I212\n\n\n")
    r_names.font.size = Pt(13); r_names.font.bold = True

    p_deg = doc.add_paragraph()
    p_deg.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_deg.add_run("in fulfillment for the award of the degree of\n").font.italic = True
    p_deg.add_run("BACHELOR OF ENGINEERING\nIN\nARTIFICIAL INTELLIGENCE AND DATA SCIENCE\n\n\n").font.bold = True

    p_dept = doc.add_paragraph()
    p_dept.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_dept.add_run("DEPARTMENT OF ARTIFICIAL INTELLIGENCE AND DATA SCIENCE\nKARPAGAM COLLEGE OF ENGINEERING, COIMBATORE – 641 032\nAcademic Year 2026 – 2027").font.bold = True

    doc.add_page_break()

    # --- CERTIFICATE ---
    p_c = doc.add_paragraph()
    p_c.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_c.add_run("CERTIFICATE\n\n").font.size = Pt(18)
    p_c.runs[0].font.bold = True; p_c.runs[0].font.color.rgb = NAVY

    add_body(doc, "This is to certify that the Internship report entitled \"Smart Helpdesk Ticketing Solution for IT Services\" submitted by AJAY SHARMA S (717824I204), ASWIN R A (717824I208), and BHUVANESWARAN U (717824I212) is bonafide work done by them and submitted during the 2026 – 2027 academic year, in fulfillment of the requirements for the award of the degree of BACHELOR OF ENGINEERING in ARTIFICIAL INTELLIGENCE AND DATA SCIENCE.")
    add_body(doc, "The project work embodies authentic engineering research and implementation carried out under the Full Stack Java (AI-Integrated) Training Programme, adhering to high standards of software quality and academic integrity.")

    doc.add_paragraph("\n\n\n")
    t_sig = doc.add_table(rows=1, cols=2)
    t_sig.alignment = WD_TABLE_ALIGNMENT.CENTER
    t_sig.rows[0].cells[0].paragraphs[0].add_run("_____________________________\nFaculty Incharge\nDepartment of AI & DS").font.bold = True
    t_sig.rows[0].cells[1].paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.RIGHT
    t_sig.rows[0].cells[1].paragraphs[0].add_run("_____________________________\nHead of the Department\nDepartment of AI & DS").font.bold = True

    doc.add_page_break()

    # --- PROBLEM STATEMENT ---
    add_banner(doc, "PROBLEM STATEMENT")
    add_body(doc, "In modern enterprise environments, rapid digital transformation and hybrid work cultures have led to an unprecedented volume of internal IT service requests spanning hardware failures, software licensing, virtual private networks (VPN), security credentials, and infrastructure outages. At present, IT service desk management across corporate enterprises and governmental departments is predominantly manual, disjointed, and reactive. Employees report incidents through informal communication channels, unstructured email threads, or legacy spreadsheets. This disorganized approach causes critical tickets to languish in unmonitored queues, obscuring priority levels and leading to severe Service Level Agreement (SLA) violations. IT support technicians are overwhelmed with repetitive triaging, high cognitive load, and lack of historical context, resulting in elongated Mean Time to Resolution (MTTR), repeated user dissatisfaction, and lost organizational productivity. Moreover, IT operations leaders lack centralized, real-time visibility into systemic asset health, technician workload distribution, and recurring failure trends across departments.")
    add_body(doc, "The Smart Helpdesk Ticketing Solution for IT Services replaces these cumbersome, manual processes with a proactive, AI-driven, multi-tiered enterprise service management platform. Built upon an enterprise-grade microservices architecture using Java 17 and Spring Boot 3.x, the system incorporates a Spring Cloud Gateway for unified ingress and a Netflix Eureka Service Registry for resilient service discovery and load balancing. The platform seamlessly integrates an advanced Generative AI and NLP Engine powered by Groq-accelerated Large Language Models (LLaMA 3.3 70B and GPT-OSS models) capable of sub-second zero-shot ticket summarization, observable root symptom isolation, actionable troubleshooting recommendations, and business impact estimation. Complementing the LLM, an automated Scikit-learn NLP classification pipeline intelligently categorizes incoming tickets into domain verticals (Hardware, Network, Software, Access) and autonomously routes them to specialized resolver teams while dynamically establishing priority-driven SLA countdown timers. A comprehensive Knowledge Base repository with version control allows technicians to publish and rollback standardized solutions, enabling rapid self-service resolution. Granular Role-Based Access Control (RBAC) securely demarcates workflows for Employees, Support Agents, IT Operations Managers, and Administrators, supported by presence heartbeats and immutable audit logs. The responsive React 18 single-page application features rich Recharts analytics dashboards, full-text search, multi-file attachment management, and instant notifications. Containerized with Docker and automated through a Jenkins CI/CD pipeline, the platform covers the entire software development lifecycle from rigorous IEEE 830 requirements specification to cloud-ready production deployment.")

    doc.add_page_break()

    # --- SRS COVER TABLE ---
    add_banner(doc, "SYSTEM REQUIREMENTS SPECIFICATION")
    add_subheading(doc, "Full Stack Java (AI-Integrated) Training Programme")

    meta = [
        ("Project Title", "Smart Helpdesk Ticketing Solution for IT Services"),
        ("SIH Problem Statement ID", "SIH25 FSJ28-INTERN-072"),
        ("Ministry / Organisation", "Ministry of Electronics and Information Technology (MeitY) / Defence & Security Support"),
        ("Domain Category", "Defence & Security / Enterprise IT Infrastructure"),
        ("Team Name", "Team Dracarys"),
        ("Team Members", "1. Ajay Sharma S (717824I204)\n2. Aswin R A (717824I208)\n3. Bhuvaneswaran U (717824I212)"),
        ("Institution", "KARPAGAM COLLEGE OF ENGINEERING, COIMBATORE"),
        ("Project Type", "[✓] Software only"),
        ("Version", "v2.0"),
        ("Date", "13 August 2026"),
        ("Faculty Mentors", "Dr. Arul Antran Vijay S / Dr. Jothi Prakash V / Mr. Jegathesh P / Mr. Navaneetha Krishnan M / Dr. Castro S.")
    ]
    t_m = doc.add_table(rows=len(meta), cols=2)
    t_m.alignment = WD_TABLE_ALIGNMENT.CENTER
    for idx, (l, v) in enumerate(meta):
        r = t_m.rows[idx]
        r.cells[0].text = l; r.cells[1].text = v
        r.cells[0].paragraphs[0].runs[0].font.bold = True
        set_cell_shading(r.cells[0], HEX_META_LABEL)
        set_cell_margins(r.cells[0], 80, 80, 120, 120)
        set_cell_margins(r.cells[1], 80, 80, 120, 120)
        r.cells[0].width = Inches(2.2); r.cells[1].width = Inches(4.8)

    # Revision History
    add_subheading(doc, "DOCUMENT REVISION HISTORY")
    rev_headers = ["Version", "Date", "Author", "Description of Changes"]
    rev_rows = [
        ["v1.0", "13-Aug-2026", "Team Dracarys", "Initial draft — SRS skeleton completed, domain model and core requirements established."],
        ["v1.1", "20-Aug-2026", "Team Dracarys", "Refined microservices decomposition (Eureka, Spring Cloud Gateway, Auth Service, User Service), relational schema updates, and REST endpoint contracts."],
        ["v2.0", "28-Aug-2026", "Team Dracarys", "Post Internal Review — Fully updated with Groq LLM integration (LLaMA 3.3 70B zero-shot summarization), knowledge base versioning, ticket attachment constraints, granular RBAC matrices, audit logging, complete sample codes, and UI specifications matching institutional guidelines."]
    ]
    add_table_data(doc, rev_headers, rev_rows, [Inches(1.0), Inches(1.2), Inches(1.5), Inches(3.3)])

    doc.add_page_break()

    # --- SECTION 1: INTRODUCTION ---
    add_banner(doc, "1. INTRODUCTION")
    add_subheading(doc, "1.1 Purpose")
    add_body(doc, "This System Requirements Specification (SRS) document defines the complete functional, non-functional, interface, and architectural requirements for the Smart Helpdesk Ticketing Solution for IT Services, developed under Smart India Hackathon 2025 Problem Statement SIH25 FSJ28-INTERN-072. Prepared in strict accordance with IEEE Std 830-1998, this document serves as the formal technical contract and specification baseline among development team members, academic mentors, technical evaluators, and industry reviewers.")

    add_subheading(doc, "1.2 Scope")
    add_body(doc, "System Name: Smart Helpdesk Ticketing Solution for IT Services (SmartHelpDesk)")
    add_body(doc, "What the system does:", bold=True)
    add_bullet(doc, "Provides a unified, responsive multi-role web portal for employees to report IT incidents and track progress.")
    add_bullet(doc, "Integrates Groq-accelerated Generative AI (LLaMA 3.3 70B & GPT-OSS) for sub-second ticket summarization and symptom extraction.")
    add_bullet(doc, "Executes intelligent NLP-based multi-class categorization into Hardware, Software, Network, and Access.")
    add_bullet(doc, "Implements dynamic Service Level Agreement (SLA) countdown clocks and proactive breach notifications.")
    add_bullet(doc, "Maintains Knowledge Base articles with version snapshot rollbacks and draft/publish workflows.")
    add_bullet(doc, "Supports multi-photo attachments (up to 5 images, 5MB each) with server-side validation.")
    add_bullet(doc, "Enforces granular Role-Based Access Control (RBAC) across Employee, Agent, Manager, and Admin.")
    add_bullet(doc, "Delivers real-time Recharts KPI analytics, presence heartbeats, and immutable audit logs.")

    add_body(doc, "What the system does NOT do (out of scope):", bold=True)
    add_bullet(doc, "Will not process commercial financial payments or hardware procurement billing.")
    add_bullet(doc, "Native mobile apps are out of scope; mobile access supported via responsive HTML5 web.")
    add_bullet(doc, "Will not directly interface with physical IoT refrigeration or datacenter hardware.")
    add_bullet(doc, "Cross-state or multi-tenant federated cloud isolation is out of scope.")

    add_subheading(doc, "1.3 Definitions, Acronyms & Abbreviations")
    def_headers = ["Term / Acronym", "Definition"]
    def_rows = [
        ["SRS", "System Requirements Specification — this IEEE 830-1998 compliant document."],
        ["SIH", "Smart India Hackathon 2025 nationwide innovation initiative."],
        ["API / REST", "Application Programming Interface / Representational State Transfer architectural style."],
        ["JWT", "JSON Web Token — cryptographically signed token for stateless authentication and RBAC."],
        ["ML / NLP / LLM", "Machine Learning / Natural Language Processing / Large Language Model."],
        ["Groq LPU", "Language Processing Unit — high-throughput inference engine powering real-time AI summaries."],
        ["SLA / MTTR", "Service Level Agreement / Mean Time to Resolution."],
        ["RBAC", "Role-Based Access Control — authorization model restricting privileges based on user role."],
        ["Eureka / Gateway", "Netflix Eureka Service Registry and Spring Cloud API Gateway reverse proxy."],
        ["DPDPA 2023", "Digital Personal Data Protection Act 2023, Government of India."]
    ]
    add_table_data(doc, def_headers, def_rows, [Inches(2.0), Inches(5.0)])

    # --- SECTION 2: OVERALL DESCRIPTION ---
    add_banner(doc, "2. OVERALL DESCRIPTION")
    add_subheading(doc, "2.1 Product Perspective")
    add_body(doc, "The Smart Helpdesk platform is an enterprise-grade standalone full-stack system designed to replace ad-hoc manual spreadsheets and disconnected emails. It acts as an intelligence and automation layer on top of organizational IT infrastructure, connecting users, technicians, and operations managers through AI summaries, automated queue routing, and real-time KPI tracking.")

    add_subheading(doc, "2.2 Product Functions — Feature Summary")
    feat_headers = ["#", "Feature Name", "Description"]
    feat_rows = [
        ["1", "User Registration & Approval", "Self-service registration with department selection; staff accounts held for Admin verification."],
        ["2", "JWT Authentication & RBAC", "Stateless auth issuing 24-hour Bearer JWTs enforcing fine-grained method-level permissions."],
        ["3", "Ticket Submission & Photos", "Incident reporting with title, description, priority, category, and up to 5 image attachments."],
        ["4", "AI Ticket Summarization", "Groq LLM generates 5-part summary: Issue, Symptoms, Actions, Impact, and Status."],
        ["5", "Intelligent Categorization", "NLP classifier categorizes tickets into Hardware, Network, Software, and Access."],
        ["6", "Automated Team Routing", "Dispatches incidents directly to specialized technician resolver queues."],
        ["7", "SLA Monitoring & Alerts", "Priority-weighted countdown timers with proactive visual breach warnings."],
        ["8", "Lifecycle & Assignment", "Status transitions (Open, In Progress, Resolved, Closed) and technician assignment history."],
        ["9", "Knowledge Base & History", "Troubleshooting guide publishing with full version rollback and search indexing."],
        ["10", "Audit Logging & Presence", "Immutable security activity logging and live technician presence heartbeats."],
        ["11", "KPI Analytics Dashboards", "Interactive Recharts data visualizations showing volume, MTTR, and SLA compliance."],
        ["12", "Admin Governance", "Role modifications, user activation/suspension, and permission customizations."]
    ]
    add_table_data(doc, feat_headers, feat_rows, [Inches(0.6), Inches(2.2), Inches(4.2)])

    add_subheading(doc, "2.3 User Classes & Characteristics")
    user_headers = ["User Role", "Description", "Expertise", "Primary Actions", "Access Level"]
    user_rows = [
        ["Employee", "End user reporting workplace IT issues", "Low", "Submit tickets, attach photos, view AI summaries, view KB", "Read + Submit"],
        ["Support Agent", "Technical resolver diagnosing incidents", "Medium-High", "Claim tickets, update status, view AI summaries, publish KB", "Read + Write"],
        ["IT Operations Manager", "Supervisor monitoring queues and SLAs", "High", "Reassign tickets, track SLA metrics, review technician performance", "Queue/SLA Admin"],
        ["Administrator", "System and security administrator", "High", "Approve users, manage roles, inspect audit logs, system settings", "Full Admin"],
        ["AI / NLP Engine", "Automated Groq inference engine", "System", "Generate 5-part summaries and category confidence scores", "Internal API Only"]
    ]
    add_table_data(doc, user_headers, user_rows, [Inches(1.2), Inches(1.8), Inches(1.0), Inches(2.0), Inches(1.0)])

    add_subheading(doc, "2.4 Operating Environment")
    env_headers = ["Layer", "Specification / Runtime Details"]
    env_rows = [
        ["Server / Cloud", "Docker containers on AWS EC2 / Localhost developer workstations."],
        ["Operating System", "Ubuntu Linux 22.04 LTS (Server) / Windows 10/11 or macOS (Developer)."],
        ["Backend Runtime", "Java 17 LTS / Spring Boot 3.2.4 / Spring Cloud 2023.0.1."],
        ["Frontend Runtime", "Node.js 18+ / React 18.3+ / Vite 5.x build environment."],
        ["Relational DB", "MySQL 8.0+ Community Server (schema: microservices_db)."],
        ["AI / ML Runtime", "Groq Cloud LPU API (LLaMA 3.3 70B & GPT-OSS) + Python 3.11 Scikit-learn."],
        ["Client Browser", "Chrome 100+, Firefox 100+, Safari 15+, Edge 100+ (Mobile responsive >= 375px)."],
        ["Hardware Layer", "Not Applicable — Software-only enterprise application."]
    ]
    add_table_data(doc, env_headers, env_rows, [Inches(2.2), Inches(4.8)])

    # --- SECTION 3: SYSTEM ARCHITECTURE ---
    add_banner(doc, "3. SYSTEM ARCHITECTURE")
    add_subheading(doc, "3.1 High-Level Architecture")
    add_body(doc, "SmartHelpDesk employs a non-blocking microservices architecture. React calls Spring Cloud Gateway (8080), which validates JWT tokens, verifies permissions, and forwards requests to Auth Service (8081) or User Service (8082). Services dynamically register with Netflix Eureka (8761). For AI features, User Service calls the Groq Cloud LPU API via low-latency HTTP/2.")
    
    arch_str = (
        "+-------------------------------------------------------------------------------+\n"
        "|                             ARCHITECTURE LAYERS                               |\n"
        "+-------------------------------------------------------------------------------+\n"
        "[ PRESENTATION ] React 18 SPA (Vite 5173) -> Axios -> Recharts Dashboards       \n"
        "                                       |                                        \n"
        "                                       v                                        \n"
        "[ GATEWAY ] Spring Cloud Gateway (8080) -> JWT Filter -> CORS -> Route Rewriter \n"
        "                                       |                                        \n"
        "                                       v                                        \n"
        "[ REGISTRY ] Netflix Eureka Server (8761) -> Dynamic Discovery & Load Balancer \n"
        "                                       |                                        \n"
        "                                       v                                        \n"
        "[ SERVICES ] Auth Service (8081) | User Service (8082) | Groq AI Cloud LPU     \n"
        "                                       |                                        \n"
        "                                       v                                        \n"
        "[ PERSISTENCE ] MySQL 8.0 (microservices_db) | Local Disk (ticket attachments)  \n"
        "+-------------------------------------------------------------------------------+"
    )
    add_code_block(doc, arch_str)

    add_subheading(doc, "3.2 Microservices Breakdown")
    ms_headers = ["#", "Microservice Name", "Port", "Database", "Responsibility"]
    ms_rows = [
        ["1", "Service Registry (Eureka)", "8761", "In-Memory", "Dynamic service registration, instance heartbeats, and load balancing."],
        ["2", "API Gateway Service", "8080", "Stateless", "Single entry point; global CORS, JWT token filter, and route rewriting."],
        ["3", "Auth Service", "8081", "MySQL", "User registration, BCrypt password hashing, JWT generation, and Admin approval."],
        ["4", "User & Ticket Service", "8082", "MySQL", "Ticket lifecycle, attachments, assignments, SLA timers, KB, and audit logs."],
        ["5", "AI Summarizer Engine", "8082 / Groq", "Cloud LPU", "Sub-second zero-shot ticket summarization and root symptom extraction."]
    ]
    add_table_data(doc, ms_headers, ms_rows, [Inches(0.5), Inches(2.2), Inches(0.8), Inches(1.2), Inches(2.3)])

    add_subheading(doc, "3.3 Data Flow Description")
    flow_headers = ["Step", "Data Flow Description"]
    flow_rows = [
        ["1", "User triggers action in React UI -> Axios dispatches HTTP request with Bearer JWT to API Gateway (port 8080)."],
        ["2", "API Gateway validates JWT signature and expiration, extracts user role, and routes to target service via Eureka."],
        ["3", "Target microservice verifies method-level security and executes core business logic."],
        ["4", "For new tickets, NLP engine classifies category and computes SLA resolution deadline based on priority."],
        ["5", "For AI summaries, User Service calls Groq Cloud API with structured prompt, receiving 5-part summary in < 2s."],
        ["6", "Service persists updates to MySQL microservices_db within ACID transaction boundaries."],
        ["7", "Mutation event is written to immutable audit_logs table with actor username and client IP address."],
        ["8", "JSON DTO returned to frontend; React state updates, renders Sonner toast, and refreshes UI charts."]
    ]
    add_table_data(doc, flow_headers, flow_rows, [Inches(0.8), Inches(6.2)])

    # --- SECTION 4: EXTERNAL INTERFACES ---
    add_banner(doc, "4. EXTERNAL INTERFACE REQUIREMENTS")
    add_subheading(doc, "4.1 User Interfaces (16 Screens)")
    ui_headers = ["#", "Screen / Page", "Role", "Description & Key Elements"]
    ui_rows = [
        ["1", "Landing Page", "Public", "Hero section introducing SmartHelpDesk, platform features, sign-in CTA."],
        ["2", "Login Screen", "All", "Persona tabs (Employee, Agent, Manager, Admin), email/password inputs, JWT acquisition."],
        ["3", "User Registration", "Public", "Full Name, Email, Dept, Phone, Role dropdown, and password with validation."],
        ["4", "Pending Approvals", "Admin", "Admin table to approve or reject newly registered staff accounts with reason prompt."],
        ["5", "Employee Dashboard", "Employee", "Personal active tickets, recent activity, 'New Ticket' CTA, and KB quick search."],
        ["6", "Agent Workspace", "Agent", "Assigned queue, unassigned pool, priority pills, SLA timers, self-assign button."],
        ["7", "Manager Dashboard", "Manager", "Operational queue, team workload distribution, SLA breach alerts, reassignment."],
        ["8", "Admin Control Center", "Admin", "System health overview, audit log preview, department controls, user metrics."],
        ["9", "Ticket Submission", "All", "Title, description, category, priority, and drag-and-drop photo attachment."],
        ["10", "Ticket Detail View", "All", "Full conversation history, status dropdown, attachments gallery with modal zoom."],
        ["11", "AI Summarizer Modal", "Agent/Mgr", "Popup showing 5-part Groq LLM summary with copy-to-clipboard action."],
        ["12", "Knowledge Base Portal", "All", "Searchable repository, category filter, helpful vote buttons, article viewer."],
        ["13", "Article Editor", "Agent/Admin", "Rich editor, draft saving, publishing, and side-by-side version comparison."],
        ["14", "SLA Monitoring", "Manager", "Interactive Recharts graphs showing resolution velocity and SLA compliance %."],
        ["15", "User Management", "Admin", "Paginated user table, role modifications, account activation/suspension."],
        ["16", "Audit Log Viewer", "Admin", "Chronological audit trail showing actor, action, details, IP address, timestamp."]
    ]
    add_table_data(doc, ui_headers, ui_rows, [Inches(0.5), Inches(1.8), Inches(1.2), Inches(3.5)])

    # --- SECTION 5: FUNCTIONAL REQUIREMENTS ---
    add_banner(doc, "5. FUNCTIONAL REQUIREMENTS")
    add_subheading(doc, "5.1 Auth Service Requirements")
    add_use_case_table(doc, "FR-AUTH-001", "User Registration & Approval", "Unregistered User / Employee / Support Agent",
                       "Allows users to register; Employee accounts are auto-approved while staff accounts enter PENDING status.",
                       "User is not previously registered with the given email or username.",
                       ["User navigates to /signup.", "Fills all required fields and selects role.", "Frontend validates format.", "Dispatches POST /api/auth/register.", "Auth Service verifies uniqueness.", "Password hashed using BCrypt.", "User record created in MySQL.", "Confirmation returned to frontend."],
                       {"AF1": "Username/email already exists -> HTTP 409 Conflict.", "AF2": "Validation failure -> HTTP 400 Bad Request."},
                       "New user record created in MySQL users table with appropriate status.")
    add_use_case_table(doc, "FR-AUTH-002", "User Login & JWT Issuance", "Registered User (Any role)",
                       "Authenticates credentials via BCrypt and issues 24-hour HMAC-SHA256 signed JWT.",
                       "Account exists and is in APPROVED status.",
                       ["User enters credentials at /login.", "Frontend dispatches POST /api/auth/login.", "Auth Service retrieves user by username/email.", "BCrypt validates password.", "System checks account is APPROVED.", "JwtUtils generates signed token with role claim.", "Auth Service returns JWT and profile DTO.", "React stores token in localStorage."],
                       {"AF1": "Invalid password -> HTTP 401 Unauthorized.", "AF2": "Account PENDING -> HTTP 403 Forbidden."},
                       "User authenticated; JWT token stored client-side for subsequent API requests.")
    add_use_case_table(doc, "FR-AUTH-003", "Role-Based Access Control", "System (JWT Filter), All Users",
                       "Enforces endpoint and method-level security based on caller's JWT role claims.",
                       "User provides Authorization: Bearer <token> header.",
                       ["Client sends request with JWT.", "Gateway validates signature and expiry.", "Security filter extracts role authority.", "Permission evaluated against endpoint.", "Access granted if permitted."],
                       {"AF1": "Expired JWT -> HTTP 401 Unauthorized.", "AF2": "Insufficient role -> HTTP 403 Forbidden."},
                       "Access permitted only to authorized resources.")

    add_subheading(doc, "5.2 Ticket Management Service Requirements")
    add_use_case_table(doc, "FR-TKT-001", "Ticket Submission", "Employee, Support Agent",
                       "Allows users to create support tickets with title, description, priority, category, and SLA deadline.",
                       "User is authenticated.",
                       ["User clicks 'New Ticket'.", "Fills title, description, priority, category.", "Optionally attaches photos.", "Frontend dispatches POST /api/tickets.", "User Service validates inputs.", "Computes SLA target deadline based on priority.", "Persists ticket to MySQL.", "Returns created ticket DTO."],
                       {"AF1": "Required fields missing -> HTTP 400 Bad Request."},
                       "Ticket created with status OPEN and unique numeric ID.")
    add_use_case_table(doc, "FR-TKT-002", "Ticket Photo Attachments", "Employee, Support Agent",
                       "Allows attaching up to 5 images (max 5MB each) to a ticket with server-side validation.",
                       "Ticket exists and caller is authorized.",
                       ["User selects image files.", "Frontend validates size <= 5MB.", "Dispatches POST /api/tickets/{id}/attachments.", "Service verifies ticket has < 5 attachments.", "Saves file to disk with unique UUID.", "Persists attachment metadata in MySQL.", "Returns attachment metadata list."],
                       {"AF1": "File > 5MB -> HTTP 400.", "AF2": "Count > 5 -> HTTP 400."},
                       "Files stored on disk and linked to ticket in database.")
    add_use_case_table(doc, "FR-TKT-003", "Ticket Lifecycle Status Transition", "Support Agent, IT Manager",
                       "Enables transitioning ticket states: OPEN -> IN PROGRESS -> RESOLVED -> CLOSED.",
                       "Ticket exists.",
                       ["Agent opens ticket.", "Selects new status.", "Adds progress comments.", "Frontend dispatches PUT /api/tickets/{id}/status.", "Service verifies transition validity.", "Updates status and resolved_at timestamp.", "Records mutation in audit log.", "Returns updated ticket."],
                       {"AF1": "Unauthorized transition -> HTTP 403 Forbidden."},
                       "Ticket status updated across database and dashboards.")

    add_subheading(doc, "5.3 AI Summarization & NLP Service Requirements")
    add_use_case_table(doc, "FR-AI-001", "Automated Ticket Summarization", "Support Agent, Manager, Ticket Owner",
                       "Integrates Groq LLMs (LLaMA 3.3 70B & GPT-OSS) to produce structured 5-part ticket summaries.",
                       "Ticket exists and Groq API key is configured.",
                       ["User clicks 'Summarize with AI'.", "Frontend calls POST /api/summarize.", "Service verifies user permission.", "Constructs constrained prompt.", "Issues HTTPS POST to Groq Cloud API.", "Groq returns 5-part summary in < 2s.", "Service returns { summary } to frontend.", "React renders AI summary modal."],
                       {"AF1": "Groq API error -> heuristic fallback summary served."},
                       "5-part AI summary displayed to technician.")

    # --- SECTION 6: AI / ML SPECIFICATION ---
    add_banner(doc, "6. AI / ML MODULE SPECIFICATION")
    add_subheading(doc, "6.1 AI Module 1: AI-Powered Automated Ticket Summarization")
    ai1_data = [
        ("Module Name", "AI-Powered Automated Ticket Summarization & Root Symptom Extractor"),
        ("AI Phase", "Phase 1 (Plan) -> Phase 2 (Prototype) -> Phase 3 (Build) -> Phase 4 (Integrate) -> Phase 5 (Deploy) -> Phase 6 (Present)"),
        ("Problem Solved", "Eliminates technician reading overhead by synthesizing objective 5-part summaries in under 2 seconds."),
        ("Input Data", "Structured JSON containing ticket title, description, status, priority, and category."),
        ("Output Data", "5-part text block: Issue, Root symptoms, Actions to try, Business impact, Current status."),
        ("Algorithm / Model", "Meta LLaMA 3.3 70B Versatile / GPT-OSS 20B hosted on Groq Cloud LPU (temp=0.2)."),
        ("Implementation", "[X] OpenAI-compatible Hosted Inference (Groq Cloud API)"),
        ("Integration Point", "Spring Boot endpoint: POST /api/summarize (port 8082) -> Groq API completions."),
        ("Expected Metric", "ROUGE-L > 0.65; zero hallucination tolerance; latency < 2.5s for 95% of requests."),
        ("Fallback", "Deterministic local rule-based heuristic summary extracted from title and description.")
    ]
    t_ai1 = doc.add_table(rows=len(ai1_data), cols=2)
    t_ai1.alignment = WD_TABLE_ALIGNMENT.CENTER
    for idx, (l, v) in enumerate(ai1_data):
        r = t_ai1.rows[idx]
        r.cells[0].text = l; r.cells[1].text = v
        r.cells[0].paragraphs[0].runs[0].font.bold = True
        set_cell_shading(r.cells[0], HEX_META_LABEL)
        set_cell_margins(r.cells[0], 80, 80, 120, 120)
        set_cell_margins(r.cells[1], 80, 80, 120, 120)
        r.cells[0].width = Inches(2.0); r.cells[1].width = Inches(5.0)

    # --- SECTION 7: NON-FUNCTIONAL REQUIREMENTS ---
    add_banner(doc, "7. NON-FUNCTIONAL REQUIREMENTS")
    nfr_headers = ["NFR ID", "Category", "Name", "Measurable Requirement Specification"]
    nfr_rows = [
        ["NFR-PERF-001", "Performance", "API Latency", "Standard REST endpoints must respond within 1.5s under normal load."],
        ["NFR-PERF-002", "Performance", "AI Inference", "Groq AI ticket summarization must complete within 3.0s for 95% of requests."],
        ["NFR-PERF-003", "Performance", "UI Load Time", "React dashboard must fully render charts and tables within 2.5s on 4G connection."],
        ["NFR-SEC-001", "Security", "Stateless JWT", "All private endpoints require valid HMAC-SHA256 Bearer JWT expiring in 24 hours."],
        ["NFR-SEC-002", "Security", "Password Hash", "Passwords hashed using BCrypt (cost factor 10); plaintext passwords never stored."],
        ["NFR-SEC-003", "Security", "Validation", "Server-side JSR-380 validation; parameterized queries prevent SQL injection."],
        ["NFR-SEC-004", "Security", "Attachments", "Restricted to images (PNG/JPG/GIF/WebP), max 5MB each, max 5 photos per ticket."],
        ["NFR-SCAL-001", "Scalability", "Concurrency", "System must support >= 100 concurrent users without 5xx errors."],
        ["NFR-REL-001", "Reliability", "Uptime", "Platform must maintain 99.5% operational uptime during demonstration."],
        ["NFR-REL-002", "Reliability", "Error Format", "Standardized RFC 7807 JSON error responses; no exposed Java stack traces."],
        ["NFR-USE-001", "Usability", "Responsive", "UI fully responsive across viewports from 375px smartphones to desktop."],
        ["NFR-USE-002", "Usability", "Accessibility", "Compliant with WCAG 2.1 AA with contrast >= 4.5:1 and keyboard navigation."],
        ["NFR-MAINT-001", "Maintainability", "Layered Code", "Spring Boot microservices follow Controller -> Service -> Repository."],
        ["NFR-MAINT-002", "Maintainability", "OpenAPI", "REST endpoints documented via Swagger UI accessible at /swagger-ui.html."],
        ["NFR-COMP-001", "Compliance", "DPDPA 2023", "User data processing complies with Digital Personal Data Protection Act 2023."]
    ]
    add_table_data(doc, nfr_headers, nfr_rows, [Inches(1.2), Inches(1.1), Inches(1.4), Inches(3.3)])

    # --- SECTION 8: DATABASE DESIGN ---
    add_banner(doc, "8. DATABASE DESIGN")
    add_subheading(doc, "8.1 Entity Descriptions")
    add_body(doc, "Primary tables hosted in MySQL microservices_db include: users, tickets, ticket_assignments, ticket_attachments, articles, article_versions, and audit_logs.")

    tbl_users_headers = ["Column", "Type", "Constraints", "Description"]
    tbl_users_rows = [
        ["id", "BIGINT", "PRIMARY KEY, AUTO_INCREMENT", "Unique internal user ID."],
        ["username", "VARCHAR(50)", "NOT NULL, UNIQUE", "Alphanumeric login identifier."],
        ["email", "VARCHAR(100)", "NOT NULL, UNIQUE", "Official institutional email."],
        ["password_hash", "VARCHAR(255)", "NOT NULL", "BCrypt hashed password."],
        ["role", "VARCHAR(50)", "NOT NULL, DEFAULT 'ROLE_USER'", "Security authority role."],
        ["status", "VARCHAR(20)", "NOT NULL, DEFAULT 'APPROVED'", "APPROVED, PENDING, SUSPENDED."],
        ["name, phone, dept", "VARCHAR", "NULLABLE", "Profile contact and department details."],
        ["created_at, last_login", "DATETIME", "DEFAULT CURRENT_TIMESTAMP", "User lifecycle timestamps."]
    ]
    add_table_data(doc, tbl_users_headers, tbl_users_rows, [Inches(1.8), Inches(1.2), Inches(2.0), Inches(2.0)])

    # --- SECTION 9: API DESIGN OVERVIEW ---
    add_banner(doc, "9. API DESIGN OVERVIEW")
    api_headers = ["Method", "Endpoint", "Auth Required", "Description"]
    api_rows = [
        ["POST", "/api/auth/register", "No", "Registers new user account; auto-approves employee, flags staff PENDING."],
        ["POST", "/api/auth/login", "No", "Authenticates credentials via BCrypt; returns signed Bearer JWT."],
        ["GET", "/api/auth/users/me", "Yes", "Retrieves profile of currently authenticated caller."],
        ["GET", "/api/auth/users/pending", "Yes (ADMIN)", "Lists user accounts awaiting administrator verification."],
        ["POST", "/api/auth/users/{id}/approve", "Yes (ADMIN)", "Approves pending staff account."],
        ["GET", "/api/tickets", "Yes", "Lists tickets with status, priority, and search filters."],
        ["POST", "/api/tickets", "Yes", "Creates new ticket with SLA resolution target calculation."],
        ["GET", "/api/tickets/{id}", "Yes", "Fetches complete ticket details including thread and attachments."],
        ["PUT", "/api/tickets/{id}/status", "Yes (Agent/Mgr)", "Updates ticket status (OPEN, IN PROGRESS, RESOLVED, CLOSED)."],
        ["POST", "/api/tickets/{id}/assign", "Yes (Agent/Mgr)", "Assigns ticket to technician and records assignment history."],
        ["POST", "/api/tickets/{id}/attachments", "Yes", "Uploads photo attachment (max 5MB, max 5 photos per ticket)."],
        ["POST", "/api/summarize", "Yes", "Calls Groq Cloud LLM to generate 5-part AI summary."],
        ["GET", "/api/tickets/stats", "Yes (Mgr/Admin)", "Aggregates KPI metrics: volume, MTTR, SLA compliance %."],
        ["GET", "/api/articles", "Yes", "Lists published Knowledge Base troubleshooting guides."],
        ["POST", "/api/articles", "Yes (Agent/Admin)", "Publishes new KB article with initial version 1.0."],
        ["GET", "/api/audit-logs", "Yes (ADMIN)", "Lists immutable system security audit logs."]
    ]
    add_table_data(doc, api_headers, api_rows, [Inches(1.0), Inches(2.4), Inches(1.3), Inches(2.3)])

    # --- SECTION 10: DEVOPS & DEPLOYMENT ---
    add_banner(doc, "10. DEVOPS & DEPLOYMENT PLAN")
    add_subheading(doc, "10.1 CI/CD Pipeline & Local Orchestration")
    add_body(doc, "The Jenkins automated pipeline covers 9 stages: Source Checkout -> Backend Build -> Unit Tests -> Code Quality -> Frontend Build -> Docker Build -> Docker Registry Push -> Deployment -> Health Checks. Locally, start-everything.ps1 verifies MySQL, builds JARs, starts Eureka, Auth Service, User Service, API Gateway, and launches the React frontend.")

    # --- SECTION 11 & 12: TIMELINE & ROLES ---
    add_banner(doc, "11. TIMELINE & 12. TEAM COMPOSITION")
    team_headers = ["Member Name", "Branch / Year", "Role", "Responsibilities"]
    team_rows = [
        ["AJAY SHARMA S", "AD / III-Year", "Frontend Lead", "React 18 SPA, Recharts dashboards, responsive UI, AI modal integration."],
        ["ASWIN R A", "AD / III-Year", "AI / NLP Lead", "Groq Cloud LLM integration, prompt engineering, Scikit-learn categorization."],
        ["BHUVANESWARAN U", "AD / III-Year", "Backend Lead", "Spring Boot microservices, API Gateway, Eureka, MySQL DB, JWT security, Docker."]
    ]
    add_table_data(doc, team_headers, team_rows, [Inches(1.6), Inches(1.2), Inches(1.4), Inches(2.8)])

    # --- SECTION 13: RISK REGISTER ---
    add_banner(doc, "13. RISK REGISTER")
    risk_headers = ["ID", "Risk Description", "Prob.", "Impact", "Mitigation Strategy"]
    risk_rows = [
        ["R01", "Groq API latency or rate limits during peak demo usage", "M", "H", "30s client timeout + deterministic rule-based fallback heuristic."],
        ["R02", "Microservice port conflicts on demo workstation", "M", "H", "start-everything.ps1 checks port bindings prior to process startup."],
        ["R03", "Disk exhaustion from excessive ticket photo uploads", "M", "M", "Strict 5MB per-file upload cap and max 5 attachments per ticket."],
        ["R04", "Stale Knowledge Base articles misinforming users", "L", "H", "Version snapshot archiving allows one-click rollback of articles."],
        ["R05", "Privilege escalation via forged JWT tokens", "L", "C", "HMAC-SHA256 verification on all endpoints with 24h expiration."]
    ]
    add_table_data(doc, risk_headers, risk_rows, [Inches(0.6), Inches(2.6), Inches(0.6), Inches(0.6), Inches(2.6)])

    # --- SAMPLE CODES & OUTPUTS ---
    add_banner(doc, "SAMPLE CODES & SAMPLE OUTPUTS")
    add_subheading(doc, "OpenAiSummarizeService.java (Groq LLM Integration)")
    sample_code_snippet = (
        "public String summarize(SummarizeRequest.TicketData ticket) {\n"
        "    String userPrompt = \"Ticket ID: \" + ticket.getId() + \"\\nTitle: \" + ticket.getTitle();\n"
        "    HttpRequest request = HttpRequest.newBuilder()\n"
        "        .uri(URI.create(apiUrl))\n"
        "        .header(\"Authorization\", \"Bearer \" + apiKey.trim())\n"
        "        .header(\"Content-Type\", \"application/json\")\n"
        "        .POST(HttpRequest.BodyPublishers.ofString(jsonPayload)).build();\n"
        "    HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());\n"
        "    return objectMapper.readTree(response.body()).path(\"choices\").get(0).path(\"message\").path(\"content\").asText();\n"
        "}"
    )
    add_code_block(doc, sample_code_snippet)

    add_subheading(doc, "GitHub Source Code Repository")
    p_git = doc.add_paragraph()
    p_git.add_run("Repository URL: https://github.com/AjaySharma-S/SmartHelpDesk").font.bold = True

    p_end = doc.add_paragraph()
    p_end.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r_end = p_end.add_run("\n\nEND OF SRS DOCUMENT — Version 2.0\nFull Stack Java (AI-Integrated) Training Programme | Karpagam College of Engineering")
    r_end.font.bold = True
    r_end.font.color.rgb = NAVY

    doc.save(output_path)
    print(f"Comprehensive DOCX successfully built at: {output_path}")

if __name__ == "__main__":
    generate_docx("test_full.docx")
