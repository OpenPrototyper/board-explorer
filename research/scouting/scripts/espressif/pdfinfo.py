"""PDF info + text + optional render.
Usage: uv run --with pymupdf python3 -I pdfinfo.py FILE OUTDIR [render_pages e.g. 1,2] [zoom] [maxchars]
Prints page count, metadata, page sizes (mm), text per page (truncated), renders pages to PNG in OUTDIR."""
import sys, os
import fitz

f, outdir = sys.argv[1], sys.argv[2]
pages = [int(x) for x in sys.argv[3].split(",")] if len(sys.argv) > 3 and sys.argv[3] else []
zoom = float(sys.argv[4]) if len(sys.argv) > 4 else 2.0
maxc = int(sys.argv[5]) if len(sys.argv) > 5 else 3000
doc = fitz.open(f)
print("pages", doc.page_count, "meta", {k: v for k, v in doc.metadata.items() if v})
os.makedirs(outdir, exist_ok=True)
for i, p in enumerate(doc, 1):
    r = p.rect
    t = p.get_text()
    print(f"--- page {i} size {r.width*25.4/72:.0f}x{r.height*25.4/72:.0f} mm, chars {len(t)}")
    print(t[:maxc])
    if i in pages:
        pix = p.get_pixmap(matrix=fitz.Matrix(zoom, zoom))
        out = os.path.join(outdir, f"p{i}.png")
        pix.save(out)
        print("rendered", out, pix.width, pix.height)
