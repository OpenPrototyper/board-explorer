# Usage: uv run --with pypdf python3 -I pdftext.py <pdf> [maxchars] [pages]
import sys
from pypdf import PdfReader
r = PdfReader(sys.argv[1])
mx = int(sys.argv[2]) if len(sys.argv) > 2 else 4000
pages = range(len(r.pages))
if len(sys.argv) > 3:
    a, b = sys.argv[3].split('-'); pages = range(int(a)-1, min(int(b), len(r.pages)))
print('pages', len(r.pages), 'meta', {k: str(v)[:80] for k, v in (r.metadata or {}).items()})
out = ''
for i in pages:
    out += f'\n--- page {i+1} ---\n' + (r.pages[i].extract_text() or '')
print(out[:mx])
