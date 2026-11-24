# Recipe: Seeed Studio XIAO

Read `docs/recipes/README.md` first, then `docs/recipes/espressif.md` for the ESP32 chip facts
(strapping pins, analog limits, USB pins). Research map: the XIAO entries and the Seeed parts of
`research/scouting/strong-makers-b.json` (every source in it was opened on 2026-11-24).

## Boards

| Page id | Board | Variant to model | Order |
|---|---|---|---|
| `xiao-esp32c3` | Seeed Studio XIAO ESP32C3 | Board v1.3 | Pilot. |
| `xiao-esp32s3` | Seeed Studio XIAO ESP32S3 | The standard board (not Sense, not Plus), board V1.5, sold without pins | |

## Decisions already made

- **As sold:** both boards are modelled without pins: the two edge rows are `castellated`. The
  pre-soldered versions are aliases and one sentence in `modelNote`. On the ESP32S3 the
  board-to-board connector is fitted only on the pre-soldered version: leave it out.
- **Number used in code:** the GPIO number, as typed in the Arduino core for ESP32. The printed
  name (`D0`) is `printed`. The core's `D0` constants map to GPIOs: record that mapping in the
  pin's `functions`.
- **Top of the flat drawing:** the USB end, as in Seeed's pin map pictures. The two KiCad files
  are turned 90 degrees to each other, so the `--top` value differs per board (see Geometry).
- **Underside pads:** the battery pads are a header with style `smt-pad`, `face: "bottom"`
  (BAT+ and BAT-). The JTAG test pads are left out (README: what counts as a header pin);
  a watch-out names the pins they share.
- **Heights:** Seeed's own 3D model files count as a primary source for part heights, and the
  datasheet's 5.0 mm overall height is the check.
- **Licence:** Seeed's KiCad files are CC BY-SA 4.0. The README credits Seeed and names the
  licence.

