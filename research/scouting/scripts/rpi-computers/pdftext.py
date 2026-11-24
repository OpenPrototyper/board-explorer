import sys, os
from pypdf import PdfReader

# usage: pdftext.py <pdf> <outdir> [maxpages]
pdf = sys.argv[1]
out = sys.argv[2]
maxp = int(sys.argv[3]) if len(sys.argv) > 3 else 10000
os.makedirs(out, exist_ok=True)
r = PdfReader(pdf)
meta = r.metadata or {}
name = os.path.basename(pdf).rsplit('.', 1)[0]
with open(os.path.join(out, name + '.txt'), 'w') as f:
    f.write(f"### META pages={len(r.pages)} {dict(meta)}\n")
    for i, p in enumerate(r.pages[:maxp]):
        try:
            t = p.extract_text() or ''
        except Exception as e:
            t = f'[extract error {e}]'
        f.write(f"\n### PAGE {i+1}\n{t}\n")
print(name, len(r.pages))
