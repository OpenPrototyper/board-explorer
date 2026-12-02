# Board Explorer: the calm board page, and pictures on the family tiles

Written 2026-12-02. It changes parts of the first design,
`docs/superpowers/specs/2026-11-24-board-explorer-design.md`: section 10.2 (board page), section 11.3
(selecting a part), the tile part of section 10.1 (home) and the card wording of section 11.6 (full
screen). Everything else in that document still holds, and where the two disagree on those sections
this one wins.

The owner chose the layout from a clickable mockup, version A "Quiet rows":
https://claude.ai/artifact/HmG3TPE95FgSQsH3ooDtiF. The script that made it is
`~/.cache/board-explorer-scratch/calm/gen.mjs` (outside the repository; it may be gone). The
mockup shows the look and the behaviour. Where this document and the mockup differ, this document
wins.

## 1. What the owner asked for, and why

In the owner's words: "i dont like how theres just information overload everywhere can u make things
less stimulation unless the user like clicks something to see more info for instance the board view
has a watch out panel on the right and its just too much words. and id rather the 3d view take of the
width that the right panel occupies since that is the main star of the site".

On the family tiles: "logos on the family selection side since people recognize logos better". The
makers' own rules rule logos out for all but one family (section 9), so the owner chose: "use our 3d
board pictures for tiles".

Why it matters: the site is for beginners and visual learners. Today the board page shows every
sentence at once. The Arduino UNO R3 page is 8,589 px tall at 1280 px wide and 19,036 px tall on a
390 px phone, and the 3D model, the reason people come, gets half the width and starts 480 px down.

## 2. Goals

1. The board page opens calm: the name, the model across the full width, then short one-line rows.
2. Nothing is removed. Every sentence, number and source that is on the page today is still on the
   page, one click away at most.
3. Safety warnings stay in sight: each Watch out item's title is visible without a click.
4. The model is the star: full width, on the first screen, and a picked part's details float over it
   instead of sitting beside it.
5. Family tiles are recognised by picture: each shows one of our own 3D board models.

## 3. Not in this change

- No change to any board's data file. This is layout only, so all 50 boards get it at once.
- The generated datasheet page stays as it is. It is the "everything, plain" version.
- The rest of the home page (search, featured stage, filters, board cards, colour key, sources text)
  is not redesigned here. Only the family tiles change. A calm pass over the home page is a later job.
- No maker logos anywhere, and no Board Explorer logo. Pictures on the 50 board cards are also later.
- Family pages, maker pages, the colour key page and "Add a board" are untouched.

## 4. What would make it a failure even if it works

- A warning a beginner needs is hidden with no sign that it exists.
- A number on the page with no source behind it (carried over from the first design).
- Text that only exists after a script runs. Search engines, find-in-page, printing and visitors
  with scripts off must all still get every sentence.
- The model and a picked part's text cannot be seen together.
- A page that needs a script to open a row.
- A maker's logo, or anything that looks like one, on the site.

## 5. Constraints

- Astro 6, TypeScript strict, the site's own CSS tokens (`src/styles/tokens.css`), three.js loaded
  lazily. No new dependency.
- Light and dark themes, phone to desktop, no sideways scroll from 320 px up.
- One component still renders a part's details for both places it appears (the row in the list and
  the card over the model), so the two cannot drift apart.
- The page still works with WebGL off (flat drawing) and with scripts off.
- The first design's voice rules apply to any new words (short, plain, no exclamation marks).

## 6. Approaches considered

**Rows that open on a click.**
- *The browser's own open/close element (`details` and `summary`).* Chosen. It works with scripts off,
  the hidden text stays in the page for search engines, keyboard and screen-reader support is built
  in, and it is the least code.
- A scripted accordion. More control over animation, but it breaks with scripts off and needs its
  own keyboard and screen-reader work.
- Clipped text that expands. The text is always read out in full by a screen reader, and it is the
  weakest for keyboard use.

**Where a picked part's details go.**
- *A card floating over the model.* Chosen. The owner saw it in the mockup. The card already exists
  for full screen; the camera already keeps a picked part clear of a card at the foot of the view and
  needs to learn to do the same for a card at the side.
- A side panel that appears and squeezes the model. The canvas resizes on every pick, and the model
  loses the width the owner asked for.
- A panel under the model. On a laptop the model and the text are then not on screen together.

