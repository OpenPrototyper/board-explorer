"""Print a text member of an archive (via libarchive). Usage: catarc.py archive member_substring [maxbytes]"""
import sys
import libarchive

lim = int(sys.argv[3]) if len(sys.argv) > 3 else 4000
with libarchive.file_reader(sys.argv[1]) as a:
    for e in a:
        if sys.argv[2] in e.pathname:
            data = b"".join(e.get_blocks())
            print("==", e.pathname, len(data))
            print(data[:lim].decode("latin-1"))
