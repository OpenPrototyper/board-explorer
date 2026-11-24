"""Outline, holes and part boxes from a DXF drawing, in site coordinates.

Usage: uv run --with ezdxf python3 -I tools/positions/dxf.py <file.dxf> --list-layers
       uv run --with ezdxf python3 -I tools/positions/dxf.py <file.dxf> --top <left|right|up|down>
              [--outline-layer <name>] [--layers <a,b,...>] [--face top|bottom]

--list-layers prints every layer with its entity count. Otherwise the outline comes from
--outline-layer (default: the first layer whose name contains "outline" or "edge", any case);
circles on that layer become holes. Every closed polyline, circle, block insert and filled
quad (SOLID) on the --layers becomes a part named <layer>#<n> with its bounding box; so does
every closed shape made of separate strokes joined end to end (numbered after the others).
Shapes under 0.3 mm are the round ends of thick lines and are left out. A part is on the
bottom when its layer's name contains "bot" (any case), otherwise on top; --face sets every
part's face instead. Units follow $INSUNITS (unitless drawings are read as millimetres, with
a warning).
"""
import os
import sys

sys.dont_write_bytecode = True  # tools never write inside the repository
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import frame  # noqa: E402

MIN_PART = 0.3  # mm: smaller closed shapes are the round ends of thick lines, not parts
# $INSUNITS -> millimetres per unit (DXF reference: 1 inch, 2 foot, 3 mile, 4 mm, 5 cm, 6 m, 7 km,
# 8 microinch, 9 mil, 10 yard, 11 angstrom, 12 nanometre, 13 micron, 14 decimetre, 15 decametre,
# 16 hectometre). 0 is unitless; larger codes are astronomical.
INSUNITS = {1: 25.4, 2: 304.8, 3: 1609344.0, 4: 1.0, 5: 10.0, 6: 1000.0, 7: 1e6, 8: 25.4e-6, 9: 0.0254,
            10: 914.4, 11: 1e-7, 12: 1e-6, 13: 1e-3, 14: 100.0, 15: 1e4, 16: 1e5}


def need_ezdxf():
    try:
        import ezdxf
        from ezdxf import bbox
    except ImportError:
        raise SystemExit('dxf.py: error: needs ezdxf; run it as '
                         'uv run --with ezdxf python3 -I tools/positions/dxf.py ...')
    return ezdxf, bbox


def layers_in(msp):
    order, counts = [], {}
    for e in msp:
        name = e.dxf.layer
        if name not in counts:
            order.append(name)
            counts[name] = 0
        counts[name] += 1
    return order, counts


def entity_polylines(e, scale):
    """Outline pieces of one entity, in millimetres: arcs, bulges and splines flattened to
    within 0.01 mm."""
    from ezdxf import path as dxfpath
    if e.dxftype() == 'LINE':
        return [[(e.dxf.start.x * scale, e.dxf.start.y * scale), (e.dxf.end.x * scale, e.dxf.end.y * scale)]]
    try:
        pts = [(v.x * scale, v.y * scale) for v in dxfpath.make_path(e).flattening(0.01 / scale)]
    except (TypeError, ValueError, AttributeError):  # text, points and other things with no path
        return []
    return [pts] if len(pts) >= 2 else []


