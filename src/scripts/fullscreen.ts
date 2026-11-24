/**
 * Full screen for the stage, whatever it holds. The CSS mode (`is-full` on the stage, `bx-full` on <html>) always
 * works; the browser's own full screen is requested on top of it where it exists, and its refusal changes nothing.
 */
export function initFullscreen(root: Document = document): void {
  const stage = root.getElementById('stage');
  const button = stage?.querySelector<HTMLButtonElement>('[data-fullscreen]');
  if (!stage || !button) return;
  const html = root.documentElement;
  const pop = root.getElementById('bx-pop');
  let scrollY = 0;
  let full = false;

  const set = (on: boolean): void => {
    if (on === full) return;
    full = on;
    if (on) scrollY = window.scrollY;
    stage.classList.toggle('is-full', on);
    html.classList.toggle('bx-full', on);
    button.setAttribute('aria-pressed', String(on));
    button.textContent = on ? 'Exit full screen' : 'Full screen';
    // The browser shows only what is inside the full-screen element, so the pop-up travels with the stage.
    if (pop) (on ? stage : root.body).append(pop);
    if (on) {
      if (stage.requestFullscreen) stage.requestFullscreen().catch(() => { /* refused: the CSS mode still works */ });
    } else {
      if (root.fullscreenElement) root.exitFullscreen().catch(() => {});
      window.scrollTo(0, scrollY);
      button.focus({ preventScroll: true });
    }
  };

  button.addEventListener('click', () => set(!full));
  // Leaving the browser's full screen by any means (its own Escape, a gesture) leaves ours too.
  root.addEventListener('fullscreenchange', () => { if (!root.fullscreenElement) set(false); });
  // Capture phase: an open pin pop-up takes the first Escape, as it does outside full screen.
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && full && (!pop || pop.hidden)) set(false);
  }, true);
}
