# Position tools

Each tool reads one kind of maker's file and prints part positions in the site's coordinates
(`docs/recipes/README.md`, sections 2 and 6). Nobody converts axes by hand: every tool sends
its numbers through `frame.py`, and `--top` is the only choice you make.

Tools read the file given by path, print one JSON object to standard output and nothing else,
and never write anything. Errors go to standard error with a non-zero exit status. The
standard library is enough for every tool except `dxf.py` (`ezdxf`), `pdfmech.py` (`ezdxf` and
`pymupdf`), `step.py` (`OCP`) and `altium.py` (`olefile`), which are run through `uv run --with ...` as shown below.

## The one conversion

The maker's view is the board as their file shows it from the top, u to the right and v up,
measured from the centre of the outline's bounding box. `--top` names the edge of that view
that becomes the top of the flat drawing (the `-x` end):

| `--top` | x | z |
|---|---|---|
| `up` | -v | -u |
| `left` | u | -v |
| `down` | v | u |
| `right` | -u | v |

KiCad and iBOM files have y pointing down; their tools negate it first. All four choices are
the same picture turned by quarter turns, so a wrong `--top` turns the board, it never mirrors
it. Pick the edge that is at the top of the maker's own pinout picture (otherwise the USB or
power end), as seen on screen.

**Mirror check, every time.** After the first render, pin 1 of each header and the USB socket
must be on the same side as in the maker's picture. A mirrored board passes every automatic
check.

## What a tool prints

```
{ "size": { "x", "z" }, "outline": [[x, z], ...] | null, "holes": [{ "x", "z", "d" }],
  "parts": [{ "name", "value", "package", "face", "x", "z", "w", "d",
              "nearestEdge", "asSocket": { "rot", "w", "d" }, "pads": [{ "name", "x", "z" }] }],
  "silk": [{ "text", "x", "z", "face" }], "warnings": [...] }
```

All in millimetres, one top-level key per line and one list item per line, so `grep '"J2"'`
finds a part.

- `x`, `z` of a part is the centre of its footprint box as placed; `w`, `d` that box's size
  along x and z. From a board file the box is the pad area, not the body (recipe 6.3).
- `nearestEdge` is the board edge with the smallest gap to the part's box. `asSocket` is what
  to write in `board.json` **if** the part is a socket whose opening faces that edge: `rot`
  per spec 18.4 (0 toward +x, 90 +z, 180 -x, 270 -z) and `w`, `d` as they are before turning.
  The pad area of a barrel jack or other socket whose pins sit far from its opening can point
  at the wrong edge, so check `rot` against the maker's picture.
- `pads` appears when a part has two or more through-hole pads or edge pads (surface pads whose
  copper reaches within 0.25 mm of the board edge), in pad-name order (P1, P2, ... P10). Read
  header origins from it.
- `holes` holds the board's holes. Entries with `"part"` come from inside a footprint: a
  mounting-hole part (one hole of 2 mm or more) or a non-plated hole of 2 mm or more.
- `silk` text positions are the text's centre. Eagle stores a corner, so its centre is
  estimated from the text size (0.8 of the height per character).
- `warnings` says what the tool dropped or guessed. Read it.

## The tools

**eagle.py.** Eagle XML `.brd`. Outline from layer 20 in `<plain>` (arcs as 15 degree chords),
holes from `<plain><hole>`, parts from `<elements>`; a `rot` with `M` is on the bottom, and a
mirrored part is turned first, then mirrored left to right (checked against the traces of real
boards with bottom headers at MR90 and MR270). Silk from layers 21 and 25 (top), 22 and 26
(bottom). A malformed attribute does not stop it: the attribute is dropped, the element kept,
and the warning names both.

```
$ python3 -I tools/positions/eagle.py tools/positions/fixtures/tiny.brd --top left
 "size": {"x": 40.0, "z": 20.0},
 "holes": [ {"x": 10.0, "z": 6.0, "d": 3.0} ],
  {"name": "J1", "value": "USB", "package": "USB-TINY", "face": "top", "x": -16.0, "z": 0.0, "w": 6.0, "d": 8.0, "nearestEdge": "-x", "asSocket": {"rot": 180, "w": 6.0, "d": 8.0}},
  {"name": "J2", "value": "1X04", ..., "pads": [{"name": "P1", "x": 17.0, "z": 3.81}, {"name": "P2", "x": 17.0, "z": 1.27}, ...]},
 "silk": [ {"text": "RST", "x": -10.0, "z": 8.0, "face": "top"} ],
 "warnings": ["<element name=\"R1\">: dropped malformed attribute smashed=yes"]
```

