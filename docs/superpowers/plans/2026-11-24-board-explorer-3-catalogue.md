# Board Explorer, plan 3: building the catalogue

> **For agentic workers:** this plan is run by the coordinating session, not handed to one implementer. It uses many agents side by side, which the owner asked for on 2026-11-24 ("you can deploy as many agents as possible to run in parallel"). Load the `workflow-authoring` skill before writing a workflow script.

**Goal:** Every board in `research/board-queue.json` is either live on the site as one commit, or parked with a note that says exactly what is missing.

**Architecture:** A board moves through five stations. The first four (research, second reader, data and geometry, data review) are done by agents that touch only that board's work folder, so any number of boards can be in them at once. The fifth (integrate, look, commit, deploy) is done by the coordinator, one board at a time, because it builds the site. Each recipe is proven on one pilot board before the rest of its boards start.

**Spec:** `docs/superpowers/specs/2026-11-24-board-explorer-design.md`, section 18. **Recipes:** `docs/recipes/README.md` and one file per recipe. **Queue:** `research/board-queue.json`.

## The gate

Do not start any station for any board until all three are true (spec 18.1):

1. The recipes exist for the board's category.
2. The owner has approved the recipes.
3. The session's model is Opus. The owner switches it; check the model named in the session before starting, and stop if it is not Opus.

Stations and what they need from the site:

| Station | Needs |
|---|---|
| 1 Research, 2 Second reader | Nothing. Can start the moment the gate opens. |
| 3 Data and geometry, 4 Data review | Plan 1b finished (the format, `board:validate`, the position tools). |
| 5 Integrate | Plan 1b finished. Plan 2 finished for the 3D look; a board integrated before plan 2 shows the flat drawing and is looked at again when plan 2 lands. |

## Rules for every station

- **Work folder:** `wip/boards/<id>/` holds `research.json`, then `board.json` and `README.md`. Agents write there and nowhere else in the repository. Downloads go to a scratch directory outside the repository, one new folder per download.
- **Models:** every agent in stations 1 to 4 runs on Opus. Name the model in every dispatch.
- **No agent commits, pushes or deploys.** The coordinator does.
- **A board is parked, not forced.** An agent that cannot source a pin, open a needed document, or express something true in the format stops and says so. The coordinator sets the board's `status` to `parked` with the agent's note and moves on.
- **Fix loops are short.** A station's reviewer findings go back to the same agent at most three times. A board still failing then is parked.
- **The queue file is the record.** After every station the coordinator updates the board's `status` (`queued`, `researching`, `researched`, `building`, `built`, `done`, `parked`) and `note`. Commit the queue file whenever it changes, together with the `wip/` folders, as `research: progress on <ids>`.
- **Order:** pilots first (queue entries with `pilot: true`), then the rest by `rank`. A board with `derivedFrom` waits until that board is `done`.

## Station 1: research

One agent per board. Its prompt:

> You are researching one development board for Board Explorer, a reference site for beginners where every fact links to the maker's own document. You write the research file only; someone else writes the page from it.
>
> Board: `<name>`, page id `<id>`, recipe `<recipe>`.
>
> Read, in this order: `docs/recipes/README.md` (sections 1 and 3 are your job; skim the rest so you know what the page will need), `docs/recipes/<recipe>.md`, and this board's entry in `research/scouting/<category>.json` (extract that entry; do not read the whole file). The worked example of a finished research file is `boards/esp32-devkitc-v4/research.json`.
>
> Write `wip/boards/<id>/research.json`. Open every source yourself today; the research map tells you where to look, it is not proof. For every header pin, every limit, every part a person can see, and every number the page will show, record the claim, the source key, where in the source it is, and the exact quote or table cell. Record every disagreement between sources. Follow the recipe's decisions; do not reopen them.
>
> Downloads go under `<scratch>/<id>/downloads/<n>/`, scripts under `<scratch>/<id>/scripts/`. Write nothing else in the repository. Do not commit.
>
> If a pin cannot be sourced, a needed document cannot be opened, or the recipe does not cover something you found, stop and report it instead of working around it.
>
> Return: status (done or blocked), the number of sources, facts and conflicts, anything the recipe got wrong or left out, and anything the page builder must be careful with.

Structured return: `{ status: 'done' | 'blocked', sources: number, facts: number, conflicts: number, recipeGaps: string[], notesForBuilder: string[], blockedBy: string[] }`.

## Station 2: the second reader

A different agent, given only the research file and the sources. Its prompt:

> You are the second reader for one board's research on Board Explorer. You have not seen how it was gathered, and you are not told what the first reader thought. Your job is to find what is wrong.
>
> Read `docs/recipes/README.md` section 1, then `wip/boards/<id>/research.json`. For every fact: open the source at the place named and decide whether the quote is there and whether it supports the claim as written. Check the pin order of every header against the maker's table or drawing, pin by pin, from the source and not from the file's own summary. Look for what a beginner would be hurt by and the file does not mention: a pin read at reset, a pin wired to something on the board, a voltage or current limit, a difference between board revisions.
>
> Do not edit the facts. Add a `secondPass` list to the file: one entry per fact id with `confirmed`, `wrong` (say what the source says), or `unsupported` (the source does not say it), and a `missing` list of sourced things that should be added.
>
> Return: counts of confirmed, wrong, unsupported and missing, and one line per fact that is not confirmed.

Anything not confirmed goes back to the station 1 agent to correct or remove, then the second reader checks only those entries again. The board moves on when every fact is confirmed.

## Station 3: data and geometry

One agent per board, after its research is confirmed. Its prompt:

