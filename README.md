# Board Explorer

A static website (Astro) that explains development boards to beginners. It has a home page with search and board families, a board page with a flat pinout drawing (colour key, pin pop-ups, full screen), a printable generated datasheet for each board, family and maker pages, and an "Add a board" page. Every fact links to its source.

Live at https://board-explorer.vercel.app. Made by [Open Prototype](https://links.openprototype.dev/).

## Run

    npm install
    npm run dev                       # development server
    npm run build && npm run preview  # built site, served from dist/

Both servers bind to 127.0.0.1 port 4321 only. Reach them from another machine through an SSH tunnel to that port.

## Test

    npm test          # unit tests (Vitest)
    npm run test:e2e  # browser tests (Playwright, desktop and phone); builds and previews the site itself
    npm run check     # astro check (types)

The end-to-end suite includes whole-site gates in `tests/e2e/quality.spec.ts`: no console errors, no external requests, no sideways scroll at five widths, axe WCAG 2 A/AA in both themes, 44 px buttons and header links, reduced motion.

If Playwright reports a missing browser, run `npx playwright install chromium`.

## Adding a board

Each board is a single data file; the pages are generated from it. The recipe for adding one is in `docs/recipes/README.md`, and the list of boards still to do is `research/board-queue.json`. The plans are in `docs/superpowers/plans/`:

- 1b: catalogue groundwork
- 2: the 3D viewer
- 3: building the catalogue

Design notes, research and reference mockups are in `docs/`, `research/` and `reference/`.

## Open items

- The Tang Nano 20K needs a multimeter test of pins 25 and 26 before its data is final.

## Licence

The code is under the MIT License (`LICENSE`). The board data in `boards/` is under CC BY-SA 4.0 (`boards/LICENSE.md`). The fonts are under the SIL Open Font License 1.1, and three.js under the MIT License.

Board Explorer is not made, endorsed or sponsored by any board maker. Product and company names are trademarks of their owners; Raspberry Pi is a trademark of Raspberry Pi Ltd.
