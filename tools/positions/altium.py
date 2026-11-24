"""Part positions from an Altium board file (.PcbDoc, binary), in site coordinates.

Usage: uv run --with olefile python3 -I tools/positions/altium.py <file.PcbDoc> --top <left|right|up|down>

Parts from the Components6 stream (designator, position in mil, rotation, layer TOP or
BOTTOM); value is the library reference. The outline is the board shape in the Board6 stream
(arcs as chords of 15 degrees). Pads are read from the Pads6 stream, positions as placed: a
part's box is its pad area and its centre the middle of that box. Where Pads6 cannot be read,
parts have no box and no pads; read header origins from the drill file with gerber.py. Pads
outside the board's box are named in a warning, since that usually means Pads6 was misread.
Holes: free pads and one-pad parts with a hole of at least 2 mm. Silk text is not read.
"""
import os
import re
import struct
import sys

sys.dont_write_bytecode = True  # tools never write inside the repository
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import frame  # noqa: E402

MIL = 0.0254
INTERNAL = MIL / 10000.0  # Altium's binary unit is 1/10000 mil
MULTI_LAYER = 74
NO_COMPONENT = 0xFFFF


def need_olefile():
    try:
        import olefile
    except ImportError:
        raise SystemExit('altium.py: error: needs olefile; run it as '
                         'uv run --with olefile python3 -I tools/positions/altium.py ...')
    return olefile


def text_records(blob):
    """Property records: 4-byte little-endian length, then |KEY=VALUE|... text."""
    out, i = [], 0
    while i + 4 <= len(blob):
        n = struct.unpack_from('<I', blob, i)[0]
        i += 4
        if n == 0 or i + n > len(blob):
            break
        rec = {}
        for kv in blob[i:i + n].rstrip(b'\x00').decode('latin-1').split('|'):
            if '=' in kv:
                k, v = kv.split('=', 1)
                rec[k.upper()] = v
        out.append(rec)
        i += n
    return out


def mm(v):
    m = re.match(r'\s*(-?[\d.]+(?:[eE][-+]?\d+)?)\s*(mil|mm)?', v or '')
    if not m:
        return None
    return float(m.group(1)) * (1.0 if m.group(2) == 'mm' else MIL)


def board_outline(rec):
    """Board6 shape: vertices VXn, VYn; KINDn non-zero is an arc around CXn, CYn, radius Rn,
    from SAn to EAn degrees counter-clockwise."""
    idx = sorted(int(k[2:]) for k in rec if re.match(r'VX\d+$', k))
    pts = []
    for n in idx:
        v = (mm(rec['VX%d' % n]), mm(rec['VY%d' % n]))
        if rec.get('KIND%d' % n, '0') not in ('0', '') and 'CX%d' % n in rec:
            cx, cy, r = mm(rec['CX%d' % n]), mm(rec['CY%d' % n]), mm(rec['R%d' % n])
            sa, ea = float(rec.get('SA%d' % n, 0)), float(rec.get('EA%d' % n, 0))
            arc = frame.arc(cx, cy, r, sa, (ea - sa) % 360.0 or 360.0)
            if (arc[-1][0] - v[0]) ** 2 + (arc[-1][1] - v[1]) ** 2 < (arc[0][0] - v[0]) ** 2 + (arc[0][1] - v[1]) ** 2:
                arc.reverse()  # the arc starts at the end nearest its vertex
            pts += arc
        else:
            pts.append(v)
    return pts


def pads6(blob, warnings):
    """Pads6 records (binary): type byte 2, then six length-prefixed subrecords. Name is the
    first subrecord; layer, component index, position, sizes, hole and direction the fifth."""
    pads, i = [], 0
    try:
        while i < len(blob):
            if blob[i] != 2:
                raise ValueError('record type %d at byte %d' % (blob[i], i))
            i += 1
            subs = []
            for _ in range(6):
                n = struct.unpack_from('<I', blob, i)[0]
                subs.append(blob[i + 4:i + 4 + n])
                i += 4 + n
            name = subs[0][1:1 + subs[0][0]].decode('latin-1') if subs[0] else ''
            s5 = subs[4]
            if len(s5) < 61:
                raise ValueError('short pad record')
            layer = s5[0]
            component = struct.unpack_from('<H', s5, 7)[0]
            x, y = struct.unpack_from('<ii', s5, 13)
            tx, ty = struct.unpack_from('<ii', s5, 21)
            hole = struct.unpack_from('<i', s5, 45)[0]
            direction = struct.unpack_from('<d', s5, 52)[0]
            pads.append({'name': name, 'layer': layer, 'component': component,
                         'X': x * INTERNAL, 'Y': y * INTERNAL, 'w': tx * INTERNAL, 'h': ty * INTERNAL,
                         'hole': hole * INTERNAL, 'angle': direction})
    except (ValueError, struct.error, IndexError) as ex:
        warnings.append('Pads6 could not be read (%s); parts have no pads or box' % ex)
        return None
    return pads


