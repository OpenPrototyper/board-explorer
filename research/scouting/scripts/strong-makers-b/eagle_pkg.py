"""Footprint extents of packages used by named elements in an Eagle .brd.

Usage: eagle_pkg.py FILE.brd NAME[,NAME...]
Prints, per element, the package bbox from tDocu(51)/tPlace(21) graphics and from copper pads separately.
"""
import sys
import xml.etree.ElementTree as ET

path, names = sys.argv[1], sys.argv[2].split(",")
root = ET.parse(path).getroot()
board = root.find("drawing/board")
pk = {}
for lib in board.findall("libraries/library"):
    for p in lib.findall("packages/package"):
        pk[(lib.get("name"), p.get("name"))] = p


def ext(p, layers):
    xs, ys = [], []
    for w in p.findall("wire"):
        if w.get("layer") in layers:
            xs += [float(w.get("x1")), float(w.get("x2"))]
            ys += [float(w.get("y1")), float(w.get("y2"))]
    for r in p.findall("rectangle"):
        if r.get("layer") in layers:
            xs += [float(r.get("x1")), float(r.get("x2"))]
            ys += [float(r.get("y1")), float(r.get("y2"))]
    for c in p.findall("circle"):
        if c.get("layer") in layers:
            x, y, rad = float(c.get("x")), float(c.get("y")), float(c.get("radius"))
            xs += [x - rad, x + rad]
            ys += [y - rad, y + rad]
    return (max(xs) - min(xs), max(ys) - min(ys)) if xs else None


def pads(p):
    xs, ys = [], []
    for s in p.findall("smd"):
        x, y, dx, dy = (float(s.get(k)) for k in ("x", "y", "dx", "dy"))
        rot = s.get("rot", "R0")
        if rot in ("R90", "R270"):
            dx, dy = dy, dx
        xs += [x - dx / 2, x + dx / 2]
        ys += [y - dy / 2, y + dy / 2]
    for s in p.findall("pad"):
        x, y, d = float(s.get("x")), float(s.get("y")), float(s.get("drill"))
        xs += [x - d, x + d]
        ys += [y - d, y + d]
    return (max(xs) - min(xs), max(ys) - min(ys)) if xs else None


for e in board.findall("elements/element"):
    if e.get("name") in names:
        p = pk.get((e.get("library"), e.get("package")))
        if p is None:
            print(e.get("name"), "package not found")
            continue
        d = ext(p, {"51"})
        s = ext(p, {"21"})
        c = pads(p)
        f = lambda t: f"{t[0]:.2f}x{t[1]:.2f}" if t else "-"  # noqa: E731
        print(f"{e.get('name'):8} {e.get('package')[:34]:34} tDocu={f(d):12} tPlace={f(s):12} pads={f(c):12} rot={e.get('rot', 'R0')}")
