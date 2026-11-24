"""Part positions from a KiCad interactive BOM page (InteractiveHtmlBom), in site coordinates.

Usage: python3 -I tools/positions/ibom.py <ibom.html> --top <left|right|up|down>

The page holds `pcbdata`, either as plain JSON or LZString-compressed base64 (decompressed
here, no extra package). iBOM's y points down; it is negated before the shared conversion.
Outline: `edges` (segments, arcs, circles, rectangles, polygons, curves). Parts: `footprints`
(ref, layer F or B, bbox, pads); value and package from the BOM fields. Pads with no
`padname` are numbered in the page's order, and the pad iBOM marks as pin 1 says so.
Holes: footprints that are one plated hole of at least 2 mm. Silk: text items in
drawings.silkscreen (pages that store text as drawn strokes have none).
"""
import json
import os
import re
import sys

sys.dont_write_bytecode = True  # tools never write inside the repository
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import frame  # noqa: E402

KEY = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/='


def lz_decompress_base64(data):
    """LZString.decompressFromBase64."""
    value = {c: i for i, c in enumerate(KEY)}
    length = len(data)
    if not length:
        return ''
    state = {'val': value[data[0]], 'pos': 32, 'index': 1}

    def read(nbits):
        bits, power = 0, 1
        for _ in range(nbits):
            res = state['val'] & state['pos']
            state['pos'] >>= 1
            if state['pos'] == 0:
                state['pos'] = 32
                state['val'] = value[data[state['index']]] if state['index'] < length else 0
                state['index'] += 1
            if res:
                bits |= power
            power <<= 1
        return bits

    dictionary = {0: 0, 1: 1, 2: 2}
    enlarge, size, nbits = 4, 4, 3
    first = read(2)
    if first == 2:
        return ''
    c = chr(read(8 if first == 0 else 16))
    dictionary[3] = c
    w, out = c, [c]
    while True:
        if state['index'] > length:
            raise ValueError('compressed pcbdata ends early')
        code = read(nbits)
        if code in (0, 1):
            dictionary[size] = chr(read(8 if code == 0 else 16))
            code = size
            size += 1
            enlarge -= 1
        elif code == 2:
            return ''.join(out)
        if enlarge == 0:
            enlarge, nbits = 1 << nbits, nbits + 1
        if code in dictionary:
            entry = dictionary[code]
        elif code == size:
            entry = w + w[0]
        else:
            raise ValueError('compressed pcbdata is corrupt')
        out.append(entry)
        dictionary[size] = w + entry[0]
        size += 1
        enlarge -= 1
        w = entry
        if enlarge == 0:
            enlarge, nbits = 1 << nbits, nbits + 1


def load_pcbdata(path):
    with open(path, encoding='utf-8', errors='replace') as f:
        src = f.read()
    m = re.search(r'LZString\.decompressFromBase64\(\s*["\']([A-Za-z0-9+/=]+)["\']\s*\)', src)
    if m:
        text = lz_decompress_base64(m.group(1))
        text = text.encode('utf-16', 'surrogatepass').decode('utf-16')  # JS strings are UTF-16
        return json.loads(text)
    m = re.search(r'var\s+pcbdata\s*=\s*', src)
    if m:
        return json.JSONDecoder().raw_decode(src, m.end())[0]
    raise ValueError('no pcbdata in %s: not an InteractiveHtmlBom page' % path)


def up(p):
    return (float(p[0]), -float(p[1]))


def drawing_polylines(d):
    """One iBOM drawing as polylines in the vendor view (y up)."""
    t = d.get('type')
    if t == 'segment':
        return [[up(d['start']), up(d['end'])]]
    if t == 'rect':
        (x0, y0), (x1, y1) = up(d['start']), up(d['end'])
        return [[(x0, y0), (x1, y0), (x1, y1), (x0, y1), (x0, y0)]]
    if t == 'circle':
        cx, cy = up(d['start'])
        pts = frame.circle(cx, cy, float(d['radius']))
        return [pts]
    if t == 'arc' and 'radius' in d:
        # Canvas angles: y down, growing clockwise on screen. In y-up they are negated.
        cx, cy = up(d['start'])
        a0 = float(d['startangle'])
        sweep = (float(d['endangle']) - a0) % 360.0 or 360.0
        return [frame.arc(cx, cy, float(d['radius']), -a0, -sweep)]
    if t == 'polygon' and 'polygons' in d:
        px, py = d.get('pos', [0, 0])
        out = []
        for poly in d['polygons']:
            pts = []
            for q in poly:  # drawn turned by -angle in canvas (y-down) axes
                rx, ry = frame.rotate(float(q[0]), float(q[1]), -float(d.get('angle', 0)))
                pts.append(up((px + rx, py + ry)))
            out.append(pts + pts[:1])
        return out
    if t == 'curve':
        p = [up(d[k]) for k in ('start', 'cpa', 'cpb', 'end')]
        pts = []
        for i in range(17):
            s = i / 16.0
            a, b, c, e = (1 - s) ** 3, 3 * s * (1 - s) ** 2, 3 * s * s * (1 - s), s ** 3
            pts.append((a * p[0][0] + b * p[1][0] + c * p[2][0] + e * p[3][0],
                        a * p[0][1] + b * p[1][1] + c * p[2][1] + e * p[3][1]))
        return [pts]
    return None


