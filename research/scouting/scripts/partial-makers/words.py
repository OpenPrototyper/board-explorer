"""Usage: python3 -I words.py PDF  -> prints all words (pymupdf) joined, for grepping part numbers"""
import sys, fitz
d=fitz.open(sys.argv[1])
for i,p in enumerate(d):
    ws=p.get_text("words")
    print(f"--- page {i+1} words={len(ws)}")
    print(" ".join(w[4] for w in ws))
