"""Usage: uv run --with cadquery-ocp python3 -I steplist.py STEP [maxrows]
Lists top-level assembly components of a STEP file with their name, bounding-box centre and size in mm."""
import sys
from OCP.STEPCAFControl import STEPCAFControl_Reader
from OCP.TDocStd import TDocStd_Document
from OCP.TCollection import TCollection_ExtendedString
from OCP.XCAFDoc import XCAFDoc_DocumentTool
from OCP.TDF import TDF_LabelSequence
from OCP.TDataStd import TDataStd_Name
from OCP.Bnd import Bnd_Box
from OCP.BRepBndLib import BRepBndLib
from OCP.IFSelect import IFSelect_RetDone

path = sys.argv[1]
maxrows = int(sys.argv[2]) if len(sys.argv) > 2 else 400
doc = TDocStd_Document(TCollection_ExtendedString("doc"))
r = STEPCAFControl_Reader()
r.SetNameMode(True)
assert r.ReadFile(path) == IFSelect_RetDone
r.Transfer(doc)
st = XCAFDoc_DocumentTool.ShapeTool_s(doc.Main())
roots = TDF_LabelSequence()
st.GetFreeShapes(roots)


def name(lab):
    n = TDataStd_Name()
    if lab.FindAttribute(TDataStd_Name.GetID_s(), n):
        return n.Get().ToExtString()
    return "?"


def bbox(shape):
    b = Bnd_Box()
    BRepBndLib.Add_s(shape, b)
    if b.IsVoid():
        return None
    x0, y0, z0, x1, y1, z1 = b.Get()
    return ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0)


rows = 0
for i in range(1, roots.Length() + 1):
    root = roots.Value(i)
    bb = bbox(st.GetShape_s(root))
    print("ROOT", name(root), "bbox c=(%.2f,%.2f,%.2f) size=(%.2f x %.2f x %.2f)" % bb if bb else "")
    comps = TDF_LabelSequence()
    st.GetComponents_s(root, comps, False)
    for j in range(1, comps.Length() + 1):
        c = comps.Value(j)
        ref = c
        from OCP.TDF import TDF_Label
        refl = TDF_Label()
        if st.GetReferredShape_s(c, refl):
            ref = refl
        bb = bbox(st.GetShape_s(c))
        if bb:
            print("  %-28s %-30s c=(%7.2f,%7.2f,%6.2f) size=(%6.2f x %6.2f x %5.2f)" % ((name(c)[:28], name(ref)[:30]) + bb))
        rows += 1
        if rows >= maxrows:
            sys.exit(0)
        # one level deeper when the component is itself an assembly (Altium exports PCB -> Board + parts)
        sub = TDF_LabelSequence()
        st.GetComponents_s(ref, sub, False)
        for k in range(1, min(sub.Length(), 400) + 1):
            s = sub.Value(k)
            sref = TDF_Label()
            nm2 = name(sref) if st.GetReferredShape_s(s, sref) else "?"
            bb2 = bbox(st.GetShape_s(s))
            if bb2:
                print("     %-25s %-30s c=(%7.2f,%7.2f,%6.2f) size=(%6.2f x %6.2f x %5.2f)" % ((name(s)[:25], nm2[:30]) + bb2))
            rows += 1
            if rows >= maxrows:
                sys.exit(0)
