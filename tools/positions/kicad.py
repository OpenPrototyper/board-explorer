"""Part positions from a KiCad board file (.kicad_pcb, KiCad 5 to 9), in site coordinates.

Usage: python3 -I tools/positions/kicad.py <file.kicad_pcb> --top <left|right|up|down>

KiCad's y points down; it is negated before the shared conversion. Outline: Edge.Cuts lines,
arcs, rectangles, polygons and circles, on the board and inside footprints. Parts: `footprint`
(or `module`) blocks; layer B.Cu means bottom. Pad positions in the file are relative to the
footprint and unturned; pad angles are absolute. Holes: Edge.Cuts circles inside the outline,
non-plated pads of at least 2 mm, and footprints that are one plated hole of at least 2 mm.
Silk: gr_text on F.SilkS / B.SilkS (F.Silkscreen / B.Silkscreen).
"""
import math
import os
import re
import sys

sys.dont_write_bytecode = True  # tools never write inside the repository
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import frame  # noqa: E402

TOKEN = re.compile(r'\(|\)|"(?:\\.|[^"\\])*"|[^\s()]+')
SILK = {'F.SilkS': 'top', 'F.Silkscreen': 'top', 'B.SilkS': 'bottom', 'B.Silkscreen': 'bottom'}
EXTENT_LAYERS = ('CrtYd', 'Courtyard', 'Fab', 'SilkS', 'Silkscreen')  # footprints with no pads


def parse(text):
    stack, cur = [], []
    for m in TOKEN.finditer(text):
        t = m.group(0)
        if t == '(':
            stack.append(cur)
            cur = []
        elif t == ')':
            if not stack:
                raise ValueError('unbalanced ) in s-expression')
            done, cur = cur, stack.pop()
            cur.append(done)
        elif t.startswith('"'):
            cur.append(re.sub(r'\\(.)', r'\1', t[1:-1]))
        else:
            cur.append(t)
    if stack or not cur or not isinstance(cur[0], list):
        raise ValueError('not a complete s-expression')
    return cur[0]


def find(node, key):
    return [c for c in node if isinstance(c, list) and c and c[0] == key]


def first(node, key):
    r = find(node, key)
    return r[0] if r else None


def nums(node, key):
    n = first(node, key)
    if n is None:
        return None
    out = []
    for v in n[1:]:
        try:
            out.append(float(v))
        except (TypeError, ValueError):
            pass
    return out


def layer_of(node):
    n = first(node, 'layer')
    return n[1] if n and len(n) > 1 else None


def pt(node, key):
    v = nums(node, key)
    return (v[0], -v[1]) if v and len(v) >= 2 else None


class Placement:
    """A footprint's position and turn; maps its local (KiCad, y down) points to the vendor view."""

    def __init__(self, x, y, angle):
        self.x, self.y, self.a = x, y, angle

    def __call__(self, p):
        # p is already y-up (negated); turning counter-clockwise in y-up is KiCad's own sense.
        qx, qy = frame.rotate(p[0], p[1], self.a)
        return self.x + qx, -self.y + qy


IDENTITY = Placement(0.0, 0.0, 0.0)


def edge_geometry(node, place, polylines, circles):
    """Edge.Cuts shapes in one node (the board or a footprint)."""
    for g in node:
        if not isinstance(g, list) or not g or layer_of(g) != 'Edge.Cuts':
            continue
        kind = g[0].split('_', 1)[-1]
        if kind == 'line':
            polylines.append([place(pt(g, 'start')), place(pt(g, 'end'))])
        elif kind == 'rect':
            (x0, y0), (x1, y1) = pt(g, 'start'), pt(g, 'end')
            polylines.append([place(p) for p in ((x0, y0), (x1, y0), (x1, y1), (x0, y1), (x0, y0))])
        elif kind == 'circle':
            c, e = pt(g, 'center'), pt(g, 'end')
            circles.append((place(c), math.hypot(e[0] - c[0], e[1] - c[1])))
        elif kind == 'arc':
            if first(g, 'mid') is not None:
                polylines.append([place(p) for p in frame.arc_3pt(pt(g, 'start'), pt(g, 'mid'), pt(g, 'end'))])
            else:
                # KiCad 5: start is the centre, end is where the arc starts, angle is clockwise on screen.
                c, s = pt(g, 'start'), pt(g, 'end')
                sweep = -nums(g, 'angle')[0]
                r = math.hypot(s[0] - c[0], s[1] - c[1])
                a0 = math.degrees(math.atan2(s[1] - c[1], s[0] - c[0]))
                polylines.append([place(p) for p in frame.arc(c[0], c[1], r, a0, sweep)])
        elif kind == 'poly':
            pts = [place(p) for p in poly_points(g)]
            if pts:
                polylines.append(pts + pts[:1])
        elif kind == 'curve':
            polylines.append([place(p) for p in bezier(g)])


def poly_points(g):
    out = []
    pts = first(g, 'pts')
    for item in (pts or []):
        if not isinstance(item, list):
            continue
        if item[0] == 'xy':
            out.append((float(item[1]), -float(item[2])))
        elif item[0] == 'arc':
            out += frame.arc_3pt(pt(item, 'start'), pt(item, 'mid'), pt(item, 'end'))
    return out


