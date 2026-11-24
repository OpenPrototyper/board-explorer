"""Dump polylines of given layers (points, width, closed) and group-wise extents.
Usage: uv run --with ezdxf python3 -I dxf_layer.py FILE LAYER [LAYER...]"""
import sys
import ezdxf
from ezdxf import bbox

doc = ezdxf.readfile(sys.argv[1])
msp = doc.modelspace()
for layer in sys.argv[2:]:
    ents = [e for e in msp if e.dxf.layer == layer]
    print("=== layer", layer, len(ents))
    for e in ents[:80]:
        t = e.dxftype()
        if t == "LWPOLYLINE":
            pts = [(round(p[0], 3), round(p[1], 3)) for p in e.get_points("xy")]
            bulges = [round(p[4], 3) for p in e.get_points("xyseb")]
            w = e.dxf.get("const_width", 0)
            b = bbox.extents([e])
            print(f" PL n={len(pts)} closed={e.closed} w={w} bbox x {b.extmin.x:.3f}..{b.extmax.x:.3f} y {b.extmin.y:.3f}..{b.extmax.y:.3f}",
                  pts if len(pts) <= 8 else pts[:4] + ["..."] + pts[-2:], "bulge" if any(bulges) else "")
        elif t in ("TEXT",):
            print(" TEXT", e.dxf.text, e.dxf.insert)
        else:
            b = bbox.extents([e])
            print(" ", t, b.extmin, b.extmax)
