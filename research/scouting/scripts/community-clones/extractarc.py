"""Extract named non-executable members (pdf/txt/brd etc.) of an archive into an output dir.
Usage: extractarc.py archive outdir member_substring [member_substring ...]"""
import sys, os
import libarchive

arc, out = sys.argv[1], sys.argv[2]
subs = sys.argv[3:]
os.makedirs(out, exist_ok=True)
with libarchive.file_reader(arc) as a:
    for e in a:
        name = e.pathname
        if any(s in name for s in subs) and not name.lower().endswith((".exe", ".bat", ".dll", ".sh", ".cmd")):
            data = b"".join(e.get_blocks())
            p = os.path.join(out, os.path.basename(name).replace(" ", "_"))
            with open(p, "wb") as f:
                f.write(data)
            print("extracted", p, len(data))
