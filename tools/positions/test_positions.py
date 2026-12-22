"""Tests for the position tools.

Run: python3 -I -m unittest discover -s tools/positions -p 'test_*.py'
DXF tests run only under: uv run --with ezdxf --with pymupdf python3 -I -m unittest discover -s tools/positions -p 'test_*.py'

Every fixture describes the same hand-made 40 x 20 mm board (vendor view, y up, origin at
the lower-left corner, so the centre is (20, 10)):

  J1  top, 6 x 8 footprint centred at (4, 10), near the left edge
  J3  bottom (Eagle MR90), two through-hole pads at (25.5, 11) "1" and (25.5, 13) "2"
  J2  top 1x4 header, pads P1..P4 at x 37, y 6.19, 8.73, 11.27, 13.81
  R1  top 2.9 x 1.3 footprint at (15, 15)
  hole d 3 at (30, 4); silk "RST" centred at (10, 2)
"""
import importlib
import json
import os
import subprocess
import sys
import tempfile
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
FIX = os.path.join(HERE, 'fixtures')

sys.dont_write_bytecode = True  # no frame.pyc in the repository
import frame  # noqa: E402  (unittest discover puts this folder on sys.path)


def run_tool(tool, *args):
    """Run a tool the way builders do; it must print one JSON object and nothing else."""
    p = subprocess.run([sys.executable, '-I', os.path.join(HERE, tool)] + [str(a) for a in args],
                       capture_output=True, text=True)
    if p.returncode != 0:
        raise AssertionError('%s failed (%d): %s' % (tool, p.returncode, p.stderr))
    return json.loads(p.stdout)


def has_module(name):
    try:
        importlib.import_module(name)
        return True
    except Exception:
        return False


class Close:
    def close(self, a, b, tol=0.002):
        self.assertIsNotNone(a)
        self.assertLessEqual(abs(a - b), tol, '%r != %r' % (a, b))

    def at(self, obj, x, z, tol=0.002):
        self.close(obj['x'], x, tol)
        self.close(obj['z'], z, tol)

    def part(self, out, name):
        found = [p for p in out['parts'] if p['name'] == name]
        self.assertEqual(len(found), 1, 'part %s: %r' % (name, [p['name'] for p in out['parts']]))
        return found[0]

    def pads(self, part, expected):
        self.assertIn('pads', part, part['name'])
        self.assertEqual([p['name'] for p in part['pads']], [e[0] for e in expected])
        for pad, (_, x, z) in zip(part['pads'], expected):
            self.at(pad, x, z)

    def hole(self, out, x, z, d):
        for h in out['holes']:
            if abs(h['x'] - x) < 0.002 and abs(h['z'] - z) < 0.002:
                self.close(h['d'], d)
                return
        self.fail('no hole at (%s, %s): %r' % (x, z, out['holes']))


# Expected site coordinates of the tiny board, per --top.
LEFT = {
    'size': (40, 20), 'hole': (10, 6, 3),
    'J1': (-16, 0, 6, 8), 'J3': (5.5, -2, 1.4, 3.4), 'J2': (17, 0, 1.7, 9.32), 'R1': (-5, -5, 2.9, 1.3),
    'J2pads': [('P1', 17, 3.81), ('P2', 17, 1.27), ('P3', 17, -1.27), ('P4', 17, -3.81)],
    'J3pads': [('1', 5.5, -1), ('2', 5.5, -3)],
    'silk': (-10, 8),
}
UP = {
    'size': (20, 40), 'hole': (6, -10, 3),
    'J1': (0, 16, 8, 6), 'J3': (-2, -5.5, 3.4, 1.4), 'J2': (0, -17, 9.32, 1.7), 'R1': (-5, 5, 1.3, 2.9),
    'J2pads': [('P1', 3.81, -17), ('P2', 1.27, -17), ('P3', -1.27, -17), ('P4', -3.81, -17)],
    'J3pads': [('1', -1, -5.5), ('2', -3, -5.5)],
    'silk': (8, 10),
}


class TinyBoard(Close):
    """Checks shared by every reader of a full board file (Eagle, KiCad)."""

    def check(self, out, exp, faces=True, pads=True, silk=True):
        self.close(out['size']['x'], exp['size'][0])
        self.close(out['size']['z'], exp['size'][1])
        self.hole(out, *exp['hole'])
        for name in ('J1', 'J3', 'J2', 'R1'):
            p = self.part(out, name)
            x, z, w, d = exp[name]
            self.at(p, x, z)
            self.close(p['w'], w)
            self.close(p['d'], d)
        if faces:
            self.assertEqual(self.part(out, 'J1')['face'], 'top')
            self.assertEqual(self.part(out, 'J2')['face'], 'top')
            self.assertEqual(self.part(out, 'J3')['face'], 'bottom')
        if pads:
            self.pads(self.part(out, 'J2'), exp['J2pads'])
            self.pads(self.part(out, 'J3'), exp['J3pads'])
            self.assertNotIn('pads', self.part(out, 'R1'))  # surface pads away from the edge
            self.assertNotIn('pads', self.part(out, 'J1'))
        # The USB-like part faces the left edge of the vendor view whatever --top says.
        self.assertEqual(self.part(out, 'J1')['asSocket'], {'rot': 180 if exp is LEFT else 90, 'w': 6, 'd': 8})
        if silk:
            texts = [s for s in out['silk'] if s['text'] == 'RST']
            self.assertEqual(len(texts), 1, out['silk'])
            self.at(texts[0], *exp['silk'])
            self.assertEqual(texts[0]['face'], 'top')


