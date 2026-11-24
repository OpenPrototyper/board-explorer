"""Find a phrase in a PDF and print the text around each hit with page numbers.

Usage: uv run --with pypdf python3 -I pdf_find.py <pdf> <max_hits> <chars_after> <phrase> [<phrase> ...]
"""
import sys
from pypdf import PdfReader

pdf, max_hits, after = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
phrases = sys.argv[4:]
r = PdfReader(pdf)
print('pages', len(r.pages))
hits = {p: 0 for p in phrases}
for i, page in enumerate(r.pages, 1):
    try:
        t = page.extract_text() or ''
    except Exception:
        continue
    for ph in phrases:
        if hits[ph] >= max_hits:
            continue
        j = t.find(ph)
        if j >= 0:
            hits[ph] += 1
            print(f'--- p{i} [{ph}]')
            print(t[j:j + after])
    if all(h >= max_hits for h in hits.values()):
        break
