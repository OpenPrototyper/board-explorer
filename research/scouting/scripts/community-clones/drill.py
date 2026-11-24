"""Parse an Excellon drill member (inch, 2:5, leading zeros kept) from an archive; print holes per tool in mm.
Usage: drill.py archive member_substring"""
import sys, re
import libarchive

with libarchive.file_reader(sys.argv[1]) as a:
    for e in a:
        if sys.argv[2] in e.pathname:
            text = b"".join(e.get_blocks()).decode("latin-1")


def conv(s):
    neg = s.startswith("-")
    s = s.lstrip("-")
    s = (s + "0000000")[:7]
    v = int(s[:2]) + int(s[2:]) / 1e5
    return -v if neg else v


tools = {}
holes = {}
tool = None
x = y = None
for line in text.splitlines():
    line = line.strip()
    m = re.match(r"^T(\d+)F\d+S\d+C([\d.]+)$", line)
    if m:
        tools[int(m.group(1))] = float(m.group(2))
        continue
    m = re.match(r"^T(\d+)$", line)
    if m:
        tool = int(m.group(1))
        continue
    m = re.match(r"^(?:X(-?\d+))?(?:Y(-?\d+))?$", line)
    if m and (m.group(1) or m.group(2)) and tool is not None:
        if m.group(1):
            x = conv(m.group(1))
        if m.group(2):
            y = conv(m.group(2))
        holes.setdefault(tool, []).append((x, y))
for t, pts in holes.items():
    d = tools.get(t, 0)
    xs = sorted(set(round(p[0] * 25.4, 3) for p in pts))
    ys = sorted(set(round(p[1] * 25.4, 3) for p in pts))
    print(f"T{t} dia {d*25.4:.3f} mm, {len(pts)} holes; x(mm) {xs[:12]}{'...' if len(xs)>12 else ''}; y(mm) {ys[:16]}{'...' if len(ys)>16 else ''}")