class FrameTest(Close, unittest.TestCase):
    def test_top_left_corner_of_vendor_view(self):
        # 40 by 20 board, vendor top-left corner is (0, 20): u = -20, v = 10 from the centre.
        expected = {'up': (-10, 20), 'left': (-20, -10), 'down': (10, -20), 'right': (20, 10)}
        for top, (x, z) in expected.items():
            got = frame.Frame(top, (0, 0, 40, 20)).point(0, 20)
            self.close(got[0], x)
            self.close(got[1], z)

    def test_size_follows_top(self):
        self.assertEqual(frame.Frame('left', (0, 0, 40, 20)).size, {'x': 40, 'z': 20})
        self.assertEqual(frame.Frame('up', (0, 0, 40, 20)).size, {'x': 20, 'z': 40})

    def test_as_socket_at_each_edge(self):
        fr = frame.Frame('left', (0, 0, 40, 20))  # site board 40 along x, 20 along z
        cases = [((17, 0), '+x', 0, 6, 8), ((0, 6), '+z', 90, 8, 6),
                 ((-17, 0), '-x', 180, 6, 8), ((0, -6), '-z', 270, 8, 6)]
        for (x, z), edge, rot, w, d in cases:
            got = fr.nearest_edge(x, z, 6, 8)
            self.assertEqual(got, edge)
            self.assertEqual(frame.as_socket(got, 6, 8), {'rot': rot, 'w': w, 'd': d})

    def test_arc_chords_stay_on_circle(self):
        pts = frame.arc(0, 0, 2, 0, 90)
        self.assertGreaterEqual(len(pts), 7)
        for x, y in pts:
            self.close((x * x + y * y) ** 0.5, 2, 1e-9)
        self.close(pts[-1][0], 0, 1e-9)
        self.close(pts[-1][1], 2, 1e-9)

    def test_rejects_unknown_top(self):
        with self.assertRaises(ValueError):
            frame.Frame('north', (0, 0, 1, 1))


class EagleTest(TinyBoard, unittest.TestCase):
    def test_top_left(self):
        out = run_tool('eagle.py', os.path.join(FIX, 'tiny.brd'), '--top', 'left')
        self.check(out, LEFT)
        self.assertEqual(self.part(out, 'J1')['nearestEdge'], '-x')

    def test_top_up(self):
        out = run_tool('eagle.py', os.path.join(FIX, 'tiny.brd'), '--top', 'up')
        self.check(out, UP)
        self.assertEqual(self.part(out, 'J1')['nearestEdge'], '+z')

    def test_outline_is_closed_and_has_the_rounded_corner(self):
        out = run_tool('eagle.py', os.path.join(FIX, 'tiny.brd'), '--top', 'left')
        pts = out['outline']
        self.assertGreater(len(pts), 8)
        # The 45-degree point of the corner arc (centre (38, 18), radius 2) in site axes.
        u, v = 38 + 2 ** 0.5 - 20, 18 + 2 ** 0.5 - 10
        self.assertTrue(any(abs(p[0] - u) < 0.002 and abs(p[1] + v) < 0.002 for p in pts), pts)

    def test_malformed_attribute_is_dropped_and_named(self):
        out = run_tool('eagle.py', os.path.join(FIX, 'tiny.brd'), '--top', 'left')
        self.part(out, 'R1')  # element kept
        self.assertTrue(any('smashed' in w and 'R1' in w for w in out['warnings']), out['warnings'])

    def test_other_malformed_attributes(self):
        with open(os.path.join(FIX, 'tiny.brd')) as f:
            text = f.read()
        text = text.replace('value="USB"', 'value="U<SB"').replace('value="BATT"', 'value="B&T" value="2"')
        with tempfile.TemporaryDirectory() as tmp:
            path = os.path.join(tmp, 'bad.brd')
            with open(path, 'w') as f:
                f.write(text)
            out = run_tool('eagle.py', path, '--top', 'left')
        # '<' and a bare '&' inside values, and a repeated attribute: each dropped, element kept.
        for name in ('J1', 'J3', 'R1'):
            self.part(out, name)
        self.at(self.part(out, 'J3'), *LEFT['J3'][:2])
        self.assertEqual(self.part(out, 'J3')['value'], '2')
        self.assertEqual(len(out['warnings']), 3, out['warnings'])

    def test_bad_path_fails_without_stdout(self):
        p = subprocess.run([sys.executable, '-I', os.path.join(HERE, 'eagle.py'), '/nonexistent.brd',
                            '--top', 'left'], capture_output=True, text=True)
        self.assertNotEqual(p.returncode, 0)
        self.assertEqual(p.stdout, '')
        self.assertTrue(p.stderr.strip())


class KicadTest(TinyBoard, unittest.TestCase):
    def test_top_left(self):
        self.check(run_tool('kicad.py', os.path.join(FIX, 'tiny.kicad_pcb'), '--top', 'left'), LEFT)

    def test_top_up(self):
        self.check(run_tool('kicad.py', os.path.join(FIX, 'tiny.kicad_pcb'), '--top', 'up'), UP)