def corners(pos, size, angle, relpos=(0.0, 0.0), centred=True):
    """Corners of an iBOM box. On the page a box is drawn rotated by -angle in canvas (y-down)
    axes, which is +angle counter-clockwise once y is negated."""
    w, h = float(size[0]), float(size[1])
    local = [(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)] if centred else \
        [(relpos[0], relpos[1]), (relpos[0] + w, relpos[1]), (relpos[0] + w, relpos[1] + h), (relpos[0], relpos[1] + h)]
    px, py = up(pos)
    out = []
    for lx, ly in local:
        qx, qy = frame.rotate(lx, -ly, float(angle))
        out.append((px + qx, py + qy))
    return out


def bom_fields(data):
    fields = (data.get('bom') or {}).get('fields')
    out = {}
    if isinstance(fields, dict):
        for k, v in fields.items():
            if isinstance(v, list):
                out[int(k)] = v
    return out


def main():
    args = frame.arg_parser(__doc__.split('\n')[0]).parse_args()
    warnings = []
    data = load_pcbdata(args.file)
    polylines = []
    skipped = 0
    for d in data.get('edges', []):
        got = drawing_polylines(d)
        if got is None:
            skipped += 1
        else:
            polylines += got
    if skipped:
        warnings.append('outline: %d edge drawings in a form this tool does not read (svgpath)' % skipped)
    if polylines:
        outline, bb = frame.outline_from(polylines, warnings)
    else:
        e = data.get('edges_bbox')
        if not e:
            raise ValueError('no board outline: no edges and no edges_bbox')
        outline, bb = None, (e['minx'], -e['maxy'], e['maxx'], -e['miny'])
        warnings.append('outline: taken from edges_bbox, which includes the edge line width')
    fr = frame.Frame(args.top, bb)

    fields = bom_fields(data)
    parts, holes, unnamed = [], [], 0
    for i, fp in enumerate(data.get('footprints', [])):
        name = fp.get('ref', '?')
        f = fields.get(i, [])
        value = f[0] if len(f) > 0 else None
        package = f[1] if len(f) > 1 else None
        face = 'bottom' if fp.get('layer') == 'B' else 'top'
        b = fp.get('bbox')
        box = frame.bbox_of(corners(b['pos'], b['size'], b.get('angle', 0), b.get('relpos', (0, 0)),
                                    centred=False)) if b else None
        pads = []
        for n, p in enumerate(fp.get('pads', [])):
            pname = p.get('padname')
            if pname is None:
                pname = str(n + 1)
                unnamed += 1
            X, Y = up(p['pos'])
            pads.append({'name': pname, 'X': X, 'Y': Y, 'th': p.get('type') == 'th', 'pin1': p.get('pin1'),
                         'box': frame.bbox_of(corners(p['pos'], p['size'], p.get('angle', 0)))})
        center = up(fp['center']) if 'center' in fp else (up(b['pos']) if b else (0.0, 0.0))
        parts.append(fr.part(name, value, package, face, box=box, centre=center, pads=pads))
        th = [p for p in fp.get('pads', []) if p.get('type') == 'th']
        if len(fp.get('pads', [])) == 1 and th:
            drill = th[0].get('drillsize') or th[0].get('size')
            if drill and min(float(drill[0]), float(drill[1])) >= frame.MOUNTING_HOLE_MIN:
                X, Y = up(th[0]['pos'])
                holes.append(fr.hole(X, Y, min(float(drill[0]), float(drill[1])), name))
    if unnamed:
        warnings.append('%d pads have no name in this page; they are numbered in the page\'s order, '
                        'and "pin1": true marks the pad iBOM shows as pin 1' % unnamed)

    silk, strokes = [], 0
    for side, face in (('F', 'top'), ('B', 'bottom')):
        for d in ((data.get('drawings') or {}).get('silkscreen') or {}).get(side, []):
            if 'text' in d and 'pos' in d and not d.get('ref') and not d.get('val'):
                X, Y = up(d['pos'])
                just = d.get('justify', [0, 0])
                ox, oy = frame.text_offset(d['text'], float(d.get('height', 1)), float(d.get('width', 1)),
                                           int(just[0]), -int(just[1]))
                if 'mirrored' in (d.get('attr') or []):
                    ox = -ox
                dx, dy = frame.rotate(ox, oy, float(d.get('angle', 0)))
                silk.append(fr.silk(d['text'], X + dx, Y + dy, face))
            elif 'svgpath' in d:
                strokes += 1
    if strokes and not silk:
        warnings.append('silk: %d silkscreen items are drawn strokes (svgpath), so no text can be read' % strokes)
    frame.emit(frame.result(fr, outline, holes, parts, silk, warnings))


if __name__ == '__main__':
    frame.run(main)
