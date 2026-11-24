# List circle centres by radius in a STEP file (hole positions), board frame as stored.
import sys, re, zipfile
from collections import defaultdict
path, member = sys.argv[1], sys.argv[2]
data = zipfile.ZipFile(path).read(member).decode('latin-1')
ents = {}
for m in re.finditer(r'#(\d+)\s*=\s*(.*?);\s*(?=#\d+\s*=|ENDSEC)', data, re.S):
    ents[int(m.group(1))] = re.sub(r'\s+', ' ', m.group(2))
refs = lambda s: [int(x) for x in re.findall(r'#(\d+)', s)]
def trip(s): return [float(x) for x in re.findall(r'\(\s*([-\d.E+]+)\s*,\s*([-\d.E+]+)\s*,\s*([-\d.E+]+)\s*\)', s)[0]]
by_r = defaultdict(set)
for k, v in ents.items():
    if v.startswith('CIRCLE'):
        r = float(re.findall(r',\s*([-\d.E+]+)\s*\)\s*$', v)[0])
        ax = ents[refs(v)[0]]; c = trip(ents[refs(ax)[0]])
        by_r[round(r, 3)].add((round(c[0], 2), round(c[1], 2)))
for r in sorted(by_r):
    pts = sorted(by_r[r])
    if 0.3 <= r <= 1.2:
        print(f"r={r}: {len(pts)} centres; xs={sorted(set(p[0] for p in pts))[:12]} ys(min..max)={min(p[1] for p in pts)}..{max(p[1] for p in pts)}")
        if len(pts) <= 8: print('    ', pts)
