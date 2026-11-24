import sys, urllib.request, json
UA = {"User-Agent": "Mozilla/5.0 (doc-check)"}
out = []
for u in sys.argv[1:]:
    try:
        req = urllib.request.Request(u, headers=UA)
        r = urllib.request.urlopen(req, timeout=60)
        b = r.read(2048)
        cl = r.headers.get('Content-Length')
        ct = r.headers.get('Content-Type')
        cd = r.headers.get('Content-Disposition')
        out.append(f"{r.status} {u} -> {r.geturl()} | {ct} | len={cl} | {cd}")
    except Exception as e:
        out.append(f"ERR {u} {e}")
print("\n".join(out))
