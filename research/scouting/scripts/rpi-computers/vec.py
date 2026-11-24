import sys
import pymupdf

# usage: vec.py <pdf> : report vector path count and the largest path bboxes in mm (1 pt = 25.4/72 mm)
pdf = sys.argv[1]
doc = pymupdf.open(pdf)
p = doc[0]
dr = p.get_drawings()
k = 25.4 / 72
print('page mm', round(p.rect.width * k, 1), round(p.rect.height * k, 1), 'paths', len(dr))
boxes = sorted(dr, key=lambda d: -(d['rect'].width * d['rect'].height))
for d in boxes[:12]:
    r = d['rect']
    print('bbox mm x0=%.2f y0=%.2f w=%.2f h=%.2f items=%d color=%s' % (r.x0 * k, r.y0 * k, r.width * k, r.height * k, len(d['items']), d.get('color')))
# circles: items with 'c' curves forming small closed shapes
small = [d['rect'] for d in dr if 2 / k < d['rect'].width < 8 / k and abs(d['rect'].width - d['rect'].height) < 0.2 / k]
print('near-square small paths (holes/pads candidates):', len(small))
for r in sorted(small, key=lambda r: -r.width)[:10]:
    print('  c=(%.2f,%.2f) d=%.2f' % ((r.x0 + r.x1) / 2 * k, (r.y0 + r.y1) / 2 * k, r.width * k))
