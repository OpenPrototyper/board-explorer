import sys, os
import fitz  # pymupdf
src_dir, out_dir = sys.argv[1], sys.argv[2]
os.makedirs(out_dir, exist_ok=True)
for f in sorted(os.listdir(src_dir)):
    if not f.lower().endswith('.pdf'):
        continue
    doc = fitz.open(os.path.join(src_dir, f))
    parts = []
    for i, page in enumerate(doc):
        parts.append(f"\n=== PAGE {i+1} ===\n" + page.get_text())
    open(os.path.join(out_dir, f[:-4] + '.txt'), 'w').write(''.join(parts))
    meta = doc.metadata
    print(f, 'pages', doc.page_count, 'title', meta.get('title'), 'mod', meta.get('modDate'))
