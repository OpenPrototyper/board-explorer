import sys, os, urllib.request

UA = {"User-Agent": "Mozilla/5.0 (doc-check)"}
out = sys.argv[1]
os.makedirs(out, exist_ok=True)
for url in sys.argv[2:]:
    name = url.replace("https://raw.githubusercontent.com/", "").replace("/", "__")
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
            data = r.read()
        open(os.path.join(out, name), "wb").write(data)
        print("OK", r.status, len(data), url)
    except Exception as e:
        print("ERR", e, url)
