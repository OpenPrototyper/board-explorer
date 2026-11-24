"""Download URLs to a directory, decoding gzip transfer if present. Usage: getz.py outdir url..."""
import sys, os, gzip, urllib.request

out = sys.argv[1]
os.makedirs(out, exist_ok=True)
hdr = {"User-Agent": "Mozilla/5.0 (doc-check)", "Accept": "*/*", "Accept-Language": "en"}
for i, u in enumerate(sys.argv[2:]):
    try:
        r = urllib.request.urlopen(urllib.request.Request(u, headers=hdr), timeout=90)
        b = r.read()
        if b[:2] == b"\x1f\x8b":
            b = gzip.decompress(b)
        name = f"{i:02d}_" + u.rstrip("/").split("/")[-1][:60]
        p = os.path.join(out, name)
        open(p, "wb").write(b)
        print(r.status, len(b), b[:8], u, "->", p)
    except Exception as e:
        print("ERR", e, u)
