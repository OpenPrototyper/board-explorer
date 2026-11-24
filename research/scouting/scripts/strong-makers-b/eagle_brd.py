"""Summarise an Eagle .brd (XML): outline (layer 20), holes, elements with values and positions.

Usage: eagle_brd.py FILE.brd [REGEX_FOR_ELEMENT_NAME_OR_PACKAGE]
Positions are in mm in Eagle board coordinates, plus relative to the outline centre.
"""
import re
import sys
import xml.etree.ElementTree as ET

path = sys.argv[1]
rx = re.compile(sys.argv[2], re.I) if len(sys.argv) > 2 else None
root = ET.parse(path).getroot()
print("eagle version", root.get("version"))
board = root.find("drawing/board")
xs, ys = [], []
for w in board.findall("plain/wire"):
    if w.get("layer") == "20":
        for k in ("x1", "x2"):
            xs.append(float(w.get(k)))
        for k in ("y1", "y2"):
            ys.append(float(w.get(k)))
for c in board.findall("plain/circle"):
    if c.get("layer") == "20":
        print("outline circle", c.attrib)
if xs:
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    print(f"outline bbox x {x0:.3f}..{x1:.3f} y {y0:.3f}..{y1:.3f}  size {x1 - x0:.3f} x {y1 - y0:.3f} mm  centre ({cx:.3f},{cy:.3f})")
    arcs = [w for w in board.findall("plain/wire") if w.get("layer") == "20" and w.get("curve")]
    print("outline wires", sum(1 for w in board.findall('plain/wire') if w.get('layer') == '20'), "with curve:", len(arcs),
          "curves:", sorted({w.get('curve') for w in arcs}))
else:
    cx = cy = 0
    print("no layer-20 wires in <plain>")
for h in board.findall("plain/hole"):
    x, y = float(h.get("x")), float(h.get("y"))
    print(f"hole x={x:.3f} y={y:.3f} drill={h.get('drill')} rel=({x - cx:.3f},{y - cy:.3f})")
# layers for thickness hints
desc = board.find("description")
if desc is not None and desc.text:
    print("board description:", desc.text[:200])
els = board.findall("elements/element")
print("elements:", len(els))
for e in els:
    name, pkg, val, lib = e.get("name"), e.get("package"), e.get("value"), e.get("library")
    if rx and not (rx.search(name) or rx.search(pkg or "") or rx.search(val or "")):
        continue
    x, y = float(e.get("x")), float(e.get("y"))
    print(f"{name:10} {val[:28]:28} pkg={pkg[:34]:34} lib={lib[:18]:18} x={x:8.3f} y={y:8.3f} rel=({x - cx:7.3f},{y - cy:7.3f}) rot={e.get('rot', 'R0')}")
