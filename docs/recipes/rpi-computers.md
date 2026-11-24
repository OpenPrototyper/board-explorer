# Recipe: Raspberry Pi computers

Read `docs/recipes/README.md` first. Research map: `research/scouting/rpi-computers.json`
(every source in it was opened on 2026-11-24).

## Boards

| Page id | Board | Variant to model | Order |
|---|---|---|---|
| `raspberry-pi-4-model-b` | Raspberry Pi 4 Model B | Geometry from the published DXF (revision 1.1); name the current revision and what changed in `variant` and `modelNote` | Pilot: it has the best files. |
| `raspberry-pi-5` | Raspberry Pi 5 | Revision 1.1, as in the STEP file and drawing | |
| `raspberry-pi-zero-2-w` | Raspberry Pi Zero 2 W | The plain board: the 40-pin footprint is bare holes | |

## Decisions already made

- **Board type** is `sbc`. `filters.linux` is true and `filters.shape` includes `hat-40`.
- **Number used in code:** the GPIO number (BCM numbering), `17` for GPIO17. The position
  number on the header is the physical pin number, which the page shows beside every pin.
- **Top of the flat drawing:** the microSD end, so the USB and Ethernet sockets are at the
  bottom and the 40-pin header runs down the right side. The DXF and STEP frames put the
  origin at the bottom-left corner with the 40-pin header along the top edge, so run the
  position tool with `--top left`.
- **The 40-pin header** is one header with `rows: 2`, `order: "zigzag"`, style `male-up` on
  the Pi 4 and Pi 5 and `holes` on the Zero 2 W. The Zero 2 WH is one sentence in `modelNote`.
- **Small connectors that carry power or signals a beginner plugs into** are headers with
  their pins listed: the 2x2 PoE header, and on the Pi 5 the fan, UART and battery sockets
  (style `socket`). Camera, display and PCIe flat-cable connectors are parts only (`fpc`).
- **Citations for documentation facts:** link the page on raspberrypi.com that a reader
  opens. That site refuses scripted requests, so confirm the wording in the documentation's
  source on GitHub and record that URL in `research.json` beside the fact.
- **Product change notices** are first-party and may be the source for a part number.
- **Limits Raspberry Pi does not publish** (current per GPIO pin on the Pi 4 and 5, the 3V3
  pins' budget) get a row with no number and the note "Not specified by Raspberry Pi".
- **Pi 5 positions** come from the STEP file with `tools/positions/step.py` (it downloads a
  large geometry library on first use; allow a few minutes). If that fails, use the 1:1
  drawing.
- **Zero 2 W:** the drawing's outlines are not labelled. A part whose identity cannot be
  settled from the schematic and the drawing together is left out, and the README says so.

