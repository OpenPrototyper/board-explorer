"""Part positions from an Eagle XML board file (.brd), in site coordinates.

Usage: python3 -I tools/positions/eagle.py <file.brd> --top <left|right|up|down>

Outline: wires and circles on layer 20 (Dimension) in <plain>, arcs as chords of 15 degrees.
Holes: <plain><hole>, plus mounting holes inside parts (see frame.MOUNTING_HOLE_MIN).
Parts: <elements><element>; a rot containing M is on the bottom. A mirrored element is turned
first and then mirrored left to right (checked against the traces of real boards).
Silk: <plain><text> on layers 21, 25 (top) and 22, 26 (bottom), at the text's estimated centre.
"""
import os
import re
import sys
import xml.etree.ElementTree as ET

sys.dont_write_bytecode = True  # tools never write inside the repository
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import frame  # noqa: E402

SILK = {'21': 'top', '25': 'top', '22': 'bottom', '26': 'bottom'}
DRAW_LAYERS = ('21', '22', '51', '52')  # place and docu: footprint extent when a package has no pads

TAG = re.compile(r'<([A-Za-z_][\w.:-]*)((?:[^<>"\'\n]|"[^"\n]*"|\'[^\'\n]*\')*?)(\s*/?)>')
ATTR = re.compile(r'\s+([A-Za-z_:][\w.:-]*)\s*=\s*("[^"]*"|\'[^\']*\')')
JUNK = re.compile(r'\s+(?:[^\s"\']+|"[^"]*"|\'[^\']*\')+')
GOOD_VALUE = re.compile(r'(?:[^<&]|&(?:[A-Za-z]+|#\d+|#x[0-9A-Fa-f]+);)*\Z')


def recover(text, warnings):
    """Rewrite start tags whose attributes are not well-formed XML: keep the good attributes,
    drop the bad ones, and say which were dropped."""
    def fix(m):
        tag, body, end = m.group(1), m.group(2), m.group(3)
        good, bad, seen, pos = [], [], set(), 0
        while pos < len(body):
            a = ATTR.match(body, pos)
            if a and GOOD_VALUE.match(a.group(2)[1:-1]) and a.group(1) not in seen:
                seen.add(a.group(1))
                good.append(a.group(0))
                pos = a.end()
                continue
            j = JUNK.match(body, pos) if not a else a
            if j is None:
                if body[pos:].strip():
                    bad.append(body[pos:].strip())
                break
            bad.append(j.group(0).strip())
            pos = j.end()
        if not bad:
            return m.group(0)
        name = next((g for g in good if g.strip().startswith('name=')), '').strip()
        for b in bad:
            warnings.append('<%s %s>: dropped malformed attribute %s' % (tag, name, b))
        return '<' + tag + ''.join(good) + end + '>'
    return TAG.sub(fix, text)


def load(path, warnings):
    with open(path, 'rb') as f:
        data = f.read()
    try:
        return ET.fromstring(data)
    except ET.ParseError as first:
        text = data.decode('utf-8', errors='replace')
        fixed = recover(text, warnings)
        try:
            return ET.fromstring(fixed.encode('utf-8'))
        except ET.ParseError as second:
            raise ValueError('not readable as Eagle XML (%s; after dropping bad attributes: %s)'
                             % (first, second))


def num(el, key, default=0.0):
    v = el.get(key)
    return default if v is None or v == '' else float(v)


def parse_rot(s):
    s = s or 'R0'
    m = re.search(r'R(-?[\d.]+)', s)
    return 'M' in s, float(m.group(1)) if m else 0.0


def placer(x, y, rot):
    mirror, deg = parse_rot(rot)

    def place(px, py):
        qx, qy = frame.rotate(px, py, deg)
        if mirror:
            qx = -qx
        return x + qx, y + qy
    return place


def pad_diameter(el):
    d = num(el, 'diameter')
    if d > 0:
        return d
    drill = num(el, 'drill')
    return drill + 2 * min(max(0.25 * drill, 0.254), 0.508)  # Eagle's default restring


