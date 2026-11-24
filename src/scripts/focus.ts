/** Pressing a key button again turns it off; a "Show on board" button always selects. */
export function nextFocus(current: string | null, clicked: string, reveal: boolean): string | null {
  return !reveal && current === clicked ? null : clicked;
}

export function initFocus(root: Document = document): void {
  const data = root.getElementById('bx-focus');
  if (!data?.textContent) return;
  const map: Record<string, string[]> = JSON.parse(data.textContent);
  // Key buttons only: <html data-focus> carries the current focus for CSS and must never become a button.
  const buttons = [...root.querySelectorAll<HTMLElement>('.kbtn[data-focus]')];
  const pins = [...root.querySelectorAll<HTMLElement>('.pn[data-pin]')];
  let current: string | null = null;

  const apply = (): void => {
    const lit = current ? new Set(map[current] ?? []) : null;
    for (const el of pins) {
      if (lit && !lit.has(el.dataset.pin!)) el.setAttribute('data-dim', '');
      else el.removeAttribute('data-dim');
    }
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.focus === current));
    const html = root.documentElement;
    if (current) html.dataset.focus = current;
    else delete html.dataset.focus;
    root.dispatchEvent(new CustomEvent('bx:focus', { detail: { focus: current, pins: current ? [...(map[current] ?? [])] : [] } }));
  };

  for (const b of buttons) {
    b.addEventListener('click', () => {
      const reveal = b.hasAttribute('data-reveal');
      current = nextFocus(current, b.dataset.focus!, reveal);
      apply();
      if (reveal) {
        const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
        root.getElementById('stage')?.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
      }
    });
  }
}
