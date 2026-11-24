# Recipe: Digilent Basys 3

Read `docs/recipes/README.md` first. Research map: the Basys 3 entry and the Digilent parts of
`research/scouting/strong-makers-b.json` (every source in it was opened on 2026-11-24).

## Boards

| Page id | Board | Variant to model | Order |
|---|---|---|---|
| `basys-3` | Digilent Basys 3 | Rev D, as in the schematic Digilent links today | Pilot and only board. Last in the queue. |

## Decisions already made

- **Board type** is `fpga`. There is no Arduino core and there are no default bus pins.
- **Headers:** the four Pmod sockets are headers with style `female-side`, `rows: 2`,
  `order: "by-row"` (pins 1 to 6 on the top row, 7 to 12 on the bottom row, as Digilent numbers
  them). The external JTAG header and the 2-pin power header are headers too, if fitted as sold.
  Jumpers are parts (`jumper`).
- **Number used in code:** the FPGA ball as written in Digilent's master constraint file
  (`J1`). The constraint file's port name (`JA[0]`) goes in `functions`.
- **On-board switches, LEDs, buttons and the display** have no header pins. They are parts; each
  part's facts list its FPGA balls from the master constraint file.
- **Geometry:** Digilent publishes no board file or dimensioned drawing that a script could
  open, and its HTML reference site refuses scripted requests. Measure a straight-on top photo
  that Digilent publishes, scaled by the 2.54 mm Pmod pitch, through
  `tools/positions/table.py` (README section 6). Every position and the board size are labelled
  "measured" in the README. If no straight-on photo by Digilent can be opened, stop: the board
  is parked.
- **Top of the flat drawing:** the edge with the Pmod sockets, as in Digilent's reference
  manual figure.
- **Licence:** Digilent's documents carry no open licence. Read facts and numbers, link, copy
  nothing.

