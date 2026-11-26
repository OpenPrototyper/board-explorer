/*
 * Selecting a part (spec 11.3). A tap on a part of the model or on its label (src/scripts/stage3d.ts sends
 * `bx:part-tap`), or a "Show on board" button in "Parts on the board", swaps the panel beside the stage from Watch
 * out to that part (PartPanel.astro), and the stage shows it: `bx:part` on the document, detail `{ part }` (null once
 * cleared), which the stage passes to the viewer's selectPart. Until the model is drawn the stage carries the choice
 * as `data-selected-part`, and the viewer takes it from there once mounted.
 *
 * The address names the part (`#part-<id>`), and a page loaded with that address opens on it; a link to `#part-<id>`
 * on the page, or the address edited, picks that part, and a `#part-` the board has not got, or an empty `#`, lets go.
 * All of this needs the model: without WebGL (no `bx-3d` on <html>, set by the stage) the buttons stay hidden and the
 * address is just a link to the part's entry in the list. If the model is lost (`bx:3d-off`), the part goes too.
 *
 * The stage's status line (always in the layout, a polite live region) says "<part> selected", so a tap on the model
 * is announced. Back, or Escape in the panel, returns focus to what picked the part when it is still there to take it.
 */

/** The part after `current` in `order` (`dir` 1) or before it (-1), wrapping at both ends; from none, the first or the last. */
export function stepPart(order: string[], current: string | null, dir: 1 | -1): string {
  const i = current === null ? -1 : order.indexOf(current);
  if (i < 0) return dir === 1 ? order[0]! : order[order.length - 1]!;
  return order[(i + dir + order.length) % order.length]!;
}

const PREFIX = 'part-';

/** The part an address's hash names: its id, '' for a hash that names none (or no hash), null for any other hash. */
function partOf(hash: string): string | null {
  if (hash === '' || hash === '#') return '';
  if (!hash.startsWith(`#${PREFIX}`)) return null;
  try {
    return decodeURIComponent(hash.slice(PREFIX.length + 1));
  } catch {
    return ''; // a malformed address names no part
  }
}

