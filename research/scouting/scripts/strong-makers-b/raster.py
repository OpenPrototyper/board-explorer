"""Rasterise PDF pages to PNG: raster.py FILE.pdf OUTDIR [ZOOM] [PAGES like 1-2]. Also prints page text."""
import os
import sys

import fitz  # pymupdf

f, out = sys.argv[1], sys.argv[2]
zoom = float(sys.argv[3]) if len(sys.argv) > 3 else 2.0
os.makedirs(out, exist_ok=True)
doc = fitz.open(f)
pages = range(doc.page_count)
if len(sys.argv) > 4:
    a, _, b = sys.argv[4].partition("-")
    pages = range(int(a) - 1, int(b or a))
for i in pages:
    p = doc[i]
    print(f"page {i + 1} size_pt={p.rect.width:.0f}x{p.rect.height:.0f} text_chars={len(p.get_text())}")
    pix = p.get_pixmap(matrix=fitz.Matrix(zoom, zoom))
    path = os.path.join(out, f"p{i + 1}.png")
    pix.save(path)
    print("saved", path, pix.width, pix.height)
