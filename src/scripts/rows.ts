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

/** Opens the row a same-page link or the address points into: at load, on hashchange, and on a click of a link to "#…" (before the browser's jump). */
export function initRows(root: Document = document): void {
  const target = (hash: string): Element | null => {
    if (hash.length < 2) return null;
    try {
      return root.getElementById(decodeURIComponent(hash.slice(1)));
    } catch {
      return null; // a malformed %-escape names nothing
    }
  };
  const reveal = (hash: string): void => {
    const el = target(hash);
    // The row grows after the browser has jumped, so the target is brought back into view.
    if (el && openTo(el)) {
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ block: 'start', behavior: calm ? 'instant' : 'smooth' });
    }
  };
  initPrintRows(window, root);
  reveal(location.hash);
  window.addEventListener('hashchange', () => reveal(location.hash));
  // Before the browser's own jump, so it lands on an open row (a link to the current address fires no hashchange).
  root.addEventListener('click', (e) => {
    const a = (e.target as Element | null)?.closest?.('a[href^="#"]');
    if (a) reveal(a.getAttribute('href')!);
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
