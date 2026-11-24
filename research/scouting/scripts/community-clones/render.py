"""Render a PDF page (or a clip of it) to PNG.
Usage: render.py file.pdf page(1-based) zoom out.png [x0 y0 x1 y1 as fractions]"""
import sys
import fitz

doc = fitz.open(sys.argv[1])
page = doc[int(sys.argv[2]) - 1]
zoom = float(sys.argv[3])
clip = None
if len(sys.argv) > 5:
    fx0, fy0, fx1, fy1 = map(float, sys.argv[5:9])
    r = page.rect
    clip = fitz.Rect(r.x0 + fx0 * r.width, r.y0 + fy0 * r.height, r.x0 + fx1 * r.width, r.y0 + fy1 * r.height)
pix = page.get_pixmap(matrix=fitz.Matrix(zoom, zoom), clip=clip)
pix.save(sys.argv[4])
print("saved", sys.argv[4], pix.width, pix.height, "page rect", page.rect)
