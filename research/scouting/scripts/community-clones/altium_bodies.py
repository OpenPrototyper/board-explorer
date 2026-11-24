"""Print Altium ComponentBodies6 height info and board layer stack thickness keys. Usage: altium_bodies.py file.PcbDoc"""
import sys, re
import olefile

ole = olefile.OleFileIO(sys.argv[1])
data = ole.openstream("ComponentBodies6/Data").read()
txt = data.decode("latin-1", "replace")
recs = re.findall(r"V7_LAYER=[^\x00]*?(?:MODEL\.CHECKSUM|$)", txt)
found = 0
for m in re.finditer(r"OVERALLHEIGHT=([^|]+)\|.*?STANDOFFHEIGHT=([^|]+)", txt):
    found += 1
for m in re.finditer(r"MODELID=([^|]+)", txt):
    pass
heights = re.findall(r"OVERALLHEIGHT=([^|]+)", txt)
names = re.findall(r"MODEL\.NAME=([^|]+)", txt)
ids = re.findall(r"IDENTIFIER=([^|]+)", txt)
print("bodies with OVERALLHEIGHT:", len(heights))
print("heights sample:", heights[:40])
print("model names:", names[:40])
b = ole.openstream("Board6/Data").read().decode("latin-1", "replace")
for k in ("LAYER1DIELHEIGHT", "LAYER2DIELHEIGHT", "V9_STACK_LAYER0_DIELHEIGHT", "V9_STACK_LAYER1_DIELHEIGHT", "BOARDTHICKNESS"):
    m = re.search(k + r"=([^|]+)", b)
    if m:
        print(k, m.group(1))
print([m.group(0)[:60] for m in re.finditer(r"DIELHEIGHT=[^|]+", b)][:10])
