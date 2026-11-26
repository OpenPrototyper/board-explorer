const leavers = new WeakMap<Document, () => Promise<void>>();

/**
 * Leaves full screen for a jump to somewhere else on the page, such as a pin's row: the page does not go back to
 * where it was, and focus is left to the caller. Resolves once the page is back (the browser's own full screen ends
 * a moment later), at once when the stage is not in full screen.
 */
export function leaveFullscreen(root: Document = document): Promise<void> {
  return leavers.get(root)?.() ?? Promise.resolve();
}

const nextFrame = (): Promise<void> => new Promise((done) => requestAnimationFrame(() => done()));

/**
 * Full screen for the stage, whatever it holds. The CSS mode (`is-full` on the stage, `bx-full` on <html>) always
 * works; the browser's own full screen is requested on top of it where it exists, and its refusal changes nothing.
 * While it is on, everything outside the stage is inert, so Tab and screen readers stay inside it.
 *
 * The selected part's panel (src/scripts/parts.ts), beside the stage on the page, travels into the stage's scene
 * while it is full screen, where it is a card over the model's lower part (base.css), and back to its place after.
 */
export function initFullscreen(root: Document = document): void {
  const stage = root.getElementById('stage');
  const button = stage?.querySelector<HTMLButtonElement>('[data-fullscreen]');
  if (!stage || !button) return;
  const html = root.documentElement;
  const pop = root.getElementById('bx-pop');
  const card = root.getElementById('part-panel');
  const scene = stage.querySelector('.scene');
  // Where the panel goes back to.
  const cardHome = root.createComment(' the selected part\'s panel, while the stage is full screen ');
  let scrollY = 0;
  let full = false;
  /** Whether the browser's own full screen has come on since ours did: only its end, not a late note, leaves ours. */
  let native = false;
  let shut: Element[] = [];

  const carry = (on: boolean): void => {
    if (!card || !scene || stage.contains(card) === on) return;
    if (on) {
      card.before(cardHome);
      scene.append(card);
    } else cardHome.replaceWith(card);
  };

  // Inert: the siblings of the stage and of each of its ancestors up to <body>. Only what this script set is undone.
  const shutOut = (on: boolean): void => {
    for (const el of shut) el.removeAttribute('inert');
    shut = [];
    if (!on) return;
    for (let at: Element = stage; at !== root.body && at.parentElement; at = at.parentElement) {
      for (const el of at.parentElement.children) {
        if (el === at || el.hasAttribute('inert')) continue;
        el.setAttribute('inert', '');
        shut.push(el);
      }
    }
  };

  // `restore`: go back to the old scroll position and to the button (leaving by the button or Escape).
  const set = (on: boolean, restore = true): Promise<void> => {
    if (on === full) return Promise.resolve();
    full = on;
    native = false;
    if (on) scrollY = window.scrollY;
    stage.classList.toggle('is-full', on);
    html.classList.toggle('bx-full', on);
    button.setAttribute('aria-pressed', String(on));
    button.textContent = on ? 'Exit full screen' : 'Full screen';
    // The browser shows only what is inside the full-screen element, so the pop-up and the part's panel travel with
    // the stage. Before shutting the rest out, which would shut out the panel too.
    if (pop) (on ? stage : root.body).append(pop);
    carry(on);
    shutOut(on);
    if (on) {
      if (stage.requestFullscreen) stage.requestFullscreen().catch(() => { /* refused: the CSS mode still works */ });
      return Promise.resolve();
    }
    const left = root.fullscreenElement ? root.exitFullscreen().catch(() => {}) : Promise.resolve();
    if (restore) {
      // At once, and again when the browser's own full screen has ended: until then the stage is still out of the
      // page's flow, and where it sits above the place (on a phone, right under the board's name) the browser keeps
      // what was on screen in view as the stage comes back (scroll anchoring), which moves the page by its height.
      const back = () => window.scrollTo({ top: scrollY, behavior: 'instant' });
      back();
      button.focus({ preventScroll: true });
      void left.then(back);
    }
    return left;
  };

  leavers.set(root, () => (full ? set(false, false).then(nextFrame) : Promise.resolve()));
  button.addEventListener('click', () => { void set(!full); });
  root.addEventListener('fullscreenchange', () => {
    // Leaving the browser's full screen by any means (its own Escape, a gesture) leaves ours too. A note that comes
    // late, from a full screen left before ours was entered again, says nothing about this one.
    if (!root.fullscreenElement) {
      if (native) void set(false);
    } else if (root.fullscreenElement === stage) {
      if (full) native = true;
      // A request granted only after ours was already left is undone.
      else root.exitFullscreen().catch(() => {});
    }
  });
  // Capture phase: an open pin pop-up takes the first Escape, as it does outside full screen, and so does the part's
  // card when the key is pressed in it (it puts the part away).
  root.addEventListener('keydown', (e) => {
    const inCard = !!card && !card.hidden && card.contains(e.target as Node);
    if (e.key === 'Escape' && full && (!pop || pop.hidden) && !inCard) void set(false);
  }, true);
}
