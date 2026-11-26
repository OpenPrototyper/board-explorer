"""Part positions from a placement table, in site coordinates.

Usage: python3 -I tools/positions/table.py <file> --board <width> <height> --top <left|right|up|down>
                                          [--unit mm|mil|inch] [--y up|down] [--face top|bottom]

The file is a CSV (pick-and-place or typed readings), the first <table> of an HTML page, or an
Eagle centroid file with no header row (.mnt, .mnb: name x y rot value package, spaces).
Columns are found by their header names: ref or designator, x, y, layer or side, rot or orient,
and optionally value, package or footprint, w and h. Positions count from the board's
lower-left corner (--y up) or upper-left corner with y growing downward (--y down), in the
vendor view; --board gives that view's width and height in the same units. Pick-and-place
files, KiCad's .pos included, are y up already; --y down is for readings counted downward
(pixel rows, coordinates read off KiCad's editor or an iBOM page). A part whose centre is
outside the --board box is named in a warning. w and h are sizes along the view's own x and y
as placed; without them w, d and asSocket are null.
"""
import csv
import html.parser
import io
import os
import re
import sys

sys.dont_write_bytecode = True  # tools never write inside the repository
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import frame  # noqa: E402

UNITS = {'mm': 1.0, 'mil': 0.0254, 'inch': 25.4, 'in': 25.4}
FACES = {'top': 'top', 'bottom': 'bottom', 'f.cu': 'top', 'b.cu': 'bottom', 't': 'top', 'b': 'bottom',
         'toplayer': 'top', 'bottomlayer': 'bottom', 'front': 'top', 'back': 'bottom', 'f': 'top'}
NUMBER = re.compile(r'^\s*([-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?)\s*(mm|mils?|inch|in)?\s*$')


class FirstTable(html.parser.HTMLParser):
    def __init__(self):
        super().__init__()
        self.rows, self.row, self.cell = [], None, None
        self.depth, self.done = 0, False

    def handle_starttag(self, tag, attrs):
        if self.done:
            return
        if tag == 'table':
            self.depth += 1
        elif self.depth == 1 and tag == 'tr':
            self.row = []
        elif self.depth == 1 and tag in ('td', 'th') and self.row is not None:
            self.cell = []

    def handle_endtag(self, tag):
        if self.done:
            return
        if tag in ('td', 'th') and self.cell is not None:
            self.row.append(' '.join(''.join(self.cell).split()))
            self.cell = None
        elif tag == 'tr' and self.row is not None:
            if self.row:
                self.rows.append(self.row)
            self.row = None
        elif tag == 'table':
            self.depth -= 1
            if self.depth == 0:
                self.done = True

    def handle_data(self, data):
        if self.cell is not None and not self.done:
            self.cell.append(data)


def words(header):
    """Header split into lowercase words: 'Mid X(mm)' -> mid, x, mm; 'PosX' -> pos, x."""
    return [w.lower() for w in re.findall(r'[A-Z]?[a-z]+|[A-Z]+(?![a-z])|\d+', header)]


def pick(headers, test, prefer=(), taken=()):
    found = [i for i, h in enumerate(headers) if i not in taken and test(h)]
    for p in prefer:
        for i in found:
            if p in words(headers[i]):
                return i
    return found[0] if found else None


def is_axis(letter):
    def test(h):
        w = words(h)
        return letter in w or any(t in ('pos' + letter, 'mid' + letter, 'center' + letter) for t in w)
    return test


def columns(headers):
    centre_words = ('mid', 'center', 'centre', 'pos', 'position')
    cols = {'x': pick(headers, is_axis('x'), centre_words), 'y': pick(headers, is_axis('y'), centre_words)}
    def is_ref(h):
        low = h.lower()
        return ('ref' in low or 'designator' in low) and not (is_axis('x')(h) or is_axis('y')(h))

    for key, test in (
            ('ref', is_ref),
            ('layer', lambda h: 'layer' in h.lower() or 'side' in h.lower()),
            ('rot', lambda h: 'rot' in h.lower() or 'orient' in h.lower()),
            ('value', lambda h: h.strip().lower() in ('value', 'val', 'comment')),
            ('package', lambda h: 'package' in h.lower() or 'footprint' in h.lower()),
            ('w', lambda h: h.strip().lower() == 'w'),
            ('h', lambda h: h.strip().lower() == 'h')):
        cols[key] = pick(headers, test, (), {c for c in cols.values() if c is not None})
    for need in ('ref', 'x', 'y'):
        if cols[need] is None:
            raise ValueError('no %s column among the headers %r' % (need, headers))
    return cols