**kicad.py.** KiCad `.kicad_pcb`, versions 5 to 9. Outline from Edge.Cuts lines, arcs,
rectangles, polygons and circles, on the board or inside footprints; Edge.Cuts circles inside
the outline are holes. Parts from `footprint` (or `module`) blocks, `B.Cu` meaning bottom, with
their pads. Silk from `gr_text` on the silkscreen layers.

```
$ python3 -I tools/positions/kicad.py tools/positions/fixtures/tiny.kicad_pcb --top up
 "size": {"x": 20.0, "z": 40.0},
 "holes": [ {"x": 6.0, "z": -10.0, "d": 3.0, "part": "H1"} ],
  {"name": "J1", ..., "face": "top", "x": 0.0, "z": 16.0, "w": 8.0, "d": 6.0, "nearestEdge": "+z", "asSocket": {"rot": 90, "w": 6.0, "d": 8.0}},
  {"name": "J3", ..., "face": "bottom", "x": -2.0, "z": -5.5, ..., "pads": [{"name": "1", "x": -1.0, "z": -5.5}, {"name": "2", "x": -3.0, "z": -5.5}]},
```

**table.py.** A pick-and-place CSV, the first `<table>` of an HTML page, or an Eagle centroid
file (`.mnt`, `.mnb`: `name x y rot value package`, no header). Columns are found by header
name: `ref` or `designator`, `x`, `y`, `layer` or `side`, `rot` or `orient`, and optionally
`value`, `package`, `w`, `h`. `--board <width> <height>` is the maker's view in the table's
units (`--unit mm|mil|inch`, default mm). Positions count from the board's lower-left corner
with y up; a table that counts from elsewhere takes `--origin <x> <y>`, the board's lower-left
corner as the table writes it (in its units). Pick-and-place files are already y up, KiCad's `.pos` and CSV included (KiCad flips
its y when it writes them), so leave `--y` alone for them: `--y down` would flip the board top
to bottom. Use `--y down` only for readings counted downward from the upper-left corner:
pixel rows, or coordinates read off KiCad's editor or an iBOM page. A part whose centre falls
outside the `--board` box gets a warning: the table does not count from the board's corner,
or its bottom-side x is negated (KiCad's "negative X for bottom side" option). A `layer` of
top, bottom, F.Cu or B.Cu sets the face; files without one take `--face`. With `w` and `h`
(sizes along the view's own x and y as you read them) you get `w`, `d` and `asSocket`;
without them those are null. This is also the tool for readings typed from a drawing or a
picture (recipe 6.2).

```
$ python3 -I tools/positions/table.py tools/positions/fixtures/tiny.csv --board 40 20 --top left
  {"name": "J1", "value": null, "package": null, "face": "top", "x": -16.0, "z": 0.0, "w": 6.0, "d": 8.0, "nearestEdge": "-x", "asSocket": {"rot": 180, "w": 6.0, "d": 8.0}},
  {"name": "J3", "value": null, "package": null, "face": "bottom", "x": 5.5, "z": -2.0, "w": 1.4, "d": 3.4, ...},
$ python3 -I tools/positions/table.py tools/positions/fixtures/tiny.mnt --board 40 20 --top left --face top
  {"name": "J2", "value": "1X04", "package": "1X04", "face": "top", "x": 17.0, "z": 0.0, "w": null, "d": null, "nearestEdge": "+x", "asSocket": null},
```

**gerber.py.** For boards published only as fabrication files. `--outline` is the Gerber layer
that draws the board edge; `--drill` an Excellon file (inch or metric, zeros left out as its
header says). Every round hole is printed, and straight rows of three or more equally spaced
holes of one diameter (pitch 1 to 5.1 mm, hole 0.6 mm or more) are printed again as `rows`,
pads in reading order on the flat drawing. Drill files do not say which hole is pin 1: take
that from the maker's picture or the copper layer.

```
$ python3 -I tools/positions/gerber.py --outline edge.gbr --drill holes.txt --top left
 "size": {"x": 40.0, "z": 20.0},
 "outline": [[-20.0, 10.0], [20.0, 10.0], [20.0, -10.0], [-20.0, -10.0]],
  {"x": 10.48, "z": -5.24, "d": 3.0}
 "rows": [
  {"d": 1.016, "pitch": 2.54, "pads": [{"x": -4.76, "z": 7.46}, {"x": -2.22, "z": 7.46}, {"x": 0.32, "z": 7.46}, {"x": 2.86, "z": 7.46}]}
```

**ibom.py.** A KiCad interactive BOM page. The tool decompresses `pcbdata` itself. Outline from
`edges`, parts from `footprints` (centre of each footprint's box, face from layer F or B,
value and package from the BOM fields), holes from one-hole footprints. Many pages give pads
no names: they are then numbered in the page's order and the pad the page marks as pin 1 has
`"pin1": true`, and a warning says so. Pages that store silk text as drawn strokes give no
silk.

```
$ python3 -I tools/positions/ibom.py ibom.html --top left
 "holes": [ {"x": 10.0, "z": 6.0, "d": 3.0, "part": "H1"} ],
  {"name": "J1", "value": "USB", "package": "USB-TINY", "face": "top", "x": -16.0, "z": 0.0, "w": 6.0, "d": 8.0, ...},
  {"name": "J2", "value": "1X04", ..., "pads": [{"name": "P1", "x": 17.0, "z": 3.81}, ...]},
```

**dxf.py.** A DXF drawing. Run `--list-layers` first, then name the outline layer (default:
the first layer whose name has "outline" or "edge") and the layers whose shapes are parts.
Every closed polyline, circle, block insert and filled quad (SOLID) on `--layers` becomes a
part named `<layer>#<n>` with its box, and so does every closed shape drawn as separate strokes
joined end to end (numbered after the others; a warning gives the count). Closed shapes under
0.3 mm are the round ends of thick lines and are left out. Circles on the outline layer are
holes. Parts on a layer whose name contains "bot" (any case, as in `PLACEMENT_OUTLINE_BOTTOM`)
are on the bottom, the rest on top; `--face top|bottom` sets every part's face instead.
Positions are as the drawing shows them, from the top. Units follow `$INSUNITS`; a drawing
without one is read as millimetres and the warning says so.

```
$ uv run --with ezdxf python3 -I tools/positions/dxf.py board.dxf --list-layers
 "layers": [ {"name": "Board Outline", "count": 2}, {"name": "Parts", "count": 2} ]
$ uv run --with ezdxf python3 -I tools/positions/dxf.py board.dxf --layers Parts --top left
 "holes": [ {"x": 10.0, "z": 6.0, "d": 3.0} ],
  {"name": "Parts#1", "value": null, "package": null, "face": "top", "x": -16.0, "z": 0.0, "w": 6.0, "d": 8.0, ...},
```

**pdfmech.py.** For a maker who publishes a DXF with only the board edge and the drilled holes,
beside a vector PDF of the same drawing that has every part's outline (Digilent's "dimensions"
zips). It lays the PDF on the DXF, board edge on board edge, and writes one DXF for `dxf.py`, with
the layers `outline`, `holes` and `parts`. Run `--long` first to read the board edge's two corners
in each file. It stops when the two boxes differ in shape by more than 0.4 %. Always check that a
header's outline is centred on its own holes. The PDF does not say which face a part is on, or its
name.

```
$ uv run --with ezdxf --with pymupdf python3 -I tools/positions/pdfmech.py mech.pdf board.dxf --long
$ uv run --with ezdxf --with pymupdf python3 -I tools/positions/pdfmech.py mech.pdf board.dxf --out merged.dxf --pdf-box 50 50 250 150 --dxf-box 0 0 40 20
$ uv run --with ezdxf python3 -I tools/positions/dxf.py merged.dxf --top left --outline-layer outline --layers holes,parts
```

**step.py.** A 3D model. One part per solid, with its box and `base` and `height`: where the
solid starts and ends above the board's top face (negative below it). The board is the solid
with the largest footprint, and its box is the outline's box (`outline` is null). A solid whose
top is not above the board's top face is on the bottom. Names are the file's labels: an
occurrence's own name (a designator) first, else the outermost product name above the solid,
so a designator wins over the footprint or model name inside it. Running numbers some
exporters write in place of names (`1`, `NAUO12`) are skipped. `#n` is added in file order
when one name holds several solids, and solids with no name at all are `solid#n`. `--up y` for
files exported with y as the height axis.

`--board-solids <label or index> ...` makes the board the union of those solids, for a PCB
exported in several pieces; the outline's box is the box around all of them and none of them
is printed as a part. Each item is a name as printed (`Board#2`), a label without its `#n`
(`Board`: every solid it holds), or a number: the nth solid in the file, counting from 1 in the
order parts are printed with the board's own solid in its place. The warning names the
solids taken. A name that matches nothing is an error.

`--flip` views the board from the other side of its height axis, for a board whose display or
other main face is the file's -z face. That face becomes the top: `face`, `base` and `height`
are measured out of it, and the picture is mirrored as a person turning the board over sees
it (right and left swap, up stays up), so `--top` then names an edge of that view.

```
$ uv run --python 3.11 --with cadquery-ocp==7.7.2 python3 -I tools/positions/step.py board.step --top left
 "size": {"x": 40.0, "z": 20.0},
  {"name": "J1", "value": null, "package": null, "face": "top", "x": -16.0, "z": 0.0, "w": 6.0, "d": 8.0, ..., "base": 0.0, "height": 3.0},
  {"name": "J3", ..., "face": "bottom", "x": 5.5, "z": -2.0, ..., "base": -3.6, "height": -1.6}
 "warnings": ["board: solid 'PCB', 1.600 thick; its box is taken as the outline's box"]
```

On the 1.6 mm tiny board, J3 hangs from the bottom face (-1.6) to 2 mm below it (-3.6).

```
$ uv run ... tools/positions/step.py split.step --top left --board-solids Board --flip
  {"name": "J1", ..., "face": "bottom", "x": 16.0, "z": 0.0, ..., "base": -4.6, "height": -1.6},
  {"name": "J3", ..., "face": "top", "x": -5.5, "z": -2.0, ..., "base": 0.0, "height": 2.0}
 "warnings": ["board: solids 'Board#1', 'Board#2', 1.600 thick, seen from the other side (--flip); the box around them is taken as the outline's box"]
```

The same board with its PCB in two solids, seen from below: J1 moves to the other end and J3
stands on the face that is now the top.

**altium.py.** A binary Altium `.PcbDoc`. Parts from the Components6 stream (designator,
position, layer, library reference as value, footprint as package), the outline from the
board shape in Board6, and pads as placed from Pads6, which gives each part its box and its
`pads`. If Pads6 cannot be read, a warning says so, parts have their origin and no box, and
header origins come from the drill file with `gerber.py`. Pads more than 0.5 mm outside the
board's box are named in a warning: that usually means this file's Pads6 layout was misread,
so take header origins from `gerber.py` instead. Silk text is not read.

```
$ uv run --with olefile python3 -I tools/positions/altium.py board.PcbDoc --top up
  {"name": "J1", "value": "...", "package": "...", "face": "bottom", "x": ..., "z": ..., "w": ..., "d": ..., "nearestEdge": "+z", "asSocket": {...}, "pads": [{"name": "1", "x": ..., "z": ...}, ...]},
```

There is no hand-made `.PcbDoc` (the format is binary and undocumented), so its test runs only
on a real file named in `BX_ALTIUM_SAMPLE`.

## Tests

```
npm run test:tools
uv run --with ezdxf --with pymupdf python3 -I -m unittest discover -s tools/positions -p 'test_*.py'
```

The fixtures in `fixtures/` are one hand-made 40 by 20 mm board written in each format; nothing
in them comes from a maker. The DXF, STEP and Altium tests skip, saying why, unless their
package is available (`uv run --python 3.11 --with cadquery-ocp==7.7.2 --with olefile --with
ezdxf ...`); the Altium test also needs `BX_ALTIUM_SAMPLE=<file.PcbDoc>`.
