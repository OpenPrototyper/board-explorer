import sys, fitz
doc = fitz.open(sys.argv[1])
pix = doc[0].get_pixmap(dpi=200)
pix.save(sys.argv[2]); print(pix.width, pix.height)
