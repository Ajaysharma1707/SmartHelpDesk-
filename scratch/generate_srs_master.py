# -*- coding: utf-8 -*-
"""
SmartHelpDesk Comprehensive SRS Document Builder
Generates:
  - SmartHelpDesk_SRS_Document.md
  - SmartHelpDesk_SRS_Document.html
  - SmartHelpDesk_SRS_Document.docx
  - SmartHelpDesk_SRS_Document.pdf
"""

import os
import sys
import subprocess
import docx
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn

WORKSPACE = r"c:\Users\ajayo\OneDrive\Desktop\SmartHelpDesk"
HTML_PATH = os.path.join(WORKSPACE, "SmartHelpDesk_SRS_Document.html")
MD_PATH = os.path.join(WORKSPACE, "SmartHelpDesk_SRS_Document.md")
DOCX_PATH = os.path.join(WORKSPACE, "SmartHelpDesk_SRS_Document.docx")
PDF_PATH = os.path.join(WORKSPACE, "SmartHelpDesk_SRS_Document.pdf")

def build_all():
    print("=" * 60)
    print("Starting SmartHelpDesk SRS Document Generation")
    print("=" * 60)
    
    # We will write MD, HTML, DOCX, and PDF.
    import build_srs_content
    content_dict = build_srs_content.get_content()
    
    # 1. Write Markdown
    print("[1/4] Writing Markdown document...")
    with open(MD_PATH, "w", encoding="utf-8") as f:
        f.write(content_dict["markdown"])
    print(f"       -> Saved to {MD_PATH} ({os.path.getsize(MD_PATH):,} bytes)")
    
    # 2. Write HTML
    print("[2/4] Writing High-Fidelity HTML document...")
    with open(HTML_PATH, "w", encoding="utf-8") as f:
        f.write(content_dict["html"])
    print(f"       -> Saved to {HTML_PATH} ({os.path.getsize(HTML_PATH):,} bytes)")
    
    # 3. Generate PDF via Edge Headless
    print("[3/4] Generating PDF via Microsoft Edge Headless...")
    edge_exe = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
    if os.path.exists(edge_exe):
        cmd = [
            edge_exe,
            "--headless",
            "--disable-gpu",
            "--run-all-compositor-stages-before-draw",
            f"--print-to-pdf={PDF_PATH}",
            "--no-pdf-header-footer",
            HTML_PATH
        ]
        res = subprocess.run(cmd, capture_output=True, text=True)
        if os.path.exists(PDF_PATH) and os.path.getsize(PDF_PATH) > 0:
            print(f"       -> Successfully generated PDF: {PDF_PATH} ({os.path.getsize(PDF_PATH):,} bytes)")
        else:
            print(f"       -> PDF generation failed: {res.stderr}")
    else:
        print("       -> Microsoft Edge executable not found. Skipping PDF conversion.")
        
    # 4. Generate DOCX
    print("[4/4] Generating Word Document (.docx)...")
    try:
        import build_docx
        build_docx.generate_docx(DOCX_PATH)
        print(f"       -> Successfully generated DOCX: {DOCX_PATH} ({os.path.getsize(DOCX_PATH):,} bytes)")
    except Exception as e:
        print(f"       -> DOCX generation encountered error: {e}")
        
    print("=" * 60)
    print("SRS Generation Finished Successfully!")
    print("=" * 60)

if __name__ == "__main__":
    build_all()
