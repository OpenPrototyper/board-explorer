"""Part boxes from a 3D model of a board (STEP), in site coordinates.

Usage: uv run --python 3.11 --with cadquery-ocp==7.7.2 python3 -I tools/positions/step.py
              <file.step> --top <left|right|up|down> [--up y|z]

One part per solid, with its bounding box, plus "base" and "height": where the solid starts
and ends above the board's top face (negative below it). --up names the file's height axis
(default z; some makers export with y up, then the view from above has x to the right and
-z up). The board is the solid with the largest footprint; its box is the outline's box, so
"outline" is null. A part whose top is not above the board's top face is on the bottom.
Names come from the file's assembly labels (designators or product names) where it has
them, with #n added when one label holds several solids.
"""
import os
import re
import sys

sys.dont_write_bytecode = True  # tools never write inside the repository
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import frame  # noqa: E402

GENERIC = ('', 'SOLID', 'COMPOUND', 'SHELL', 'PART', 'NONE')


def need_ocp():
    try:
        import OCP  # noqa: F401
    except ImportError:
        raise SystemExit('step.py: error: needs OCP; run it as uv run --python 3.11 '
                         '--with cadquery-ocp==7.7.2 python3 -I tools/positions/step.py ...')


def read_solids(path):
    """[(name, (x0, y0, z0, x1, y1, z1))] for every solid, in the file's own axes."""
    from OCP.Bnd import Bnd_Box
    from OCP.BRepBndLib import BRepBndLib
    from OCP.IFSelect import IFSelect_RetDone
    from OCP.STEPCAFControl import STEPCAFControl_Reader
    from OCP.TCollection import TCollection_ExtendedString
    from OCP.TDataStd import TDataStd_Name
    from OCP.TDF import TDF_Label, TDF_LabelSequence
    from OCP.TDocStd import TDocStd_Document
    from OCP.TopAbs import TopAbs_SOLID
    from OCP.TopExp import TopExp_Explorer
    from OCP.TopLoc import TopLoc_Location
    from OCP.XCAFDoc import XCAFDoc_DocumentTool

    doc = TDocStd_Document(TCollection_ExtendedString('XmlOcaf'))
    reader = STEPCAFControl_Reader()
    reader.SetNameMode(True)
    if reader.ReadFile(path) != IFSelect_RetDone:
        raise ValueError('not a readable STEP file: %s' % path)
    reader.Transfer(doc)
    tool = XCAFDoc_DocumentTool.ShapeTool_s(doc.Main())

    def name_of(label):
        attr = TDataStd_Name()
        if label.FindAttribute(TDataStd_Name.GetID_s(), attr):
            n = attr.Get().ToExtString().strip()
            # '=>[0:1:1:2]' and 'NAUO12' are names the exporter made up, not labels
            if not n.startswith('=>') and n.upper() not in GENERIC and not re.match(r'NAUO\d+$', n, re.I):
                return n
        return None

    def box(shape):
        b = Bnd_Box()
        try:
            BRepBndLib.AddOptimal_s(shape, b, False, False)
        except Exception:
            BRepBndLib.Add_s(shape, b)
        if b.IsVoid():
            return None
        return b.Get()

    out = []

    def leaf(label, loc, name):
        shape = tool.GetShape_s(label).Moved(loc)
        solids = []
        ex = TopExp_Explorer(shape, TopAbs_SOLID)
        while ex.More():
            solids.append(ex.Current())
            ex.Next()
        for i, s in enumerate(solids):
            b = box(s)
            if b:
                out.append((name + ('#%d' % (i + 1) if len(solids) > 1 else '') if name else None, b))

    def walk(label, loc, name, depth=0):
        if depth > 50:
            return
        if tool.IsAssembly_s(label):
            comps = TDF_LabelSequence()
            tool.GetComponents_s(label, comps, False)
            for i in range(1, comps.Length() + 1):
                comp = comps.Value(i)
                ref = TDF_Label()
                target = ref if tool.GetReferredShape_s(comp, ref) else comp
                walk(target, loc.Multiplied(tool.GetLocation_s(comp)),
                     name_of(comp) or name_of(target) or name, depth + 1)
        else:
            leaf(label, loc, name or name_of(label))

    roots = TDF_LabelSequence()
    tool.GetFreeShapes(roots)
    for i in range(1, roots.Length() + 1):
        root = roots.Value(i)
        walk(root, TopLoc_Location(), None if tool.IsAssembly_s(root) else name_of(root))
    n = 0
    named = []
    for name, b in out:  # number the solids that have no label, in file order
        if name is None:
            n += 1
            name = 'solid#%d' % n
        named.append((name, b))
    return named


def main():
    ap = frame.arg_parser(__doc__.split('\n')[0])
    ap.add_argument('--up', choices=('y', 'z'), default='z', help="the file's height axis")
    args = ap.parse_args()
    need_ocp()
    warnings = []
    # Open CASCADE prints to the C standard output; send that to stderr so stdout stays JSON.
    sys.stdout.flush()
    saved = os.dup(1)
    os.dup2(2, 1)
    try:
        solids = read_solids(args.file)
    finally:
        try:
            import ctypes
            ctypes.CDLL(None).fflush(None)
        except Exception:
            pass
        os.dup2(saved, 1)
        os.close(saved)
    if not solids:
        raise ValueError('no solids in %s' % args.file)

    def view(b):
        """(u0, v0, u1, v1, h0, h1): the box seen from above, and its height range."""
        x0, y0, z0, x1, y1, z1 = b
        if args.up == 'z':
            return x0, y0, x1, y1, z0, z1
        return x0, -z1, x1, -z0, y0, y1  # y up: looking down, x is right and -z is up

    boxes = [(name, view(b)) for name, b in solids]
    board_i = max(range(len(boxes)), key=lambda i: (boxes[i][1][2] - boxes[i][1][0]) * (boxes[i][1][3] - boxes[i][1][1]))
    board_name, bb = boxes[board_i]
    fr = frame.Frame(args.top, bb[:4])
    top_face = bb[5]
    warnings.append('board: solid %r, %.3f thick; its box is taken as the outline\'s box'
                    % (board_name, bb[5] - bb[4]))
    parts = []
    for i, (name, (u0, v0, u1, v1, h0, h1)) in enumerate(boxes):
        if i == board_i:
            continue
        face = 'top' if h1 > top_face + 0.01 else 'bottom'
        parts.append(fr.part(name, None, None, face, box=(u0, v0, u1, v1),
                             base=frame.r3(h0 - top_face), height=frame.r3(h1 - top_face)))
    frame.emit(frame.result(fr, None, [], parts, [], warnings))


if __name__ == '__main__':
    frame.run(main)
