import sys, os, urllib.request, zipfile

UA = {"User-Agent": "Mozilla/5.0 (doc-check)"}
out = sys.argv[1]
os.makedirs(out, exist_ok=True)
for url in sys.argv[2:]:
    name = url.rstrip("/").split("/")[-1]
    fn = os.path.join(out, name)
    try:
        req = urllib.request.Request(url, headers=UA)
        with urllib.request.urlopen(req, timeout=180) as r:
            data = r.read()
            st = r.status
        open(fn, "wb").write(data)
    except Exception as e:
        print("==", url, "ERR", e)
        continue
    print("==", name, st, len(data), "bytes")
    if name.endswith(".zip"):
        try:
            z = zipfile.ZipFile(fn)
            for i in z.infolist():
                print("    ", i.filename, i.file_size, i.date_time[:3])
        except Exception as e:
            print("    not a zip:", e)
