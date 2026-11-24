"""List top-level components of a STEP assembly with world bounding boxes (mm).
usage: step_bbox.py file.step [depth]
"""
import sys
from OCP.STEPCAFControl import STEPCAFControl_Reader
from OCP.TDocStd import TDocStd_Document
from OCP.TCollection import TCollection_ExtendedString
from OCP.XCAFDoc import XCAFDoc_DocumentTool
from OCP.TDF import TDF_Label
from OCP.OCP.collections import Sequence_TDF_Label as TDF_LabelSequence
from OCP.TDataStd import TDataStd_Name
from OCP.Bnd import Bnd_Box
from OCP.BRepBndLib import BRepBndLib
from OCP.IFSelect import IFSelect_RetDone

path = sys.argv[1]
maxdepth = int(sys.argv[2]) if len(sys.argv) > 2 else 2
doc = TDocStd_Document(TCollection_ExtendedString("doc"))
r = STEPCAFControl_Reader()
r.SetNameMode(True)
st = r.ReadFile(path)
assert st == IFSelect_RetDone, st
r.Transfer(doc)
st_tool = XCAFDoc_DocumentTool.ShapeTool_s(doc.Main())


def name_of(label):
    attr = TDataStd_Name()
    if label.FindAttribute(TDataStd_Name.GetID_s(), attr):
        return attr.Get().ToExtString()
    return '?'


def bbox(shape):
    b = Bnd_Box()
    BRepBndLib.Add_s(shape, b, False)
    if b.IsVoid():
        return None
    p0, p1 = b.CornerMin(), b.CornerMax()
    return (p0.X(), p0.Y(), p0.Z(), p1.X(), p1.Y(), p1.Z())


def walk(label, depth, loc_shape=None):
    shape = st_tool.GetShape_s(label)
    bb = bbox(shape)
    nm = name_of(label)
    ref = TDF_Label()
    refname = ''
    if st_tool.IsReference_s(label) and st_tool.GetReferredShape_s(label, ref):
        refname = name_of(ref)
    if bb:
        x0, y0, z0, x1, y1, z1 = bb
        print(f"{'  '*depth}{nm} [{refname}] centre=({(x0+x1)/2:.2f},{(y0+y1)/2:.2f},{(z0+z1)/2:.2f}) size=({x1-x0:.2f},{y1-y0:.2f},{z1-z0:.2f}) z=[{z0:.2f},{z1:.2f}]")
    else:
        print(f"{'  '*depth}{nm} [{refname}] (no geometry)")
    if depth >= maxdepth:
        return
    target = ref if refname else label
    kids = TDF_LabelSequence()
    st_tool.GetComponents_s(target, kids, False)
    for i in range(1, kids.Length() + 1):
        walk(kids.Value(i), depth + 1)


roots = TDF_LabelSequence()
st_tool.GetFreeShapes(roots)
for i in range(1, roots.Length() + 1):
    walk(roots.Value(i), 0)
