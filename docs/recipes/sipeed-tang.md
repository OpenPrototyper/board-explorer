# Recipe: Sipeed Tang Nano

Read `docs/recipes/README.md` first. Research map: the Tang Nano 9K entry and the Sipeed parts of
`research/scouting/strong-makers-b.json`, and the `tang-nano-20k` entry of
`research/board-sources.json`, which is a finished, twice-checked source and fact list for this
maker. Every source in both was opened on 2026-11-24. The working prototype of the 20K is in
`reference/prototype/` (its data is not a source: check every value it uses).

## Boards

| Page id | Board | Variant to model | Order |
|---|---|---|---|
| `tang-nano-20k` | Sipeed Tang Nano 20K | The revision the research file names | Pilot. Start `research.json` from the `board-sources.json` entry and open every source again. |
| `tang-nano-9k` | Sipeed Tang Nano 9K | PCB 3674, the newest | |

## Decisions already made

- **Board type** is `fpga`. There is no Arduino core and there are no default bus pins.
- **Number used in code:** the FPGA's package pin number, as written in a Gowin constraint
  file (`IO_LOC "led[0]" 10;`). Power and ground pins have no `code`.
- **Pins wired to something on the board** (LEDs, buttons, the SD slot, the HDMI socket, the
  LCD connectors, the memory chip) are Careful with what they are wired to, and the part lists
  them. Sipeed's example constraint files are the source for which FPGA pin drives which part.
- **When Sipeed's documents disagree on which header position carries which FPGA pin** (the
  20K's pins 25 and 26): the page follows the schematic, both positions are Careful with the
  sentence "Sipeed's documents disagree on whether this position is FPGA pin 25 or 26. Check
  with a multimeter before relying on it.", and a watch-out says the same. The owner will
  settle the 20K's pair with a test; the coordinator updates the page then. Check the 9K the
  same way, position by position, between the pinout picture and the schematic.
- **Revision files:** the 9K's positions come from the 3674 interactive BOM; the 3672 drawing
  and 3D file are used only for heights and for parts the BOM shows unchanged. `modelNote`
  says so.
- **Headers:** as sold. If Sipeed's product page shows pins fitted, `male-down`; if loose,
  `holes`.
- **Top of the flat drawing:** the USB end.
- **Licence:** Sipeed's files carry no open licence. Read facts and numbers, link, copy nothing.

