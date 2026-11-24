# Usage: python3 -I mdsections.py <file.md> <regex for heading> [maxlines]
import sys, re
lines = open(sys.argv[1], encoding='utf-8', errors='replace').read().splitlines()
pat = re.compile(sys.argv[2], re.I)
mx = int(sys.argv[3]) if len(sys.argv) > 3 else 40
i = 0
while i < len(lines):
    l = lines[i]
    if l.startswith('#') and pat.search(l):
        lvl = len(l) - len(l.lstrip('#'))
        print('>>', l)
        j = i + 1; n = 0
        while j < len(lines) and n < mx:
            m = lines[j]
            if m.startswith('#') and (len(m) - len(m.lstrip('#'))) <= lvl: break
            if m.strip() and not m.strip().startswith('!['): print('  ', m[:220]); n += 1
            j += 1
        i = j
    else:
        i += 1
