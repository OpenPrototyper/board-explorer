import sys, zipfile, re, collections
zpath = sys.argv[1]
zf = zipfile.ZipFile(zpath)
for info in zf.infolist():
    n = info.filename
    if n.startswith('__MACOSX') or not n.lower().endswith(('.step', '.stp')):
        continue
    data = zf.read(n).decode('latin-1')
    print('==', zpath.rsplit('/', 1)[-1], n, len(data))
    hdr = data[:data.find('ENDSEC;')]
    print(re.sub(r'\s+', ' ', hdr)[:900])
    prods = re.findall(r"PRODUCT\s*\(\s*'([^']*)'\s*,\s*'([^']*)'", data)
    c = collections.Counter(p[0] for p in prods)
    print('products:', len(prods))
    print(sorted(c.items())[:80])
    print('NAUO count', len(re.findall(r'NEXT_ASSEMBLY_USAGE_OCCURRENCE', data)))
    print('units', set(re.findall(r'SI_UNIT\([^)]*\)', data)))
