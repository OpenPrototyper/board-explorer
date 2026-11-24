import sys
from curl_cffi import requests

url = sys.argv[1]
out = sys.argv[2] if len(sys.argv) > 2 else None
r = requests.get(url, impersonate="chrome", timeout=90, allow_redirects=True)
print(r.status_code, str(r.url)[:200], len(r.content), r.headers.get("content-type"))
if out and r.status_code == 200:
    with open(out, "wb") as f:
        f.write(r.content)
