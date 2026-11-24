# Recipe: PJRC Teensy

Read `docs/recipes/README.md` first. Research map: the Teensy entries and the PJRC parts of
`research/scouting/strong-makers-a.json` (every source in it was opened on 2026-11-24).

## Boards

| Page id | Board | Variant to model | Order |
|---|---|---|---|
| `teensy-4-0` | Teensy 4.0 | TEENSY40 as made today | Pilot. |
| `teensy-4-1` | Teensy 4.1 | TEENSY41, with the Ethernet chip fitted | After the 4.0. It shares the 4.0's method, not its file. |

## Decisions already made

- **As sold:** both boards are sold without pins, so the edge rows are style `holes`. One
  sentence in `modelNote` says a version with pins exists.
- **Underside pads** (pins 24 to 33 on the 4.0, USB host and memory-card pads) are headers
  with style `smt-pad` and `face: "bottom"`, one pin entry per pad.
- **Number used in code:** the Arduino pin number printed on PJRC's pinout card.
- **Top of the flat drawing:** the USB end, as on PJRC's cards.
- **Positions:** PJRC publishes no board file. Read every position from the dimensioned
  drawings (`dimensions_teensy40.png`, `dimensions_teensy41.png`) and the pad sizes on the
  product pages. Forum models are not sources.
- **Pin order:** confirm every pin against the rendered pinout card, both rows, before
  writing it down. The research map's order was taken from text and says so.
- **Not 5 V tolerant:** this is the first watch-out. No pin gets `5v-tolerant`.
- **Teensy 4.1 extras:** the memory-card socket is a part (`microsd`); the Ethernet pads are
  a `rows: 2` header at 2.0 mm pitch; the USB host row is a header.

