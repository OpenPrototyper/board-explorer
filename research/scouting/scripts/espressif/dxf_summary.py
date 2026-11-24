"""Summarise a DXF: units, layers with entity counts and extents, texts, dimension values, circles.
Usage: uv run --with ezdxf python3 -I dxf_summary.py FILE"""
import sys
from collections import Counter, defaultdict
import ezdxf
from ezdxf import bbox

doc = ezdxf.readfile(sys.argv[1])
msp = doc.modelspace()
print("DXF version", doc.dxfversion, "INSUNITS", doc.header.get("$INSUNITS"), "MEASUREMENT", doc.header.get("$MEASUREMENT"))
print("EXTMIN", doc.header.get("$EXTMIN"), "EXTMAX", doc.header.get("$EXTMAX"))
types = Counter(e.dxftype() for e in msp)
print("entity types:", dict(types))
bylayer = defaultdict(list)
for e in msp:
    bylayer[e.dxf.layer].append(e)
for layer, ents in sorted(bylayer.items()):
    try:
        b = bbox.extents(ents, fast=True)
        ext = f"x {b.extmin.x:.3f}..{b.extmax.x:.3f} y {b.extmin.y:.3f}..{b.extmax.y:.3f} size {b.size.x:.3f} x {b.size.y:.3f}" if b.has_data else "no extents"
    except Exception as ex:
        ext = f"bbox err {ex}"
    print(f"LAYER {layer!r}: {len(ents)} ents {dict(Counter(e.dxftype() for e in ents))} {ext}")
texts = []
for e in msp.query("TEXT MTEXT"):
    t = e.dxf.text if e.dxftype() == "TEXT" else e.plain_text()
    p = e.dxf.insert
    texts.append((round(p.x, 2), round(p.y, 2), t.strip(), e.dxf.layer))
print("TEXTS", len(texts))
for t in texts[:400]:
    print("  T", t)
dims = []
for e in msp.query("DIMENSION"):
    try:
        m = e.get_measurement()
    except Exception:
        m = None
    dims.append((e.dxf.get("text", ""), m if not hasattr(m, "x") else (round(m.x, 3), round(m.y, 3)), e.dxf.layer, round(e.dxf.defpoint.x, 2), round(e.dxf.defpoint.y, 2)))
print("DIMENSIONS", len(dims))
for d in dims:
    print("  D", d)
circ = Counter()
for e in msp.query("CIRCLE"):
    circ[(round(e.dxf.radius * 2, 3), e.dxf.layer)] += 1
print("CIRCLE diameters (diam, layer): count")
for k, v in sorted(circ.items()):
    print("  C", k, v)
# block inserts
ins = Counter((e.dxf.name, e.dxf.layer) for e in msp.query("INSERT"))
print("INSERTS", dict(list(ins.items())[:40]))
