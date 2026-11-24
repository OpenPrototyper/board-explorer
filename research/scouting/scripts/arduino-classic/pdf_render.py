"""Render PDF pages to PNG. Usage: pdf_render.py <pdf> <outdir> <dpi> <page> [<page> ...]
Optional clip: page given as N:x0,y0,x1,y1 in fractions of the page (0..1).
"""
import os
import sys
import fitz

pdf, out, dpi = sys.argv[1], sys.argv[2], int(sys.argv[3])
os.makedirs(out, exist_ok=True)
doc = fitz.open(pdf)
base = os.path.basename(pdf).rsplit('.', 1)[0]
for spec in sys.argv[4:]:
    clip = None
    if ':' in spec:
        p, c = spec.split(':')
        x0, y0, x1, y1 = map(float, c.split(','))
        page = doc[int(p) - 1]
        r = page.rect
        clip = fitz.Rect(r.x0 + x0 * r.width, r.y0 + y0 * r.height, r.x0 + x1 * r.width, r.y0 + y1 * r.height)
    else:
        p = spec
        page = doc[int(p) - 1]
    pix = page.get_pixmap(dpi=dpi, clip=clip)
    name = os.path.join(out, f'{base}-p{p}{"-clip" if clip else ""}.png')
    pix.save(name)
    print(name, pix.width, pix.height, 'page size pt', page.rect.width, page.rect.height)
