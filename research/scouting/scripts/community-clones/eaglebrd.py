"""Summarise an Eagle XML .brd (optionally inside a zip): outline extents, elements, holes, texts.
Usage: eaglebrd.py file.brd | eaglebrd.py file.zip member.brd"""
import sys, zipfile
import xml.etree.ElementTree as ET

if sys.argv[1].endswith(".zip"):
    data = zipfile.ZipFile(sys.argv[1]).read(sys.argv[2])
else:
    data = open(sys.argv[1], "rb").read()
print("header:", data[:60])
root = ET.fromstring(data)
board = root.find("./drawing/board")
xs, ys = [], []
for w in board.findall("./plain/wire"):
    if w.get("layer") == "20":
        for a in ("1", "2"):
            xs.append(float(w.get("x" + a)))
            ys.append(float(w.get("y" + a)))
for w in board.findall("./plain/*"):
    if w.get("layer") == "20" and w.tag != "wire":
        print("outline other:", w.tag, w.attrib)
if xs:
    print(f"outline (layer 20) x {min(xs)}..{max(xs)}  y {min(ys)}..{max(ys)}  => {max(xs)-min(xs):.3f} x {max(ys)-min(ys):.3f} mm")
for h in board.findall("./plain/hole"):
    print("hole:", h.attrib)
for t in board.findall("./plain/text"):
    print("text:", t.get("layer"), repr(t.text), t.get("x"), t.get("y"))
for e in board.findall("./elements/element"):
    print("element:", e.get("name"), e.get("library"), e.get("package"), e.get("value"), e.get("x"), e.get("y"), e.get("rot"))
# package pad extents for connector-like packages
pk = {}
for lib in board.findall("./libraries/library"):
    for p in lib.findall("./packages/package"):
        pads = [(float(q.get("x")), float(q.get("y"))) for q in p.findall("./pad") + p.findall("./smd")]
        if pads:
            pk[(lib.get("name"), p.get("name"))] = (len(pads), min(a for a, b in pads), max(a for a, b in pads), min(b for a, b in pads), max(b for a, b in pads))
for k, v in pk.items():
    print("package:", k, "pads", v[0], f"x {v[1]}..{v[2]} y {v[3]}..{v[4]}")
