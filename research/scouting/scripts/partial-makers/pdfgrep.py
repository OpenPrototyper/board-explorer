"""Usage: python3 -I pdfgrep.py PDF REGEX [context_chars]
Prints page number and context for each regex match in the PDF text."""
import sys, re
import pypdf

pdf, rx = sys.argv[1], re.compile(sys.argv[2], re.I)
ctx = int(sys.argv[3]) if len(sys.argv) > 3 else 200
rd = pypdf.PdfReader(pdf)
n = 0
for i, pg in enumerate(rd.pages):
    try:
        t = pg.extract_text() or ""
    except Exception as e:  # noqa
        print("page", i + 1, "extract fail", e)
        continue
    t = re.sub(r"\s+", " ", t)
    for m in rx.finditer(t):
        n += 1
        if n > 40:
            sys.exit(0)
        s = max(0, m.start() - ctx)
        print(f"[p{i+1}] ...{t[s:m.end()+ctx]}...")
print("pages", len(rd.pages), "matches", n)
