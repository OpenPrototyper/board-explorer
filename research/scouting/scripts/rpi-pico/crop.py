import sys, os
import pymupdf
pdf, out, page_no, x0, y0, x1, y1, dpi = sys.argv[1], sys.argv[2], int(sys.argv[3]), *map(float, sys.argv[4:8]), int(sys.argv[8])
rot = int(sys.argv[9]) if len(sys.argv) > 9 else 0
doc = pymupdf.open(pdf)
page = doc[page_no - 1]
# coordinates given as fractions of page width/height
r = page.rect
clip = pymupdf.Rect(r.x0 + x0 * r.width, r.y0 + y0 * r.height, r.x0 + x1 * r.width, r.y0 + y1 * r.height)
mat = pymupdf.Matrix(dpi / 72, dpi / 72).prerotate(rot)
pix = page.get_pixmap(matrix=mat, clip=clip)
pix.save(out)
print(out, pix.width, pix.height)
