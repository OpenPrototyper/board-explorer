import sys, time
from OCP.STEPControl import STEPControl_Reader
from OCP.IFSelect import IFSelect_RetDone
from OCP.TopExp import TopExp_Explorer
from OCP.TopAbs import TopAbs_SOLID
from OCP.Bnd import Bnd_Box
from OCP.BRepBndLib import BRepBndLib

# usage: stepbbox.py <step file> : list bounding boxes of solids (mm), biggest first
t = time.time()
r = STEPControl_Reader()
st = r.ReadFile(sys.argv[1])
assert st == IFSelect_RetDone, st
r.TransferRoots()
shape = r.OneShape()
print('loaded in %.1fs' % (time.time() - t))
ex = TopExp_Explorer(shape, TopAbs_SOLID)
boxes = []
while ex.More():
    b = Bnd_Box()
    BRepBndLib.Add_s(ex.Current(), b)
    mn, mx = b.CornerMin(), b.CornerMax(); x0, y0, z0, x1, y1, z1 = mn.X(), mn.Y(), mn.Z(), mx.X(), mx.Y(), mx.Z()
    boxes.append((x0, y0, z0, x1, y1, z1))
    ex.Next()
print('solids', len(boxes))
allb = [min(b[0] for b in boxes), min(b[1] for b in boxes), min(b[2] for b in boxes), max(b[3] for b in boxes), max(b[4] for b in boxes), max(b[5] for b in boxes)]
print('overall', ['%.2f' % v for v in allb])
boxes.sort(key=lambda b: -((b[3] - b[0]) * (b[4] - b[1])))
for b in boxes[:45]:
    print('c=(%.2f,%.2f) w=%.2f d=%.2f z=%.2f..%.2f' % ((b[0] + b[3]) / 2, (b[1] + b[4]) / 2, b[3] - b[0], b[4] - b[1], b[2], b[5]))