> You are writing the page data for one development board on Board Explorer.
>
> Board: `<name>`, page id `<id>`, recipe `<recipe>`.
>
> Read `docs/recipes/README.md` in full, `docs/recipes/<recipe>.md`, `src/schema/board.ts`, the worked example `boards/esp32-devkitc-v4/` (all three files), and `wip/boards/<id>/research.json`. <For a derived board: "Start from `boards/<derivedFrom>/board.json`. Keep what the research confirms is the same; re-derive every pin, part and limit that differs.">
>
> Write `wip/boards/<id>/board.json` and `wip/boards/<id>/README.md`. Every fact on the page comes from the research file; if you need a fact it does not have, stop and report it rather than adding it from memory. For geometry, download the file the recipe names into your scratch directory, run the position tool with the `--top` value the recipe gives, and take outline, holes, header origins and part positions from its output. Choose shapes only from the shape library.
>
> Run `npm run board:validate -- <id> --dir wip/boards/<id>` until it passes. Run nothing else that builds the site: other boards are being written beside yours.
>
> Write nothing outside `wip/boards/<id>/` and your scratch directory. Do not commit.
>
> Return: status, the validator's summary line, every estimate you made, every `box` shape and why, and anything you left out because the research did not support it.

## Station 4: data review

A different agent. Its prompt:

> You are reviewing one board's page data on Board Explorer before it is published. Assume it contains mistakes and find them.
>
> Read `docs/recipes/README.md`, `docs/recipes/<recipe>.md`, `wip/boards/<id>/research.json` and `wip/boards/<id>/board.json` with its README.
>
> Check, pin by pin, that name, printed label, number used in code, category, buses, tags and warning agree with the research file. Check every limit row against its fact. Check that every citation supports the sentence it is attached to. Check the recipe's decisions were followed. Check the voice rules. Check the geometry for sense: headers inside the outline, pin 1 of each header at the end the research says, sockets at the edges facing outward, nothing overlapping that could not overlap in real life.
>
> Do not edit the files. Return findings as a list, each with the JSON path, what is wrong, the evidence, and a severity: `wrong` (a reader would be misled), `unsupported` (not in the research), or `polish`.

`wrong` and `unsupported` findings go back to the station 3 agent, at most three rounds. `polish` findings are applied if the round happens anyway.

## Station 5: integrate (the coordinator, one board at a time)

- [ ] Move the folder: `git mv wip/boards/<id> boards/<id>` (or move and add, if it was never committed).
- [ ] `npm run board:check -- <id>`. It validates, builds and saves screenshots.
- [ ] Look at the screenshots. Send them to a fresh agent with the maker's own pinout picture URL from the research file and this question only: "Is pin 1 of each header, and is the USB socket, on the same side as in the maker's picture? Does anything overlap, clip or look impossible?" A board that fails the mirror check goes back to station 3.
- [ ] `npm test` and `npm run test:e2e`.
- [ ] Commit exactly the board's folder and the queue file: `board: add <name>`.
- [ ] Deploy (below). Open the board's page on the deployed site through an authenticated request and confirm it answers.
- [ ] Set the queue entry to `done`.

## After each pilot

Before the rest of a recipe's boards start, the coordinator reads the pilot's station returns (`recipeGaps`, estimates, review findings) and edits the recipe: a decision that was missing is added under "Decisions already made"; a step that failed is corrected. Commit as `docs: <recipe> recipe after its pilot`. Then start the remaining boards of that recipe together.

## Deploying

Set up once, when plan 1 is finished and before any board beyond the first:

- [ ] `vercel link` this folder to a new project named `board-explorer` in the team `aimarkets-projects`. `.vercel/` is git-ignored.
- [ ] **Before the first deploy,** turn on Vercel Authentication for **All Deployments** on the project (API field `ssoProtection: { deploymentType: "all" }`; the dashboard path is Project, Settings, Deployment Protection). A project's first deploy goes to production, and a new project's default leaves the production address public. If the command line cannot set it, ask the owner to set it in the dashboard and wait.
- [ ] Deploy only built files, so no source, research or work folder leaves this machine: `vercel pull --yes --environment=production`, `vercel build --prod`, `vercel deploy --prebuilt --prod`.
- [ ] Confirm the protection: a request with no login to the production address must be refused or sent to Vercel's login. If the page comes back, remove the deployment and stop.
- [ ] Give the owner the production address. They open it signed in to Vercel as `aimarket`.

After each board: `vercel build --prod`, then `vercel deploy --prebuilt --prod`. Never deploy with a failing test. Going public later is the owner's decision and one setting.

## Running the stations as a workflow

One workflow run per batch of boards, stations 1 to 4 as a pipeline so each board advances as soon as its own previous station finishes. Sketch:

```js
export const meta = { name: 'board-batch', description: 'Research, check, write and review a batch of boards', phases: [{ title: 'Research' }, { title: 'Second reader' }, { title: 'Data' }, { title: 'Review' }] }
// args: [{ id, name, recipe, category, derivedFrom }]
const done = await pipeline(args,
  b => researchUntilConfirmed(b),     // stations 1 and 2, with the correction loop
  r => r.status === 'done' ? buildUntilReviewed(r.board) : r,   // stations 3 and 4, with the fix loop
)
return done   // per board: status, summaries, findings left, notes for the coordinator
```

Stations 3 and 4 are skipped, and the board is returned as `researched`, when plan 1b is not finished yet. Keep a batch to one recipe's boards plus pilots of other recipes, about ten boards, so the coordinator can integrate what comes back before starting the next batch.

## What the owner sees

The deployed site gains one board per integration. `research/board-queue.json` always says where every board stands. Parked boards are listed with what each needs, at the end of every batch, in the coordinator's report to the owner.