class TableTest(Close, unittest.TestCase):
    def check_rows(self, out, names, sizes=True):
        for name in names:
            p = self.part(out, name)
            x, z, w, d = LEFT[name]
            self.at(p, x, z)
            if sizes:
                self.close(p['w'], w)
                self.close(p['d'], d)
            else:
                self.assertIsNone(p['w'])
                self.assertIsNone(p['asSocket'])

    def test_csv(self):
        out = run_tool('table.py', os.path.join(FIX, 'tiny.csv'), '--board', 40, 20, '--top', 'left')
        self.close(out['size']['x'], 40)
        self.close(out['size']['z'], 20)
        self.check_rows(out, ['J1', 'J3', 'J2', 'R1'])
        self.assertEqual(self.part(out, 'J3')['face'], 'bottom')
        self.assertEqual(self.part(out, 'J1')['face'], 'top')
        self.assertEqual(self.part(out, 'J1')['asSocket'], {'rot': 180, 'w': 6, 'd': 8})

    def test_csv_top_up_turns_sizes(self):
        out = run_tool('table.py', os.path.join(FIX, 'tiny.csv'), '--board', 40, 20, '--top', 'up')
        for name in ('J1', 'J3', 'J2', 'R1'):
            x, z, w, d = UP[name]
            p = self.part(out, name)
            self.at(p, x, z)
            self.close(p['w'], w)
            self.close(p['d'], d)

    def test_centroid_file(self):
        out = run_tool('table.py', os.path.join(FIX, 'tiny.mnt'), '--board', 40, 20, '--top', 'left',
                       '--face', 'top')
        self.check_rows(out, ['J1', 'J2', 'R1'], sizes=False)
        self.assertEqual({p['face'] for p in out['parts']}, {'top'})
        self.assertEqual(self.part(out, 'J2')['value'], '1X04')

    def write(self, tmp, name, text):
        path = os.path.join(tmp, name)
        with open(path, 'w') as f:
            f.write(text)
        return path

    def test_parts_off_the_board_are_named(self):
        with tempfile.TemporaryDirectory() as tmp:
            # Origin 100 mm off the corner (a table that does not count from the board's corner)
            shifted = self.write(tmp, 'shifted.csv', 'ref,x,y\nJ1,104,10\nR1,115,15\n')
            # KiCad's "negative X for bottom side": the bottom part's x is negated
            negated = self.write(tmp, 'negated.csv', 'ref,x,y,layer\nJ1,4,10,top\nJ3,-25.5,12,bottom\n')
            good = run_tool('table.py', os.path.join(FIX, 'tiny.csv'), '--board', 40, 20, '--top', 'left')
            out1 = run_tool('table.py', shifted, '--board', 40, 20, '--top', 'left')
            out2 = run_tool('table.py', negated, '--board', 40, 20, '--top', 'left')
        self.assertEqual(good['warnings'], [])
        self.assertEqual(len(out1['warnings']), 1, out1['warnings'])
        self.assertIn('2 of 2 parts', out1['warnings'][0])
        self.assertIn('J1, R1', out1['warnings'][0])
        self.assertEqual(len(out2['warnings']), 1, out2['warnings'])
        self.assertIn('1 of 2 parts', out2['warnings'][0])
        self.assertIn('J3', out2['warnings'][0])
        self.assertNotIn('J1', out2['warnings'][0])

    def test_origin_moves_a_shifted_table_onto_the_board(self):
        with tempfile.TemporaryDirectory() as tmp:
            shifted = self.write(tmp, 'shifted.csv', 'ref,x,y\nJ1,104,10\nR1,115,15\n')
            plain = self.write(tmp, 'plain.csv', 'ref,x,y\nJ1,4,10\nR1,15,15\n')
            out = run_tool('table.py', shifted, '--board', 40, 20, '--top', 'left', '--origin', 100, 0)
            ref = run_tool('table.py', plain, '--board', 40, 20, '--top', 'left')
        self.assertEqual(out['warnings'], [])
        self.assertEqual([(p['x'], p['z']) for p in out['parts']], [(p['x'], p['z']) for p in ref['parts']])

    def test_y_down_mil_and_html(self):
        # Same board typed as pixel-style rows (y counted down from the top edge), in mil,
        # with pick-and-place header names, inside an HTML page.
        mil = 1 / 0.0254
        rows = ''.join('<tr><td>%s</td><td>%.4f</td><td>%.4f</td><td>%s</td><td>0</td></tr>'
                       % (n, x * mil, (20 - y) * mil, f) for n, x, y, f in
                       [('J1', 4, 10, 'Top'), ('J3', 25.5, 12, 'B.Cu'), ('R1', 15, 15, 'F.Cu')])
        page = ('<html><body><p>parts</p><table><tr><th>Designator</th><th>Mid X</th><th>Mid Y</th>'
                '<th>Layer</th><th>Rotation</th></tr>%s</table><table><tr><td>x</td></tr></table>'
                '</body></html>' % rows)
        with tempfile.TemporaryDirectory() as tmp:
            path = os.path.join(tmp, 'place.html')
            with open(path, 'w') as f:
                f.write(page)
            out = run_tool('table.py', path, '--board', 40 * mil, 20 * mil, '--unit', 'mil',
                           '--y', 'down', '--top', 'left')
        self.check_rows(out, ['J1', 'J3', 'R1'], sizes=False)
        self.assertEqual(self.part(out, 'J3')['face'], 'bottom')
        self.assertEqual(self.part(out, 'R1')['face'], 'top')


GERBER_OUTLINE = """%FSLAX46Y46*%
%MOMM*%
%ADD10C,0.100*%
D10*
X0Y0D02*
X40000000Y0D01*
X40000000Y20000000D01*
X0Y20000000D01*
X0Y0D01*
M02*
"""

# Inch, trailing zeros kept (leading omitted), 2:4 digits. A 1x4 row at 0.1 inch pitch along
# y = 0.1 inch, and one 3 mm hole at (1.2, 0.6) inch.
EXCELLON = """M48
;FILE_FORMAT=2:4
INCH,TZ
T1C0.0400
T2C0.1181
%
G90
G05
T1
X6000Y1000
X7000Y1000
X8000Y1000
X9000Y1000
T2
X12000Y6000
T0
M30
"""


