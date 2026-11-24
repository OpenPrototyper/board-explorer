# Union bbox per top-level component (children assumed at identity, checked), plus placement in board frame.
import sys, re, zipfile
path, member, top = sys.argv[1], sys.argv[2], sys.argv[3]
data = zipfile.ZipFile(path).read(member).decode('latin-1')
ents = {}
for m in re.finditer(r'#(\d+)\s*=\s*(.*?);\s*(?=#\d+\s*=|ENDSEC)', data, re.S):
    ents[int(m.group(1))] = re.sub(r'\s+', ' ', m.group(2))
refs = lambda s: [int(x) for x in re.findall(r'#(\d+)', s)]
typ = lambda s: s.split('(')[0].strip()
def trip(s): return [float(x) for x in re.findall(r'\(\s*([-\d.E+]+)\s*,\s*([-\d.E+]+)\s*,\s*([-\d.E+]+)\s*\)', s)[0]]
prods = {k: re.findall(r"'([^']*)'", v)[0] for k, v in ents.items() if typ(v) == 'PRODUCT'}
pdf = {k: refs(v)[-1] for k, v in ents.items() if typ(v).startswith('PRODUCT_DEFINITION_FORMATION')}
pd = {k: prods.get(pdf.get(refs(v)[0])) for k, v in ents.items() if typ(v) == 'PRODUCT_DEFINITION'}
pds_of_pd = {refs(v)[0]: k for k, v in ents.items() if typ(v) == 'PRODUCT_DEFINITION_SHAPE' and refs(v) and refs(v)[0] in pd}
rep_of_pds = {}
for k, v in ents.items():
    if typ(v) == 'SHAPE_DEFINITION_REPRESENTATION':
        r = refs(v); rep_of_pds.setdefault(r[0], []).append(r[1])
srr = {}
for k, v in ents.items():
    if typ(v) == 'SHAPE_REPRESENTATION_RELATIONSHIP':
        r = refs(v); srr.setdefault(r[0], []).append(r[1]); srr.setdefault(r[1], []).append(r[0])
def pts_of_pd(pdid):
    pds = pds_of_pd.get(pdid); reps = set(rep_of_pds.get(pds, []))
    for r in list(reps): reps.update(srr.get(r, []))
    out = []
    for rep in reps:
        seen=set(); stack=refs(ents[rep])
        while stack:
            e=stack.pop()
            if e in seen: continue
            seen.add(e); s=ents.get(e,''); t=typ(s)
            if t=='VERTEX_POINT': out.append(trip(ents[refs(s)[0]])); continue
            if t in ('SHAPE_REPRESENTATION','ADVANCED_BREP_SHAPE_REPRESENTATION') or s.startswith('(') or t=='AXIS2_PLACEMENT_3D' and e in refs(ents[rep])[:1]: continue
            stack.extend(refs(s))
    return out
nauo = {k: v for k, v in ents.items() if typ(v) == 'NEXT_ASSEMBLY_USAGE_OCCURRENCE'}
children = {}
for k, v in nauo.items():
    r = refs(v); children.setdefault(r[0], []).append(r[1])
# placement of each NAUO
pds_to_nauo = {refs(v)[0]: k for k, v in ents.items() if typ(v) == 'PRODUCT_DEFINITION_SHAPE' and refs(v) and refs(v)[0] in nauo}
place = {}
for k, v in ents.items():
    if typ(v) == 'CONTEXT_DEPENDENT_SHAPE_REPRESENTATION':
        r = refs(v); n = pds_to_nauo.get(r[1])
        if n is None: continue
        rel = ents[r[0]]
        idt = [x for x in refs(rel) if typ(ents.get(x,''))=='ITEM_DEFINED_TRANSFORMATION']
        if not idt: continue
        t = refs(ents[idt[0]]); a = ents[t[1]]; ar = refs(a)
        place[n] = (trip(ents[ar[0]]), [trip(ents[d]) for d in ar[1:]])
topid = [k for k, v in pd.items() if v == top][0]
for n, v in nauo.items():
    r = refs(v)
    if r[0] != topid: continue
    child = r[1]; name = pd.get(child)
    pts = pts_of_pd(child)
    for c in children.get(child, []): pts += pts_of_pd(c)
    if not pts: continue
    mn=[min(p[i] for p in pts) for i in range(3)]; mx=[max(p[i] for p in pts) for i in range(3)]
    o, d = place.get(n, ([0,0,0], []))
    xdir = d[1] if len(d)>1 else [1,0,0]
    print(f"{name[:40]:40} at={[round(x,2) for x in o]} xdir={[round(x,2) for x in xdir]} localsize={[round(mx[i]-mn[i],2) for i in range(3)]} localmin={[round(x,2) for x in mn]}")