def wire_points(el):
    p0 = (num(el, 'x1'), num(el, 'y1'))
    p1 = (num(el, 'x2'), num(el, 'y2'))
    curve = num(el, 'curve')
    return frame.arc_through(p0, p1, curve) if curve else [p0, p1]


def package_geometry(pkg):
    """Local geometry of a package: pads, holes, and points for its extent."""
    pads, holes, copper, drawn = [], [], [], []
    for el in pkg:
        if el.tag == 'pad':
            d = pad_diameter(el)
            shape = el.get('shape', 'round')
            _, deg = parse_rot(el.get('rot'))
            x, y = num(el, 'x'), num(el, 'y')
            if shape in ('long', 'offset'):
                length = d * (1 + num(el, 'elongation', 100.0) / 100.0)
                cx = x + (frame.rotate((length - d) / 2.0, 0, deg)[0] if shape == 'offset' else 0)
                cy = y + (frame.rotate((length - d) / 2.0, 0, deg)[1] if shape == 'offset' else 0)
                corners = frame.rect_corners(cx, cy, length, d, deg)
            else:
                corners = frame.rect_corners(x, y, d, d, deg)
            pads.append({'name': el.get('name'), 'x': x, 'y': y, 'th': True, 'corners': corners,
                         'drill': num(el, 'drill')})
            copper += corners
        elif el.tag == 'smd':
            _, deg = parse_rot(el.get('rot'))
            x, y = num(el, 'x'), num(el, 'y')
            corners = frame.rect_corners(x, y, num(el, 'dx'), num(el, 'dy'), deg)
            pads.append({'name': el.get('name'), 'x': x, 'y': y, 'th': False, 'corners': corners})
            copper += corners
        elif el.tag == 'hole':
            x, y, d = num(el, 'x'), num(el, 'y'), num(el, 'drill')
            holes.append((x, y, d))
            copper += frame.rect_corners(x, y, d, d)
        elif el.get('layer') in DRAW_LAYERS:
            if el.tag == 'wire':
                drawn += wire_points(el)
            elif el.tag == 'rectangle':
                x0, y0, x1, y1 = (num(el, k) for k in ('x1', 'y1', 'x2', 'y2'))
                _, deg = parse_rot(el.get('rot'))
                drawn += frame.rect_corners((x0 + x1) / 2, (y0 + y1) / 2, abs(x1 - x0), abs(y1 - y0), deg)
            elif el.tag == 'circle':
                r = num(el, 'radius')
                drawn += frame.rect_corners(num(el, 'x'), num(el, 'y'), 2 * r, 2 * r)
            elif el.tag == 'polygon':
                drawn += [(num(v, 'x'), num(v, 'y')) for v in el.findall('vertex')]
    return {'pads': pads, 'holes': holes, 'extent': copper or drawn}


def outline_geometry(plain):
    polylines, circles = [], []
    for el in plain:
        if el.get('layer') != '20':
            continue
        if el.tag == 'wire':
            polylines.append(wire_points(el))
        elif el.tag == 'circle':
            circles.append((num(el, 'x'), num(el, 'y'), num(el, 'radius')))
        elif el.tag == 'rectangle':
            x0, y0, x1, y1 = (num(el, k) for k in ('x1', 'y1', 'x2', 'y2'))
            polylines.append([(x0, y0), (x1, y0), (x1, y1), (x0, y1), (x0, y0)])
        elif el.tag == 'polygon':
            vs = el.findall('vertex')
            for a, b in zip(vs, vs[1:] + vs[:1]):
                p0, p1 = (num(a, 'x'), num(a, 'y')), (num(b, 'x'), num(b, 'y'))
                polylines.append(frame.arc_through(p0, p1, num(a, 'curve')) if num(a, 'curve') else [p0, p1])
    return polylines, circles


