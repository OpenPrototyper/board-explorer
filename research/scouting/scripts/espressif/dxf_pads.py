import sys, ezdxf
from ezdxf import bbox
doc=ezdxf.readfile(sys.argv[1]); msp=doc.modelspace()
layer=sys.argv[2]; x0,x1=float(sys.argv[3]),float(sys.argv[4])
cs=set()
for e in msp:
    if e.dxf.layer!=layer: continue
    b=bbox.extents([e])
    if not b.has_data: continue
    cx=(b.extmin.x+b.extmax.x)/2; cy=(b.extmin.y+b.extmax.y)/2
    if x0<=cx<=x1 and b.size.x>0.8 and b.size.y>0.8:
        cs.add((round(cx,2),round(cy,2),round(b.size.x,2),round(b.size.y,2)))
for c in sorted(cs,key=lambda t:-t[1]): print(c)