**Pictures on the family tiles.**
- *Pictures made once by a tool and saved with the site.* Chosen. Fast, works with WebGL off, and the
  check tool already draws every board with the real viewer.
- A live 3D model in every tile. Eleven 3D canvases on one page is slow, and browsers cap how many a
  page may hold.
- The flat pinout drawing. It exists already, but it is not the 3D look the owner asked for.

The owner left these choices to me. They are my picks.

## 7. The board page

### 7.1 Top of the page

In this order:

1. Path (Boards / family / board), small and muted. Links as today.
2. One row: the board's name, then "made by <maker>" (the maker is a link, as today), then at the
   right two quiet text links, **Datasheet** and **Print pinout**. They do what today's two buttons
   do. The name is smaller than today: about `clamp(30px, 4.4vw, 46px)`.
3. For a community design only: the highlighted banner, in the same place as today. Its fixed words
   stay visible. The board's own note (what differs between factories) opens on a click, labelled
   "What differs between factories".
4. **Key facts** as one quiet line, the facts separated by a middle dot, each followed by its source
   numbers (section 7.6). No outlined pills.
5. **The stage** (section 7.2).
6. The board's summary sentence, with its source numbers, at most about 70 characters wide.

On one column (under 748 px, the breakpoint the page uses today) the order is: path, name row,
banner, stage, key facts, summary. So on a phone the model comes right after the name.

At every width a screen reader and the Tab key meet these blocks in the order they are seen. How that
is done is left to the builder (today a small script moves one block).

### 7.2 The stage

- It takes the full width of the page column, with the model or with the flat drawing.
- On a 1280 x 800 window, the name row, the whole stage (its bar, the model, the colour key) fit on
  the first screen without scrolling. The model's area is never under 360 px tall on a wide screen.
  The exact height rule is left to the builder.
- The stage's bar (3D, Pinout, Underside, Labels, Full screen), the colour key under the model, the
  "Drag to turn" hint, the pin pop-ups and the keyboard behaviour stay as they are.
- With WebGL off the flat drawing sits in the middle of the wide stage. It may be drawn larger than
  today's 403 px cap. That is left to the builder.

### 7.3 Picking a part (replaces 11.3 of the first design)

Click a part on the model, click its label, or press "Show on board" in its row. As today the camera
flies to it, it glows, and the header pads that carry its signals light up. What changes is where its
details go.

- **Stage 748 px wide or more** (in the page or in full screen): the details are a card over the
  right side of the model. Width about `min(380px, 44%)` of the stage, 12 px in from the top, right
  and bottom edges of the model's area, scrolling inside itself when the text is longer. It never
  covers the stage's bar or the colour key.
- **Narrower stage, in the page:** the card sits right under the stage, and the stage keeps to about
  55% of the screen's height while a part is shown, as today, so the model and the first lines of
  text are on screen together.
- **Narrower stage, in full screen:** the card over the foot of the model, as today.
- **The camera** frames the picked part in the middle of the part of the view the card leaves free:
  to the left of a side card, above a foot card. Today `partPose` in `src/viewer/camera.ts` takes
  `cover`, the share of the view's height covered at its foot. It needs the same for the share of the
  width covered at the right.
