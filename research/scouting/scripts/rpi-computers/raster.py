import sys, os
import fitz

# usage: raster.py <pdf> <outdir> <page1based> [zoom] [clip x0,y0,x1,y1 as fractions]
pdf, out, page = sys.argv[1], sys.argv[2], int(sys.argv[3])
zoom = float(sys.argv[4]) if len(sys.argv) > 4 else 2.0
os.makedirs(out, exist_ok=True)
doc = fitz.open(pdf)
p = doc[page - 1]
clip = None
if len(sys.argv) > 5:
    fx0, fy0, fx1, fy1 = [float(v) for v in sys.argv[5].split(',')]
    r = p.rect
    clip = fitz.Rect(r.x0 + fx0 * r.width, r.y0 + fy0 * r.height, r.x0 + fx1 * r.width, r.y0 + fy1 * r.height)
pix = p.get_pixmap(matrix=fitz.Matrix(zoom, zoom), clip=clip)
name = os.path.basename(pdf).rsplit('.', 1)[0] + f'_p{page}' + ('_clip' if clip else '') + '.png'
pix.save(os.path.join(out, name))
print(os.path.join(out, name), pix.width, pix.height, 'pagesize', p.rect)
