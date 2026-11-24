"""List Altium PcbDoc streams and component records (designator, pattern, X, Y, rotation, layer).
Usage: altium.py file.PcbDoc"""
import sys, re
import olefile

ole = olefile.OleFileIO(sys.argv[1])
streams = ["/".join(s) for s in ole.listdir()]
print("streams:", [s for s in streams if s.endswith("Data")][:60])


def records(name):
    data = ole.openstream(name).read()
    out = []
    i = 0
    while i + 4 <= len(data):
        n = int.from_bytes(data[i:i + 4], "little")
        i += 4
        chunk = data[i:i + n]
        i += n
        txt = chunk.decode("latin-1", "replace").strip("\x00")
        d = {}
        for kv in txt.split("|"):
            if "=" in kv:
                k, v = kv.split("=", 1)
                d[k] = v
        out.append(d)
    return out


if "Components6/Data" in streams:
    for c in records("Components6/Data"):
        print(c.get("SOURCEDESIGNATOR"), c.get("PATTERN"), c.get("X"), c.get("Y"), c.get("ROTATION"), c.get("LAYER"), c.get("SOURCEDESCRIPTION", "")[:40])
if "Board6/Data" in streams:
    b = records("Board6/Data")[0]
    keys = [k for k in b if k.startswith(("VX", "VY", "KIND", "SHEET", "ORIGIN"))]
    print("board keys sample:", {k: b[k] for k in keys[:60]})
