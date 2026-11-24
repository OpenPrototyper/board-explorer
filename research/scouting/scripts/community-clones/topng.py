"""Convert images (avif/jpg/...) to PNG, optionally downscaled to max width. Usage: topng.py maxw in out [crop x0 y0 x1 y1 fractions]"""
import sys
from PIL import Image

maxw = int(sys.argv[1])
im = Image.open(sys.argv[2])
print("source size", im.size, im.format)
if len(sys.argv) > 4:
    fx0, fy0, fx1, fy1 = map(float, sys.argv[4:8])
    w, h = im.size
    im = im.crop((int(fx0 * w), int(fy0 * h), int(fx1 * w), int(fy1 * h)))
if im.width > maxw:
    im = im.resize((maxw, int(im.height * maxw / im.width)))
im.convert("RGB").save(sys.argv[3])
print("saved", sys.argv[3], im.size)
