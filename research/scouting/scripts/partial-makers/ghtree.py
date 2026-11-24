"""Usage: python3 -I ghtree.py URL [URL ...]
URL is a github.com tree page (https://github.com/o/r or .../tree/ref/path).
Prints the directory listing parsed from the page's embedded JSON, plus licence hint."""
import sys, re, json, urllib.request, html

UA = "Mozilla/5.0 (doc-check)"


def fetch(u):
    r = urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": UA}), timeout=60)
    return r.geturl(), r.read().decode("utf8", "replace")


for u in sys.argv[1:]:
    try:
        final, t = fetch(u)
    except Exception as e:  # noqa
        print("FAIL", u, e)
        continue
    print("==", u, "->", final)
    items = []
    for m in re.finditer(r'<script type="application/json" data-target="react-app.embeddedData">(.*?)</script>', t, re.S):
        try:
            d = json.loads(m.group(1))
        except Exception:
            continue
        p = d.get("payload", {})
        tree = p.get("tree") or {}
        for it in tree.get("items", []):
            items.append((it.get("contentType"), it.get("path")))
        ref = (p.get("refInfo") or {}).get("name")
        if ref:
            print("   ref:", ref)
    if not items:
        # fallback: older markup
        for m in re.finditer(r'"path":"([^"]+)","contentType":"(file|directory)"', t):
            items.append((m.group(2), m.group(1)))
    seen = set()
    for ct, p in items:
        if (ct, p) in seen:
            continue
        seen.add((ct, p))
        print("  ", "D" if ct == "directory" else "F", p)
    lic = re.findall(r'(MIT license|Apache-2\.0 license|GPL-3\.0 license|LGPL-2\.1 license|CC-BY-SA-4\.0 license|Unknown, [^<"]* licenses? found|BSD-3-Clause license|GPL-2\.0 license|CC0-1\.0 license|View license)', t)
    if lic:
        print("   licence-hint:", sorted(set(lic)))