def main():
    args = frame.arg_parser(__doc__.split('\n')[0]).parse_args()
    warnings = []
    root = load(args.file, warnings)
    board = root.find('drawing/board')
    if board is None:
        raise ValueError('no <drawing><board> in %s' % args.file)
    plain = board.find('plain')
    plain = plain if plain is not None else ET.Element('plain')

    packages = {}
    for lib in board.findall('libraries/library'):
        for pkg in lib.findall('packages/package'):
            packages[(lib.get('name'), lib.get('urn', ''), pkg.get('name'))] = pkg
            packages.setdefault((lib.get('name'), None, pkg.get('name')), pkg)

    polylines, circles = outline_geometry(plain)
    if not polylines and not circles:
        raise ValueError('no board outline: nothing on layer 20 (Dimension) in <plain>')
    holes_vendor = []
    if circles:
        circles.sort(key=lambda c: -c[2])
        if not polylines:
            polylines.append(frame.circle(*circles.pop(0)))
        holes_vendor += [(x, y, 2 * r, None) for x, y, r in circles]  # cutouts drawn as circles
    outline, bb = frame.outline_from(polylines, warnings)
    fr = frame.Frame(args.top, bb)

    for h in plain.findall('hole'):
        holes_vendor.append((num(h, 'x'), num(h, 'y'), num(h, 'drill'), None))

    parts = []
    for e in board.findall('elements/element'):
        name = e.get('name')
        try:
            ex, ey = float(e.get('x')), float(e.get('y'))
        except (TypeError, ValueError):
            warnings.append('element %s has no usable x, y; left out' % name)
            continue
        rot = e.get('rot') or 'R0'
        face = 'bottom' if 'M' in rot else 'top'
        pkg = packages.get((e.get('library'), e.get('library_urn', ''), e.get('package')))
        if pkg is None:
            pkg = packages.get((e.get('library'), None, e.get('package')))
        if pkg is None:
            warnings.append('element %s: package %s not found in the file; centre is its origin'
                            % (name, e.get('package')))
            parts.append(fr.part(name, e.get('value'), e.get('package'), face, centre=(ex, ey)))
            continue
        geo = package_geometry(pkg)
        place = placer(ex, ey, rot)
        box = frame.bbox_of(place(*p) for p in geo['extent']) if geo['extent'] else None
        pads = []
        for p in geo['pads']:
            X, Y = place(p['x'], p['y'])
            pads.append({'name': p['name'], 'X': X, 'Y': Y, 'th': p['th'],
                         'box': frame.bbox_of(place(*c) for c in p['corners'])})
        parts.append(fr.part(name, e.get('value'), e.get('package'), face,
                             box=box, centre=(ex, ey), pads=pads))
        for hx, hy, d in geo['holes']:
            if d >= frame.MOUNTING_HOLE_MIN:
                holes_vendor.append(place(hx, hy) + (d, name))
        th = [p for p in geo['pads'] if p['th']]
        if len(geo['pads']) == 1 and th and th[0]['drill'] >= frame.MOUNTING_HOLE_MIN:
            holes_vendor.append(place(th[0]['x'], th[0]['y']) + (th[0]['drill'], name))

    silk = []
    for t in plain.findall('text'):
        face = SILK.get(t.get('layer'))
        if face is None:
            continue
        text = (t.text or '').strip()
        mirror, deg = parse_rot(t.get('rot'))
        align = t.get('align', 'bottom-left')
        v = {'bottom': -1, 'center': 0, 'top': 1}.get(align.split('-')[0], -1)
        h = 0 if align == 'center' else {'left': -1, 'center': 0, 'right': 1}.get(align.split('-')[-1], -1)
        size = num(t, 'size', 1.27)
        ox, oy = frame.text_offset(text, size, size * frame.TEXT_CHAR_W, h, v)
        X, Y = placer(num(t, 'x'), num(t, 'y'), t.get('rot'))(ox, oy)
        silk.append(fr.silk(text, X, Y, face))

    holes = [fr.hole(x, y, d, part) for x, y, d, part in holes_vendor]
    frame.emit(frame.result(fr, outline, holes, parts, silk, warnings))


if __name__ == '__main__':
    frame.run(main)
