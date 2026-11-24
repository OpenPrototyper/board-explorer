"""Check URLs: print status, final URL, content-type, size. Optionally save body.
Usage: python3 -I check.py [--save DIR] url1 url2 ...
"""
import sys, os, urllib.request, urllib.error, ssl, hashlib

UA = "Mozilla/5.0 (doc-check)"
args = sys.argv[1:]
save = None
if args and args[0] == "--save":
    save = args[1]
    args = args[2:]
    os.makedirs(save, exist_ok=True)

for i, url in enumerate(args):
    try:
        req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/pdf,text/html;q=0.9,*/*;q=0.8", "Accept-Language": "en"})
        with urllib.request.urlopen(req, timeout=40) as r:
            body = r.read()
            ct = r.headers.get("Content-Type", "")
            print(f"{r.status} | {len(body)} B | {ct} | {url} -> {r.geturl()}")
            if save:
                name = url.rstrip("/").split("/")[-1].split("?")[0] or "index"
                p = os.path.join(save, f"{i:02d}_{name}")
                with open(p, "wb") as f:
                    f.write(body)
                print(f"   saved {p}")
    except urllib.error.HTTPError as e:
        print(f"HTTP {e.code} | {url}")
    except Exception as e:
        print(f"ERR {type(e).__name__}: {e} | {url}")