def bezier(g):
    p = poly_points(g)
    if len(p) != 4:
        return p
    out = []
    for i in range(17):
        t = i / 16.0
        a, b, c, d = (1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3
        out.append((a * p[0][0] + b * p[1][0] + c * p[2][0] + d * p[3][0],
                    a * p[0][1] + b * p[1][1] + c * p[2][1] + d * p[3][1]))
    return out


def drawn_points(fp, place):
    """Points of a footprint's graphics, for one with no pads: courtyard, else fab, else silk."""
    for want in EXTENT_LAYERS:
        pts = []
        for g in fp:
            if not isinstance(g, list) or not g or not str(g[0]).startswith('fp_'):
                continue
            if not (layer_of(g) or '').endswith(want):
                continue
            for k in ('start', 'end', 'mid'):
                if pt(g, k):
                    pts.append(place(pt(g, k)))
            c = pt(g, 'center')
            if c:
                e = pt(g, 'end')
                r = math.hypot(e[0] - c[0], e[1] - c[1]) if e else 0
                pts += [place((c[0] + dx, c[1] + dy)) for dx in (-r, r) for dy in (-r, r)]
            pts += [place(p) for p in poly_points(g)]
        if pts:
            return pts
    return []


def field(fp, name):
    for p in find(fp, 'property'):
        if len(p) > 2 and p[1] == name:
            return p[2]
    for t in find(fp, 'fp_text'):
        if len(t) > 2 and t[1] == name.lower():
            return t[2]
    return None


def text_centre(g):
    """gr_text position, moved to its estimated centre when it is justified left or right."""
    X, Y = pt(g, 'at')
    at = nums(g, 'at')
    angle = at[2] if len(at) > 2 else 0.0
    effects = first(g, 'effects') or []
    just = first(effects, 'justify') or []
    font = first(effects, 'font') or []
    size = nums(font, 'size') or [1.0, 1.0]
    h = -1 if 'left' in just else (1 if 'right' in just else 0)
    v = 1 if 'top' in just else (-1 if 'bottom' in just else 0)
    ox, oy = frame.text_offset(g[1], size[0], size[1] if len(size) > 1 else size[0], h, v)
    if 'mirror' in just:
        ox = -ox
    dx, dy = frame.rotate(ox, oy, angle)
    return X + dx, Y + dy


def main():
    args = frame.arg_parser(__doc__.split('\n')[0]).parse_args()
    warnings = []
    with open(args.file, encoding='utf-8', errors='replace') as f:
        root = parse(f.read())
    if root[0] != 'kicad_pcb':
        raise ValueError('not a KiCad board file (starts with %r)' % root[0])

    footprints = find(root, 'footprint') + find(root, 'module')
    polylines, circles = [], []
    edge_geometry(root, IDENTITY, polylines, circles)
    places = []
    for fp in footprints:
        at = nums(fp, 'at') or [0.0, 0.0]
        place = Placement(at[0], at[1], at[2] if len(at) > 2 else 0.0)
        places.append(place)
        edge_geometry(fp, place, polylines, circles)
    holes_vendor = []
    circles.sort(key=lambda c: -c[1])
    if circles and not polylines:
        (cx, cy), r = circles.pop(0)
        polylines.append(frame.circle(cx, cy, r))
    holes_vendor += [(c[0], c[1], 2 * r, None) for c, r in circles]
    if not polylines:
        raise ValueError('no board outline: nothing on Edge.Cuts')
    outline, bb = frame.outline_from(polylines, warnings)
    fr = frame.Frame(args.top, bb)

    parts = []
    for fp, place in zip(footprints, places):
        name = field(fp, 'Reference') or '?'
        value = field(fp, 'Value')
        package = fp[1].split(':', 1)[-1] if len(fp) > 1 and isinstance(fp[1], str) else None
        face = 'bottom' if layer_of(fp) == 'B.Cu' else 'top'
        pads, extent, th_drills = [], [], []
        for pad in find(fp, 'pad'):
            kind = pad[2] if len(pad) > 2 else ''
            local = pt(pad, 'at')
            at = nums(pad, 'at')
            size = nums(pad, 'size') or [0.0, 0.0]
            X, Y = place(local)
            corners = frame.rect_corners(X, Y, size[0], size[1] if len(size) > 1 else size[0],
                                         at[2] if len(at) > 2 else 0.0)
            extent += corners
            drill = nums(pad, 'drill') or []
            d = drill[0] if drill else 0.0
            if kind == 'np_thru_hole':
                if d >= frame.MOUNTING_HOLE_MIN:
                    holes_vendor.append((X, Y, d, name))
                continue
            if kind == 'thru_hole':
                th_drills.append((X, Y, d))
            pads.append({'name': pad[1], 'X': X, 'Y': Y, 'th': kind == 'thru_hole',
                         'box': frame.bbox_of(corners)})
        if len(find(fp, 'pad')) == 1 and len(th_drills) == 1 and th_drills[0][2] >= frame.MOUNTING_HOLE_MIN:
            holes_vendor.append(th_drills[0] + (name,))
        if not extent:
            extent = drawn_points(fp, place)
        box = frame.bbox_of(extent) if extent else None
        parts.append(fr.part(name, value, package, face, box=box, centre=place((0.0, 0.0)), pads=pads))

    silk = []
    for g in find(root, 'gr_text'):
        face = SILK.get(layer_of(g))
        if face and len(g) > 1:
            X, Y = text_centre(g)
            silk.append(fr.silk(g[1], X, Y, face))

    holes = [fr.hole(x, y, d, part) for x, y, d, part in holes_vendor]
    frame.emit(frame.result(fr, outline, holes, parts, silk, warnings))


if __name__ == '__main__':
    frame.run(main)