class GerberTest(Close, unittest.TestCase):
    def test_outline_drill_and_row(self):
        with tempfile.TemporaryDirectory() as tmp:
            gbr, drl = os.path.join(tmp, 'edge.gbr'), os.path.join(tmp, 'holes.txt')
            with open(gbr, 'w') as f:
                f.write(GERBER_OUTLINE)
            with open(drl, 'w') as f:
                f.write(EXCELLON)
            out = run_tool('gerber.py', '--outline', gbr, '--drill', drl, '--top', 'left')
        self.close(out['size']['x'], 40)
        self.close(out['size']['z'], 20)
        self.assertEqual(len(out['outline']), 4)
        self.hole(out, 10.48, -5.24, 3.0)
        self.assertEqual(len(out['rows']), 1, out['rows'])
        row = out['rows'][0]
        self.close(row['d'], 1.016)
        self.close(row['pitch'], 2.54)
        self.assertEqual(len(row['pads']), 4)
        for pad, u in zip(row['pads'], (-4.76, -2.22, 0.32, 2.86)):
            self.at(pad, u, 7.46)


def pads6_record(name, comp, x_mil, y_mil, size_mil, hole_mil, layer=74):
    """One Pads6 record laid out as altium.py reads it (type 2, six length-prefixed subrecords;
    name in the first, layer, component, position, top size, hole, direction in the fifth).
    It checks the reading and the warning, not Altium's real layout: the real-file test does that."""
    import struct
    s5 = bytearray(120)
    s5[0] = layer
    struct.pack_into('<H', s5, 7, comp)
    struct.pack_into('<ii', s5, 13, int(x_mil * 10000), int(y_mil * 10000))
    struct.pack_into('<ii', s5, 21, int(size_mil * 10000), int(size_mil * 10000))
    struct.pack_into('<i', s5, 45, int(hole_mil * 10000))
    struct.pack_into('<d', s5, 52, 0.0)
    subs = [bytes([len(name)]) + name.encode('latin-1'), b'', b'', b'', bytes(s5), b'']
    return b'\x02' + b''.join(struct.pack('<I', len(s)) + s for s in subs)


class AltiumTest(Close, unittest.TestCase):
    def test_pads_off_the_board_are_named(self):
        altium = importlib.import_module('altium')  # olefile is only needed by main()
        mil = 1 / 0.0254
        blob = (pads6_record('1', 0, 37 * mil, 6.19 * mil, 67, 39) +    # on the 40 x 20 board
                pads6_record('2', 0, 37 * mil, 13.81 * mil, 67, 39) +
                pads6_record('7', 1, 3000, 400, 67, 39))                 # 76.2 mm: off the board
        warnings = []
        pads = altium.pads6(blob, warnings)
        self.assertEqual(warnings, [])
        self.assertEqual([p['name'] for p in pads], ['1', '2', '7'])
        self.close(pads[0]['X'], 37)
        self.close(pads[1]['Y'], 13.81)
        self.close(pads[0]['hole'], 39 * 0.0254)
        fr = frame.Frame('left', (0, 0, 40, 20))
        comps = [{'SOURCEDESIGNATOR': 'J2'}, {'SOURCEDESIGNATOR': 'U9'}]
        self.assertIsNone(altium.pads_off_board(fr, pads[:2], comps))
        msg = altium.pads_off_board(fr, pads, comps)
        self.assertIn('1 of 3 pads', msg)
        self.assertIn('U9 pad 7', msg)
        self.assertNotIn('J2', msg)


    @unittest.skipUnless(has_module('olefile') and os.environ.get('BX_ALTIUM_SAMPLE'),
                         'altium: needs olefile (uv run --with olefile) and BX_ALTIUM_SAMPLE=<file.PcbDoc>')
    def test_sample_reads(self):
        out = run_tool('altium.py', os.environ['BX_ALTIUM_SAMPLE'], '--top', 'left')
        self.assertGreater(out['size']['x'], 0)
        self.assertGreater(out['size']['z'], 0)
        self.assertTrue(out['parts'])
        for p in out['parts']:
            self.assertIn(p['face'], ('top', 'bottom'))


def lz_compress_base64(text):
    """LZString.compressToBase64, so the iBOM test can build its own page."""
    key = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/='
    bits_per_char = 6
    out = []
    state = {'val': 0, 'pos': 0}

    def bits(n, value):
        for _ in range(n):
            state['val'] = (state['val'] << 1) | (value & 1)
            value >>= 1
            if state['pos'] == bits_per_char - 1:
                state['pos'] = 0
                out.append(key[state['val']])
                state['val'] = 0
            else:
                state['pos'] += 1

    dictionary, to_create = {}, set()
    w, enlarge, size, nbits = '', 2, 3, 2

    def emit_w():
        nonlocal enlarge, nbits
        if w in to_create:
            if ord(w[0]) < 256:
                bits(nbits, 0)
                bits(8, ord(w[0]))
            else:
                bits(nbits, 1)
                bits(16, ord(w[0]))
            enlarge -= 1
            if enlarge == 0:
                enlarge, nbits = 2 ** nbits, nbits + 1
            to_create.discard(w)
        else:
            bits(nbits, dictionary[w])
        enlarge -= 1
        if enlarge == 0:
            enlarge, nbits = 2 ** nbits, nbits + 1

    for c in text:
        if c not in dictionary:
            dictionary[c] = size
            size += 1
            to_create.add(c)
        if w + c in dictionary:
            w = w + c
        else:
            emit_w()
            dictionary[w + c] = size
            size += 1
            w = c
    if w:
        emit_w()
    bits(nbits, 2)
    while True:
        state['val'] <<= 1
        if state['pos'] == bits_per_char - 1:
            out.append(key[state['val']])
            break
        state['pos'] += 1
    res = ''.join(out)
    return res + '=' * ((4 - len(res) % 4) % 4)


