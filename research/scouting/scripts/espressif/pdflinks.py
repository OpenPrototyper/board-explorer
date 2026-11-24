"""List external URI links in PDFs, optionally filtered by regex.
Usage: uv run --with pymupdf python3 -I pdflinks.py REGEX FILE [FILE...]"""
import sys, re
import fitz

rx = re.compile(sys.argv[1], re.I)
for f in sys.argv[2:]:
    doc = fitz.open(f)
    seen = set()
    for i, p in enumerate(doc, 1):
        for l in p.get_links():
            u = l.get("uri")
            if u and rx.search(u) and u not in seen:
                seen.add(u)
                print(f.split("/")[-1], f"p{i}", u)
