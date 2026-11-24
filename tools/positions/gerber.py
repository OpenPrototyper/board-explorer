"""Outline, holes and rows of header holes from fabrication files, in site coordinates.

Usage: python3 -I tools/positions/gerber.py --outline <outline.gbr> [--drill <holes.txt>]
                                            --top <left|right|up|down>

The outline layer is a Gerber file (RS-274X): its drawn lines and arcs are the board edge.
The drill file is Excellon, inch or metric, with leading or trailing zeros left out as its
header says. Every round hole is printed with its diameter. Straight rows of three or more
equally spaced holes of one diameter (pitch 1 to 5.1 mm, hole at least 0.6 mm) are printed
again as `rows`, pads in reading order on the flat drawing (top to bottom, then left to
right): that is how header origins are found on boards published only as fabrication files.
"""
import math
import os
import re
import sys

sys.dont_write_bytecode = True  # tools never write inside the repository
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import frame  # noqa: E402

ROW_MIN_HOLES = 3
ROW_PITCH = (1.0, 5.1)
ROW_MIN_D = 0.6
TOL = 0.02


def gerber_number(s, fmt, scale):
    if '.' in s:
        return float(s) * scale
    sign = -1.0 if s.startswith('-') else 1.0
    digits = s.lstrip('+-')
    if fmt['zeros'] == 'T':
        digits = digits.ljust(fmt['int'] + fmt['dec'], '0')
    return sign * int(digits) / 10.0 ** fmt['dec'] * scale


def gerber_blocks(text):
    text = text.replace('\r', '').replace('\n', '')
    i = 0
    while i < len(text):
        if text[i] == '%':
            j = text.index('%', i + 1)
            for cmd in text[i + 1:j].split('*'):
                if cmd:
                    yield True, cmd
            i = j + 1
        else:
            j = text.find('*', i)
            if j < 0:
                break
            if text[i:j]:
                yield False, text[i:j]
            i = j + 1


def read_gerber(path, warnings):
    with open(path, encoding='latin-1') as f:
        text = f.read()
    fmt = {'zeros': 'L', 'int': 3, 'dec': 6}
    scale = 1.0
    mode, quadrant = 'G01', 'G75'
    x = y = 0.0
    region = False
    polylines = []
    for extended, cmd in gerber_blocks(text):
        if extended:
            m = re.match(r'FS([LT])([AI])X(\d)(\d)Y(\d)(\d)', cmd)
            if m:
                fmt = {'zeros': m.group(1), 'int': int(m.group(3)), 'dec': int(m.group(4))}
                if m.group(2) == 'I':
                    warnings.append('outline: incremental coordinates are not supported')
            elif cmd.startswith('MO'):
                scale = 25.4 if cmd[2:4] == 'IN' else 1.0
            continue
        if cmd.startswith('G04'):
            continue
        for g in re.findall(r'G0*(\d+)', cmd):
            g = int(g)
            if g in (1, 2, 3):
                mode = 'G0%d' % g
            elif g in (74, 75):
                quadrant = 'G%d' % g
            elif g == 70:
                scale = 25.4
            elif g == 71:
                scale = 1.0
            elif g == 36:
                region = True
            elif g == 37:
                region = False
        coords = dict(re.findall(r'([XYIJ])([-+]?[\d.]+)', cmd))
        d = re.search(r'D0*([123])(?!\d)', cmd)
        if not coords and not d:
            continue
        nx = gerber_number(coords['X'], fmt, scale) if 'X' in coords else x
        ny = gerber_number(coords['Y'], fmt, scale) if 'Y' in coords else y
        op = int(d.group(1)) if d else 1
        if op == 1:
            if mode == 'G01':
                polylines.append([(x, y), (nx, ny)])
            else:
                i = gerber_number(coords.get('I', '0'), fmt, scale)
                j = gerber_number(coords.get('J', '0'), fmt, scale)
                polylines.append(gerber_arc((x, y), (nx, ny), i, j, mode == 'G02', quadrant))
        x, y = nx, ny
    if region:
        warnings.append('outline: a region (G36) was not closed with G37')
    return polylines


def gerber_arc(p0, p1, i, j, clockwise, quadrant):
    if quadrant == 'G75':
        centres = [(p0[0] + i, p0[1] + j)]
    else:  # single quadrant: offsets carry no sign; pick the centre that fits both ends
        centres = [(p0[0] + si * abs(i), p0[1] + sj * abs(j)) for si in (1, -1) for sj in (1, -1)]
    best = None
    for c in centres:
        r0, r1 = math.hypot(p0[0] - c[0], p0[1] - c[1]), math.hypot(p1[0] - c[0], p1[1] - c[1])
        a0 = math.degrees(math.atan2(p0[1] - c[1], p0[0] - c[0]))
        a1 = math.degrees(math.atan2(p1[1] - c[1], p1[0] - c[0]))
        sweep = (a1 - a0) % 360.0
        if clockwise:
            sweep = sweep - 360.0 if sweep > 0 else (-360.0 if p0 == p1 else 0.0)
        elif sweep == 0 and p0 == p1:
            sweep = 360.0
        if quadrant == 'G74' and abs(sweep) > 90.0 + 1e-6:
            continue
        score = abs(r0 - r1)
        if best is None or score < best[0]:
            best = (score, c, r0, a0, sweep)
    if best is None:
        return [p0, p1]
    _, c, r, a0, sweep = best
    pts = frame.arc(c[0], c[1], r, a0, sweep)
    pts[0], pts[-1] = p0, p1
    return pts


