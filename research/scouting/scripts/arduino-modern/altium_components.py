# Usage: uv run --with olefile python3 -I altium_components.py <zip> <member.PcbDoc>
# Reads the Components6/Data stream of an Altium PcbDoc (OLE compound file) and prints designator, pattern, X, Y (mil), rotation, layer.
import sys, zipfile, io, re, olefile
data = zipfile.ZipFile(sys.argv[1]).read(sys.argv[2])
ole = olefile.OleFileIO(io.BytesIO(data))
print('streams sample:', [ '/'.join(s) for s in ole.listdir()][:12])
raw = ole.openstream('Components6/Data').read()
recs = re.split(rb'\x00{0}\|RECORD=Component', raw)
out = []
for rec in re.findall(rb'\|[^\x00]*?(?=\x00|$)', raw):
    t = rec.decode('latin-1')
    kv = dict(p.split('=', 1) for p in t.strip('|').split('|') if '=' in p)
    if 'X' in kv and ('SOURCEDESIGNATOR' in kv or 'PATTERN' in kv):
        out.append(kv)
print('components', len(out))
for kv in out:
    d = kv.get('SOURCEDESIGNATOR', '?')
    if re.match(r'^(R|C|L|FB|TP|FID)\d', d): continue
    print(f"{d:10s} {kv.get('PATTERN','')[:28]:28s} X={kv.get('X')} Y={kv.get('Y')} ROT={kv.get('ROTATION','')[:6]} LAYER={kv.get('LAYER')} H={kv.get('HEIGHT','')}")
# board outline from Board6/Data
b = ole.openstream('Board6/Data').read().decode('latin-1')
vx = re.findall(r'\|VX(\d+)=([-\d.]+)mil', b); vy = re.findall(r'\|VY(\d+)=([-\d.]+)mil', b)
if vx:
    xs = [float(v) for _, v in vx]; ys = [float(v) for _, v in vy]
    print('board outline mil x', min(xs), max(xs), 'y', min(ys), max(ys), '-> mm', round((max(xs)-min(xs))*0.0254, 3), round((max(ys)-min(ys))*0.0254, 3))
