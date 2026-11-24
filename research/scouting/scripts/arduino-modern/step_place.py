# Usage: python3 -I step_place.py <zip> <member> [names...]
# Resolves STEP AP214 assembly tree (Open CASCADE export) and prints world position of named products.
import sys, re, zipfile
import math
zp, member = sys.argv[1], sys.argv[2]
want = set(sys.argv[3:])
t = zipfile.ZipFile(zp).read(member).decode('latin-1')
body = t[t.index('DATA;'):]
ents = {}
for m in re.finditer(r'#(\d+)\s*=\s*(.*?);\s*(?=#\d+\s*=|ENDSEC)', body, re.S):
    ents[int(m.group(1))] = m.group(2).replace('\r','').replace('\n','')
def refs(s): return [int(x) for x in re.findall(r'#(\d+)', s)]
prod = {}; pdf = {}; pd = {}
for k, v in ents.items():
    if v.startswith('PRODUCT('):
        prod[k] = re.match(r"PRODUCT\('([^']*)'", v).group(1)
    elif v.startswith('PRODUCT_DEFINITION_FORMATION'):
        pdf[k] = refs(v)[-1]
    elif v.startswith('PRODUCT_DEFINITION('):
        pd[k] = refs(v)[0]
pd_name = {k: prod.get(pdf.get(f), '?') for k, f in pd.items()}
# NAUO: parent pd, child pd
nauo = {}
for k, v in ents.items():
    if v.startswith('NEXT_ASSEMBLY_USAGE_OCCURRENCE'):
        r = refs(v); nauo[k] = (r[0], r[1])
# PDS -> nauo
pds_nauo = {}
for k, v in ents.items():
    if v.startswith('PRODUCT_DEFINITION_SHAPE'):
        r = refs(v)
        if r and r[0] in nauo: pds_nauo[k] = r[0]
def axis(k):
    v = ents[k]; r = refs(v)
    p = [float(x) for x in re.findall(r'[-\d.E+]+', ents[r[0]].split(',',1)[1])][:3]
    z = [float(x) for x in re.findall(r'[-\d.E+]+', ents[r[1]].split(',',1)[1])][:3] if len(r) > 1 else [0,0,1]
    x = [float(x) for x in re.findall(r'[-\d.E+]+', ents[r[2]].split(',',1)[1])][:3] if len(r) > 2 else [1,0,0]
    return p, z, x
def mat(p, z, x):
    nz = math.sqrt(sum(a*a for a in z)); z = [a/nz for a in z]
    nx = math.sqrt(sum(a*a for a in x)); x = [a/nx for a in x]
    y = [z[1]*x[2]-z[2]*x[1], z[2]*x[0]-z[0]*x[2], z[0]*x[1]-z[1]*x[0]]
    return [[x[0], y[0], z[0], p[0]], [x[1], y[1], z[1], p[1]], [x[2], y[2], z[2], p[2]], [0,0,0,1]]
def mul(a, b): return [[sum(a[i][k]*b[k][j] for k in range(4)) for j in range(4)] for i in range(4)]
def inv(m):
    R = [[m[j][i] for j in range(3)] for i in range(3)]; p = [m[i][3] for i in range(3)]
    q = [-sum(R[i][k]*p[k] for k in range(3)) for i in range(3)]
    return [R[0]+[q[0]], R[1]+[q[1]], R[2]+[q[2]], [0,0,0,1]]
# CDSR: rel, pds
nauo_T = {}
for k, v in ents.items():
    if v.startswith('CONTEXT_DEPENDENT_SHAPE_REPRESENTATION'):
        r = refs(v); rel, pds = r[0], r[1]
        rv = ents[rel]; idt = re.search(r'REPRESENTATION_RELATIONSHIP_WITH_TRANSFORMATION\(#(\d+)\)', rv)
        if not idt or pds not in pds_nauo: continue
        a1, a2 = refs(ents[int(idt.group(1))])[:2]
        T = mul(mat(*axis(a2)), inv(mat(*axis(a1))))
        nauo_T[pds_nauo[pds]] = T
child_of = {}
for k, (par, ch) in nauo.items(): child_of.setdefault(ch, []).append((par, k))
def world(pdk, depth=0):
    if pdk not in child_of or depth > 20: return [[1,0,0,0],[0,1,0,0],[0,0,1,0],[0,0,0,1]]
    par, k = child_of[pdk][0]
    T = nauo_T.get(k, [[1,0,0,0],[0,1,0,0],[0,0,1,0],[0,0,0,1]])
    return mul(world(par, depth+1), T)
roots = [k for k in pd if k not in child_of]
print('roots', [pd_name[r] for r in roots])
for k, n in sorted(pd_name.items(), key=lambda kv: kv[1]):
    if (not want and re.match(r'^[A-Z]+[A-Z0-9]*\d+$|^J[A-Z]+$|^M\d', n)) or n in want:
        W = world(k)
        kids = [nk for nk,(par,ch) in nauo.items() if par == k]
        if kids and all(abs(W[i][3]) < 1e-9 for i in range(3)):
            W = mul(W, nauo_T.get(kids[0], W))
        print(f'{n:14s} x={W[0][3]:8.2f} y={W[1][3]:8.2f} z={W[2][3]:7.2f} xaxis=({W[0][0]:.2f},{W[1][0]:.2f}) n_inst={len(child_of.get(k,[]))}')
