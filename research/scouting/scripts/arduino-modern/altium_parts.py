"""List component placements and board outline from an Altium .PcbDoc (OLE container).
usage: altium_parts.py path/to/file.zip inner/path/PCB.PcbDoc   (reads from inside the zip)
   or: altium_parts.py path/to/PCB.PcbDoc
Prints designator, footprint, x/y in mm (Altium origin), rotation, layer, height.
"""
import sys, io, zipfile, re
import olefile

MIL = 0.0254


def load(argv):
    if len(argv) == 3:
        z = zipfile.ZipFile(argv[1])
        return z.read(argv[2])
    return open(argv[1], "rb").read()


def records(blob):
    # Altium property records: 4-byte little-endian length, then |KEY=VAL|KEY=VAL... null-terminated
    out = []
    i = 0
    while i + 4 <= len(blob):
        n = int.from_bytes(blob[i:i + 4], "little")
        i += 4
        if n <= 0 or i + n > len(blob):
            break
        s = blob[i:i + n].rstrip(b"\x00").decode("latin-1")
        i += n
        d = {}
        for kv in s.split("|"):
            if "=" in kv:
                k, v = kv.split("=", 1)
                d[k.upper()] = v
        out.append(d)
    return out


def mm(v):
    if v is None:
        return None
    m = re.match(r"(-?[\d.]+)(mil|mm)?", v.strip())
    if not m:
        return None
    x = float(m.group(1))
    return round(x * MIL, 3) if (m.group(2) or "mil") == "mil" else round(x, 3)


data = load(sys.argv)
ole = olefile.OleFileIO(io.BytesIO(data))
streams = ["/".join(s) for s in ole.listdir()]
print("streams with Data:", len([s for s in streams if s.endswith("Data")]))
if ole.exists("Components6/Data"):
    comps = records(ole.openstream("Components6/Data").read())
    print("components:", len(comps))
    import os
    skip = re.compile(os.environ.get("SKIP", r"^(R|C|TP|L|FB|SJ|JP|LOVE|\d+$|[A-Z0-9_+-]*_(TOP|BOTTOM\d*|IC)$)"))
    for c in comps:
        if skip.match(c.get("SOURCEDESIGNATOR", "")):
            continue
        print(
            c.get("SOURCEDESIGNATOR", "?"),
            c.get("PATTERN", "?"),
            "x=", mm(c.get("X")), "y=", mm(c.get("Y")),
            "rot=", c.get("ROTATION"), "layer=", c.get("LAYER"),
            "h=", mm(c.get("HEIGHT")),
            "comment=", c.get("SOURCELIBREFERENCE", ""),
        )
if ole.exists("Board6/Data"):
    b = records(ole.openstream("Board6/Data").read())
    if b:
        bd = b[0]
        vx = sorted((k for k in bd if re.match(r"VX\d+$", k)), key=lambda k: int(k[2:]))
        pts = [(mm(bd[k]), mm(bd.get("VY" + k[2:]))) for k in vx]
        print("board outline vertices:", pts[:40])
        if pts:
            xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
            print("outline bbox mm:", round(max(xs) - min(xs), 3), "x", round(max(ys) - min(ys), 3))
        print("origin:", mm(bd.get("ORIGINX")), mm(bd.get("ORIGINY")))
        tot = 0.0
        for k, v in bd.items():
            if re.match(r"V9_STACK_LAYER\d+_(COPTHICK|DIELHEIGHT)$", k):
                tot += float(v.replace("mil", ""))
        print("stack-up thickness from V9_STACK layers (excl. mask):", round(tot * MIL, 3), "mm")
