"""Decode a KiCad InteractiveHtmlBom page and print metadata, board bbox and footprints.

Usage: ibom.py FILE.html [REGEX_ref]
"""
import json
import re
import sys

KEY = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/="


def lz_decompress_b64(inp):
    if not inp:
        return ""
    rev = {c: i for i, c in enumerate(KEY)}
    get_next = lambda idx: rev[inp[idx]]  # noqa: E731
    return _decompress(len(inp), 32, get_next)


def _decompress(length, reset_value, get_next):
    dictionary = {0: 0, 1: 1, 2: 2}
    enlarge_in, dict_size, num_bits = 4, 4, 3
    result = []
    data_val, data_pos, data_index = get_next(0), reset_value, 1

    def read(nbits):
        nonlocal data_val, data_pos, data_index
        bits, power, maxpower = 0, 1, 1 << nbits
        while power != maxpower:
            resb = data_val & data_pos
            data_pos >>= 1
            if data_pos == 0:
                data_pos = reset_value
                data_val = get_next(data_index) if data_index < length else 0
                data_index += 1
            bits |= (1 if resb > 0 else 0) * power
            power <<= 1
        return bits

    nxt = read(2)
    if nxt == 0:
        c = chr(read(8))
    elif nxt == 1:
        c = chr(read(16))
    else:
        return ""
    dictionary[3] = c
    w = c
    result.append(c)
    while True:
        if data_index > length:
            return ""
        c = read(num_bits)
        if c == 0:
            dictionary[dict_size] = chr(read(8))
            dict_size += 1
            c = dict_size - 1
            enlarge_in -= 1
        elif c == 1:
            dictionary[dict_size] = chr(read(16))
            dict_size += 1
            c = dict_size - 1
            enlarge_in -= 1
        elif c == 2:
            return "".join(result)
        if enlarge_in == 0:
            enlarge_in = 1 << num_bits
            num_bits += 1
        if c in dictionary:
            entry = dictionary[c]
        elif c == dict_size:
            entry = w + w[0]
        else:
            return None
        result.append(entry)
        dictionary[dict_size] = w + entry[0]
        dict_size += 1
        enlarge_in -= 1
        w = entry
        if enlarge_in == 0:
            enlarge_in = 1 << num_bits
            num_bits += 1


src = open(sys.argv[1], encoding="utf-8", errors="replace").read()
rx = re.compile(sys.argv[2], re.I) if len(sys.argv) > 2 else None
m = re.search(r'LZString\.decompressFromBase64\("([^"]+)"\)', src)
if m:
    data = json.loads(lz_decompress_b64(m.group(1)))
else:
    m = re.search(r"var pcbdata = (\{.*?\});\s*\n", src, re.S)
    data = json.loads(m.group(1))
print("metadata", data.get("metadata"))
bb = data["edges_bbox"]
cx, cy = (bb["minx"] + bb["maxx"]) / 2, (bb["miny"] + bb["maxy"]) / 2
print(f"edges_bbox {bb}  size {bb['maxx'] - bb['minx']:.3f} x {bb['maxy'] - bb['miny']:.3f}  centre ({cx:.3f},{cy:.3f})")
refs = {}
for grp in ("bom",):
    pass
# map footprint index -> (ref, value) via bom 'both' list if present
names = {}
bom = data.get("bom", {})
fields = bom.get("fields", {})
for row in bom.get("both", []):
    for ref, idx in row:
        f = fields.get(str(idx)) if isinstance(fields, dict) else None
        names[idx] = (ref, f[0] if f else "")
for i, fp in enumerate(data["footprints"]):
    ref, val = names.get(i, (fp.get("ref", "?"), ""))
    if rx and not rx.search(ref):
        continue
    b = fp["bbox"]
    pos = b["pos"]
    rel = b.get("relpos", [0, 0])
    size = b.get("size", [0, 0])
    print(f"{ref:8} {val[:24]:24} layer={fp['layer']} pos=({pos[0]:.3f},{pos[1]:.3f}) rel=({pos[0] - cx:.3f},{pos[1] - cy:.3f}) "
          f"angle={b.get('angle')} bbox_size=({size[0]:.2f},{size[1]:.2f}) pads={len(fp.get('pads', []))}")
