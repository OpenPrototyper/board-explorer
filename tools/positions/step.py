"""Part boxes from a 3D model of a board (STEP), in site coordinates.

Usage: uv run --python 3.11 --with cadquery-ocp==7.7.2 python3 -I tools/positions/step.py
              <file.step> --top <left|right|up|down> [--up y|z] [--flip]
              [--board-solids <label or index> ...]

One part per solid, with its bounding box, plus "base" and "height": where the solid starts
and ends above the board's top face (negative below it). --up names the file's height axis
(default z; some makers export with y up, then the view from above has x to the right and
-z up). The board is the solid with the largest footprint; its box is the outline's box, so
"outline" is null. A part whose top is not above the board's top face is on the bottom.

--board-solids: the board is the union of these solids instead, for a PCB exported in several
pieces. Each is a part name as printed (Board#2), a label without its #n (Board, every solid
it holds), or a number: the nth solid in the file, counting from 1 in the order parts are
printed with the board's own solid in its place. The warning names the solids taken.

--flip: view the board from the other side of its height axis, so the face that was the
bottom is the top (for a display on the file's -z face). The picture is mirrored the way a
person turning the board over sees it: right and left swap, up stays up, and base and height
are measured out of that face.

Names come from the file's assembly labels: an occurrence's own name (a designator) first,
else the outermost product name above the solid (a designator in exports that put it there,
then a footprint or model name below it). Running numbers some exporters write in place of
names ('1', 'NAUO12', '=>[0:1:1:2]') are not labels. #n is added in file order when one name
holds several solids; solids with no name at all are solid#n.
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
            # '=>[0:1:1:2]', 'NAUO12' and '12' are numbers the exporter made up, not labels
            if not n.startswith('=>') and n.upper() not in GENERIC and not re.match(r'(NAUO)?\d+$', n, re.I):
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
        ex = TopExp_Explorer(shape, TopAbs_SOLID)
        while ex.More():
            b = box(ex.Current())
            if b:
                out.append((name, b))
            ex.Next()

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
                     name_of(comp) or name or name_of(target), depth + 1)
        else:
            leaf(label, loc, name or name_of(label))

    roots = TDF_LabelSequence()
    tool.GetFreeShapes(roots)
    for i in range(1, roots.Length() + 1):
        root = roots.Value(i)
        walk(root, TopLoc_Location(), None if tool.IsAssembly_s(root) else name_of(root))
    return numbered(out)


def numbered(solids):
    """Give every solid a unique name: #n in file order where a name holds several."""
    total = {}
    for name, _ in solids:
        total[name] = total.get(name, 0) + 1
    seen = {}
    named = []
    for name, b in solids:
        seen[name] = seen.get(name, 0) + 1
        if name is None:
            name = 'solid#%d' % seen[None]
        elif total[name] > 1:
            name = '%s#%d' % (name, seen[name])
        named.append((name, b))
    return named


def pick(names, chosen):
    """Indexes of the solids named by --board-solids (see the module docstring)."""
    picked = []
    for c in chosen:
        if c.isdigit():
            hits = [int(c) - 1] if 1 <= int(c) <= len(names) else []
        else:
            hits = [i for i, n in enumerate(names) if n == c or n.rsplit('#', 1)[0] == c]
        if not hits:
            raise ValueError('--board-solids %r matches no solid (%d solids; names like %s)'
                             % (c, len(names), ', '.join(sorted(set(names))[:12])))
        picked += [i for i in hits if i not in picked]
    return picked


def main():
    ap = frame.arg_parser(__doc__.split('\n')[0])
    ap.add_argument('--up', choices=('y', 'z'), default='z', help="the file's height axis")
    ap.add_argument('--flip', action='store_true',
                    help='view from the other side: the bottom face becomes the top, mirrored')
    ap.add_argument('--board-solids', nargs='+', metavar='LABEL_OR_INDEX',
                    help='the board is the union of these solids, not the widest one')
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
            u0, v0, u1, v1, h0, h1 = x0, y0, x1, y1, z0, z1
        else:
            u0, v0, u1, v1, h0, h1 = x0, -z1, x1, -z0, y0, y1  # y up: x is right and -z is up
        if args.flip:  # seen from the other side: right and left swap, height runs the other way
            u0, u1, h0, h1 = -u1, -u0, -h1, -h0
        return u0, v0, u1, v1, h0, h1

    boxes = [(name, view(b)) for name, b in solids]
    if args.board_solids:
        board = pick([n for n, _ in boxes], args.board_solids)
    else:
        board = [max(range(len(boxes)), key=lambda i: (boxes[i][1][2] - boxes[i][1][0]) * (boxes[i][1][3] - boxes[i][1][1]))]
    bs = [boxes[i][1] for i in board]
    bb = (min(b[0] for b in bs), min(b[1] for b in bs), max(b[2] for b in bs), max(b[3] for b in bs),
          min(b[4] for b in bs), max(b[5] for b in bs))
    fr = frame.Frame(args.top, bb[:4])
    top_face = bb[5]
    names = ', '.join(repr(boxes[i][0]) for i in board)
    warnings.append('board: %s %s, %.3f thick%s; %s taken as the outline\'s box'
                    % ('solid' if len(board) == 1 else 'solids', names, bb[5] - bb[4],
                       ', seen from the other side (--flip)' if args.flip else '',
                       'its box is' if len(board) == 1 else 'the box around them is'))
    parts = []
    for i, (name, (u0, v0, u1, v1, h0, h1)) in enumerate(boxes):
        if i in board:
            continue
        face = 'top' if h1 > top_face + 0.01 else 'bottom'
        parts.append(fr.part(name, None, None, face, box=(u0, v0, u1, v1),
                             base=frame.r3(h0 - top_face), height=frame.r3(h1 - top_face)))
    frame.emit(frame.result(fr, None, [], parts, [], warnings))


if __name__ == '__main__':
    frame.run(main)
