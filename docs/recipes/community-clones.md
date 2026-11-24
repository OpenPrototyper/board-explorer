# Recipe: community designs and clones

Read `docs/recipes/README.md` first, especially section 9 (community boards), then the recipe
of the chip's family for chip facts: `docs/recipes/espressif.md` for ESP8266 and ESP32 boards.
Research map: `research/scouting/community-clones.json` (every source in it was opened on
2026-11-24, many of them as archived copies).

No maker documents these boards as a set. Every board's facts come from four places, each
always doing the same job: the origin design (whoever first made the board), the chip or module
maker's datasheet, the Arduino core's board definition, and, only where nothing better exists,
a community reference.

## Boards

| Page id | Board | Model this | Order |
|---|---|---|---|
| `esp32-devkit-v1` | ESP32 DevKit V1 (30-pin) | DOIT's 30-pin layout, as drawn in DOIT's own schematic | Pilot. |
| `nodemcu-esp8266` | NodeMCU ESP8266 | The NodeMCU team's DEVKIT V1.0 (the "v2" layout), from its published files | |
| `stm32-blue-pill` | STM32 Blue Pill | VCC-GND's STM32F103C8T6 board of 2016-01-26 | |
| `esp32-c3-supermini` | ESP32-C3 SuperMini | Nologo's ESP32C3 SuperMini | |
| `esp-01` | ESP-01 and ESP-01S | AI-Thinker's ESP-01S | |
| `digispark-attiny85` | Digispark ATtiny85 | Digistump's production design, rev 3 | |

## Decisions already made

- **Every page** has `provenance: "community"`, maker `community`, and a `provenanceNote` of
  this form: "This page follows <origin design> published by <publisher> {source}. Check these
  on the board in your hand: <items>." Each item is something two primary documents disagree on,
  or that a maker says varies. With no such item, end after the first sentence. The banner text
  itself is fixed by the site (design 18.7).
- **Archived copies.** Copies of a maker's own page or file kept by web.archive.org count as
  primary sources. Cite the archive URL; record the original URL beside it in `research.json`.
- **Community references** (the STM32duino wiki, STM32-base) may be cited, with kind
  `reference`, only on these pages and only for a fact no maker document states (a board size,
  a printed label). Each such fact is Careful where it touches a pin, and the README lists them.
- **One layout per page.** Model only the documented layout. Other layouts sold under the same
  name (NodeMCU "v3 LoLin", DOIT's 36-pin board, the original ESP-01) are described in text and
  under "Where sources disagree", not modelled.
- **ESP-01 and ESP-01S** share one page, modelled as the ESP-01S. What differs on the ESP-01
  (LED pin, pull-ups) is a watch-out and a conflict entry.
- **As sold:** the SuperMini's edge pads are `castellated`; the Digispark's loose headers are
  `holes`; the DevKit V1, NodeMCU and Blue Pill come with pins fitted (`male-down`); the ESP-01S
  header is `rows: 2`, `male-down`, numbered round the U as AI-Thinker numbers it, which is
  `order: "by-row"` with the second row reversed: write each pin's position so that
  `pinPosition` puts it where AI-Thinker's drawing does, and check it on the render.
- **Positions with no drawing or file** (DevKit V1, Blue Pill): measure a straight-on photo
  published by the origin maker (an archived product page counts) through
  `tools/positions/table.py`, scaled by the 2.54 mm pitch, every value labelled "measured". With
  no such photo, a dimensioned community reference may give the outline and row spacing, and
  part positions are left as the module or chip only. If not even the row spacing can be
  sourced, the board is parked.
- **Number used in code:** what a sketch types in the board's Arduino core (`doitESP32devkitV1`,
  `nodemcu`, `PILL_F103Cx`, `nologo_esp32c3_super_mini`, ESP8266 `generic`, Digistump's `tiny`
  core). For ESP boards that is the GPIO number, with the printed name (`D4`) in `printed`.
- **Limits** that depend on a part that varies between factories (the regulator) are given as
  the chip's own limits, and the page says the board's parts may lower them.
- **Licences:** NodeMCU's files are MIT and Digistump's CC BY-SA 3.0: the README credits each.
  Everything else is treated as all rights reserved: read facts, link, copy nothing.

