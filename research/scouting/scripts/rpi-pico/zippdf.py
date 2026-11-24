import sys, zipfile, io, pypdf, re
from collections import Counter
z = zipfile.ZipFile(sys.argv[1]); r = pypdf.PdfReader(io.BytesIO(z.read(sys.argv[2])))
s = '\n'.join((p.extract_text() or '') for p in r.pages)
print(len(r.pages), 'pages', len(s), 'chars')
pat=r"W25Q[0-9A-Z]+|RT615[0-9A-Z-]+|ABM8[0-9A-Z-]+|X12M[0-9]+|RP2040[A-Z0-9]*|DMG[0-9A-Z]+|MBR[0-9A-Z]+|PMEG[0-9A-Z]+|SRN[0-9A-Z-]+|QSME[0-9A-Z-]+|TP-1221[A-Z0-9-]+|690-005[0-9-]+|RPI-PICO[0-9A-Z-]*"
print(Counter(re.findall(pat, s)).most_common())
print(set(re.findall(r'(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday), \w+ \d+, \d{4}', s)))
i = s.find('Rev'); print(s[max(0,i-200):i+100])