def tiny_pcbdata():
    """The tiny board as an iBOM would store it: KiCad page coordinates, y down."""
    def k(x, y):  # vendor (y up, origin lower-left) -> KiCad page (y down)
        return [100 + x, 80 - y]

    def fp(ref, layer, centre, size, pads):
        return {'ref': ref, 'layer': layer, 'center': k(*centre),
                'bbox': {'pos': k(*centre), 'relpos': [-size[0] / 2, -size[1] / 2], 'size': list(size),
                         'angle': 0},
                'pads': pads, 'drawings': []}

    def pad(name, x, y, kind, size):
        return {'padname': name, 'pos': k(x, y), 'size': list(size), 'angle': 0, 'shape': 'circle',
                'type': kind, 'layers': ['F', 'B'] if kind == 'th' else ['F']}

    return {
        'edges_bbox': {'minx': 100, 'miny': 60, 'maxx': 140, 'maxy': 80},
        'edges': [
            {'type': 'segment', 'start': k(0, 0), 'end': k(40, 0), 'width': 0.1},
            {'type': 'segment', 'start': k(40, 0), 'end': k(40, 18), 'width': 0.1},
            # KiCad page y is down: angles grow clockwise on screen. Centre (38, 18) vendor.
            {'type': 'arc', 'start': k(38, 18), 'radius': 2, 'startangle': 270, 'endangle': 360, 'width': 0.1},
            {'type': 'segment', 'start': k(38, 20), 'end': k(0, 20), 'width': 0.1},
            {'type': 'segment', 'start': k(0, 20), 'end': k(0, 0), 'width': 0.1},
        ],
        'drawings': {'silkscreen': {'F': [{'pos': k(10, 2), 'text': 'RST', 'height': 1, 'width': 1,
                                           'justify': [0, 0], 'thickness': 0.15, 'angle': 0}], 'B': []},
                     'fabrication': {'F': [], 'B': []}},
        'footprints': [
            fp('J1', 'F', (4, 10), (6, 8), [pad('1', 4, 7, 'smd', (6, 2)), pad('2', 4, 13, 'smd', (6, 2))]),
            fp('J3', 'B', (25.5, 12), (1.4, 3.4), [pad('2', 25.5, 13, 'th', (1.4, 1.4)),
                                                   pad('1', 25.5, 11, 'th', (1.4, 1.4))]),
            fp('J2', 'F', (37, 10), (1.7, 9.32), [pad('P%d' % (i + 1), 37, y, 'th', (1.7, 1.7)) for i, y in
                                                  enumerate((6.19, 8.73, 11.27, 13.81))]),
            fp('R1', 'F', (15, 15), (2.9, 1.3), [pad('1', 14.05, 15, 'smd', (1, 1.3)),
                                                 pad('2', 15.95, 15, 'smd', (1, 1.3))]),
            fp('H1', 'F', (30, 4), (3, 3), [{'pos': k(30, 4), 'size': [3, 3], 'angle': 0, 'shape': 'circle',
                                             'type': 'th', 'layers': ['F', 'B'], 'padname': ''}]),
        ],
        'metadata': {'title': 'tiny', 'revision': '', 'company': '', 'date': ''},
        'bom': {'both': [], 'skipped': [], 'fields': {'0': ['USB', 'USB-TINY'], '1': ['BATT', 'JST-2'],
                                                      '2': ['1X04', '1X04'], '3': ['10k', 'R0805'],
                                                      '4': ['MountingHole', 'MountingHole_3mm']}},
    }


class IbomTest(Close, unittest.TestCase):
    def test_compressor_round_trip(self):
        # The page's data is only as good as the test's compressor: check it on a known value.
        self.assertEqual(lz_compress_base64('hello'), 'BYUwNmD2Q===')

    def test_page(self):
        data = json.dumps(tiny_pcbdata())
        page = ('<!DOCTYPE html><html><head><script>var LZString=null;</script></head><body>'
                '<script>var pcbdata = JSON.parse(LZString.decompressFromBase64("%s"))\n'
                'var config = {};</script></body></html>' % lz_compress_base64(data))
        with tempfile.TemporaryDirectory() as tmp:
            path = os.path.join(tmp, 'ibom.html')
            with open(path, 'w') as f:
                f.write(page)
            out = run_tool('ibom.py', path, '--top', 'left')
        self.close(out['size']['x'], 40)
        self.close(out['size']['z'], 20)
        for name in ('J1', 'J3', 'J2', 'R1'):
            x, z, w, d = LEFT[name]
            p = self.part(out, name)
            self.at(p, x, z)
            self.close(p['w'], w)
            self.close(p['d'], d)
        self.assertEqual(self.part(out, 'J3')['face'], 'bottom')
        self.assertEqual(self.part(out, 'J1')['value'], 'USB')
        self.pads(self.part(out, 'J2'), LEFT['J2pads'])
        self.pads(self.part(out, 'J3'), LEFT['J3pads'])
        self.hole(out, *LEFT['hole'])
        self.assertEqual([(s['text'], s['face']) for s in out['silk']], [('RST', 'top')])
        self.at(out['silk'][0], *LEFT['silk'])
        u, v = 38 + 2 ** 0.5 - 20, 18 + 2 ** 0.5 - 10
        self.assertTrue(any(abs(p[0] - u) < 0.002 and abs(p[1] + v) < 0.002 for p in out['outline']))


