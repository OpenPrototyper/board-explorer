"""Search a PDF's text for regex patterns; print page numbers and context lines.
Usage: pdfgrep.py file.pdf [--first N chars of page1] pattern1 [pattern2 ...]"""
import sys, re
from pypdf import PdfReader

r = PdfReader(sys.argv[1])
pats = sys.argv[2:]
print("pages:", len(r.pages))
t0 = r.pages[0].extract_text() or ""
print("page1:", " ".join(t0.split())[:400])
for i, p in enumerate(r.pages):
    t = p.extract_text() or ""
    lines = t.splitlines()
    for j, l in enumerate(lines):
        for pat in pats:
            if re.search(pat, l, re.I):
                ctx = " | ".join(x.strip() for x in lines[j:j + 2])
                print(f"p{i+1}: [{pat}] {ctx[:220]}")
                break