def pads_off_board(fr, pads, comps):
    """A warning when pads lie outside the board's box: on a real board they almost never do, so
    it usually means this file's Pads6 layout was misread."""
    off = []
    for p in pads:
        if fr.off_board(p['X'], p['Y']):
            c = p['component']
            owner = 'free pad' if c == NO_COMPONENT else (
                comps[c].get('SOURCEDESIGNATOR', '#%d' % c) if c < len(comps) else 'component #%d' % c)
            off.append('%s pad %s' % (owner, p['name']))
    if not off:
        return None
    return ('%d of %d pads lie outside the board box (%s): unless the board really has them there, Pads6 '
            'was misread, so do not use these pads; read header origins from the drill file with gerber.py'
            % (len(off), len(pads), frame.name_list(off)))


def main():
    args = frame.arg_parser(__doc__.split('\n')[0]).parse_args()
    olefile = need_olefile()
    warnings = []
    if not olefile.isOleFile(args.file):
        raise ValueError('%s is not a binary Altium .PcbDoc (ASCII PcbDoc files are not read)' % args.file)
    ole = olefile.OleFileIO(args.file)

    def stream(name):
        return ole.openstream(name).read() if ole.exists(name) else None

    board = text_records(stream('Board6/Data') or b'')
    pts = board_outline(board[0]) if board else []
    if len(pts) < 3:
        raise ValueError('no board shape in Board6/Data')
    outline, bb = frame.outline_from([pts + pts[:1]], warnings)
    fr = frame.Frame(args.top, bb)

    comps = text_records(stream('Components6/Data') or b'')
    if not comps:
        raise ValueError('no Components6/Data stream')
    blob = stream('Pads6/Data')
    pads = pads6(blob, warnings) if blob else None
    off = pads_off_board(fr, pads or [], comps)
    if off:
        warnings.append(off)
    by_comp = {}
    holes = []
    for p in pads or []:
        corners = frame.rect_corners(p['X'], p['Y'], p['w'], p['h'], p['angle'])
        p['box'] = frame.bbox_of(corners)
        p['th'] = p['hole'] > 0
        if p['component'] == NO_COMPONENT:
            if p['hole'] >= frame.MOUNTING_HOLE_MIN:
                holes.append(fr.hole(p['X'], p['Y'], p['hole']))
        else:
            by_comp.setdefault(p['component'], []).append(p)

    parts = []
    for i, c in enumerate(comps):
        name = c.get('SOURCEDESIGNATOR') or c.get('NAME') or '#%d' % i
        X, Y = mm(c.get('X')), mm(c.get('Y'))
        if X is None or Y is None:
            warnings.append('component %s has no position; left out' % name)
            continue
        face = 'bottom' if c.get('LAYER', 'TOP').upper().startswith('BOTTOM') else 'top'
        mine = by_comp.get(i, [])
        box = frame.bbox_of(q for p in mine for q in ((p['box'][0], p['box'][1]), (p['box'][2], p['box'][3]))) \
            if mine else None
        value = c.get('SOURCELIBREFERENCE') or c.get('SOURCEDESCRIPTION') or None
        parts.append(fr.part(name, value, c.get('PATTERN'), face, box=box, centre=(X, Y), pads=mine))
        if len(mine) == 1 and mine[0]['hole'] >= frame.MOUNTING_HOLE_MIN:
            holes.append(fr.hole(mine[0]['X'], mine[0]['Y'], mine[0]['hole'], name))
    frame.emit(frame.result(fr, outline, holes, parts, [], warnings))


if __name__ == '__main__':
    frame.run(main)