class DxfTest(Close, unittest.TestCase):
    @unittest.skipUnless(has_module('ezdxf'), 'dxf: ezdxf not importable; run under uv run --with ezdxf')
    def test_layers_parts_and_holes(self):
        import ezdxf
        with tempfile.TemporaryDirectory() as tmp:
            path = os.path.join(tmp, 'board.dxf')
            doc = ezdxf.new()
            doc.header['$INSUNITS'] = 4
            msp = doc.modelspace()
            msp.add_lwpolyline([(0, 0), (40, 0), (40, 20), (0, 20)], close=True, dxfattribs={'layer': 'Board Outline'})
            msp.add_circle((30, 4), 1.5, dxfattribs={'layer': 'Board Outline'})
            msp.add_lwpolyline([(1, 6), (7, 6), (7, 14), (1, 14)], close=True, dxfattribs={'layer': 'Parts'})
            msp.add_circle((25.5, 12), 0.7, dxfattribs={'layer': 'Parts'})
            msp.add_line((0, 0), (5, 5), dxfattribs={'layer': 'Parts'})  # open, not a part
            blk = doc.blocks.new('HDR')
            blk.add_lwpolyline([(-0.85, -4.66), (0.85, -4.66), (0.85, 4.66), (-0.85, 4.66)], close=True)
            msp.add_blockref('HDR', (37, 10), dxfattribs={'layer': 'Parts'})
            msp.add_text('note', dxfattribs={'layer': 'Text'}).set_placement((5, 5))
            doc.saveas(path)
            layers = run_tool('dxf.py', path, '--list-layers')
            out = run_tool('dxf.py', path, '--layers', 'Parts', '--top', 'left')
        counts = {l['name']: l['count'] for l in layers['layers']}
        self.assertEqual(counts['Parts'], 4)
        self.assertEqual(counts['Board Outline'], 2)
        self.close(out['size']['x'], 40)
        self.close(out['size']['z'], 20)
        self.hole(out, 10, 6, 3)
        self.assertEqual([p['name'] for p in out['parts']], ['Parts#1', 'Parts#2', 'Parts#3'])
        for p, (x, z, w, d) in zip(out['parts'], [LEFT['J1'], (5.5, -2, 1.4, 1.4), LEFT['J2']]):
            self.at(p, x, z)
            self.close(p['w'], w)
            self.close(p['d'], d)

    @unittest.skipUnless(has_module('ezdxf'), 'dxf: ezdxf not importable; run under uv run --with ezdxf')
    def test_faces_and_units(self):
        import ezdxf
        with tempfile.TemporaryDirectory() as tmp:
            path = os.path.join(tmp, 'board.dxf')
            doc = ezdxf.new()
            doc.header['$INSUNITS'] = 14  # decimetres: the 40 x 20 mm board is 0.4 x 0.2
            msp = doc.modelspace()
            msp.add_lwpolyline([(0, 0), (0.4, 0), (0.4, 0.2), (0, 0.2)], close=True, dxfattribs={'layer': 'OUTLINE'})
            msp.add_circle((0.04, 0.1), 0.01, dxfattribs={'layer': 'PLACEMENT_OUTLINE_TOP'})
            msp.add_circle((0.255, 0.12), 0.007, dxfattribs={'layer': 'PLACEMENT_OUTLINE_BOTTOM'})
            doc.saveas(path)
            layers = 'PLACEMENT_OUTLINE_TOP,PLACEMENT_OUTLINE_BOTTOM'
            out = run_tool('dxf.py', path, '--layers', layers, '--top', 'left')
            forced = run_tool('dxf.py', path, '--layers', layers, '--top', 'left', '--face', 'top')
        self.close(out['size']['x'], 40)
        self.close(out['size']['z'], 20)
        self.assertEqual(out['warnings'], [])
        top, bottom = out['parts']
        self.assertEqual((top['face'], bottom['face']), ('top', 'bottom'))
        self.at(bottom, *LEFT['J3'][:2])
        self.close(bottom['w'], 1.4)
        self.assertEqual({p['face'] for p in forced['parts']}, {'top'})

    @unittest.skipUnless(has_module('ezdxf') and has_module('pymupdf'),
                         'pdfmech: needs ezdxf and pymupdf; run under uv run --with ezdxf --with pymupdf')
    def test_mechanical_pdf_laid_on_dxf(self):
        import ezdxf
        import pymupdf
        with tempfile.TemporaryDirectory() as tmp:
            dxf, pdf, merged = (os.path.join(tmp, n) for n in ('board.dxf', 'mech.pdf', 'merged.dxf'))
            doc = ezdxf.new()
            doc.header['$INSUNITS'] = 4
            msp = doc.modelspace()
            for a, b in (((0, 0), (40, 0)), ((40, 0), (40, 20)), ((40, 20), (0, 20)), ((0, 20), (0, 0))):
                msp.add_line(a, b, dxfattribs={'layer': 'Mechanical1'})
            msp.add_circle((30, 4), 1.5, dxfattribs={'layer': 'PadHoleLayer'})
            msp.add_circle((9, 9), 0.2, dxfattribs={'layer': 'ViaHoleLayer'})  # a via, not a part
            doc.saveas(dxf)
            # The same board printed at 5 points per mm, its lower-left corner 50 points in and up.
            page = (sheet := pymupdf.open()).new_page(width=400, height=300)

            def stroke(x0, y0, x1, y1):
                page.draw_line((50 + 5 * x0, 250 - 5 * y0), (50 + 5 * x1, 250 - 5 * y1))
            for x0, y0, x1, y1 in ((0, 0, 40, 20), (1, 6, 7, 14)):  # board edge, then J1
                for line in ((x0, y0, x1, y0), (x1, y0, x1, y1), (x1, y1, x0, y1), (x0, y1, x0, y0)):
                    stroke(*line)
            sheet.save(pdf)
            tool = [sys.executable, '-I', os.path.join(HERE, 'pdfmech.py'), pdf, dxf]
            long = subprocess.run(tool + ['--long'], capture_output=True, text=True, check=True).stdout
            box = ['--out', merged, '--dxf-box', '0', '0', '40', '20', '--pdf-box', '50', '50', '250']
            subprocess.run(tool + box + ['150'], capture_output=True, text=True, check=True)
            wrong = subprocess.run(tool + box + ['140'], capture_output=True, text=True)
            out = run_tool('dxf.py', merged, '--top', 'left', '--outline-layer', 'outline', '--layers', 'holes,parts')
        self.assertIn('pdf 50.0 50.0 250.0 50.0', long)
        self.assertNotEqual(wrong.returncode, 0)
        self.assertIn('not the board edge', wrong.stderr)
        self.assertEqual((out['size']['x'], out['size']['z']), (40, 20))
        hole = next(p for p in out['parts'] if p['name'].startswith('holes'))
        self.close(hole['x'], 10)
        self.close(hole['z'], 6)
        j1 = min((p for p in out['parts'] if p['name'].startswith('parts')), key=lambda p: p['w'])
        self.close(j1['x'], -16)
        self.close(j1['z'], 0)
        self.close(j1['w'], 6)
        self.close(j1['d'], 8)

    @unittest.skipUnless(has_module('ezdxf'), 'dxf: ezdxf not importable; run under uv run --with ezdxf')
    def test_strokes_solids_and_line_end_dots(self):
        # How exported drawings often look: a footprint drawn as four separate strokes, a pad as
        # a filled SOLID, and a tiny closed dot at each stroke end.
        import ezdxf
        with tempfile.TemporaryDirectory() as tmp:
            path = os.path.join(tmp, 'board.dxf')
            doc = ezdxf.new()
            doc.header['$INSUNITS'] = 4
            msp = doc.modelspace()
            msp.add_lwpolyline([(0, 0), (40, 0), (40, 20), (0, 20)], close=True, dxfattribs={'layer': 'EDGE'})
            corners = [(1, 6), (7, 6), (7, 14), (1, 14)]
            for a, b in zip(corners, corners[1:] + corners[:1]):
                msp.add_line(a, b, dxfattribs={'layer': 'P'})
                msp.add_circle(a, 0.05, dxfattribs={'layer': 'P'})
            msp.add_solid([(14.55, 14.35), (15.45, 14.35), (14.55, 15.65), (15.45, 15.65)], dxfattribs={'layer': 'P'})
            doc.saveas(path)
            out = run_tool('dxf.py', path, '--layers', 'P', '--top', 'left')
        self.assertEqual([p['name'] for p in out['parts']], ['P#1', 'P#2'])
        self.at(out['parts'][0], -5, -5)   # the SOLID, 0.9 x 1.3 at (15, 15)
        self.close(out['parts'][0]['w'], 0.9)
        self.at(out['parts'][1], *LEFT['J1'][:2])  # the strokes joined into J1's box
        self.close(out['parts'][1]['w'], 6)
        self.close(out['parts'][1]['d'], 8)


