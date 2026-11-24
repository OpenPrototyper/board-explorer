"""List parts in an Eagle XML .sch file (name, value, deviceset/device, package-ish).

Usage: uv run python3 -I eagle_sch_parts.py <file.sch> [--all]
Without --all, skips plain resistors/capacitors/test points/frames/fiducials.
Also prints <text> items containing 'licen' or 'rev' found on sheets.
"""
import sys
import xml.etree.ElementTree as ET

path = sys.argv[1]
show_all = '--all' in sys.argv
root = ET.parse(path).getroot()
sch = root.find('./drawing/schematic')
skip_prefix = ('R', 'C', 'TP', 'FD', 'FRAME', 'U$', 'GND', 'P+', 'P-', '+', 'SUPPLY', 'RN', 'RP')
for p in sch.findall('./parts/part'):
    name = p.get('name')
    if not show_all and (name.startswith(skip_prefix) and not name.startswith(('RESET', 'RX', 'RN')) ) :
        continue
    print(f"{name} | value={p.get('value')} | lib={p.get('library')} | dev={p.get('deviceset')}{p.get('device')}")
for t in sch.iter('text'):
    s = (t.text or '')
    if any(k in s.lower() for k in ('licen', 'rev', 'copyright', 'creative')):
        print('TEXT:', s.replace('\n', ' ')[:200])
