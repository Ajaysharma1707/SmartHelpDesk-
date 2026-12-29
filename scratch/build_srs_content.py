# -*- coding: utf-8 -*-
"""
SmartHelpDesk SRS Content Module
Contains all 14 IEEE-standard sections + Front Matter + Sample Codes + Sample Outputs.
"""

def get_content():
    # Markdown content
    from srs_data import get_markdown_text, get_html_text
    return {
        "markdown": get_markdown_text(),
        "html": get_html_text()
    }
