import sys, os, urllib.request
UA = {"User-Agent": "Mozilla/5.0 (doc-check)"}
dest = sys.argv[1]
os.makedirs(dest, exist_ok=True)
for u in sys.argv[2:]:
    name = urllib.request.unquote(u.rsplit('/', 1)[1]).replace(' ', '_')
    p = os.path.join(dest, name)
    try:
        r = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=180)
        data = r.read()
        open(p, 'wb').write(data)
        print(r.status, len(data), p)
    except Exception as e:
        print('ERR', u, e)
