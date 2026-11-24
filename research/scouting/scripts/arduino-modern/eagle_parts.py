"""List elements and board outline from an Eagle .brd (XML, Eagle 6+), read from inside a zip.
usage: eagle_parts.py file.zip inner/path.brd [all]
"""
import sys, zipfile, re
import xml.etree.ElementTree as ET

z = zipfile.ZipFile(sys.argv[1])
raw = z.read(sys.argv[2])
print("first bytes:", raw[:60])
root = ET.fromstring(raw)
print("eagle version:", root.get("version"))
show_all = len(sys.argv) > 3
skip = re.compile(r"^(R|C|TP|L|FB|SJ|FID|JP\d*$)")
els = root.findall(".//elements/element")
print("elements:", len(els))
for e in els:
    n = e.get("name")
    if not show_all and skip.match(n) and not n.startswith("JP"):
        continue
    attrs = {a.get("name"): a.get("value") for a in e.findall("attribute") if a.get("value")}
    print(n, e.get("package"), e.get("value"), "x=", e.get("x"), "y=", e.get("y"), "rot=", e.get("rot"),
          {k: v for k, v in attrs.items() if k in ("POPULATE", "MPN", "PN", "MF", "HEIGHT")})
# outline: wires on layer 20 (Dimension)
xs, ys = [], []
for w in root.findall(".//plain/wire"):
    if w.get("layer") == "20":
        for k in ("x1", "x2"):
            xs.append(float(w.get(k)))
        for k in ("y1", "y2"):
            ys.append(float(w.get(k)))
if xs:
    print("outline bbox (layer 20):", min(xs), min(ys), max(xs), max(ys), "size", round(max(xs) - min(xs), 3), "x", round(max(ys) - min(ys), 3))
for h in root.findall(".//plain/hole"):
    print("hole", h.get("x"), h.get("y"), "drill", h.get("drill"))
for d in root.findall(".//designrules/param"):
    if d.get("name") in ("layerSetup", "mtCopper", "mtIsolate"):
        print("designrule", d.get("name"), d.get("value"))
