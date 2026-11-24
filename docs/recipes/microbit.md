# Recipe: BBC micro:bit

Read `docs/recipes/README.md` first. Research map: the micro:bit entry and the micro:bit
parts of `research/scouting/strong-makers-a.json` (every source in it was opened on
2026-11-24).

## Boards

| Page id | Board | Variant to model | Order |
|---|---|---|---|
| `microbit-v2` | BBC micro:bit V2 | V2.2x, the version on sale: nRF52833 with the nRF52820 interface chip. Geometry from the V2 drawings; the front, the edge and the outline are the same in every V2 source. | Pilot and only board. |

## Decisions already made

- **Top face** is the front: the LEDs and the two buttons. The chips, the speaker and the
  battery socket are on the back and get `face: "bottom"`.
- **Top of the flat drawing:** the USB edge, with the edge connector at the bottom, as the
  Foundation draws it.
- **The edge connector** is one header along z with style `edge`, pitch 1.27 mm, and one pin
  entry per contact in order from the left. The large rings (0, 1, 2, 3V, GND) carry `span`
  for the positions they cover. `modelNote` says the rings are plated on both faces and the
  small strips on the back are not connected.
- **Number used in code:** the edge name, `P0`. The pin intro says once that MicroPython
  writes `pin0`.
- **The 5x5 LED display** is one part with 25 `led` shapes. The pins it shares with the edge
  connector are Careful, with the reason.
- **Chip facts** come from tech.microbit.org's own tables. Nordic's product specification
  refuses scripted requests; do not cite what you could not open.
- **Area around the interface chip on the back** differs between V2.00 and V2.2x. Model it
  from the V2.2x schematic's part list at the V2 drawing's positions and mark those
  positions as approximate in the README.
- **Licence:** the schematics are CC BY-SA 4.0. The README credits the Micro:bit Educational
  Foundation and links their licence page.

