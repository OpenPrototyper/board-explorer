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
 */
export function initFullscreen(root: Document = document): void {
  const stage = root.getElementById('stage');
  const button = stage?.querySelector<HTMLButtonElement>('[data-fullscreen]');
  if (!stage || !button) return;
  const html = root.documentElement;
  const pop = root.getElementById('bx-pop');
  let scrollY = 0;
  let full = false;
  let shut: Element[] = [];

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
    if (on) scrollY = window.scrollY;
    stage.classList.toggle('is-full', on);
    html.classList.toggle('bx-full', on);
    button.setAttribute('aria-pressed', String(on));
    button.textContent = on ? 'Exit full screen' : 'Full screen';
    // The browser shows only what is inside the full-screen element, so the pop-up travels with the stage.
    if (pop) (on ? stage : root.body).append(pop);
    shutOut(on);
    if (on) {
      if (stage.requestFullscreen) stage.requestFullscreen().catch(() => { /* refused: the CSS mode still works */ });
      return Promise.resolve();
    }
    const left = root.fullscreenElement ? root.exitFullscreen().catch(() => {}) : Promise.resolve();
    if (restore) {
      window.scrollTo(0, scrollY);
      button.focus({ preventScroll: true });
    }
    return left;
  };

  leavers.set(root, () => (full ? set(false, false).then(nextFrame) : Promise.resolve()));
  button.addEventListener('click', () => { void set(!full); });
  root.addEventListener('fullscreenchange', () => {
    // Leaving the browser's full screen by any means (its own Escape, a gesture) leaves ours too.
    if (!root.fullscreenElement) void set(false);
    // A request granted only after ours was already left is undone.
    else if (!full && root.fullscreenElement === stage) root.exitFullscreen().catch(() => {});
  });
  // Capture phase: an open pin pop-up takes the first Escape, as it does outside full screen.
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && full && (!pop || pop.hidden)) void set(false);
  }, true);
}
