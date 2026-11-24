# Board Explorer

A local static website (Astro) that explains development boards to beginners.

## Run

    npm install
    npm run dev

The server listens on 127.0.0.1 port 4321 only. From the laptop, open a tunnel and browse:

    ssh -N -L 4321:127.0.0.1:4321 you@your-server

Then open http://localhost:4321.

## Test

    npm test          # unit tests (Vitest)
    npm run test:e2e  # browser tests (Playwright, desktop and phone); builds and previews the site itself
    npm run check     # astro check (types)
    npm run build     # static build into dist/

If Playwright reports a missing browser, run `npx playwright install chromium`.

## Where boards live

Each board is a single data file, added in a later task of the build; the pages are generated from those files. Design notes, research and reference mockups are in `docs/`, `research/` and `reference/`.