def main():
    ap = frame.arg_parser(__doc__.split('\n')[0], top_required=False)
    ap.add_argument('--list-layers', action='store_true')
    ap.add_argument('--outline-layer')
    ap.add_argument('--layers', default='')
    ap.add_argument('--face', choices=('top', 'bottom'),
                    help='face of every part (default: bottom for layers whose name contains "bot")')
    args = ap.parse_args()
    ezdxf, bbox = need_ezdxf()
    warnings = []
    doc = ezdxf.readfile(args.file)
    msp = doc.modelspace()
    order, counts = layers_in(msp)
    if args.list_layers:
        frame.emit({'layers': [{'name': n, 'count': counts[n]} for n in order]})
        return
    if not args.top:
        ap.error('--top is required unless --list-layers is given')

    units = doc.header.get('$INSUNITS', 0)
    scale = INSUNITS.get(units)
    if scale is None:
        scale = 1.0
        warnings.append('drawing has no length unit ($INSUNITS %s); read as millimetres' % units)

    outline_layer = args.outline_layer
    if outline_layer is None:
        outline_layer = next((n for n in order if 'outline' in n.lower() or 'edge' in n.lower()), None)
        if outline_layer is None:
            raise ValueError('no layer name contains "outline" or "edge"; pass --outline-layer '
                             '(layers: %s)' % ', '.join(order))
    if outline_layer not in counts:
        raise ValueError('layer %r has no entities (layers: %s)' % (outline_layer, ', '.join(order)))

    polylines, circles = [], []
    for e in (e for e in msp if e.dxf.layer == outline_layer):
        if e.dxftype() == 'CIRCLE':
            circles.append((e.dxf.center.x * scale, e.dxf.center.y * scale, e.dxf.radius * scale))
        else:
            polylines += entity_polylines(e, scale)
    circles.sort(key=lambda c: -c[2])
    if circles and not polylines:
        polylines.append(frame.circle(*circles.pop(0)))
    if not polylines:
        raise ValueError('nothing on layer %r forms an outline' % outline_layer)
    outline, bb = frame.outline_from(polylines, warnings)
    fr = frame.Frame(args.top, bb)
    holes = [fr.hole(x, y, 2 * r) for x, y, r in circles]

    parts = []
    for layer in [l.strip() for l in args.layers.split(',') if l.strip()]:
        if layer not in counts:
            warnings.append('layer %r has no entities' % layer)
            continue
        face = args.face or ('bottom' if 'bot' in layer.lower() else 'top')
        found, pieces, specks = [], [], 0
        for e in (e for e in msp if e.dxf.layer == layer):
            t = e.dxftype()
            closed = t in ('CIRCLE', 'INSERT', 'SOLID', 'TRACE') or (
                t in ('LWPOLYLINE', 'POLYLINE') and (getattr(e, 'is_closed', False) or _ends_meet(e)))
            if not closed:
                pieces += entity_polylines(e, scale)  # lines drawn one stroke at a time
                continue
            ext = bbox.extents([e], fast=False)
            if ext.has_data:
                box = (ext.extmin.x * scale, ext.extmin.y * scale, ext.extmax.x * scale, ext.extmax.y * scale)
                found.append((box, {'block': e.dxf.name} if t == 'INSERT' else {}))
        loops, _ = frame.chain(pieces)
        found += [(frame.bbox_of(loop), {}) for loop in loops]
        n = 0
        for box, extra in found:
            if box[2] - box[0] < MIN_PART and box[3] - box[1] < MIN_PART:
                specks += 1
                continue
            n += 1
            parts.append(fr.part('%s#%d' % (layer, n), None, None, face, box=box, **extra))
        if loops:
            warnings.append('layer %r: %d parts are separate strokes joined end to end (numbered after the '
                            'closed shapes)' % (layer, len(loops)))
        if specks:
            warnings.append('layer %r: %d closed shapes under %.1f mm (line ends drawn as dots) left out'
                            % (layer, specks, MIN_PART))
    if not args.layers:
        warnings.append('no --layers given, so no parts; see --list-layers')
    frame.emit(frame.result(fr, outline, holes, parts, [], warnings))


def _ends_meet(e):
    pts = list(e.get_points('xy')) if e.dxftype() == 'LWPOLYLINE' else [v.dxf.location for v in e.vertices]
    if len(pts) < 3:
        return False
    a, b = pts[0], pts[-1]
    return abs(a[0] - b[0]) < 1e-6 and abs(a[1] - b[1]) < 1e-6


if __name__ == '__main__':
    frame.run(main)
