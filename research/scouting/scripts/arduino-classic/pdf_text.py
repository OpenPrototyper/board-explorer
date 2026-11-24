"""Extract text from PDFs, one .txt per PDF, with page markers.

Usage: uv run --with pypdf python3 -I pdf_text.py <outdir> <pdf> [<pdf> ...]
"""
import os
import sys
from pypdf import PdfReader

out = sys.argv[1]
os.makedirs(out, exist_ok=True)
for p in sys.argv[2:]:
    r = PdfReader(p)
    parts = []
    for i, page in enumerate(r.pages, 1):
        try:
            t = page.extract_text() or ''
        except Exception as e:  # noqa
            t = f'[extract error {e}]'
        parts.append(f'\n=== PAGE {i} ===\n{t}')
    meta = r.metadata or {}
    name = os.path.basename(p).rsplit('.', 1)[0]
    with open(os.path.join(out, name + '.txt'), 'w') as f:
        f.write(f'PAGES {len(r.pages)} META {dict(meta)}\n')
        f.write(''.join(parts))
    print(name, len(r.pages), sum(len(x) for x in parts), 'chars')
