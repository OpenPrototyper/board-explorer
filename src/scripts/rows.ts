/**
 * Opens every closed <details> that holds `el`, and `el` itself if it is one; a list item that holds one row (a pin's,
 * a part's) opens that row too. Returns whether any opened.
 */
export function openTo(el: Element | null): boolean {
  let opened = false;
  const own = el?.querySelector?.<HTMLDetailsElement>(':scope > details');
  if (own && !own.open) {
    own.open = true;
    opened = true;
  }
  for (let n: Element | null = el; n; n = n.parentElement) {
    if (n.tagName === 'DETAILS' && !(n as HTMLDetailsElement).open) {
      (n as HTMLDetailsElement).open = true;
      opened = true;
    }
  }
  return opened;
}

/**
 * Opens the row a same-page link or the address points into: at load, on hashchange, and on a click of a link to "#…"
 * (before the browser's jump). With the model drawn (`bx-3d` on <html>) a part's address is not a row's:
 * src/scripts/parts.ts shows that part's card and keeps the stage on screen, so its row in the list stays as it is.
 */
export function initRows(root: Document = document): void {
  const target = (hash: string): Element | null => {
    if (hash.length < 2) return null;
    if (hash.startsWith('#part-') && root.documentElement.classList.contains('bx-3d')) return null;
    try {
      return root.getElementById(decodeURIComponent(hash.slice(1)));
    } catch {
      return null; // a malformed %-escape names nothing
    }
  };
  // At load and on hashchange the browser has jumped already, and the row grows after that: the target is brought back
  // into view.
  const reveal = (hash: string): void => {
    const el = target(hash);
    if (el && openTo(el)) {
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ block: 'start', behavior: calm ? 'instant' : 'smooth' });
    }
  };
  initPrintRows(window, root);
  reveal(location.hash);
  window.addEventListener('hashchange', () => reveal(location.hash));
  // A click opens the row before the browser's own jump, which then lands on it: no scroll of our own on top (a link
  // to the current address fires no hashchange, but still jumps). Not a click that opens the link elsewhere (a new tab
  // or window), nor one a script has taken over.
  root.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element | null)?.closest?.('a[href^="#"]');
    if (a) openTo(target(a.getAttribute('href')!));
  });
}

/**
 * Every row prints open, as every section printed in full before there were rows (base.css does it for browsers that
 * can style a details' content; this is for the rest). The rows that were closed are closed again afterwards.
 */
export function initPrintRows(target: EventTarget, root: ParentNode = document): void {
  let opened: HTMLDetailsElement[] = [];
  target.addEventListener('beforeprint', () => {
    opened = [...root.querySelectorAll<HTMLDetailsElement>('details.qrow')].filter((d) => !d.open);
    for (const d of opened) d.open = true;
  });
  target.addEventListener('afterprint', () => {
    for (const d of opened) d.open = false;
    opened = [];
  });
}
