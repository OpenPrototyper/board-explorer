"""The one conversion from a maker's view to site coordinates, shared by every position tool.

Vendor view: the board as the maker's file shows it from the top, u to the right and v up,
both measured from the centre of the outline's bounding box (tools whose file has y pointing
down negate y before calling). `--top` names the edge of that view that becomes the top
(-x end) of the site's flat drawing:

    up     x = -v   z = -u
    left   x =  u   z = -v
    down   x =  v   z =  u
    right  x = -u   z =  v

The four differ only by a quarter turn of the picture, so a board read with the wrong --top is
turned, never mirrored. Python 3 standard library only.
"""
import argparse
import json
import math
import re
import sys

TOPS = ('left', 'right', 'up', 'down')
EDGES = ('-x', '+x', '-z', '+z')
# Spec 18.4: rot 0 points a socket's opening toward +x, 90 toward +z, 180 toward -x, 270 toward -z.
SOCKET_ROT = {'+x': 0, '+z': 90, '-x': 180, '-z': 270}
EDGE_PAD_GAP = 0.25     # mm: a surface pad whose copper comes this close to the board edge is an edge pad
MOUNTING_HOLE_MIN = 2.0  # mm: a footprint that is only one hole at least this wide is a mounting hole
ARC_STEP = 15.0          # degrees per chord when an arc becomes a polyline
TEXT_CHAR_W = 0.8        # estimated character width as a fraction of text height
OFF_BOARD_TOL = 0.5      # mm: a part centre or pad further than this outside the outline's box is suspect


def to_site(top, u, v):
    if top == 'up':
        return -v, -u
    if top == 'left':
        return u, -v
    if top == 'down':
        return v, u
    if top == 'right':
        return -u, v
    raise ValueError('--top must be one of %s, not %r' % (', '.join(TOPS), top))


def as_socket(edge, w, d):
    """What a socket facing `edge` needs in board.json: rot, and w, d as they are before turning."""
    if edge is None or w is None or d is None:
        return None
    rot = SOCKET_ROT[edge]
    if rot in (90, 270):
        w, d = d, w
    return {'rot': rot, 'w': r3(w), 'd': r3(d)}


class Frame:
    def __init__(self, top, bbox):
        """bbox: (x0, y0, x1, y1) of the outline in the vendor view, y up."""
        if top not in TOPS:
            raise ValueError('--top must be one of %s, not %r' % (', '.join(TOPS), top))
        x0, y0, x1, y1 = bbox
        if not (x1 > x0 and y1 > y0):
            raise ValueError('board outline has no area: %r' % (bbox,))
        self.top = top
        self.bbox = (x0, y0, x1, y1)
        self.cu, self.cv = (x0 + x1) / 2.0, (y0 + y1) / 2.0
        sx, sz = self.extent(x1 - x0, y1 - y0)
        self.size = {'x': r3(sx), 'z': r3(sz)}
        self.half = (sx / 2.0, sz / 2.0)

    def point(self, X, Y):
        """Vendor (X, Y), y up, in the file's own origin -> site (x, z)."""
        return to_site(self.top, X - self.cu, Y - self.cv)

    def extent(self, wu, wv):
        """Sizes along the vendor u and v axes -> sizes along site x and z."""
        return (wu, wv) if self.top in ('left', 'right') else (wv, wu)

    def nearest_edge(self, x, z, w=None, d=None):
        """The board edge closest to a part: the smallest gap between the part's side and that edge
        (the centre's distance when the size is unknown). Ties go -x, +x, -z, +z."""
        hw = (w or 0) / 2.0
        hd = (d or 0) / 2.0
        sx, sz = self.half
        gaps = {'-x': (x - hw) + sx, '+x': sx - (x + hw), '-z': (z - hd) + sz, '+z': sz - (z + hd)}
        return min(EDGES, key=lambda e: gaps[e])

    def outline(self, pts):
        if not pts:
            return None
        return [[r3(c) for c in self.point(X, Y)] for X, Y in pts]

    def hole(self, X, Y, d, part=None):
        x, z = self.point(X, Y)
        h = {'x': r3(x), 'z': r3(z), 'd': r3(d)}
        if part:
            h['part'] = part
        return h

    def silk(self, text, X, Y, face):
        x, z = self.point(X, Y)
        return {'text': text, 'x': r3(x), 'z': r3(z), 'face': face}

    def part(self, name, value, package, face, box=None, centre=None, pads=None, **extra):
        """One part. box: (x0, y0, x1, y1) of the footprint as placed, vendor view; its centre is the
        part's centre. centre: (X, Y) used when there is no box. pads: dicts with name, X, Y, th
        (through-hole) and box; kept when two or more are through-hole or edge pads."""
        if box is not None:
            X, Y = (box[0] + box[2]) / 2.0, (box[1] + box[3]) / 2.0
            w, d = self.extent(box[2] - box[0], box[3] - box[1])
        else:
            X, Y = centre
            w = d = None
        x, z = self.point(X, Y)
        edge = self.nearest_edge(x, z, w, d)
        p = {'name': name, 'value': value, 'package': package, 'face': face,
             'x': r3(x), 'z': r3(z), 'w': r3(w), 'd': r3(d),
             'nearestEdge': edge, 'asSocket': as_socket(edge, w, d)}
        p.update(extra)
        kept = self.header_pads(pads or [])
        if kept:
            p['pads'] = kept
        return p

    def off_board(self, X, Y, tol=None):
        """True when vendor point (X, Y) is outside the outline's box by more than tol."""
        tol = OFF_BOARD_TOL if tol is None else tol
        x0, y0, x1, y1 = self.bbox
        return X < x0 - tol or X > x1 + tol or Y < y0 - tol or Y > y1 + tol

    def is_edge_pad(self, box):
        x0, y0, x1, y1 = self.bbox
        g = EDGE_PAD_GAP
        return box[0] - x0 <= g or x1 - box[2] <= g or box[1] - y0 <= g or y1 - box[3] <= g

    def header_pads(self, pads):
        keep = [p for p in pads if p.get('th') or (p.get('box') is not None and self.is_edge_pad(p['box']))]
        if len(keep) < 2:
            return None
        out = []
        for p in sorted(keep, key=lambda p: natural_key(p['name'])):
            x, z = self.point(p['X'], p['Y'])
            q = {'name': p['name'], 'x': r3(x), 'z': r3(z)}
            if p.get('pin1'):
                q['pin1'] = True
            out.append(q)
        return out