def read_rows(path):
    with open(path, encoding='utf-8-sig', errors='replace') as f:
        text = f.read()
    ext = os.path.splitext(path)[1].lower()
    if ext in ('.mnt', '.mnb'):
        rows = [l.split() for l in text.splitlines() if l.strip()]
        return ['ref', 'x', 'y', 'rot', 'value', 'package'], [r[:5] + [' '.join(r[5:])] for r in rows]
    if re.search(r'<table', text, re.I):
        p = FirstTable()
        p.feed(text)
        rows = p.rows
    else:
        sample = text[:4096]
        try:
            dialect = csv.Sniffer().sniff(sample, delimiters=',;\t')
        except csv.Error:
            dialect = csv.excel
        rows = [r for r in csv.reader(io.StringIO(text), dialect) if any(c.strip() for c in r)]
    if not rows:
        raise ValueError('no rows in %s' % path)
    return [h.strip() for h in rows[0]], rows[1:]


def number(cell, unit, what):
    m = NUMBER.match(cell or '')
    if not m:
        raise ValueError('%s %r is not a number' % (what, cell))
    u = m.group(2)
    scale = UNITS['mil' if u and u.startswith('mil') else u] if u else unit
    return float(m.group(1)) * scale


def main():
    ap = frame.arg_parser(__doc__.split('\n')[0])
    ap.add_argument('--board', nargs=2, type=float, required=True, metavar=('WIDTH', 'HEIGHT'),
                    help="the vendor view's width and height, in the table's units")
    ap.add_argument('--unit', choices=('mm', 'mil', 'inch'), default='mm')
    ap.add_argument('--y', choices=('up', 'down'), default='up', dest='y_dir')
    ap.add_argument('--face', choices=('top', 'bottom'), default='top',
                    help='face for rows without a layer column (centroid files)')
    ap.add_argument('--origin', nargs=2, type=float, default=(0.0, 0.0), metavar=('X', 'Y'),
                    help="the board's lower-left corner as the table writes it, in the table's units, "
                         'for tables that do not count from the corner')
    args = ap.parse_args()
    unit = UNITS[args.unit]
    warnings = []
    W, H = args.board[0] * unit, args.board[1] * unit
    sign = -1.0 if args.y_dir == 'down' else 1.0
    fr = frame.Frame(args.top, (0.0, -H, W, 0.0) if sign < 0 else (0.0, 0.0, W, H))

    headers, rows = read_rows(args.file)
    cols = columns(headers)
    parts, outside = [], []
    for n, row in enumerate(rows, 2):
        def cell(key):
            i = cols[key]
            return row[i].strip() if i is not None and i < len(row) else None
        ref = cell('ref')
        if not ref:
            continue
        try:
            X = number(cell('x'), unit, 'x') - args.origin[0] * unit
            Y = sign * (number(cell('y'), unit, 'y') - args.origin[1] * unit)
        except ValueError as ex:
            warnings.append('row %d (%s): %s; left out' % (n, ref, ex))
            continue
        face = args.face
        layer = cell('layer')
        if layer:
            face = FACES.get(layer.lower().replace(' ', ''))
            if face is None:
                warnings.append('row %d (%s): layer %r is not top or bottom; using %s' % (n, ref, layer, args.face))
                face = args.face
        box = None
        if cell('w') and cell('h'):
            w, h = number(cell('w'), unit, 'w'), number(cell('h'), unit, 'h')
            box = (X - w / 2, Y - h / 2, X + w / 2, Y + h / 2)
        parts.append(fr.part(ref, cell('value'), cell('package'), face, box=box, centre=(X, Y)))
        if fr.off_board(X, Y):
            outside.append(ref)
    if outside:
        warnings.append('%d of %d parts have their centre outside the --board box (%s): the table may not '
                        'count from the board\'s corner, its bottom-side x may be negated, or --y or --board '
                        'may be wrong' % (len(outside), len(parts), frame.name_list(outside)))
    frame.emit(frame.result(fr, None, [], parts, [], warnings))


if __name__ == '__main__':
    frame.run(main)
