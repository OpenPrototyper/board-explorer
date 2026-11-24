"""Download URLs, each into its own new empty directory.
Usage: python3 -I dl.py BASE_DOWNLOAD_DIR START_INDEX URL [URL ...]
Prints: index, HTTP status, final URL, content-type, bytes, saved path."""
import sys, os, urllib.request, urllib.error

base, start, urls = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
for i, url in enumerate(urls, start):
    d = os.path.join(base, str(i))
    os.makedirs(d, exist_ok=False)
    name = url.rstrip("/").split("/")[-1].split("?")[0] or "file"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (doc-check)"})
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            data = r.read()
            p = os.path.join(d, name)
            open(p, "wb").write(data)
            print(i, r.status, r.geturl(), r.headers.get("Content-Type"), len(data), p)
    except urllib.error.HTTPError as e:
        print(i, "HTTP", e.code, url)
    except Exception as e:
        print(i, "ERR", type(e).__name__, e, url)