def r3(v):
    if v is None:
        return None
    v = round(float(v), 3)
    return 0.0 if v == 0 else v


def name_list(names, most=10):
    names = list(names)
    return ', '.join(names[:most]) + (', ...' if len(names) > most else '')


def natural_key(s):
    return [(0, int(t), '') if t.isdigit() else (1, 0, t.lower()) for t in re.findall(r'\d+|\D+', s or '')]


# ---- geometry, vendor view, y up, degrees counter-clockwise ----

def rotate(x, y, deg):
    a = math.radians(deg)
    c, s = math.cos(a), math.sin(a)
    return x * c - y * s, x * s + y * c


def rect_corners(cx, cy, w, h, deg=0.0):
    return [(cx + px, cy + py) for px, py in
            (rotate(sx * w / 2.0, sy * h / 2.0, deg) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1)))]


def bbox_of(points):
    pts = list(points)
    if not pts:
        return None
    xs = [p[0] for p in pts]
    ys = [p[1] for p in pts]
    return (min(xs), min(ys), max(xs), max(ys))


def arc(cx, cy, r, a0, sweep):
    """Points from angle a0 through `sweep` degrees (negative: clockwise), chords of at most 15
    degrees, plus the exact points where the arc is furthest along x or y so its bounding box is
    exact. Includes both ends."""
    n = max(1, int(math.ceil(abs(sweep) / ARC_STEP - 1e-9)))
    ts = [sweep * i / n for i in range(n + 1)]
    lo, hi = sorted((a0, a0 + sweep))
    k = math.floor(lo / 90.0) + 1
    while k * 90.0 < hi - 1e-3:  # an extreme within 0.001 degree of an end is that end
        if k * 90.0 > lo + 1e-3:
            ts.append(k * 90.0 - a0)
        k += 1
    ts = sorted(set(round(t, 9) for t in ts), key=lambda t: t if sweep >= 0 else -t)
    return [(cx + r * math.cos(math.radians(a0 + t)), cy + r * math.sin(math.radians(a0 + t))) for t in ts]


def arc_through(p0, p1, sweep):
    """Arc from p0 to p1 turning `sweep` degrees (positive: counter-clockwise), as Eagle's curve."""
    (x0, y0), (x1, y1) = p0, p1
    c = math.hypot(x1 - x0, y1 - y0)
    if c == 0 or abs(sweep) < 1e-9:
        return [p0, p1]
    t = math.tan(math.radians(sweep) / 2.0)
    mx, my = (x0 + x1) / 2.0, (y0 + y1) / 2.0
    ux, uy = (x1 - x0) / c, (y1 - y0) / c
    k = (c / 2.0) / t
    cx, cy = mx - uy * k, my + ux * k
    r = math.hypot(x0 - cx, y0 - cy)
    pts = arc(cx, cy, r, math.degrees(math.atan2(y0 - cy, x0 - cx)), sweep)
    pts[0], pts[-1] = p0, p1
    return pts


def arc_3pt(p0, pm, p1):
    """Arc from p0 through pm to p1 (KiCad's start, mid, end)."""
    (ax, ay), (bx, by), (qx, qy) = p0, pm, p1
    dd = 2.0 * (ax * (by - qy) + bx * (qy - ay) + qx * (ay - by))
    if abs(dd) < 1e-12:
        return [p0, p1]
    cx = ((ax * ax + ay * ay) * (by - qy) + (bx * bx + by * by) * (qy - ay) + (qx * qx + qy * qy) * (ay - by)) / dd
    cy = ((ax * ax + ay * ay) * (qx - bx) + (bx * bx + by * by) * (ax - qx) + (qx * qx + qy * qy) * (bx - ax)) / dd
    r = math.hypot(ax - cx, ay - cy)
    a0 = math.degrees(math.atan2(ay - cy, ax - cx))
    am = math.degrees(math.atan2(by - cy, bx - cx))
    a1 = math.degrees(math.atan2(qy - cy, qx - cx))
    ccw = (a1 - a0) % 360.0
    sweep = ccw if (am - a0) % 360.0 < ccw else ccw - 360.0
    pts = arc(cx, cy, r, a0, sweep)
    pts[0], pts[-1] = p0, p1
    return pts


