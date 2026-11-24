# Recipe: Arduino, newer lines

Read `docs/recipes/README.md` first, then `docs/recipes/arduino-classic.md`: the docs pages,
the Tech Specs data and the core's variant files work the same way here, and its decisions
apply unless this file says otherwise. Research map: `research/scouting/arduino-modern.json`
(every source in it was opened on 2026-11-24).

## Boards

| Page id | Board | Variant to model | Order |
|---|---|---|---|
| `arduino-uno-r4-minima` | Arduino UNO R4 Minima | ABX00080 | Pilot. |
| `arduino-uno-r4-wifi` | Arduino UNO R4 WiFi | ABX00087 | After the Minima. Its own file, not derived: the parts differ too much. |
| `arduino-nano-esp32` | Arduino Nano ESP32 | ABX00083, the board without pins | |
| `arduino-nano-33-ble` | Arduino Nano 33 BLE Rev2 | ABX00071, the board without pins | |
| `arduino-nano-33-ble-sense` | Arduino Nano 33 BLE Sense Rev2 | ABX00069, the board without pins | Derived from the Nano 33 BLE: same layout, more sensors. |
| `arduino-nano-every` | Arduino Nano Every | ABX00028, design V4.0, the board without pins | |
| `arduino-mkr-wifi-1010` | Arduino MKR WiFi 1010 | ABX00023, board V2.0 | |
| `arduino-pro-mini` | Arduino Pro Mini | SparkFun DEV-11113, 5 V and 16 MHz, board v14 | Arduino has retired it and says SparkFun designed and made it: `maker` is `sparkfun`. |

## Decisions already made

- **Number used in code:** what a sketch types, as in the classic recipe.
- **Top of the flat drawing:** the USB end. Each board's file has its own frame, so the
  `--top` value is given per board under Geometry; do the mirror check every time.
- **Nano-shaped boards sold with and without pins:** model the board without pins. Its rows
  are style `castellated`. `modelNote` says the version with pins has them pointing down, and
  the with-pins part number is an alias.
- **Rev2 boards:** the Nano 33 BLE and BLE Sense pages are the Rev2 boards on sale. The
  end-of-life first versions are aliases, and what changed goes under "Where sources
  disagree".
- **Pro Mini:** rows and the six-hole serial row are style `holes`. One page, for the 5 V
  and 16 MHz board. The 3.3 V and 8 MHz board is an alias, and the first watch-out says two
  versions exist and how to tell them apart.
- **UNO R4 WiFi LED matrix:** one part with 96 `led` shapes at the positions the 3D file
  gives.
- **UNO R4 logic level:** `filters.logic` is `5`. On the WiFi board the pins that belong to
  the ESP32-S3 module work at 3.3 V: they are Careful, and a watch-out says so.
- **MKR WiFi 1010:** `filters.shape` is `breadboard`. Its battery and I2C sockets are headers
  with style `socket` and their pins listed.
- **Chip limits behind a refusing website:** Nordic's product specification refuses scripted
  requests. Use the radio module maker's datasheet (u-blox NINA-B3) for limits, and leave
  out any value only the Nordic document states.
- **Licence:** Arduino's files are CC BY-SA 4.0 and SparkFun's Pro Mini files are CC BY-SA
  3.0. The README credits the maker and names the licence.