- **The card holds,** in this order: Previous, Next and Close; the part's name; its part number; its
  summary with source numbers; its fact table; "Pins it uses"; then two rows closed until clicked:
  **How it works** (the part's body paragraphs and its "Try it") and **Sources (n)**.
- Today's Back control becomes **Close** (a cross, with the accessible name "Close"). Escape closes
  the card too. Previous and Next step through the parts in the order they do today.
- There is no panel beside the stage any more, and Watch out no longer swaps places with a part.
- `#part-<id>` in the address still selects a part, as today, and the stage's status line still
  says which part was picked.
- Without the model (WebGL off or scripts off) there is no card. The part's row in the list carries
  the same details, as today.

### 7.4 Quiet rows

Every item under the stage is a row: one line (it may wrap on a phone) with a small chevron at its
right end. A click, Enter or Space opens it in place. Any number can be open at once. Every row is
closed when the page loads. A row is at least 44 px tall and shows the site's focus ring.

A row is the browser's own `details` element, so it opens with scripts off.

**A link that points inside a closed row opens that row.** This covers a source number (it opens
Sources at that entry), the pin pop-up's "See it in the list" (it opens that pin's row) and
`#part-<id>` when there is no model (it opens that part's row). With scripts on, a small script does
this in every browser. With scripts off it is left to the browser: Chromium opens the row by itself,
and in a browser that does not, the visitor lands on the closed row and opens it by hand. That is
acceptable. The automated tests stay on Chromium, as today; no other browser is added to them.

### 7.5 The sections under the stage

Each section has a heading and, beside it, a count in small muted type.

**Watch out.** One row per item, in the data's order. Closed: the item's badge and its title. Open:
its text with source numbers, and "Show on board" where the item lights pins (it lights them and
brings the stage into view, as today). The section is left out when a board has no items, as today.

**Every pin.** First one closed row, "How to read these names": the board's pin introduction and its
tag footnote (the "PWM*" line). Then one block per header, in a grid as today, with the header's
title and one row per pin:

- Closed: the pin's number, its name pill, "printed X" where the board prints something else, and
  its tags (Careful, the bus, PWM and so on). Exactly what today's row starts with.
- Open: the warning first in bold, then the bus roles, then the note, with source numbers.
- A pin with nothing more to say is a plain line with no chevron.
- The colour key still dims the rows that are not in the chosen group.

**Parts on the board.** A grid of rows, one per part, in the data's order.

- Closed: the part's name and, under it in muted type, the opening of its summary without source
  marks, cut to two lines by CSS. That muted line is hidden from screen readers (the name alone
  labels the row) and disappears when the row is open, because the full summary is then right below.
- Open: the same details the card shows, from the same component, with How it works and Sources as
  closed rows inside it, and a **Show on board** button where the part is on the model.

**Sources.** One row: "N documents, checked on <date>". Open: the numbered list with its links, and
the note on model accuracy.

### 7.6 Source numbers

On the board page a source mark is a small muted superscript number, not a blue number in square
brackets. It is still a link to that entry in Sources, with the accessible name "Source N". Marks
that sit together are separated by commas.

- They show on the key facts line, on the summary sentence and inside opened rows and the card.
- A closed row shows none.
- Following a source number opens the Sources row and scrolls to that entry (the rule in section
  7.4).

The datasheet page keeps its own source style.

### 7.7 Printing, scripts off, search

- **Print this pinout** prints what it prints today: the name, the pinout drawing and the pin lists
  with every pin's warning and note, without the controls. So every pin row prints open.
- With scripts off every row opens and closes, and "Show on board" buttons are hidden, as today.
- Every sentence is in the page's HTML when it arrives, inside its closed row.

## 8. The family tiles on the home page

Each tile shows, in this order: a picture of one board from that family, the family's name, and
"N boards". The one-line description leaves the tile; it is already the first line of the family's
own page. The whole tile is the link, as today.

- **The picture** is our own 3D model of that board, in the three-quarter view the stage opens with,
  with no labels and no background of its own, so it sits on the tile in light and dark themes (a
  transparent background, or one picture per theme: left to the builder).
- **Which board stands for each family** is a new field on the family, `picture`, holding a board id:

  | Family | Board pictured |
  |---|---|
  | Arduino | `arduino-uno-r3` |
  | ESP32 | `esp32-devkitc-v4` |
  | Raspberry Pi Pico | `raspberry-pi-pico` |
  | Raspberry Pi | `raspberry-pi-5` |
  | STM32 | `stm32-blue-pill` |
  | FPGA | `tang-nano-20k` |
  | Teensy | `teensy-4-0` |
  | ESP8266 | `nodemcu-esp8266` |
  | micro:bit | `microbit-v2` |
  | Adafruit Feather | `feather-rp2040` |
  | Seeed XIAO | `xiao-esp32c3` |

- **How the pictures are made:** a tool command draws each pictured board with the real viewer (the
  software-WebGL route `tools/board-check.mjs` already uses) and writes a small WebP file per family
  into the site's static files. The files are committed. Each is sharp on a 2x screen at tile size
  and under about 40 KB. The page gives each image its width and height, loads it lazily, and gives
  it an empty `alt`, because the family's name is right beside it.
- A unit test fails when a family that has boards has no `picture`, when the id is not a board in
  that family, or when the picture file is missing.
- After a pictured board's model changes, or the viewer's look changes, the tool is run again. The
  recipe README says so in one line.
- A family with no boards yet keeps today's "Coming soon" tile, without a picture.
- No maker's logo appears on any tile.

## 9. Why not logos

The owner asked whether logos could go on the tiles. I had the makers' published rules read on
2026-12-02 (notes: `~/.cache/board-explorer-scratch/calm/logo-rules.md`, outside the
repository):

- Arduino allows only its separate "Community Logo" on non-commercial sites, under CC BY-NC-SA 3.0,
  and bars its main logo from identifying third-party content.
- The Micro:bit Educational Foundation allows its logo only "in connection with the sale or
  distribution of genuine micro:bit products or services".
- Raspberry Pi and STMicroelectronics appear to need written permission. Their pages could not be
  read directly, so this rests on search summaries.
- Espressif, Adafruit, Seeed and PJRC publish no rule that covers this use.

The first design already lists "vendor logos ... redistributed without checking the licence" as a
failure. So tiles use our own pictures. Asking makers for permission is open to the owner later.

## 10. Calls I made (the owner has not confirmed these)

| Call | Why |
|---|---|
| The summary sentence moves under the model; the key facts stay above it on wide screens | The model comes first; the facts are one short line, the summary is the wordy part |
| Key facts keep their source numbers, in the quiet style | "A number with no source behind it" is a failure in the first design |
| Source marks become small grey superscripts on the board page | The blue bracketed numbers were a large part of the noise |
| The community banner keeps its fixed warning visible; only the board's own note folds away | The owner asked for a highlighted clone warning at the top |
| In a part's details, "How it works" and "Sources" are closed until clicked, in the card and in the list | Keeps an opened part short; the same component serves both places |
| The card goes to the right side in full screen too, on a wide stage | One rule for the card wherever the stage is wide |
| Today's Back button becomes Close | There is no Watch out panel to go back to |
| A part's closed row shows the start of its summary, cut to two lines by CSS | No text is parsed or rewritten, so no board data changes and nothing can be cut wrongly |
| The tile's one-line description is dropped | The picture and the name do the recognising; the words are on the family page |
| The eleven boards pictured on the tiles (table in section 8) | The best-known board of each family that the site has |
| Links into a closed row open it by script; with scripts off that is left to the browser, and tests stay on Chromium | Opening by script works everywhere; a second and third test browser is not worth it for this |

## 11. Left to the builder

- The stage's exact height rule, and how large the flat drawing may grow in a wide stage.
- How reading order follows visual order on one column.
- How every pin row prints open, and how following a source number opens the Sources row.
- Whether pictures are transparent or made per theme, their exact size, and the tool command's name.
- Spacing, type sizes and the chevron, within the mockup's look and the site's tokens.
- How the existing tests are reshaped. Tests that describe today's layout (Watch out beside the
  stage, the panel swap, text that is visible without a click) are rewritten to describe this one;
  none is deleted without a replacement that guards the same visitor need.

