import sys
import httpx

url = sys.argv[1]
out = sys.argv[2] if len(sys.argv) > 2 else None
headers = {
    "User-Agent": "Mozilla/5.0 (X11; Linux x86_64; rv:128.0) Gecko/20100101 Firefox/128.0",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,application/pdf,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.5",
    "Accept-Encoding": "gzip, deflate, br",
}
with httpx.Client(http2=True, headers=headers, follow_redirects=True, timeout=60) as c:
    r = c.get(url)
    print(r.status_code, r.http_version, str(r.url)[:200], len(r.content), r.headers.get("content-type"))
    if out:
        with open(out, "wb") as f:
            f.write(r.content)
