"""Print text of a PDF: pdftext.py FILE.pdf [REGEX] [MAXCHARS_PER_PAGE] [PAGES like 1-3]"""
import re
import sys

from pypdf import PdfReader

f = sys.argv[1]
rx = re.compile(sys.argv[2], re.I) if len(sys.argv) > 2 and sys.argv[2] else None
maxc = int(sys.argv[3]) if len(sys.argv) > 3 else 3000
pages = None
if len(sys.argv) > 4:
    a, _, b = sys.argv[4].partition("-")
    pages = range(int(a) - 1, int(b or a))
r = PdfReader(f)
print("pages", len(r.pages), "meta", {k: str(v)[:80] for k, v in (r.metadata or {}).items()})
for i, p in enumerate(r.pages):
    if pages is not None and i not in pages:
        continue
    t = p.extract_text() or ""
    if rx:
        for line in t.splitlines():
            if rx.search(line):
                print(f"p{i + 1}: {line[:200]}")
    else:
        print(f"--- page {i + 1} ({len(t)} chars)")
        print(t[:maxc])
