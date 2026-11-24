# Recipe: Raspberry Pi Pico family

Read `docs/recipes/README.md` first. Research map: `research/scouting/rpi-pico.json` (every
source in it was opened on 2026-11-24).

## Boards

| Page id | Board | Variant to model | Order |
|---|---|---|---|
| `raspberry-pi-pico` | Raspberry Pi Pico | Rev3 bare board, RP2040 | Pilot. |
| `raspberry-pi-pico-w` | Raspberry Pi Pico W | Rev3 bare board, RP2040 and CYW43439 | Derived from the Pico: re-check every pin, the LED, the debug pads and the limits. |
| `raspberry-pi-pico-2` | Raspberry Pi Pico 2 | Bare board, RP2350A, the A4 chips made now | Derived from the Pico. |
| `raspberry-pi-pico-2-w` | Raspberry Pi Pico 2 W | Bare board, RP2350A and CYW43439 | Derived from the Pico W. Last: it has no 3D file of its own. |

## Decisions already made

- **One page per board.** The versions sold with pins fitted (H, WH, "with headers") are one
  sentence in `modelNote` and an alias.
- **As sold:** the two long rows are style `castellated`. The debug pads are a third header:
  `castellated` across the end on the Pico and Pico 2, `holes` in the middle of the board on
  the W boards.
- **Number used in code:** the GPIO number, as MicroPython and the Pico SDK use it (`15` for
  the pin printed GP15). Raspberry Pi publishes no Arduino core, and a community core is not
  a primary source: leave Arduino numbering out.
- **Top of the flat drawing:** the USB end, as in Raspberry Pi's pinout diagram. The STEP
  files put the USB end toward +Y, so run `tools/positions/step.py` with `--top up`.
- **The LED on W boards** is driven by the radio chip, not by a header pin. Say so in the
  LED part and in a watch-out, with the name used to reach it in code.
- **The three GPIOs the W boards use inside** (radio control, VSYS sensing) go in the parts
  that use them and in a watch-out. They are not header pins, so they are not in the pin
  list.
- **Pico 2 W geometry:** positions measured from the datasheet's vector drawings, plus the
  Pico W's STEP values for parts the documentation says are in the same place. `modelNote`
  and the README say exactly that.
- **RP2350 chip versions:** the page describes boards with A4 chips. A Careful watch-out
  covers the older A2 chips' erratum E9 and how to tell which chip a board has.
- **`filters.armCortex`** is true for all four. The Pico 2 pages say in one sentence that
  the chip can also run its RISC-V cores.
- **Underside test pads** are left out.
- **Licence:** the datasheets are CC BY-ND. Read facts and numbers, link, copy nothing.
- **raspberrypi.com product pages** refuse scripted requests. Use the product brief PDFs.

