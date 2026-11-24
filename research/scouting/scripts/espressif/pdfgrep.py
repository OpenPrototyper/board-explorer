"""Search a PDF for regex patterns and print context.
Usage: uv run --with pymupdf python3 -I pdfgrep.py FILE CONTEXT_CHARS PATTERN [PATTERN...]
First prints page count and the first 400 chars of page 1 (version info)."""
import sys, re
import fitz

f, ctx, pats = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
doc = fitz.open(f)
p1 = doc[0].get_text()
print("pages", doc.page_count, "| p1:", re.sub(r"\s+", " ", p1)[:300])
for pat in pats:
    rx = re.compile(pat, re.I)
    hits = 0
    for i, p in enumerate(doc, 1):
        t = re.sub(r"[ \t]+", " ", p.get_text())
        for m in rx.finditer(t):
            hits += 1
            if hits > 6:
                break
            s = max(0, m.start() - 80)
            print(f"[{pat}] p{i}: ...{re.sub(chr(10), ' / ', t[s:m.end()+ctx])}...")
        if hits > 6:
            break
    if hits == 0:
        print(f"[{pat}] no hits")