def excellon_number(s, fmt, scale):
    if '.' in s:
        return float(s) * scale
    sign = -1.0 if s.startswith('-') else 1.0
    digits = s.lstrip('+-')
    if fmt['keep'] == 'LZ':  # leading zeros kept, trailing ones left out
        digits = digits.ljust(fmt['int'] + fmt['dec'], '0')
    return sign * int(digits) / 10.0 ** fmt['dec'] * scale


def read_excellon(path, warnings):
    with open(path, encoding='latin-1') as f:
        lines = [l.strip() for l in f.read().replace('\r', '').split('\n')]
    scale, keep, digits = 25.4, 'TZ', None
    tools, holes = {}, []
    tool, x, y = None, 0.0, 0.0
    routing = False
    for line in lines:
        if not line:
            continue
        up = line.upper()
        m = re.search(r'FILE_FORMAT\s*=\s*(\d+)\s*:\s*(\d+)', up)
        if m:
            digits = (int(m.group(1)), int(m.group(2)))
            continue
        if up.startswith(';'):
            continue
        m = re.match(r'(METRIC|INCH)\s*(?:,\s*(LZ|TZ))?\s*(?:,\s*(0*)\.(0*))?', up)
        if m:
            scale = 1.0 if m.group(1) == 'METRIC' else 25.4
            keep = m.group(2) or keep
            if m.group(3) is not None or m.group(4) is not None:
                digits = (len(m.group(3) or ''), len(m.group(4) or ''))
            continue
        if up in ('M71',):
            scale = 1.0
            continue
        if up in ('M72',):
            scale = 25.4
            continue
        if up.startswith(('ICI,ON', 'G91')):
            warnings.append('drill: incremental coordinates are not supported')
            continue
        m = re.match(r'T(\d+)(?=.*C([\d.]+))', up)
        if m and 'C' in up:
            tools[int(m.group(1))] = float(m.group(2)) * scale
            tool = int(m.group(1))
            continue
        m = re.match(r'T(\d+)$', up)
        if m:
            tool = int(m.group(1))
            continue
        if up.startswith('G00') or up.startswith('M15'):
            if not routing:
                warnings.append('drill: routed slots are left out')
            routing = True
        if up.startswith(('G05', 'G81')):
            routing = False
        if 'G85' in up:
            warnings.append('drill: slot %s left out' % line)
            continue
        if routing or not re.match(r'[XY]', up):
            continue
        fmt = {'keep': keep, 'int': (digits or ((2, 4) if scale == 25.4 else (3, 3)))[0],
               'dec': (digits or ((2, 4) if scale == 25.4 else (3, 3)))[1]}
        c = dict(re.findall(r'([XY])([-+]?[\d.]+)', up))
        if 'X' in c:
            x = excellon_number(c['X'], fmt, scale)
        if 'Y' in c:
            y = excellon_number(c['Y'], fmt, scale)
        if tool is None or tool not in tools:
            warnings.append('drill: hole at %s with no tool size; left out' % line)
            continue
        holes.append((x, y, tools[tool]))
    return holes


def rows_of(holes):
    """Runs of three or more equally spaced holes of one diameter along vendor x or y."""
    rows = []
    by_d = {}
    for x, y, d in holes:
        if d >= ROW_MIN_D:
            by_d.setdefault(round(d, 3), []).append((x, y))
    for d, pts in by_d.items():
        for along, across in ((0, 1), (1, 0)):
            lines = {}
            for p in pts:  # holes of one row share their cross coordinate (to 0.01 mm)
                lines.setdefault(round(p[across] * 100), []).append(p)
            for line in lines.values():
                line.sort(key=lambda p: p[along])
                i = 0
                while i < len(line) - 1:
                    step = line[i + 1][along] - line[i][along]
                    if not ROW_PITCH[0] <= step <= ROW_PITCH[1]:
                        i += 1
                        continue
                    j = i + 1
                    while j + 1 < len(line) and abs(line[j + 1][along] - line[j][along] - step) <= TOL:
                        j += 1
                    if j - i + 1 >= ROW_MIN_HOLES:
                        rows.append((d, line[i:j + 1]))
                        i = j + 1
                    else:
                        i += 1
    return rows


def main():
    ap = frame.arg_parser(__doc__.split('\n')[0], file_arg=False)
    ap.add_argument('--outline', required=True, help='Gerber file of the board outline')
    ap.add_argument('--drill', help='Excellon drill file')
    args = ap.parse_args()
    warnings = []
    polylines = read_gerber(args.outline, warnings)
    if not polylines:
        raise ValueError('no lines drawn in %s' % args.outline)
    outline, bb = frame.outline_from(polylines, warnings)
    fr = frame.Frame(args.top, bb)
    holes_vendor = read_excellon(args.drill, warnings) if args.drill else []
    holes = [fr.hole(x, y, d) for x, y, d in holes_vendor]
    rows = []
    for d, run in rows_of(holes_vendor):
        site = [fr.point(x, y) for x, y in run]
        along_x = abs(site[-1][0] - site[0][0]) > abs(site[-1][1] - site[0][1])
        site.sort(key=(lambda p: p[0]) if along_x else (lambda p: -p[1]))
        pitch = math.hypot(run[-1][0] - run[0][0], run[-1][1] - run[0][1]) / (len(run) - 1)
        rows.append({'d': frame.r3(d), 'pitch': frame.r3(pitch),
                     'pads': [{'x': frame.r3(x), 'z': frame.r3(z)} for x, z in site]})
    frame.emit(frame.result(fr, outline, holes, [], [], warnings, rows=rows))


if __name__ == '__main__':
    frame.run(main)