NEEDS_OCP = unittest.skipUnless(has_module('OCP'), 'step: OCP not importable; run under '
                                'uv run --python 3.11 --with cadquery-ocp==7.7.2')


def write_step(path, items):
    """Write a STEP assembly of boxes. items: [(occurrence name or None, product name, child)]
    where child is a box ((sx, sy, sz), (tx, ty, tz)) made at the origin and moved, a list of
    boxes for one product holding several solids, or a list of items for a sub-assembly."""
    from OCP.BRep import BRep_Builder
    from OCP.BRepPrimAPI import BRepPrimAPI_MakeBox
    from OCP.gp import gp_Pnt, gp_Trsf, gp_Vec
    from OCP.STEPCAFControl import STEPCAFControl_Writer
    from OCP.STEPControl import STEPControl_AsIs
    from OCP.TCollection import TCollection_ExtendedString
    from OCP.TDataStd import TDataStd_Name
    from OCP.TDocStd import TDocStd_Document
    from OCP.TopLoc import TopLoc_Location
    from OCP.TopoDS import TopoDS_Compound
    from OCP.XCAFDoc import XCAFDoc_DocumentTool

    doc = TDocStd_Document(TCollection_ExtendedString('XmlOcaf'))
    tool = XCAFDoc_DocumentTool.ShapeTool_s(doc.Main())

    def name(label, text):
        TDataStd_Name.Set_s(label, TCollection_ExtendedString(text))

    def build(asm, children):
        for occ, product, child in children:
            loc = TopLoc_Location()
            if isinstance(child, list) and len(child[0]) == 3:
                label = tool.NewShape()
                build(label, child)
            else:
                boxes = child if isinstance(child, list) else [child]
                shapes = []
                for (sx, sy, sz), (tx, ty, tz) in boxes:
                    t = gp_Trsf()
                    t.SetTranslation(gp_Vec(tx, ty, tz))
                    shapes.append(BRepPrimAPI_MakeBox(gp_Pnt(0, 0, 0), gp_Pnt(sx, sy, sz)).Shape().Moved(TopLoc_Location(t)))
                shape = shapes[0]
                if len(shapes) > 1:
                    shape = TopoDS_Compound()
                    builder = BRep_Builder()
                    builder.MakeCompound(shape)
                    for one in shapes:
                        builder.Add(shape, one)
                label = tool.AddShape(shape, False)
            name(label, product)
            comp = tool.AddComponent(asm, label, loc)
            if occ:
                name(comp, occ)

    asm = tool.NewShape()
    name(asm, 'tiny')
    build(asm, items)
    tool.UpdateAssemblies()
    writer = STEPCAFControl_Writer()
    writer.SetNameMode(True)
    sys.stdout.flush()
    saved, null = os.dup(1), os.open(os.devnull, os.O_WRONLY)
    os.dup2(null, 1)  # Open CASCADE prints transfer statistics; keep the test output clean
    try:
        writer.Transfer(doc, STEPControl_AsIs)
        writer.Write(path)
    finally:
        os.dup2(saved, 1)
        os.close(saved)
        os.close(null)


