import json, re, sys, urllib.request, os

UA = {"User-Agent": "Mozilla/5.0 (doc-check)"}
OUT = sys.argv[1]
slugs = sys.argv[2:]


def get(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.status, r.read()


for slug in slugs:
    url = f"https://docs.arduino.cc/page-data/{slug}/page-data.json"
    try:
        st, body = get(url)
    except Exception as e:
        print("==", slug, "ERR", e)
        continue
    fn = os.path.join(OUT, slug.replace("/", "_") + ".json")
    open(fn, "wb").write(body)
    txt = body.decode("utf-8", "replace")
    links = sorted(set(re.findall(r'(?:https://docs\.arduino\.cc)?/(?:static|resources)/[^"\\\s)]+', txt)))
    print("==", slug, st, len(body), "bytes")
    for l in links:
        print("   ", l)
