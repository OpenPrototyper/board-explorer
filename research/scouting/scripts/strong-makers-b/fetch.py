"""Small fetch helper for source scouting.

Usage:
  fetch.py check URL [URL ...]            -> status, final url, type, size
  fetch.py tree OWNER/REPO [REGEX]        -> recursive file list of default branch (GitHub API)
  fetch.py repo OWNER/REPO                -> licence, default branch, pushed_at
  fetch.py get URL OUTDIR                 -> download into OUTDIR (must be new or empty)
  fetch.py text URL [REGEX] [CONTEXT]     -> print text, or only lines matching REGEX
"""
import json
import os
import re
import sys
import urllib.request
import urllib.error

UA = {"User-Agent": "Mozilla/5.0 (doc-check)"}


def req(url, method="GET"):
    r = urllib.request.Request(url, headers=UA, method=method)
    return urllib.request.urlopen(r, timeout=60)


def check(urls):
    for u in urls:
        try:
            with req(u) as resp:
                data = resp.read(2_000_000)
                print(f"{resp.status} {u}\n    final={resp.geturl()} type={resp.headers.get('Content-Type')} "
                      f"len={resp.headers.get('Content-Length')} read={len(data)}")
        except urllib.error.HTTPError as e:
            print(f"{e.code} {u}")
        except Exception as e:  # noqa
            print(f"ERR {u} {e}")


def api(path):
    with req("https://api.github.com/" + path) as resp:
        return json.loads(resp.read())


def tree(repo, rx=None):
    info = api(f"repos/{repo}")
    br = info["default_branch"]
    t = api(f"repos/{repo}/git/trees/{br}?recursive=1")
    print(f"branch={br} truncated={t.get('truncated')}")
    for e in t["tree"]:
        if e["type"] != "blob":
            continue
        if rx and not re.search(rx, e["path"], re.I):
            continue
        print(f"{e.get('size', 0):>10} {e['path']}")


def repo(r):
    info = api(f"repos/{r}")
    lic = info.get("license") or {}
    print(f"{r}: branch={info['default_branch']} pushed={info['pushed_at']} "
          f"licence={lic.get('spdx_id')} ({lic.get('name')}) desc={info.get('description')}")


def get(url, outdir):
    os.makedirs(outdir, exist_ok=True)
    if os.listdir(outdir):
        sys.exit(f"outdir not empty: {outdir}")
    name = url.rstrip("/").split("/")[-1].split("?")[0]
    name = urllib.request.unquote(name) or "download.bin"
    path = os.path.join(outdir, name)
    with req(url) as resp, open(path, "wb") as f:
        n = 0
        while True:
            b = resp.read(1 << 16)
            if not b:
                break
            f.write(b)
            n += len(b)
        print(f"{resp.status} saved {path} bytes={n} type={resp.headers.get('Content-Type')}")


def text(url, rx=None, ctx=0):
    with req(url) as resp:
        s = resp.read().decode("utf-8", "replace")
    print(f"status={resp.status} final={resp.geturl()} chars={len(s)}")
    lines = s.splitlines()
    if not rx:
        print(s)
        return
    ctx = int(ctx)
    for i, line in enumerate(lines):
        if re.search(rx, line, re.I):
            lo, hi = max(0, i - ctx), min(len(lines), i + ctx + 1)
            for j in range(lo, hi):
                print(f"{j + 1:5}: {lines[j]}")
            if ctx:
                print("   --")


if __name__ == "__main__":
    cmd, *a = sys.argv[1:]
    {"check": lambda: check(a), "tree": lambda: tree(*a), "repo": lambda: repo(*a),
     "get": lambda: get(*a), "text": lambda: text(*a)}[cmd]()
