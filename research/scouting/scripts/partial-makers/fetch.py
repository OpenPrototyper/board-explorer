"""Usage: python3 -I fetch.py OUTDIR URL [URL ...]
Downloads each URL into OUTDIR (must be new or empty), prints status, type, size, final URL.
For PDFs also prints page count and first text if pypdf is available."""
import sys, os, urllib.request, urllib.parse, hashlib

UA = "Mozilla/5.0 (doc-check)"


def main():
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    for i, url in enumerate(sys.argv[2:]):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=60) as r:
                data = r.read()
                ct = r.headers.get("Content-Type", "")
                final = r.geturl()
                status = r.status
        except Exception as e:  # noqa
            print(f"FAIL {url} :: {e}")
            continue
        name = os.path.basename(urllib.parse.urlparse(final).path) or f"file{i}"
        name = f"{i:02d}_" + "".join(c if c.isalnum() or c in "._-" else "_" for c in name)[:120]
        p = os.path.join(out, name)
        with open(p, "wb") as f:
            f.write(data)
        print(f"OK {status} {url}\n   -> {final}\n   type={ct} size={len(data)} saved={p}")
        if data[:4] == b"%PDF":
            try:
                import pypdf, io
                rd = pypdf.PdfReader(io.BytesIO(data))
                print(f"   PDF pages={len(rd.pages)} meta={dict(rd.metadata or {})}")
                t = (rd.pages[0].extract_text() or "")[:400].replace("\n", " | ")
                print(f"   p1: {t}")
            except Exception as e:  # noqa
                print(f"   pdf-read-fail {e}")


if __name__ == "__main__":
    main()