export function initParts(root: Document = document): void {
  const stage = root.getElementById('stage');
  const panel = root.getElementById('part-panel');
  const body = panel?.querySelector<HTMLElement>('.part-body');
  if (!stage || !panel || !body) return;
  const html = root.documentElement;
  const templates = new Map([...root.querySelectorAll<HTMLTemplateElement>(`template[id^="${PREFIX}tpl-"]`)]
    .map((t) => [t.id.slice(`${PREFIX}tpl-`.length), t]));
  const order = [...templates.keys()];
  // Watch out, the panel's default: the panel holding its heading. A board may have none.
  const watchHead = root.getElementById('watch');
  const watch = watchHead?.closest<HTMLElement>('.panel') ?? null;
  const status = stage.querySelector<HTMLElement>('.part-status');
  let current: string | null = null;
  /** What picked the part shown (its "Show on board" button, its label), for focus to go back to. */
  let opener: HTMLElement | null = null;

  const reduce = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;

  /**
   * On a phone the stage keeps to 55% of the screen while a part is shown (base.css): the canvas gets that less the
   * rest of the stage, but for the colour key, which gives way: its padding and its bar of buttons, which gains the
   * 3D buttons once the model is drawn and wraps to more rows on a narrow screen (so it is watched).
   */
  const fit = (): void => {
    if (current === null) return;
    const css = getComputedStyle(stage);
    let rest = parseFloat(css.paddingTop) + parseFloat(css.paddingBottom);
    for (const el of stage.children) if (!el.matches('.scene, .key')) rest += (el as HTMLElement).offsetHeight;
    stage.style.setProperty('--bx-chrome', `${Math.ceil(rest)}px`);
  };
  const bar = stage.querySelector('.stage-bar');
  if (bar && typeof ResizeObserver !== 'undefined') new ResizeObserver(fit).observe(bar);

  /**
   * Brings the stage on screen, as a "Show on board" button does. Where the panel sits under the stage (a phone), the
   * stage's top goes to the top of the screen, so the model and the panel's heading are on screen together.
   */
  const reveal = (): void => {
    if (html.classList.contains('bx-full')) return;
    const behavior = reduce() ? 'auto' : 'smooth';
    const s = stage.getBoundingClientRect();
    const head = body.querySelector('h2')?.getBoundingClientRect();
    if (head && !panel.hidden && head.top >= s.bottom - 1) {
      if (s.top < 0 || head.bottom > window.innerHeight) stage.scrollIntoView({ block: 'start', behavior });
    } else stage.scrollIntoView({ block: 'nearest', behavior });
  };

  /** Whether focus can go to `el` now: in the page, shown, and not shut out (as the page is in full screen). */
  const focusable = (el: HTMLElement | null): el is HTMLElement =>
    !!el && el.isConnected && !el.closest('[inert]') && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';

  /**
   * Shows `id`'s part (null: back to Watch out). `focus`: the panel's heading takes focus (a button picked it).
   * `from`: what picked it, for focus to go back to when the part is put away.
   */
  const select = (id: string | null, opts: { reveal?: boolean; focus?: boolean; from?: HTMLElement | null } = {}): void => {
    const next = id !== null && templates.has(id) ? id : null;
    // The part already shown, or nothing to clear (a tap on the board): the camera, the panel, the address and the
    // status line stay as they are. A button that asked for the part still gets it on screen and focused; a tap on
    // the model, which is on screen already, moves nothing.
    if (next === current) {
      if (next && opts.focus) {
        if (opts.reveal !== false) reveal();
        body.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
      }
      return;
    }
    const hadFocus = panel.contains(root.activeElement);
    if (current === null) opener = opts.from ?? null;
    current = next;
    if (next) {
      body.replaceChildren(templates.get(next)!.content.cloneNode(true));
      panel.hidden = false;
      if (watch) watch.hidden = true;
      stage.dataset.selectedPart = next;
      fit();
    } else {
      panel.hidden = true;
      body.replaceChildren();
      if (watch) watch.hidden = false;
      delete stage.dataset.selectedPart;
    }
    if (status) status.textContent = next ? `${body.querySelector('h2')?.textContent?.trim() ?? next} selected` : '';
    // The address names the part, without the jump to its entry that setting location.hash would make.
    history.replaceState(history.state, '', next ? `#${PREFIX}${next}` : location.pathname + location.search);
    root.dispatchEvent(new CustomEvent('bx:part', { detail: { part: next } }));
    if (next && opts.reveal !== false) reveal();
    if (next && opts.focus) body.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
    // Focus in the panel would be lost as it hides: what picked the part takes it back, else Watch out, else the
    // stage (in full screen, where Watch out is out of reach).
    if (!next && hadFocus) {
      if (focusable(opener)) opener.focus();
      else {
        watchHead?.setAttribute('tabindex', '-1');
        const home = focusable(watchHead) ? watchHead : [...stage.querySelectorAll<HTMLElement>('button')].find(focusable);
        home?.focus({ preventScroll: true });
      }
    }
    if (!next) opener = null;
  };

  for (const b of root.querySelectorAll<HTMLButtonElement>('#parts button[data-part]')) {
    b.addEventListener('click', () => select(b.dataset.part!, { focus: true, from: b }));
  }
  panel.querySelector('[data-part-back]')?.addEventListener('click', () => select(null));
  for (const b of panel.querySelectorAll<HTMLButtonElement>('[data-part-step]')) {
    b.addEventListener('click', () => select(stepPart(order, current, b.dataset.partStep === '-1' ? -1 : 1)));
  }
  panel.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || current === null) return;
    e.preventDefault();
    select(null);
  });
  // A tap on a part of the model or its label; null for a tap on the board or empty stage. A label picked from the
  // keyboard (or clicked, where that focuses it) is what focus goes back to.
  root.addEventListener('bx:part-tap', (e) => {
    const at = root.activeElement;
    const label = at instanceof HTMLElement && at.matches('.bx-label') && stage.contains(at) ? at : null;
    select((e as CustomEvent<{ part: string | null }>).detail.part, { from: label });
  });
  // The model was lost (src/scripts/stage3d.ts falls back to the drawing): nothing shows the part any more.
  root.addEventListener('bx:3d-off', () => select(null));

  // A link to a part on the page, or the address edited, picks that part, as a page opened there does (the browser
  // has jumped to the part's entry in the list: the stage is brought back on screen). A `#part-` the board has not
  // got, or an empty `#`, lets go; a jump to anything else (a pin's row) leaves the part as it is.
  window.addEventListener('hashchange', () => {
    const asked = partOf(location.hash);
    if (asked === null || !html.classList.contains('bx-3d')) return;
    select(templates.has(asked) ? asked : null);
  });

  // A page opened at #part-<id> opens on that part. The browser has jumped to the part's entry in the list by then,
  // or does at load: the stage is brought back on screen after that.
  const asked = partOf(location.hash);
  if (html.classList.contains('bx-3d') && asked && templates.has(asked)) {
    select(asked, { reveal: false });
    if (root.readyState === 'complete') reveal();
    else window.addEventListener('load', () => requestAnimationFrame(reveal), { once: true });
  }
}
