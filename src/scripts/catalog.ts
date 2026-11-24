import { matches } from '../lib/catalog';

/** Search box, filter buttons and the "Find my board" form on the home page. State is not saved. */
export function initCatalog(): void {
  const input = document.querySelector<HTMLInputElement>('#q');
  const form = document.querySelector<HTMLFormElement>('#find');
  const status = document.querySelector<HTMLElement>('#find-status');
  const count = document.querySelector<HTMLElement>('#count');
  const empty = document.querySelector<HTMLElement>('#empty');
  const clear = document.querySelector<HTMLButtonElement>('#clear');
  const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-filter]')];
  const cards = [...document.querySelectorAll<HTMLElement>('#boards [data-card]')];
  if (!input || !form || !count || !empty) return;

  const active = () => buttons.filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.dataset.filter!);
  const isMatch = (el: HTMLElement) =>
    matches({ search: el.dataset.search ?? '', filters: (el.dataset.filters ?? '').split(' ').filter(Boolean) }, input.value, active());

  function apply(): HTMLElement[] {
    const shown = cards.filter(isMatch);
    for (const el of cards) el.hidden = !shown.includes(el);
    count!.textContent = `Showing ${shown.length} of ${cards.length} boards`;
    empty!.hidden = shown.length > 0;
    if (status) status.textContent = '';
    return shown;
  }

  input.addEventListener('input', apply);
  for (const b of buttons) {
    b.addEventListener('click', () => {
      b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
      apply();
    });
  }
  clear?.addEventListener('click', () => {
    input.value = '';
    for (const b of buttons) b.setAttribute('aria-pressed', 'false');
    apply();
    input.focus();
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const shown = apply();
    if (!status) return;
    if (!input.value.trim()) status.textContent = 'Type the name printed on your board first.';
    else if (shown.length === 0) status.textContent = `No board matches “${input.value.trim()}”.`;
    else if (shown.length === 1) location.href = `/boards/${shown[0]!.dataset.id}/`;
    else {
      status.textContent = `${shown.length} boards match. Pick one below.`;
      shown[0]!.querySelector<HTMLAnchorElement>('a[href]')?.focus();
    }
  });
}