## 12. How we will know it is right

1. Arduino UNO R3 at 1280 x 800: the name row, the whole stage and the colour key are on the first
   screen, and the stage is as wide as the page column.
2. Nothing sits beside the stage. Each Watch out title is visible; no Watch out paragraph is visible
   until its row is opened.
3. The UNO R3 page is under half as tall as today: under 4,300 px at 1280 px wide and under 9,500 px
   at 390 px wide, with every row closed.
4. At 1280 px wide, picking a part on the model shows the card over the right of the stage, and the
   picked part is drawn clear of the card, to its left.
5. On a 390 px phone, picking a part shows its card under the stage with the model still on screen.
6. Every board page: no sideways scroll from 320 px to 1280 px, and the accessibility check passes
   with every row closed and with one row of each kind open.
7. Keyboard only: Tab reaches every row, Enter or Space opens it, the focus ring shows, Escape
   closes the card.
8. Scripts off: every row opens. WebGL off: the flat drawing fills the stage and the rows work.
9. The print preview of a board page shows every pin's warning and note.
10. With scripts on, following a source number lands on that entry in an opened Sources row, and
    "See it in the list" in a pin's pop-up opens that pin's row.
11. Every sentence that is on the UNO R3 page today is in the new page's HTML.
12. Home: each of the eleven tiles shows its board picture in light and in dark, the pictures add
    under 500 KB in total, and no maker's logo appears.
