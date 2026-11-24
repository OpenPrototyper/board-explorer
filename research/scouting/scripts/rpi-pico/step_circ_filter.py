import sys, re, zipfile
path, member, rmin, rmax = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
data = zipfile.ZipFile(path).read(member).decode('latin-1')
ents = {}
for m in re.finditer(r'#(\d+)\s*=\s*(.*?);\s*(?=#\d+\s*=|ENDSEC)', data, re.S):
    ents[int(m.group(1))] = re.sub(r'\s+', ' ', m.group(2))
refs = lambda s: [int(x) for x in re.findall(r'#(\d+)', s)]
def trip(s): return [float(x) for x in re.findall(r'\(\s*([-\d.E+]+)\s*,\s*([-\d.E+]+)\s*,\s*([-\d.E+]+)\s*\)', s)[0]]
out=set()
for k, v in ents.items():
    if v.startswith('CIRCLE'):
        r = float(re.findall(r',\s*([-\d.E+]+)\s*\)\s*$', v)[0])
        if rmin <= r <= rmax:
            c = trip(ents[refs(ents[refs(v)[0]])[0]]); out.add((round(r,3), round(c[0],2), round(c[1],2)))
for o in sorted(out, key=lambda o:(o[2],o[1])):
    if not (abs(o[1]-1.61)<0.05 or abs(o[1]-19.39)<0.05 or o[1]<0.1 or o[1]>20.9): print(o)
