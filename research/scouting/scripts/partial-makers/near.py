"""Usage: python3 -I near.py PDF WORD RADIUS_PT OUTPNG
Finds WORD on page 1, prints words within RADIUS, renders a crop around it to OUTPNG."""
import sys, fitz

pdf, word, rad, out = sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4]
d = fitz.open(pdf)
p = d[0]
ws = p.get_text("words")
hits = [w for w in ws if word.lower() in w[4].lower()]
print("hits", [(round(w[0]), round(w[1]), w[4]) for w in hits][:10])
if hits:
    h = hits[0]
    cx, cy = (h[0] + h[2]) / 2, (h[1] + h[3]) / 2
    near = [w for w in ws if abs((w[0] + w[2]) / 2 - cx) < rad and abs((w[1] + w[3]) / 2 - cy) < rad]
    near.sort(key=lambda w: (round(w[1] / 3), w[0]))
    print(" ".join(w[4] for w in near if not w[4].startswith(("PI", "CO"))))
    clip = fitz.Rect(cx - rad, cy - rad, cx + rad, cy + rad)
    pix = p.get_pixmap(matrix=fitz.Matrix(6, 6), clip=clip)
    pix.save(out)
    print(out, pix.width, pix.height)
