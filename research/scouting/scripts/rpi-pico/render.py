import sys, os
import pymupdf
pdf, out_dir, pages, dpi = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]) if len(sys.argv) > 4 else 110
os.makedirs(out_dir, exist_ok=True)
doc = pymupdf.open(pdf)
base = os.path.basename(pdf)[:-4]
for p in [int(x) for x in pages.split(',')]:
    page = doc[p - 1]
    imgs = page.get_images(full=True)
    info = [(i[0], i[2], i[3]) for i in imgs]
    pix = page.get_pixmap(dpi=dpi)
    path = os.path.join(out_dir, f"{base}-p{p}.png")
    pix.save(path)
    print(path, 'images:', info, 'drawings:', len(page.get_drawings()))
