"""Fetch an HTML page and write a compact text version (tables as one line per row).
Usage: python3 -I page2text.py URL OUTFILE
Prints status and length. Links are kept as [text](href)."""
import sys, urllib.request, html, re
from html.parser import HTMLParser

url, out = sys.argv[1], sys.argv[2]
req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (doc-check)"})
with urllib.request.urlopen(req, timeout=60) as r:
    status = r.status
    final = r.geturl()
    raw = r.read().decode("utf-8", "replace")


class P(HTMLParser):
    def __init__(self):
        super().__init__()
        self.out = []
        self.cell = None
        self.row = None
        self.skip = 0
        self.href = None
        self.linktext = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag in ("script", "style", "nav"):
            self.skip += 1
        if tag == "tr":
            self.row = []
        if tag in ("td", "th"):
            self.cell = []
        if tag == "a":
            self.href = a.get("href")
            self.linktext = []
        if tag in ("p", "br", "div", "li", "h1", "h2", "h3", "h4", "h5") and self.cell is None:
            self.out.append("\n")
        if tag in ("h1", "h2", "h3", "h4", "h5") and self.cell is None:
            self.out.append("#" * int(tag[1]) + " ")
        if tag == "img":
            self.w(f"[img {a.get('alt','')} {a.get('src','')}]")

    def w(self, s):
        if self.skip:
            return
        if self.cell is not None:
            self.cell.append(s)
        else:
            self.out.append(s)

    def handle_endtag(self, tag):
        if tag in ("script", "style", "nav"):
            self.skip = max(0, self.skip - 1)
        if tag == "a":
            if self.href and not self.href.startswith("#") and self.href:
                self.w(f" <{self.href}>")
            self.href = None
        if tag in ("td", "th") and self.cell is not None:
            txt = re.sub(r"\s+", " ", "".join(self.cell)).strip()
            if self.row is not None:
                self.row.append(txt)
            self.cell = None
        if tag == "tr" and self.row is not None:
            self.out.append("\n| " + " | ".join(self.row) + " |")
            self.row = None

    def handle_data(self, d):
        self.w(d)


p = P()
p.feed(raw)
txt = "".join(p.out)
txt = re.sub(r"[ \t]+", " ", txt)
txt = re.sub(r"\n\s*\n+", "\n", txt)
open(out, "w").write(txt)
print(status, final, len(txt))
