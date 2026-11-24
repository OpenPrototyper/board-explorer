"""Print text of given pages. Usage: pdf_pages.py <pdf> <first> <last> [maxchars]"""
import sys
from pypdf import PdfReader
r = PdfReader(sys.argv[1]); a, b = int(sys.argv[2]), int(sys.argv[3])
mx = int(sys.argv[4]) if len(sys.argv) > 4 else 100000
for i in range(a, b + 1):
    print(f'=== p{i}'); print((r.pages[i-1].extract_text() or '')[:mx])
