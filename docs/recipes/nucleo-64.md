# Recipe: ST Nucleo-64

Read `docs/recipes/README.md` first. Research map: the Nucleo entries and the ST parts of
`research/scouting/strong-makers-a.json`.

**Parked.** st.com refused every scripted request on 2026-11-24, so the documents below were
not opened and nothing in this recipe has been checked against them. Do not build these
boards until the owner has put the files in the transfer folder and this recipe has been
finished from them.

Needed from st.com: user manual UM1724 (newest revision); the MB1136 schematic pack; the
board manufacturing files for MB1136; the STM32F401RE and STM32F446RE datasheets.

## Boards

| Page id | Board | Variant to model | Order |
|---|---|---|---|
| `nucleo-f401re` | NUCLEO-F401RE | MB1136, newest revision in UM1724, solder bridges as shipped | Pilot, once unparked. |
| `nucleo-f446re` | NUCLEO-F446RE | Same MB1136 board | Derived from the F401RE: same geometry, its own column of the pin tables. |

## Decisions already made

- **Headers:** the Arduino-style rows are `female-up`. The two morpho connectors are
  `rows: 2`, style `male-both`.
- **Number used in code:** the Arduino name printed on the board (`D13`, `A0`) for pins on
  the Arduino-style rows; the port name (`PA5`) for morpho-only pins.
- **Pins that the shipped solder bridges disconnect or reserve** (D0 and D1 are expected to
  be among them) are decided from UM1724's default-state table, not from memory.
- **5 V tolerant pins** get the tag `5v-tolerant` only where the chip's datasheet marks the
  pin FT.

