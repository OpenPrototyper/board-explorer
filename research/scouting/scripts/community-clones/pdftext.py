"""Print page count and text of a PDF. Usage: pdftext.py file.pdf [maxchars_per_page]"""
import sys
from pypdf import PdfReader

r = PdfReader(sys.argv[1])
lim = int(sys.argv[2]) if len(sys.argv) > 2 else 3000
print("pages:", len(r.pages), "meta:", r.metadata)
for i, p in enumerate(r.pages):
    t = p.extract_text() or ""
    print(f"--- page {i+1} ({len(t)} chars)")
    print(t[:lim])
