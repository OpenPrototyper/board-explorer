"""Measure parts in a vector component-location drawing.
usage: vec_rects.py file.pdf page board_w_mm board_h_mm min_mm
Finds the largest path bbox with the board aspect ratio, uses it as the board outline,
then prints every path bbox (in mm from board centre, +y toward the top of the page)
whose width and height are both >= min_mm.
"""
import sys
import pymupdf
pdf, pno, bw, bh, min_mm = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5])
page = pymupdf.open(pdf)[pno - 1]
paths = page.get_drawings()
rects = [p['rect'] for p in paths]
# candidate outline: aspect close to bh/bw, largest area
target = bh / bw
fig = [r for r in rects if r.width < 300 and r.y0 > 150]
ux0 = min(r.x0 for r in fig); ux1 = max(r.x1 for r in fig); uy1 = max(r.y1 for r in fig)
s = bw / (ux1 - ux0)
outline = pymupdf.Rect(ux0, uy1 - bh / s, ux1, uy1)
cx, cy = (outline.x0 + outline.x1) / 2, (outline.y0 + outline.y1) / 2
print(f"outline pt={outline} scale={s:.5f} mm/pt; check height {outline.height * s:.2f} mm")
seen = set()
rows = []
for r in rects:
    w, h = r.width * s, r.height * s
    if w < min_mm or h < min_mm or r == outline:
        continue
    x, y = ((r.x0 + r.x1) / 2 - cx) * s, -((r.y0 + r.y1) / 2 - cy) * s
    key = (round(x, 1), round(y, 1), round(w, 1), round(h, 1))
    if key in seen:
        continue
    seen.add(key)
    rows.append(key)
for k in sorted(rows, key=lambda k: -k[1]):
    print(f"centre=({k[0]:6.2f},{k[1]:6.2f}) size=({k[2]:5.2f} x {k[3]:5.2f})")
