"""Summarise a .kicad_pcb (KiCad 6-9): version, thickness, Edge.Cuts bbox, footprints.

Usage: kicad_pcb.py FILE.kicad_pcb [REGEX_ref_or_value_or_lib]   (FILE may be zip::member)
"""
import re
import sys
import zipfile


def load(arg):
    if "::" in arg:
        z, m = arg.split("::", 1)
        return zipfile.ZipFile(z).read(m).decode("utf-8", "replace")
    return open(arg, encoding="utf-8", errors="replace").read()


def parse(s):
    tok = re.compile(r'\(|\)|"(?:\\.|[^"\\])*"|[^\s()]+')
    stack, cur = [], []
    for m in tok.finditer(s):
        t = m.group(0)
        if t == "(":
            stack.append(cur)
            cur = []
        elif t == ")":
            done = cur
            cur = stack.pop()
            cur.append(done)
        else:
            cur.append(t[1:-1] if t.startswith('"') else t)
    return cur[0]


def find(node, key):
    return [c for c in node if isinstance(c, list) and c and c[0] == key]


def first(node, key):
    r = find(node, key)
    return r[0] if r else None


src = load(sys.argv[1])
rx = re.compile(sys.argv[2], re.I) if len(sys.argv) > 2 else None
root = parse(src)
print("version", (first(root, "version") or [None, None])[1], "generator", (first(root, "generator") or [None, None])[1])
gen = first(root, "general")
if gen:
    th = first(gen, "thickness")
    print("thickness", th[1] if th else None)
xs, ys = [], []
for kind in ("gr_line", "gr_arc", "gr_rect", "gr_circle", "gr_poly"):
    for g in find(root, kind):
        layer = first(g, "layer")
        if layer and layer[1] == "Edge.Cuts":
            for k in ("start", "end", "mid", "center"):
                p = first(g, k)
                if p:
                    xs.append(float(p[1]))
                    ys.append(float(p[2]))
            pts = first(g, "pts")
            if pts:
                for xy in find(pts, "xy"):
                    xs.append(float(xy[1]))
                    ys.append(float(xy[2]))
cx = cy = 0.0
if xs:
    cx, cy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
    print(f"Edge.Cuts bbox x {min(xs):.3f}..{max(xs):.3f} y {min(ys):.3f}..{max(ys):.3f} size {max(xs) - min(xs):.3f} x {max(ys) - min(ys):.3f} centre ({cx:.3f},{cy:.3f})")
else:
    print("no board-level Edge.Cuts graphics")
fps = find(root, "footprint") + find(root, "module")
print("footprints:", len(fps))
for f in fps:
    lib = f[1]
    at = first(f, "at")
    x, y = float(at[1]), float(at[2])
    rot = at[3] if len(at) > 3 else "0"
    layer = first(f, "layer")[1]
    ref = val = ""
    for p in find(f, "property"):
        if p[1] == "Reference":
            ref = p[2]
        if p[1] == "Value":
            val = p[2]
    for t in find(f, "fp_text"):
        if t[1] == "reference":
            ref = t[2]
        if t[1] == "value":
            val = t[2]
    if rx and not (rx.search(ref) or rx.search(val) or rx.search(lib)):
        continue
    print(f"{ref:8} {val[:26]:26} {lib[:44]:44} {layer:5} x={x:8.3f} y={y:8.3f} rel=({x - cx:7.3f},{y - cy:7.3f}) rot={rot}")
