import sys, os, urllib.request, hashlib

UA = {"User-Agent": "Mozilla/5.0 (doc-check)"}
out = sys.argv[1]
os.makedirs(out, exist_ok=True)
skus = sys.argv[2:]
B = "https://docs.arduino.cc/resources"
for s in skus:
    for kind, suffix in (("datasheets", "datasheet"), ("schematics", "schematics"), ("pinouts", "full-pinout")):
        url = f"{B}/{kind}/{s}-{suffix}.pdf"
        fn = os.path.join(out, f"{s}-{suffix}.pdf")
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=180) as r:
                data = r.read()
            open(fn, "wb").write(data)
            print(f"{s}-{suffix}.pdf", len(data), hashlib.md5(data).hexdigest())
        except Exception as e:
            print(url, "ERR", e)
