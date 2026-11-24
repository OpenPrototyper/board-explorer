# Recipe: makers with partial documentation

Read `docs/recipes/README.md` first. For the chips, also read the recipe of the chip's family:
`docs/recipes/espressif.md` for ESP8266 and ESP32 boards (strapping pins, analog limits).
Research map: `research/scouting/partial-makers.json` (every source in it was opened on
2026-11-24 unless it says otherwise).

These six makers share no document layout. What they share: a product or wiki page with a spec
table, a schematic, a pin picture rather than a pin table, and sometimes a drawing or 3D file.
The facts a maker does not publish come from the chip or module maker, as the README allows.

## Boards

| Page id | Board | Maker id | Variant to model | Order |
|---|---|---|---|---|
| `lolin-d1-mini` | LOLIN D1 mini | `lolin` | V4.0.0 | Pilot. |
| `sparkfun-pro-micro` | SparkFun Pro Micro, 5 V and 16 MHz | `sparkfun` | DEV-12640, board v13 (micro-B) | |
| `weact-black-pill-f411` | WeAct Black Pill | `weact` | MiniSTM32F4x1 V3.1 with STM32F411CEU6 | |
| `heltec-wifi-lora-32-v3` | Heltec WiFi LoRa 32 V3 | `heltec` | V3.2 | |
| `lilygo-t-display` | LILYGO T-Display | `lilygo` | The ESP32 board the pin picture titles "T-Display V1.1" | |
| `lilygo-t-display-s3` | LILYGO T-Display S3 | `lilygo` | The board without touch | Its own page and file. |
| `esp32-cam` | AI-Thinker ESP32-CAM | `ai-thinker` | Schematic ESP32_CAM_V1.6 | Last: see the decision on archived documents. |

## Decisions already made

- **Number used in code:** what a sketch types in the Arduino core the maker names (ESP8266
  core for the D1 mini, the ESP32 core for the LILYGO, Heltec and AI-Thinker boards, SparkFun's
  own board package for the Pro Micro, STM32duino for the Black Pill). For ESP boards that is
  the GPIO number; the printed name (`D1`) is `printed`.
- **Pin pictures:** where a maker publishes its pins only as a picture, read the picture and
  check every pin against the schematic's header symbol. Where they disagree, the schematic
  wins and the page shows the conflict.
- **As sold:** headers are drawn as the maker ships the board. Loose headers in the bag
  (Heltec, Black Pill, D1 mini) mean style `holes`, with one sentence in `modelNote`.
- **Small sockets** (the D1 mini's I2C socket, battery sockets) are headers with style
  `socket` and their pins listed.
- **Default pins of the core that land on a pin wired to something on the board** (the
  T-Display's display bus, the ESP32-CAM's camera pins, the Heltec's radio): the pin is Careful
  and names the part. Defaults on chip pins that are not on a header are named in the part's
  text, not as pins.
- **ESP32-CAM:** AI-Thinker's documentation site did not answer from this machine. Copies of
  AI-Thinker's own documents kept by web.archive.org count as primary sources: cite the
  archive URL, and record the original URL beside it in `research.json`. If a document the page
  needs has no archived copy, the board is parked.
- **Two LILYGO boards, two pages.** They differ in chip, display, pins and size.
- **Heltec:** the page models V3.2. Differences from V3 and V3.1 that change a pin or a limit go
  under "Where sources disagree", and a watch-out names the most important one.
- **Pro Micro:** the page models DEV-12640. The newer Qwiic version with USB-C is a different
  board: one sentence in `modelNote`, no alias.
- **Copies by other makers:** every page here has one sentence in `modelNote`: "Copies of this
  board sold by other makers may differ. This page models <maker> <revision>." Typical
  differences are named only with a source.
- **Tools:** STEP files go through `tools/positions/step.py`. A drawing that exists only as DWG
  may be converted with a converter installed through `uv` or `npm` for this run only; if none
  works, measure the maker's pin picture through `tools/positions/table.py` (README section 6),
  labelled as measured.
- **Files contributed by other people inside a maker's repository** (pin diagrams by named
  contributors, 3D prints from model-sharing sites) are not sources.
- **Licences:** read positions and facts from every maker's files, link, copy nothing. The
  README names each file's licence as the file states it (MIT for LILYGO's repository, CC BY-SA
  for SparkFun's files; where a drawing and its repository state different versions, name both).
  Files with no licence are treated as all rights reserved.

