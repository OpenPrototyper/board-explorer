"""Usage: python3 -I eaglebrd.py BRD
Parses an Eagle XML .brd: board outline extent (layer 20), holes, elements (name, package, value, x, y, rot),
silkscreen texts with version hints, and the licence/notes text if present."""
import sys, re
import xml.etree.ElementTree as ET

t = ET.parse(sys.argv[1])
root = t.getroot()
dr = root.find("drawing")
board = dr.find("board")
xs, ys = [], []
for w in board.iter("wire"):
    if w.get("layer") == "20":
        xs += [float(w.get("x1")), float(w.get("x2"))]
        ys += [float(w.get("y1")), float(w.get("y2"))]
print("eagle version", root.get("version"))
if xs:
    print(f"outline x {min(xs):.3f}..{max(xs):.3f} ({max(xs)-min(xs):.3f} mm)  y {min(ys):.3f}..{max(ys):.3f} ({max(ys)-min(ys):.3f} mm)")
for h in board.find("plain").iter("hole"):
    print("hole", h.get("x"), h.get("y"), "drill", h.get("drill"))
texts = [x.text for x in board.find("plain").iter("text") if x.text]
print("plain texts:", texts[:30])
# package extents per library
pk = {}
for lib in board.find("libraries"):
    for p in lib.find("packages") or []:
        pxs, pys = [], []
        for el in p:
            for a, b in (("x", "y"), ("x1", "y1"), ("x2", "y2")):
                if el.get(a) is not None and el.get(b) is not None:
                    pxs.append(float(el.get(a))); pys.append(float(el.get(b)))
        if pxs:
            pk[(lib.get("name"), p.get("name"))] = (max(pxs) - min(pxs), max(pys) - min(pys))
print("elements:")
for e in board.find("elements"):
    ext = pk.get((e.get("library"), e.get("package")))
    exts = f"{ext[0]:.2f}x{ext[1]:.2f}" if ext else "?"
    print(f"  {e.get('name'):10s} {e.get('package'):28s} {str(e.get('value'))[:24]:24s} x={e.get('x'):>8s} y={e.get('y'):>8s} rot={e.get('rot') or 'R0'} pkgext={exts}")
