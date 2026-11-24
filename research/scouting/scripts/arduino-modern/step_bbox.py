# Usage: python3 -I step_bbox.py <zip> <member> <productName>  -> local bounding box of that product's geometry
import sys, re, zipfile
t = zipfile.ZipFile(sys.argv[1]).read(sys.argv[2]).decode('latin-1')
body = t[t.index('DATA;'):]
ents = {int(m.group(1)): m.group(2).replace('\r', '').replace('\n', '') for m in re.finditer(r'#(\d+)\s*=\s*(.*?);\s*(?=#\d+\s*=|ENDSEC)', body, re.S)}
R = lambda s: [int(x) for x in re.findall(r'#(\d+)', s)]
name = sys.argv[3]
prod = [k for k, v in ents.items() if v.startswith(f"PRODUCT('{name}'")][0]
pdf = [k for k, v in ents.items() if v.startswith('PRODUCT_DEFINITION_FORMATION') and R(v)[-1] == prod][0]
pd = [k for k, v in ents.items() if v.startswith('PRODUCT_DEFINITION(') and R(v)[0] == pdf][0]
pds = [k for k, v in ents.items() if v.startswith('PRODUCT_DEFINITION_SHAPE') and R(v) and R(v)[0] == pd]
reps = [R(v)[1] for k, v in ents.items() if v.startswith('SHAPE_DEFINITION_REPRESENTATION') and R(v)[0] in pds]
# include geometry linked through SHAPE_REPRESENTATION_RELATIONSHIP (non-transform) from these reps
for k, v in ents.items():
    if v.startswith('SHAPE_REPRESENTATION_RELATIONSHIP(') and 'TRANSFORMATION' not in v:
        r = R(v)
        if r[0] in reps: reps.append(r[1])
        elif r[1] in reps: reps.append(r[0])
pts = []; stack = list(reps); seen = set()
while stack:
    k = stack.pop()
    if k in seen or k not in ents: continue
    seen.add(k); v = ents[k]
    if v.startswith(('GEOMETRIC_REPRESENTATION_CONTEXT', '( GEOMETRIC_REPRESENTATION_CONTEXT', 'APPLICATION_CONTEXT', 'PRODUCT', 'AXIS2_PLACEMENT_3D')) and k not in reps: 
        if not v.startswith('AXIS2'): continue
    if v.startswith('CARTESIAN_POINT'):
        pts.append([float(x) for x in re.findall(r'[-\d.]+(?:E[-+]?\d+)?', v.split(',', 1)[1])][:3]); continue
    if 'CONTEXT' in v and not v.startswith(('ADVANCED_BREP', 'SHAPE_REP', 'MANIFOLD')): continue
    stack.extend(R(v))
xs, ys, zs = zip(*pts)
print(name, 'points', len(pts), 'x', round(min(xs), 3), round(max(xs), 3), 'y', round(min(ys), 3), round(max(ys), 3), 'z', round(min(zs), 3), round(max(zs), 3))
