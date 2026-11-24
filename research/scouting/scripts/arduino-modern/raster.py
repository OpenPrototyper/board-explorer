import sys, os
import fitz  # pymupdf

# usage: raster.py out_dir dpi file.pdf:1,2,3 [file2.pdf:4]
out = sys.argv[1]
dpi = int(sys.argv[2])
os.makedirs(out, exist_ok=True)
for spec in sys.argv[3:]:
    fn, pages = spec.rsplit(":", 1)
    doc = fitz.open(fn)
    base = os.path.basename(fn)[:-4]
    for p in pages.split(","):
        n = int(p)
        pg = doc[n - 1]
        clip = None
        pix = pg.get_pixmap(dpi=dpi)
        o = os.path.join(out, f"{base}-p{n}.png")
        pix.save(o)
        print(o, pix.width, pix.height)
