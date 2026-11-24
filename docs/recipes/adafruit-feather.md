# Recipe: Adafruit Feather

Read `docs/recipes/README.md` first. Research map: the Feather entries and the Adafruit parts
of `research/scouting/strong-makers-b.json` (every source in it was opened on 2026-11-24).

## Boards

| Page id | Board | Variant to model | Order |
|---|---|---|---|
| `feather-rp2040` | Adafruit Feather RP2040 | PID 4884, revision D and later (right-angle BOOT button) | Pilot. |
| `feather-m0-basic` | Adafruit Feather M0 Basic Proto | PID 2772 as sold now | |
| `feather-esp32-s3` | Adafruit Feather ESP32-S3 | PID 5477, 4 MB flash and 2 MB PSRAM, with the MAX17048 battery monitor | |

## Decisions already made

- **As sold:** the pin headers come loose in the bag, so the rows are style `holes`. `modelNote`
  says headers are included and usually soldered pointing down.
- **Headers:** the 16-pin row and the 12-pin row are separate headers. The 12-pin row is offset
  toward the end away from USB, as in the board file.
- **Number used in code:** RP2040 and ESP32-S3: the GPIO number. M0: the Arduino pin number from
  Adafruit's own `ArduinoCore-samd` variant (`feather_m0`). The printed name (`D5`, `A0`, `SCK`)
  is `printed`, and the pin intro says CircuitPython writes `board.D5`.
- **Top of the flat drawing:** the USB end, as in Adafruit's pinout pictures.
- **The STEMMA QT socket** is a header with style `socket` and its four pins listed, bus kind
  `i2c`. The debug footprints left empty are left out; bare debug pads on the underside are left
  out (README: what counts as a header pin).
- **The battery socket** (JST PH) is a header with style `socket`: BAT and GND.
- **When the board file is older than the board sold** (the ESP32-S3's file has the earlier
  battery-monitor chip): positions come from that file for everything the product page or guide
  does not say changed; the changed part is measured from Adafruit's own photo of the current
  board, labelled as measured; `modelNote` says which revision the file is.
- **Heights:** Adafruit's own 3D models (the Adafruit_CAD_Parts repository, MIT) count as a
  primary source for part heights.
- **Licence:** Adafruit's board files are CC BY-SA 3.0. The README credits Adafruit and names the
  licence.
- **Limits:** chip limits from the chip maker's datasheet; board limits (regulator current,
  charge current) from Adafruit's guide or schematic. Where Adafruit gives none, "Not specified
  by Adafruit".

