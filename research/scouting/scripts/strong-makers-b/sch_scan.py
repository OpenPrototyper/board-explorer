
import re,sys
from pypdf import PdfReader
r=PdfReader(sys.argv[1])
print("pages",len(r.pages), r.metadata)
for i,p in enumerate(r.pages):
    t=p.extract_text() or ""
    toks=[x for x in t.split() if not re.match(r'^(PI|CO|NL)[A-Z0-9_]+$',x)]
    s=" ".join(toks)
    for m in re.finditer(r'.{0,120}(Copyright|Rev|Basys|Title|Sheet|Date|Doc|LICEN|license).{0,160}',s,re.I):
        print(f"p{i+1}: ...{m.group(0)}...")
        break
    parts=set(re.findall(r'\b(XC7A35T[-A-Z0-9]*|FT2232[A-Z]*|PIC24[A-Z0-9]*|LTC\d+[A-Z]*|N25Q\w*|S25FL\w*|MX25\w*|ASEM\w*|DSC\w*|SG\w{4,}|TPS\w+|IP4220\w*|SN74\w+)\b',s))
    if parts: print(f"p{i+1} parts:",sorted(parts))
