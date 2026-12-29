# -*- coding: utf-8 -*-
"""
SmartHelpDesk SRS Data - Part 1
Sections: Cover, Certificate, Problem Statement, Cover Table, Revision History,
Section 1 (Introduction), Section 2 (Overall Description), Section 3 (Architecture),
Section 4 (External Interfaces).
"""

COVER_PAGE_HTML = """
<div class="page cover-page">
    <div class="institution-header">
        <div class="logo-box">
            <div class="inst-name">KARPAGAM</div>
            <div class="inst-sub">COLLEGE OF ENGINEERING</div>
            <div class="inst-tag">Rediscover | Refine | Redefine</div>
        </div>
        <div class="accreditations">
            <span class="badge naac">NAAC A+ GRADE</span>
            <span class="badge nba">NBA ACCREDITED</span>
        </div>
    </div>
    
    <div class="cover-body">
        <h1 class="doc-main-title">INTERNSHIP REPORT</h1>
        
        <div class="submission-block">
            <p class="sub-label">Submitted by</p>
            <div class="student-name">AJAY SHARMA S &ndash; 717824I204</div>
            <div class="student-name">ASWIN R A &ndash; 717824I208</div>
            <div class="student-name">BHUVANESWARAN U &ndash; 717824I212</div>
        </div>
        
        <div class="degree-block">
            <p class="degree-label">in fulfillment for the award of the degree of</p>
            <h2 class="degree-title">BACHELOR OF ENGINEERING</h2>
            <p class="in-label">IN</p>
            <h2 class="branch-title">ARTIFICIAL INTELLIGENCE AND DATA SCIENCE</h2>
        </div>
    </div>
    
    <div class="cover-footer">
        <h3>DEPARTMENT OF ARTIFICIAL INTELLIGENCE AND DATA SCIENCE</h3>
        <h3>KARPAGAM COLLEGE OF ENGINEERING, COIMBATORE &ndash; 641 032</h3>
        <p class="academic-year">Academic Year 2026 &ndash; 2027</p>
    </div>
</div>
"""

CERTIFICATE_HTML = """
<div class="page certificate-page">
    <div class="institution-header">
        <div class="logo-box">
            <div class="inst-name">KARPAGAM</div>
            <div class="inst-sub">COLLEGE OF ENGINEERING</div>
            <div class="inst-tag">Rediscover | Refine | Redefine</div>
        </div>
        <div class="accreditations">
            <span class="badge naac">NAAC A+ GRADE</span>
            <span class="badge nba">NBA ACCREDITED</span>
        </div>
    </div>
    
    <div class="cert-body">
        <h2 class="cert-title">CERTIFICATE</h2>
        <div class="cert-rule"></div>
        
        <p class="cert-text">
            This is to certify that the Internship report entitled <strong>&ldquo;Smart Helpdesk Ticketing Solution for IT Services&rdquo;</strong> submitted by <strong>AJAY SHARMA S (717824I204)</strong>, <strong>ASWIN R A (717824I208)</strong>, and <strong>BHUVANESWARAN U (717824I212)</strong> is bonafide work done by them and submitted during the <strong>2026 &ndash; 2027</strong> academic year, in fulfillment of the requirements for the award of the degree of <strong>BACHELOR OF ENGINEERING in ARTIFICIAL INTELLIGENCE AND DATA SCIENCE</strong>.
        </p>
        
        <p class="cert-text">
            The project work embodies authentic engineering research and implementation carried out under the Full Stack Java (AI-Integrated) Training Programme, adhering to high standards of software quality and academic integrity.
        </p>
        
        <div class="cert-signatures">
            <div class="sig-box">
                <div class="sig-line"></div>
                <p><strong>Faculty Incharge</strong></p>
                <p>Department of AI &amp; DS</p>
            </div>
            <div class="sig-box">
                <div class="sig-line"></div>
                <p><strong>Head of the Department</strong></p>
                <p>Department of AI &amp; DS</p>
            </div>
        </div>
    </div>
</div>
"""

PROBLEM_STATEMENT_HTML = """
<div class="page problem-statement-page">
    <div class="section-banner">PROBLEM STATEMENT</div>
    
    <div class="prose-content">
        <p>
            In modern enterprise environments, rapid digital transformation and hybrid work cultures have led to an unprecedented volume of internal IT service requests spanning hardware failures, software licensing, virtual private networks (VPN), security credentials, and infrastructure outages. At present, IT service desk management across corporate enterprises and governmental departments is predominantly manual, disjointed, and reactive. Employees report incidents through informal communication channels, unstructured email threads, or legacy spreadsheets. This disorganized approach causes critical tickets to languish in unmonitored queues, obscuring priority levels and leading to severe Service Level Agreement (SLA) violations. IT support technicians are overwhelmed with repetitive triaging, high cognitive load, and lack of historical context, resulting in elongated Mean Time to Resolution (MTTR), repeated user dissatisfaction, and lost organizational productivity. Moreover, IT operations leaders lack centralized, real-time visibility into systemic asset health, technician workload distribution, and recurring failure trends across departments.
        </p>
        <p>
            The <strong>Smart Helpdesk Ticketing Solution for IT Services</strong> replaces these cumbersome, manual processes with a proactive, AI-driven, multi-tiered enterprise service management platform. Built upon an enterprise-grade microservices architecture using Java 17 and Spring Boot 3.x, the system incorporates a Spring Cloud Gateway for unified ingress and a Netflix Eureka Service Registry for resilient service discovery and load balancing. The platform seamlessly integrates an advanced Generative AI and NLP Engine powered by Groq-accelerated Large Language Models (LLaMA 3.3 70B and GPT-OSS models) capable of sub-second zero-shot ticket summarization, observable root symptom isolation, actionable troubleshooting recommendations, and business impact estimation. Complementing the LLM, an automated Scikit-learn NLP classification pipeline intelligently categorizes incoming tickets into domain verticals (Hardware, Network, Software, Access) and autonomously routes them to specialized resolver teams while dynamically establishing priority-driven SLA countdown timers. A comprehensive Knowledge Base repository with version control allows technicians to publish and rollback standardized solutions, enabling rapid self-service resolution. Granular Role-Based Access Control (RBAC) securely demarcates workflows for Employees, Support Agents, IT Operations Managers, and Administrators, supported by presence heartbeats and immutable audit logs. The responsive React 18 single-page application features rich Recharts analytics dashboards, full-text search, multi-file attachment management, and instant notifications. Containerized with Docker and automated through a Jenkins CI/CD pipeline, the platform covers the entire software development lifecycle from rigorous IEEE 830 requirements specification to cloud-ready production deployment.
        </p>
    </div>
</div>
"""
