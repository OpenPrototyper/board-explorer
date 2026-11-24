# Measure closed shapes in a vector component-location drawing, in mm from the board centre.
# Board extents = bounding box of the figure's paths, minus the USB overhang at the top.
import sys, pymupdf
src, pno = sys.argv[1], int(sys.argv[2])
pg = pymupdf.open(src)[pno-1]
H = pg.rect.height
ds = [d for d in pg.get_drawings() if 0.12*H < d['rect'].y0 and d['rect'].y1 < 0.9*H]
x0 = min(d['rect'].x0 for d in ds); x1 = max(d['rect'].x1 for d in ds)
y0 = min(d['rect'].y0 for d in ds); y1 = max(d['rect'].y1 for d in ds)
s = 21.0 / (x1 - x0)
# board top edge: USB overhangs; board height 51 mm -> top = y1 - 51/s
top = y1 - 51.0 / s
cx, cy = (x0 + x1) / 2, (top + y1) / 2
print(f"fig bbox pt x {x0:.1f}-{x1:.1f} y {y0:.1f}-{y1:.1f}; scale {s:.4f} mm/pt; overhang above board {(top-y0)*s:.2f} mm")
seen = set()
for d in sorted(ds, key=lambda d: -d['rect'].width * d['rect'].height):
    r = d['rect']; w, h = r.width * s, r.height * s
    if w > 15 or w < 1.5 or h < 1.5: continue
    x, y = ((r.x0 + r.x1) / 2 - cx) * s, -((r.y0 + r.y1) / 2 - cy) * s
    key = (round(x, 1), round(y, 1))
    if key in seen: continue
    seen.add(key)
    print(f"  centre x={x:6.2f} y={y:6.2f}  size {w:5.2f} x {h:5.2f} mm  items={len(d['items'])}")