def circle(cx, cy, r):
    return arc(cx, cy, r, 0.0, 360.0)


def chain(polylines, tol=0.01):
    """Join polylines end to end. Returns (closed loops, open chains); each loop is a point list
    whose last point is not a repeat of the first."""
    items = [list(p) for p in polylines if len(p) >= 2]
    used = [False] * len(items)
    grid = {}

    def key(p):
        return (int(round(p[0] / tol)), int(round(p[1] / tol)))

    for i, pl in enumerate(items):
        for end in (0, -1):
            grid.setdefault(key(pl[end]), []).append(i)

    def near(a, b):
        return abs(a[0] - b[0]) <= tol and abs(a[1] - b[1]) <= tol

    def take(p):
        kx, ky = key(p)
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                for i in grid.get((kx + dx, ky + dy), ()):
                    if used[i]:
                        continue
                    pl = items[i]
                    if near(pl[0], p):
                        used[i] = True
                        return pl
                    if near(pl[-1], p):
                        used[i] = True
                        return pl[::-1]
        return None

    loops, opens = [], []
    for i, pl in enumerate(items):
        if used[i]:
            continue
        used[i] = True
        path = list(pl)
        while not near(path[-1], path[0]) or len(path) < 3:
            nxt = take(path[-1])
            if nxt is None:
                break
            path.extend(nxt[1:])
        if len(path) >= 4 and near(path[-1], path[0]):
            loops.append(path[:-1])
        else:
            opens.append(path)
    return loops, opens


def outline_from(polylines, warnings, what='outline'):
    """Outline polygon (the loop with the largest bounding box) and the bounding box of all the
    outline geometry. Warns about cutouts and open ends."""
    pts = [p for pl in polylines for p in pl]
    if not pts:
        return None, None
    bb = bbox_of(pts)
    loops, opens = chain(polylines)
    poly = None
    if loops:
        def area(l):
            b = bbox_of(l)
            return (b[2] - b[0]) * (b[3] - b[1])
        loops.sort(key=area, reverse=True)
        poly = loops[0]
        bb = bbox_of(poly + [p for o in opens for p in o])
        if len(loops) > 1:
            warnings.append('%s: %d inner closed shapes (cutouts or slots) left out of the outline'
                            % (what, len(loops) - 1))
    if opens:
        warnings.append('%s: %d pieces do not join into a closed shape; size uses them, outline is %s'
                        % (what, len(opens), 'the largest closed shape' if poly else 'null'))
    return poly, bb


def text_offset(text, height, char_w, h_align, v_align):
    """Offset from a text's anchor to its estimated centre, in the text's own axes.
    h_align: -1 anchor at the left end, 0 centre, 1 right end; v_align: -1 bottom, 0 centre, 1 top."""
    lines = (text or '').split('\n')
    w = max(len(l) for l in lines) * char_w
    h = height * len(lines)
    return -h_align * w / 2.0, -v_align * h / 2.0


# ---- command line and output ----

def arg_parser(description, file_arg=True, top_required=True):
    ap = argparse.ArgumentParser(description=description)
    if file_arg:
        ap.add_argument('file')
    ap.add_argument('--top', choices=TOPS, required=top_required,
                    help="edge of the maker's view that becomes the top (-x end) of the flat drawing")
    return ap


def result(fr, outline, holes, parts, silk, warnings, **extra):
    out = {'size': fr.size, 'outline': fr.outline(outline) if outline else None,
           'holes': holes, 'parts': parts, 'silk': silk}
    out.update(extra)
    out['warnings'] = warnings
    return out


def emit(obj):
    """One JSON object on standard output: one top-level key per line, one list item per line."""
    lines = []
    for k, v in obj.items():
        if isinstance(v, list) and v and isinstance(v[0], dict):
            body = '[\n' + ',\n'.join('  ' + json.dumps(i, ensure_ascii=False) for i in v) + '\n ]'
        else:
            body = json.dumps(v, ensure_ascii=False)
        lines.append(' %s: %s' % (json.dumps(k), body))
    sys.stdout.write('{\n' + ',\n'.join(lines) + '\n}\n')


def run(main):
    """Run a tool: errors go to standard error with exit status 1, and nothing to standard output."""
    try:
        main()
    except SystemExit:
        raise
    except KeyboardInterrupt:
        sys.exit(130)
    except Exception as ex:  # noqa: BLE001 - every failure becomes one line on stderr
        sys.stderr.write('%s: error: %s\n' % (sys.argv[0].rsplit('/', 1)[-1], ex))
        sys.exit(1)
