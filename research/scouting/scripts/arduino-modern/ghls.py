import sys, json, urllib.request

UA = {"User-Agent": "Mozilla/5.0 (doc-check)", "Accept": "application/vnd.github+json"}
for spec in sys.argv[1:]:
    repo, path = spec.split(":", 1)
    url = f"https://api.github.com/repos/{repo}/contents/{path}"
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
            d = json.load(r)
        if isinstance(d, list):
            print("==", repo, path, "->", [x["name"] for x in d])
        else:
            print("==", repo, path, "file", d.get("size"))
    except Exception as e:
        print("==", repo, path, "ERR", e)
