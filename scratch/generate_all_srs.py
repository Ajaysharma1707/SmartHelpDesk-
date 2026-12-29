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

WORKSPACE_DIR = r"c:\Users\ajayo\OneDrive\Desktop\SmartHelpDesk"
HTML_FILE = os.path.join(WORKSPACE_DIR, "SmartHelpDesk_SRS_Document.html")
MD_FILE = os.path.join(WORKSPACE_DIR, "SmartHelpDesk_SRS_Document.md")
DOCX_FILE = os.path.join(WORKSPACE_DIR, "SmartHelpDesk_SRS_Document.docx")
PDF_FILE = os.path.join(WORKSPACE_DIR, "SmartHelpDesk_SRS_Document.pdf")

print("Building SmartHelpDesk SRS in all formats...")
