"""Usage: python3 -I render.py PDF OUTDIR [zoom] [pages e.g. 0,1]
Renders pages to PNG in OUTDIR (separate from the download dir) and prints text."""
import sys, os
import fitz

pdf, out = sys.argv[1], sys.argv[2]
zoom = float(sys.argv[3]) if len(sys.argv) > 3 else 2.0
os.makedirs(out, exist_ok=True)
doc = fitz.open(pdf)
pages = [int(x) for x in sys.argv[4].split(",")] if len(sys.argv) > 4 else range(len(doc))
base = os.path.splitext(os.path.basename(pdf))[0]
for i in pages:
    pg = doc[i]
    pix = pg.get_pixmap(matrix=fitz.Matrix(zoom, zoom))
    p = os.path.join(out, f"{base}_p{i}.png")
    pix.save(p)
    print(p, pix.width, pix.height, "pagesize_pt", pg.rect)
