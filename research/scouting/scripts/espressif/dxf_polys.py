import sys, ezdxf
from ezdxf import bbox
doc=ezdxf.readfile(sys.argv[1]); msp=doc.modelspace()
for layer in sys.argv[2:]:
    for e in msp:
        if e.dxf.layer!=layer: continue
        b=bbox.extents([e])
        if b.has_data and (b.size.x>1.5 or b.size.y>1.5):
            print(layer,e.dxftype(),f"x {b.extmin.x:.3f}..{b.extmax.x:.3f} y {b.extmin.y:.3f}..{b.extmax.y:.3f} size {b.size.x:.3f}x{b.size.y:.3f}")
