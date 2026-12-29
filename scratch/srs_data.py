# -*- coding: utf-8 -*-
"""
SmartHelpDesk Master SRS Data Aggregator
Combines parts 1-6 into full HTML and full Markdown representations.
"""

from srs_sections_part1 import COVER_PAGE_HTML, CERTIFICATE_HTML, PROBLEM_STATEMENT_HTML
from srs_sections_part2 import SRS_COVER_TABLE_HTML, REVISION_HISTORY_HTML, SECTION_1_HTML, SECTION_2_HTML
from srs_sections_part3 import SECTION_3_HTML, SECTION_4_HTML
from srs_sections_part4 import SECTION_5_HTML
from srs_sections_part5 import SECTION_6_HTML, SECTION_7_HTML, SECTION_8_HTML
from srs_sections_part6 import SECTION_9_HTML, SECTION_10_HTML, SECTION_11_HTML, SECTION_12_HTML, SECTION_13_HTML, SECTION_14_HTML, SAMPLE_CODES_HTML, SAMPLE_OUTPUTS_HTML

CSS_STYLES = """
<style>
    @page {
        size: A4 portrait;
        margin: 18mm 16mm 18mm 16mm;
        @bottom-right {
            content: "Page " counter(page);
            font-size: 9pt;
            color: #64748B;
            font-family: Arial, sans-serif;
        }
    }
    
    * {
        box-sizing: border-box;
    }
    
    body {
        font-family: 'Segoe UI', Arial, Helvetica, sans-serif;
        font-size: 10.5pt;
        line-height: 1.55;
        color: #1E293B;
        margin: 0;
        padding: 0;
        background: #FFFFFF;
    }
    
    .page {
        page-break-after: always;
        padding: 0;
        margin: 0;
        position: relative;
    }
    
    .page:last-child {
        page-break-after: avoid;
    }
    
    /* Cover Page */
    .cover-page {
        text-align: center;
        padding-top: 40px;
        min-height: 900px;
    }
    
    .institution-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-bottom: 2px solid #E2E8F0;
        padding-bottom: 20px;
        margin-bottom: 50px;
    }
    
    .logo-box {
        text-align: left;
    }
    
    .inst-name {
        font-size: 24pt;
        font-weight: 800;
        letter-spacing: 2px;
        color: #1A365D;
    }
    
    .inst-sub {
        font-size: 11pt;
        font-weight: 600;
        color: #334155;
        letter-spacing: 1px;
    }
    
    .inst-tag {
        font-size: 8.5pt;
        color: #64748B;
        font-style: italic;
    }
    
    .accreditations {
        text-align: right;
    }
    
    .badge {
        display: inline-block;
        padding: 6px 12px;
        border-radius: 4px;
        font-weight: 700;
        font-size: 8.5pt;
        margin-left: 8px;
    }
    
    .naac {
        background: #FEF3C7;
        color: #92400E;
        border: 1px solid #F59E0B;
    }
    
    .nba {
        background: #E0F2FE;
        color: #075985;
        border: 1px solid #0284C7;
    }
    
    .cover-body {
        margin-top: 60px;
        margin-bottom: 80px;
    }
    
    .doc-main-title {
        font-size: 26pt;
        font-weight: 800;
        color: #0F172A;
        letter-spacing: 2px;
        margin-bottom: 40px;
    }
    
    .sub-label {
        font-size: 11pt;
        color: #475569;
        margin-bottom: 12px;
    }
    
    .student-name {
        font-size: 14pt;
        font-weight: 700;
        color: #1E293B;
        margin: 6px 0;
    }
    
    .degree-block {
        margin-top: 50px;
    }
    
    .degree-label, .in-label {
        font-size: 11pt;
        color: #475569;
        font-style: italic;
        margin: 8px 0;
    }
    
    .degree-title {
        font-size: 16pt;
        font-weight: 800;
        color: #1A365D;
        margin: 8px 0;
    }
    
    .branch-title {
        font-size: 15pt;
        font-weight: 800;
        color: #1A365D;
        margin: 8px 0;
    }
    
    .cover-footer {
        position: absolute;
        bottom: 30px;
        left: 0;
        right: 0;
        text-align: center;
        border-top: 1px solid #E2E8F0;
        padding-top: 20px;
    }
    
    .cover-footer h3 {
        font-size: 11pt;
        font-weight: 700;
        color: #1E293B;
        margin: 4px 0;
    }
    
    .academic-year {
        font-size: 10.5pt;
        font-weight: 600;
        color: #64748B;
        margin-top: 8px;
    }
    
    /* Certificate */
    .certificate-page {
        padding-top: 40px;
    }
    
    .cert-body {
        margin-top: 50px;
        padding: 0 20px;
    }
    
    .cert-title {
        text-align: center;
        font-size: 20pt;
        font-weight: 800;
        letter-spacing: 2px;
        color: #1A365D;
        margin-bottom: 10px;
    }
    
    .cert-rule {
        width: 120px;
        height: 3px;
        background: #1A365D;
        margin: 0 auto 40px auto;
    }
    
    .cert-text {
        font-size: 12pt;
        line-height: 1.8;
        text-align: justify;
        color: #1E293B;
        margin-bottom: 25px;
    }
    
    .cert-signatures {
        display: flex;
        justify-content: space-between;
        margin-top: 150px;
        padding: 0 40px;
    }
    
    .sig-box {
        text-align: center;
    }
    
    .sig-line {
        width: 180px;
        height: 1px;
        background: #334155;
        margin-bottom: 8px;
    }
    
    /* Section Banners */
    .section-banner {
        background: #1A365D;
        color: #FFFFFF;
        font-size: 13pt;
        font-weight: 800;
        letter-spacing: 1px;
        padding: 10px 16px;
        margin-bottom: 20px;
        margin-top: 10px;
        border-radius: 2px;
    }
    
    .header-band {
        background: #1A365D;
        color: #FFFFFF;
        padding: 16px 20px;
        text-align: center;
        margin-bottom: 25px;
        border-radius: 4px;
    }
    
    .srs-header-title {
        font-size: 18pt;
        font-weight: 800;
        margin: 0;
        letter-spacing: 1.5px;
    }
    
    .srs-header-sub {
        font-size: 11pt;
        font-weight: 400;
        opacity: 0.9;
        margin-top: 6px;
    }
    
    /* Headings */
    h3 {
        font-size: 12pt;
        font-weight: 700;
        color: #1A365D;
        margin-top: 22px;
        margin-bottom: 10px;
        border-bottom: 1.5px solid #E2E8F0;
        padding-bottom: 4px;
    }
    
    h4 {
        font-size: 11pt;
        font-weight: 700;
        color: #0F172A;
        margin-top: 16px;
        margin-bottom: 6px;
    }
    
    p {
        margin-top: 0;
        margin-bottom: 12px;
        text-align: justify;
    }
    
    ul, ol {
        margin-top: 0;
        margin-bottom: 14px;
        padding-left: 24px;
    }
    
    li {
        margin-bottom: 5px;
    }
    
    /* Tables */
    .data-table, .meta-table {
        width: 100%;
        border-collapse: collapse;
        margin-bottom: 22px;
        font-size: 9.5pt;
    }
    
    .data-table th, .meta-table th {
        background: #1A365D;
        color: #FFFFFF;
        font-weight: 700;
        text-align: left;
        padding: 8px 10px;
        border: 1px solid #1A365D;
    }
    
    .data-table td, .meta-table td {
        padding: 7px 10px;
        border: 1px solid #CBD5E1;
        vertical-align: top;
    }
    
    .data-table tr:nth-child(even) {
        background: #F8FAFC;
    }
    
    .meta-label {
        background: #F1F5F9;
        font-weight: 700;
        color: #1E293B;
        width: 30%;
        border: 1px solid #CBD5E1;
        padding: 8px 12px;
    }
    
    .meta-value {
        border: 1px solid #CBD5E1;
        padding: 8px 12px;
    }
    
    /* Use Case Cards */
    .uc-card {
        margin-bottom: 18px;
        border: 1px solid #CBD5E1;
        border-radius: 4px;
        overflow: hidden;
    }
    
    .uc-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 9pt;
    }
    
    .uc-header {
        background: #F1F5F9;
        font-weight: 700;
        color: #1E293B;
        padding: 6px 10px;
        border: 1px solid #CBD5E1;
        vertical-align: top;
    }
    
    .uc-val {
        padding: 6px 10px;
        border: 1px solid #CBD5E1;
        vertical-align: top;
    }
    
    .flow-list {
        margin: 0;
        padding-left: 18px;
    }
    
    .flow-list li {
        margin-bottom: 4px;
    }
    
    .alt-list {
        margin: 0;
        padding-left: 16px;
        list-style-type: square;
    }
    
    .alt-list li {
        margin-bottom: 4px;
    }
    
    /* Code & Architecture */
    .code-box, .arch-box {
        background: #0F172A;
        color: #F8FAFC;
        padding: 14px;
        border-radius: 4px;
        margin-bottom: 20px;
        overflow-x: auto;
    }
    
    .code-box pre, .arch-box pre {
        margin: 0;
        font-family: 'Consolas', 'Courier New', monospace;
        font-size: 8pt;
        line-height: 1.4;
    }
    
    .arch-box {
        background: #F8FAFC;
        border: 1.5px solid #CBD5E1;
        color: #0F172A;
        text-align: center;
        padding: 18px;
    }
    
    .arch-layer-title {
        font-weight: 800;
        font-size: 11pt;
        color: #1A365D;
        margin-bottom: 12px;
        letter-spacing: 1px;
    }
    
    .arch-layer {
        background: #FFFFFF;
        border: 1px solid #94A3B8;
        border-radius: 4px;
        padding: 8px 12px;
        font-weight: 600;
        font-size: 9pt;
        display: inline-block;
        width: 90%;
        margin: 0 auto;
    }
    
    .arch-arrow {
        color: #1A365D;
        font-weight: 800;
        font-size: 12pt;
        margin: 4px 0;
    }
    
    .entity-title {
        background: #334155;
        color: #FFFFFF;
        font-size: 10pt;
        font-weight: 700;
        padding: 6px 12px;
        margin-top: 14px;
        margin-bottom: 0;
        border-radius: 2px 2px 0 0;
    }
    
    .note-box {
        background: #EFF6FF;
        border-left: 4px solid #2563EB;
        padding: 12px 16px;
        margin: 20px 0;
        font-size: 9.5pt;
        color: #1E3A8A;
    }
    
    .screen-card {
        background: #F8FAFC;
        border: 1px solid #E2E8F0;
        border-radius: 6px;
        padding: 14px 18px;
        margin-bottom: 16px;
    }
    
    .screen-card h4 {
        color: #1A365D;
        margin-top: 0;
    }
    
    .repo-box {
        background: #F1F5F9;
        border: 2px dashed #94A3B8;
        padding: 20px;
        text-align: center;
        border-radius: 6px;
        margin-top: 30px;
    }
    
    .repo-box h3 {
        border: none;
        margin-top: 0;
    }
    
    .repo-link {
        font-size: 13pt;
        font-weight: 700;
    }
    
    .repo-link a {
        color: #2563EB;
        text-decoration: none;
    }
    
    .end-band {
        background: #1A365D;
        color: #FFFFFF;
        text-align: center;
        padding: 12px;
        font-size: 10pt;
        font-weight: 700;
        margin-top: 40px;
        border-radius: 4px;
    }
</style>
"""

def get_html_text():
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Smart Helpdesk Ticketing Solution - System Requirements Specification</title>
    {CSS_STYLES}
</head>
<body>
    {COVER_PAGE_HTML}
    {CERTIFICATE_HTML}
    {PROBLEM_STATEMENT_HTML}
    {SRS_COVER_TABLE_HTML}
    {REVISION_HISTORY_HTML}
    {SECTION_1_HTML}
    {SECTION_2_HTML}
    {SECTION_3_HTML}
    {SECTION_4_HTML}
    {SECTION_5_HTML}
    {SECTION_6_HTML}
    {SECTION_7_HTML}
    {SECTION_8_HTML}
    {SECTION_9_HTML}
    {SECTION_10_HTML}
    {SECTION_11_HTML}
    {SECTION_12_HTML}
    {SECTION_13_HTML}
    {SECTION_14_HTML}
    {SAMPLE_CODES_HTML}
    {SAMPLE_OUTPUTS_HTML}
</body>
</html>
"""

def get_markdown_text():
    # Convert structured information into pristine GitHub Flavored Markdown
    import re
    # We will build a high quality Markdown document representing all sections.
    from srs_markdown_builder import build_markdown
    return build_markdown()
