"""Merge an Altium mechanical PDF and its DXF into one DXF that dxf.py can read.

Usage: uv run --with ezdxf --with pymupdf python3 -I tools/positions/pdfmech.py <mech.pdf> <board.dxf>
              --out <scratch.dxf> --pdf-box <x0 y0 x1 y1> --dxf-box <x0 y0 x1 y1>
       uv run ... pdfmech.py <mech.pdf> <board.dxf> --long

Digilent's "dimensions" zips hold both files: the DXF has the board edge, every drilled hole
and nothing about parts; the PDF is a vector print of the same layer with every part's outline,
both faces on top of each other. --long prints the longest straight lines of each file (PDF in
points as the page is seen, y up; DXF in its own units), from which the two corners of the board
edge are read. The PDF is then laid on the DXF edge to edge. Prints can be stretched a little
(the Arty A7's is 0.2 % wider than tall), so each direction has its own scale. Check the result:
a header's outline (parts) must be centred on its own holes (holes).

Layers written: outline (the --dxf-box), holes (PadHoleLayer), parts (every PDF stroke). Next:
    dxf.py <scratch.dxf> --top <...> --outline-layer outline --layers holes,parts
The PDF does not say which face a part is on: a photo or the schematic must.
"""
import argparse
import sys

sys.dont_write_bytecode = True  # tools never write inside the repository

MAX_SKEW = 0.004  # a print stretched more than this means one box is not the board edge


def pdf_lines(path):
    import pymupdf
    page = pymupdf.open(path)[0]
    m, h = page.rotation_matrix, page.rect.height
    out = []
    for d in page.get_drawings():
        for i in d['items']:
            if i[0] == 'l':
                a, b = i[1] * m, i[2] * m
                out.append((a.x, h - a.y, b.x, h - b.y))
    return out


def fit(pdf_box, dxf_box):
    """Scale and shift, per direction, that lay the PDF's board edge on the DXF's."""
    sx = (dxf_box[2] - dxf_box[0]) / (pdf_box[2] - pdf_box[0])
    sy = (dxf_box[3] - dxf_box[1]) / (pdf_box[3] - pdf_box[1])
    if abs(sx / sy - 1) > MAX_SKEW:
        raise SystemExit('pdfmech.py: error: the boxes differ in shape (scale %.5f across, %.5f up): '
                         'one of them is not the board edge' % (sx, sy))
    return sx, sy, dxf_box[0] - sx * pdf_box[0], dxf_box[1] - sy * pdf_box[1]


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('pdf')
    ap.add_argument('dxf')
    ap.add_argument('--long', action='store_true')
    ap.add_argument('--out')
    ap.add_argument('--pdf-box', type=float, nargs=4)
    ap.add_argument('--dxf-box', type=float, nargs=4)
    args = ap.parse_args()
    import ezdxf
    src = ezdxf.readfile(args.dxf)
    lines = pdf_lines(args.pdf)
    if args.long:
        both = [('pdf', l) for l in lines] + [('dxf', (e.dxf.start.x, e.dxf.start.y, e.dxf.end.x, e.dxf.end.y))
                                              for e in src.modelspace() if e.dxftype() == 'LINE']
        for kind in ('pdf', 'dxf'):
            ls = sorted({tuple(round(v, 3) for v in l) for k, l in both if k == kind},
                        key=lambda l: -(abs(l[0] - l[2]) + abs(l[1] - l[3])))
            for l in ls[:16]:
                print(kind, *l)
        return
    if not (args.out and args.pdf_box and args.dxf_box):
        ap.error('--out, --pdf-box and --dxf-box are required unless --long is given')
    sx, sy, ox, oy = fit(args.pdf_box, args.dxf_box)
    doc = ezdxf.new(units=src.header.get('$INSUNITS', 4))
    msp = doc.modelspace()
    for name in ('outline', 'holes', 'parts'):
        doc.layers.add(name)
    x0, y0, x1, y1 = args.dxf_box
    msp.add_lwpolyline([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], close=True, dxfattribs={'layer': 'outline'})
    for e in src.modelspace():
        if e.dxf.layer == 'PadHoleLayer':
            if e.dxftype() == 'CIRCLE':
                msp.add_circle(e.dxf.center, e.dxf.radius, dxfattribs={'layer': 'holes'})
            elif e.dxftype() == 'LWPOLYLINE':
                msp.add_lwpolyline(list(e.get_points('xy')), close=True, dxfattribs={'layer': 'holes'})
    for a, b, c, d in lines:
        msp.add_line((a * sx + ox, b * sy + oy), (c * sx + ox, d * sy + oy), dxfattribs={'layer': 'parts'})
    doc.saveas(args.out)
    print('scale %.6f across, %.6f up, %d strokes, written to %s' % (sx, sy, len(lines), args.out))


if __name__ == '__main__':
    main()
