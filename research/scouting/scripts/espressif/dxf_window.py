"""Bounding box of all entities on a layer inside a window.
Usage: uv run --with ezdxf python3 -I dxf_window.py FILE LAYER x0 y0 x1 y1 [name]..."""
import sys
import ezdxf
from ezdxf import bbox

doc = ezdxf.readfile(sys.argv[1])
msp = doc.modelspace()
layer = sys.argv[2]
args = sys.argv[3:]
ents = [e for e in msp if e.dxf.layer == layer]
boxes = []
for e in ents:
    b = bbox.extents([e])
    if b.has_data:
        boxes.append((b.extmin.x, b.extmin.y, b.extmax.x, b.extmax.y))
i = 0
while i + 4 < len(args) + 1 and i + 4 <= len(args):
    x0, y0, x1, y1 = map(float, args[i:i + 4])
    name = args[i + 4] if i + 4 < len(args) and not args[i + 4].replace('.', '').replace('-', '').isdigit() else ""
    step = 5 if name else 4
    sel = [b for b in boxes if b[0] >= x0 and b[1] >= y0 and b[2] <= x1 and b[3] <= y1]
    if sel:
        mnx = min(b[0] for b in sel); mny = min(b[1] for b in sel); mxx = max(b[2] for b in sel); mxy = max(b[3] for b in sel)
        print(f"{name or 'win'}: n={len(sel)} x {mnx:.3f}..{mxx:.3f} y {mny:.3f}..{mxy:.3f} size {mxx-mnx:.3f} x {mxy-mny:.3f} centre ({(mnx+mxx)/2:.3f},{(mny+mxy)/2:.3f})")
    else:
        print(f"{name or 'win'}: none")
    i += step
