import sys, urllib.request, urllib.error

UA = {"User-Agent": "Mozilla/5.0 (doc-check)"}


def check(url):
    req = urllib.request.Request(url, headers=dict(UA, Range="bytes=0-2047"))
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            body = r.read(2048)
            ct = r.headers.get("Content-Type", "")
            cr = r.headers.get("Content-Range", "") or r.headers.get("Content-Length", "")
            lm = r.headers.get("Last-Modified", "")
            head = body[:8]
            return f"{r.status} {ct} {cr} lm={lm} head={head!r} final={r.url if r.url != url else ''}"
    except urllib.error.HTTPError as e:
        return f"HTTP {e.code}"
    except Exception as e:
        return f"ERR {e}"


for u in sys.argv[1:]:
    print(u, "->", check(u))
