# List STEP assembly occurrences with product names and placement origins (no CAD kernel).
import sys, re, zipfile, io
path, member = sys.argv[1], sys.argv[2]
data = zipfile.ZipFile(path).read(member).decode('latin-1')
hdr = data[:data.find('DATA;')]
print('HEADER:', re.sub(r'\s+', ' ', hdr)[:900])
ents = {}
for m in re.finditer(r'#(\d+)\s*=\s*(.*?);\s*(?=#\d+\s*=|ENDSEC)', data, re.S):
    ents[int(m.group(1))] = re.sub(r'\s+', ' ', m.group(2))
def refs(s): return [int(x) for x in re.findall(r'#(\d+)', s)]
def typ(s): return s.split('(')[0].strip()
cnt = {}
for e in ents.values(): cnt[typ(e)] = cnt.get(typ(e), 0) + 1
print('entity types (top):', sorted(cnt.items(), key=lambda x: -x[1])[:12])
# product names
prods = {k: v for k, v in ents.items() if typ(v) == 'PRODUCT'}
print('PRODUCT count', len(prods))
# map product_definition -> product name
pdf_to_prod = {}
for k, v in ents.items():
    if typ(v) == 'PRODUCT_DEFINITION_FORMATION' or typ(v) == 'PRODUCT_DEFINITION_FORMATION_WITH_SPECIFIED_SOURCE':
        r = refs(v); pdf_to_prod[k] = r[-1]
pd_name = {}
for k, v in ents.items():
    if typ(v) == 'PRODUCT_DEFINITION':
        r = refs(v)
        f = r[0]
        p = pdf_to_prod.get(f)
        if p and p in prods:
            pd_name[k] = re.findall(r"'([^']*)'", prods[p])[0]
nauo = {k: v for k, v in ents.items() if typ(v) == 'NEXT_ASSEMBLY_USAGE_OCCURRENCE'}
print('NAUO count', len(nauo))
# placement: CONTEXT_DEPENDENT_SHAPE_REPRESENTATION -> (REPRESENTATION_RELATIONSHIP with ITEM_DEFINED_TRANSFORMATION), PRODUCT_DEFINITION_SHAPE -> NAUO
pds_to_nauo = {}
for k, v in ents.items():
    if typ(v) == 'PRODUCT_DEFINITION_SHAPE':
        r = refs(v)
        if r and r[0] in nauo: pds_to_nauo[k] = r[0]
def point(axisid):
    a = ents[axisid]; r = refs(a)
    cp = ents[r[0]]
    return [float(x) for x in re.findall(r'\(\s*([-\d.E+]+)\s*,\s*([-\d.E+]+)\s*,\s*([-\d.E+]+)\s*\)', cp)[0]]
def dirs(axisid):
    a = ents[axisid]; r = refs(a)
    out=[]
    for d in r[1:]:
        out.append([round(float(x),3) for x in re.findall(r'\(\s*([-\d.E+]+)\s*,\s*([-\d.E+]+)\s*,\s*([-\d.E+]+)\s*\)', ents[d])[0]])
    return out
rows = []
for k, v in ents.items():
    if typ(v) == 'CONTEXT_DEPENDENT_SHAPE_REPRESENTATION':
        r = refs(v)
        rr, pds = r[0], r[1]
        n = pds_to_nauo.get(pds)
        if n is None: continue
        nr = refs(nauo[n])
        parent, child = pd_name.get(nr[0]), pd_name.get(nr[1])
        idn = re.findall(r"'([^']*)'", nauo[n])
        # find ITEM_DEFINED_TRANSFORMATION in relationship entity text
        rel = ents[rr]
        idt = [x for x in refs(rel) if typ(ents.get(x, '')) == 'ITEM_DEFINED_TRANSFORMATION']
        if not idt:
            # complex entity: look inside
            m = re.search(r'REPRESENTATION_RELATIONSHIP_WITH_TRANSFORMATION\s*\(\s*#(\d+)', rel)
            idt = [int(m.group(1))] if m else []
        if not idt: continue
        t = refs(ents[idt[0]])
        p1, p2 = point(t[0]), point(t[1])
        rows.append((parent, child, idn[:2], p1, p2, dirs(t[1])))
for row in rows:
    parent, child, idn, p1, p2, d = row
    print(f"{str(parent)[:28]:28} > {str(child)[:40]:40} ids={idn} to={[round(x,3) for x in p2]} from={[round(x,3) for x in p1]} dirs={d}")
