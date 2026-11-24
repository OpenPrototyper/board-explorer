# Recipe: Espressif development kits

Read `docs/recipes/README.md` first. Research map: `research/scouting/espressif.json`
(every source in it was opened on 2026-11-24). `boards/esp32-devkitc-v4/` was built this way
and is the worked example for this recipe.

## Boards

| Page id | Board | Variant to model | Order |
|---|---|---|---|
| `esp32-devkitc-v4` | ESP32-DevKitC V4 | ESP32-DevKitC-32E | Done. |
| `esp32-s3-devkitc-1` | ESP32-S3-DevKitC-1 | N16R8, board v1.1 | Pilot: it has a placement table. |
| `esp32-c3-devkitm-1` | ESP32-C3-DevKitM-1 | N4X | |
| `esp32-c6-devkitc-1` | ESP32-C6-DevKitC-1 | N8, board v1.2 | |

## Decisions already made

- **Number used in code:** the GPIO number, as typed in the Arduino core for ESP32.
- **Pin names:** the user guide's header table. Where that table names a pin with a bare
  number ("4"), `name` is `GPIO4` (the first GPIO name in the table's function column) and
  `printed` is `4`.
- **Top of the flat drawing:** the antenna end, as in Espressif's own pin layout figures.
  Their drawings put the USB end at y = 0, so run the position tool with `--top up`.
- **Board colour:** `mask` black.
- **S3 length:** 62.74 mm, which the drawing's label and the BOM both state. Record the DXF
  outline's 62.865 mm as a conflict.
- **S3 revisions:** one page, for v1.1 (RGB LED on GPIO38). A watch-out tells the reader how
  to tell a v1.0 board (RGB LED on GPIO48) from the "RGB@IO38" or "RGB@IO48" print.
- **C6 jumper J5:** the right-angle one of board v1.2, shape `jumper`.
- **Heights on the C3 and C6** (no BOM is published): a height may come from the S3 BOM only
  for a part whose exact part number the C3 or C6 schematic also names, and the README says
  so. Otherwise estimate and label.
- **The reference-design archive** behind the user guide's JavaScript link may be fetched from
  Espressif's documentation server to read facts. The page links the user guide. If the
  route stops working, use the DXF and the drawing.
- **External-antenna (1U) versions** are aliases and one sentence in `modelNote`, not pages.
- **Licence:** Espressif's drawings carry no open licence. Read numbers, link, copy nothing.
- **Analog inputs that the board itself blocks** are not tagged `analog-in` (the DevKitC V4's
  IO0 is the example). Check the ADC driver page's hardware limitations for each chip.

