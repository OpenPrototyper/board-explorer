"""List entries (name, size) of any archive libarchive can read. Usage: listarc.py archive"""
import sys
import libarchive

with libarchive.file_reader(sys.argv[1]) as a:
    for e in a:
        print(e.pathname, e.size)
