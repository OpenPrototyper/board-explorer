"""Summarise an Eagle XML .brd file for 3D-model geometry.

Usage: uv run python3 -I eagle_brd_summary.py <file.brd> [--elements] [--pads NAME]

Prints: board outline extents (layer 20 Dimension), board centre, holes
(plain holes and package holes), every element with position relative to the
board centre (mm, +x right, +y up in Eagle; flip y for the site's z axis),
rotation, package and a package footprint box from pads/smds/tPlace/tDocu.
With --pads NAME prints each pad of that element in board coordinates
relative to the board centre (for header pin order and pitch).
"""
import sys
import math
import xml.etree.ElementTree as ET


def rot_pt(x, y, rot):
    # rot like "R90", "MR180", "SR0"
    if not rot:
        return x, y
    mirror = 'M' in rot
    ang = float(''.join(c for c in rot if c.isdigit() or c == '.') or 0)
    if mirror:
        x = -x
    a = math.radians(ang)
    return x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a)


def main():
    path = sys.argv[1]
    want_elements = '--elements' in sys.argv
    pads_for = None
    if '--pads' in sys.argv:
        pads_for = sys.argv[sys.argv.index('--pads') + 1]
    root = ET.parse(path).getroot()
    board = root.find('./drawing/board')
    xs, ys = [], []
    for w in board.findall('./plain/wire'):
        if w.get('layer') == '20':
            xs += [float(w.get('x1')), float(w.get('x2'))]
            ys += [float(w.get('y1')), float(w.get('y2'))]
    for c in board.findall('./plain/circle'):
        if c.get('layer') == '20':
            pass
    if not xs:
        print('no layer-20 outline wires found')
        return
    minx, maxx, miny, maxy = min(xs), max(xs), min(ys), max(ys)
    cx, cy = (minx + maxx) / 2, (miny + maxy) / 2
    print(f'outline x {minx:.3f}..{maxx:.3f}  y {miny:.3f}..{maxy:.3f}  size {maxx-minx:.3f} x {maxy-miny:.3f} mm  centre ({cx:.3f},{cy:.3f})')
    nwires = len([w for w in board.findall('./plain/wire') if w.get('layer') == '20'])
    curved = len([w for w in board.findall('./plain/wire') if w.get('layer') == '20' and w.get('curve')])
    print(f'outline wires: {nwires} (curved: {curved})')
    if '--silk' in sys.argv:
        for t in board.findall('./plain/text'):
            if t.get('layer') in ('21', '22', '25', '26'):
                side = 'top' if t.get('layer') in ('21', '25') else 'BOTTOM'
                print(f'silk {side} "{(t.text or "").strip()}" at ({float(t.get("x"))-cx:.2f},{float(t.get("y"))-cy:.2f}) size {t.get("size")} rot {t.get("rot") or ""}')
    for h in board.findall('./plain/hole'):
        print(f'plain hole at ({float(h.get("x"))-cx:.3f},{float(h.get("y"))-cy:.3f}) drill {h.get("drill")}')
    # packages
    pkgs = {}
    for lib in board.findall('./libraries/library'):
        lname = lib.get('name')
        for p in lib.findall('./packages/package'):
            px, py, holes, pads = [], [], [], []
            for el in p:
                tag = el.tag
                if tag == 'pad':
                    x, y = float(el.get('x')), float(el.get('y'))
                    px.append(x); py.append(y)
                    pads.append((el.get('name'), x, y, el.get('drill')))
                elif tag == 'smd':
                    x, y = float(el.get('x')), float(el.get('y'))
                    dx, dy = float(el.get('dx')), float(el.get('dy'))
                    r = el.get('rot') or ''
                    if '90' in r or '270' in r:
                        dx, dy = dy, dx
                    px += [x - dx / 2, x + dx / 2]; py += [y - dy / 2, y + dy / 2]
                    pads.append((el.get('name'), x, y, None))
                elif tag == 'wire' and el.get('layer') in ('21', '51'):
                    px += [float(el.get('x1')), float(el.get('x2'))]
                    py += [float(el.get('y1')), float(el.get('y2'))]
                elif tag == 'hole':
                    holes.append((float(el.get('x')), float(el.get('y')), el.get('drill')))
            pkgs[(lname, p.get('name'))] = (px, py, holes, pads)
    print('\nelements (name | value | package | x,y from centre | rot | pkg box w x d):')
    for e in board.findall('./elements/element'):
        name, val, lib, pk = e.get('name'), e.get('value'), e.get('library'), e.get('package')
        ex, ey, rot = float(e.get('x')), float(e.get('y')), e.get('rot') or ''
        px, py, holes, pads = pkgs.get((lib, pk), ([], [], [], []))
        box = ''
        if px:
            corners = [rot_pt(a, b, rot) for a in (min(px), max(px)) for b in (min(py), max(py))]
            bx = [c[0] for c in corners]; by = [c[1] for c in corners]
            box = f'{max(bx)-min(bx):.2f} x {max(by)-min(by):.2f}'
        for hx, hy, dr in holes:
            rx, ry = rot_pt(hx, hy, rot)
            print(f'  package hole of {name}: ({ex+rx-cx:.3f},{ey+ry-cy:.3f}) drill {dr}')
        if want_elements:
            side = 'BOTTOM' if 'M' in rot else 'top'
            print(f'  {name} | {val} | {pk} | ({ex-cx:.2f},{ey-cy:.2f}) | {rot} {side} | {box}')
        if pads_for and name == pads_for:
            for pn, x, y, dr in pads:
                rx, ry = rot_pt(x, y, rot)
                print(f'     pad {pn}: ({ex+rx-cx:.3f},{ey+ry-cy:.3f}) drill {dr}')


if __name__ == '__main__':
    main()
