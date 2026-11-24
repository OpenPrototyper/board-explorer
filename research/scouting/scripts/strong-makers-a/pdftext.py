import sys, re
from pypdf import PdfReader

path = sys.argv[1]
pages = sys.argv[2] if len(sys.argv) > 2 else None
grep = sys.argv[3] if len(sys.argv) > 3 else None
r = PdfReader(path)
print("PAGES", len(r.pages))
rng = range(len(r.pages))
if pages and pages != "all":
    a, b = pages.split("-") if "-" in pages else (pages, pages)
    rng = range(int(a) - 1, min(int(b), len(r.pages)))
for i in rng:
    try:
        t = r.pages[i].extract_text() or ""
    except Exception as e:
        t = f"<err {e}>"
    if grep:
        for line in t.splitlines():
            if re.search(grep, line, re.I):
                print(f"p{i+1}: {line[:200]}")
    else:
        print(f"===== page {i+1}")
        print(t[:6000])