class StepTest(Close, unittest.TestCase):
    @NEEDS_OCP
    def test_boxes_names_and_faces(self):
        # Board top face at z = 0.
        items = [('PCB', 'PCB', ((40, 20, 1.6), (0, 0, -1.6))), ('J1', 'J1', ((6, 8, 3), (1, 6, 0))),
                 ('J3', 'J3', ((1.4, 3.4, 2), (24.8, 10.3, -3.6)))]
        with tempfile.TemporaryDirectory() as tmp:
            path = os.path.join(tmp, 'tiny.step')
            write_step(path, items)
            out = run_tool('step.py', path, '--top', 'left')
        self.close(out['size']['x'], 40)
        self.close(out['size']['z'], 20)
        j1 = self.part(out, 'J1')
        self.at(j1, -16, 0)
        self.close(j1['w'], 6)
        self.close(j1['d'], 8)
        self.close(j1['base'], 0)
        self.close(j1['height'], 3)
        self.assertEqual(j1['face'], 'top')
        j3 = self.part(out, 'J3')
        self.at(j3, 5.5, -2)
        self.assertEqual(j3['face'], 'bottom')
        self.assertNotIn('PCB', [p['name'] for p in out['parts']])

    # The same tiny board as some makers export it: the PCB as one product holding two solids
    # (25 and 15 mm wide), occurrences named only by the exporter's running numbers, and J1 a
    # sub-assembly whose own solid is a product named after its footprint.
    SPLIT = [('1', 'Board', [((25, 20, 1.6), (0, 0, -1.6)), ((15, 20, 1.6), (25, 0, -1.6))]),
             ('3', 'J1', [('2', 'HDR-6x8', ((6, 8, 3), (1, 6, 0)))]),
             ('4', 'J3', ((1.4, 3.4, 2), (24.8, 10.3, -3.6)))]

    def split(self, *args):
        with tempfile.TemporaryDirectory() as tmp:
            path = os.path.join(tmp, 'split.step')
            write_step(path, self.SPLIT)
            return run_tool('step.py', path, *args)

    @NEEDS_OCP
    def test_names_are_the_files_labels_not_its_numbers(self):
        out = self.split('--top', 'left')
        names = [p['name'] for p in out['parts']]
        self.assertFalse([n for n in names if n.split('#')[0].isdigit()], names)
        self.part(out, 'J1')  # the designator, not the footprint product inside it
        self.part(out, 'J3')
        # Without --board-solids the board is the widest solid alone; the other half is a part.
        self.close(out['size']['x'], 25)
        self.assertEqual([n for n in names if n.startswith('Board')], ['Board#2'])

    @NEEDS_OCP
    def test_board_solids_by_label_and_by_index(self):
        for chosen in (['Board'], ['Board#1', 'Board#2'], ['1', '2']):
            out = self.split('--top', 'left', '--board-solids', *chosen)
            self.close(out['size']['x'], 40)
            self.close(out['size']['z'], 20)
            self.assertEqual([p['name'] for p in out['parts']], ['J1', 'J3'], chosen)
            self.at(self.part(out, 'J1'), -16, 0)
            self.at(self.part(out, 'J3'), 5.5, -2)
            self.assertIn('Board#1', ' '.join(out['warnings']))

    @NEEDS_OCP
    def test_board_solids_that_match_nothing_fail(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = os.path.join(tmp, 'split.step')
            write_step(path, self.SPLIT)
            p = subprocess.run([sys.executable, '-I', os.path.join(HERE, 'step.py'), path,
                                '--top', 'left', '--board-solids', 'PCB'], capture_output=True, text=True)
        self.assertNotEqual(p.returncode, 0)
        self.assertIn('PCB', p.stderr)

    @NEEDS_OCP
    def test_flip_views_the_minus_z_face(self):
        # Seen from below, x runs right to left: J1 (left end from above) is at the right end,
        # J3 (just right of centre from above) just left of it, and J3 is now on the top face.
        out = self.split('--top', 'left', '--board-solids', 'Board', '--flip')
        self.close(out['size']['x'], 40)
        self.close(out['size']['z'], 20)
        j1, j3 = self.part(out, 'J1'), self.part(out, 'J3')
        self.at(j1, 16, 0)
        self.at(j3, -5.5, -2)
        self.close(j3['w'], 1.4)
        self.close(j3['d'], 3.4)
        self.assertEqual((j3['face'], j1['face']), ('top', 'bottom'))
        self.close(j3['base'], 0)
        self.close(j3['height'], 2)
        self.close(j1['base'], -4.6)
        self.close(j1['height'], -1.6)


if __name__ == '__main__':
    unittest.main()
