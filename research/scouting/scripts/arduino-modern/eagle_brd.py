# Usage: python3 -I eagle_brd.py <zip> <member>  -> outline extents (layer 20), holes, element list
import sys, zipfile, xml.etree.ElementTree as ET
zp, member = sys.argv[1], sys.argv[2]
root = ET.fromstring(zipfile.ZipFile(zp).read(member))
b = root.find('drawing/board')
xs=[];ys=[]
for w in b.findall('plain/wire'):
    if w.get('layer')=='20':
        xs += [float(w.get('x1')),float(w.get('x2'))]; ys += [float(w.get('y1')),float(w.get('y2'))]
print('outline layer20 x', min(xs), max(xs), 'y', min(ys), max(ys)) if xs else print('no layer20 wires')
for h in b.findall('plain/hole'): print('hole', h.get('x'), h.get('y'), h.get('drill'))
for c in b.findall('plain/circle'):
    if c.get('layer')=='20': print('circle20', c.get('x'), c.get('y'), c.get('radius'))
for e in b.findall('elements/element'):
    print(f"{e.get('name'):10s} {e.get('value','')[:22]:22s} {e.get('package')[:26]:26s} x={e.get('x'):>8s} y={e.get('y'):>8s} rot={e.get('rot','R0')}")
