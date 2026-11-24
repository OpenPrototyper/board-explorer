# Usage: uv run --with olefile python3 -I altium_stack.py <zip> <member.PcbDoc>  -> board outline + approximate stack thickness
import sys, zipfile, io, re, olefile
ole = olefile.OleFileIO(io.BytesIO(zipfile.ZipFile(sys.argv[1]).read(sys.argv[2])))
b = ole.openstream('Board6/Data').read().decode('latin-1')
kv = dict(p.split('=', 1) for p in b.split('|') if '=' in p)
used = set()
# layers in use: follow LAYERnNEXT chain from top (1)
cop = {k: v for k, v in kv.items() if re.match(r'LAYER\d+COPTHICK', k)}
diel = {k: v for k, v in kv.items() if re.match(r'LAYER\d+DIELHEIGHT', k)}
nxt = {int(re.match(r'LAYER(\d+)NEXT', k).group(1)): int(v) for k, v in kv.items() if re.match(r'LAYER\d+NEXT$', k)}
names = {int(re.match(r'LAYER(\d+)NAME', k).group(1)): v for k, v in kv.items() if re.match(r'LAYER\d+NAME$', k)}
def mil(s): return float(s.replace('mil', '')) if s else 0.0
chain = [1]; seen = set()
while chain[-1] in nxt and nxt[chain[-1]] not in (0, chain[-1]) and len(chain) < 40:
    if nxt[chain[-1]] in seen: break
    seen.add(nxt[chain[-1]]); chain.append(nxt[chain[-1]])
tot = 0.0
for L in chain:
    c = mil(kv.get(f'LAYER{L}COPTHICK', '0mil')); d = mil(kv.get(f'LAYER{L}DIELHEIGHT', '0mil')) if L != chain[-1] else 0.0
    tot += c + d
print('copper layers', [names.get(L) for L in chain])
print('approx thickness mm', round(tot * 0.0254, 3))
vx = [float(v) for k, v in re.findall(r'\|VX(\d+)=([-\d.]+)mil', b)]; vy = [float(v) for k, v in re.findall(r'\|VY(\d+)=([-\d.]+)mil', b)]
if vx: print('outline mm', round((max(vx)-min(vx))*0.0254, 3), 'x', round((max(vy)-min(vy))*0.0254, 3), 'vertices', len(vx))
