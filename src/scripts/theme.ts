export type Theme = 'light' | 'dark';

export const THEME_KEY = 'bx-theme';

export function resolveTheme(stored: string | null, prefersDark: boolean): Theme {
  if (stored === 'light' || stored === 'dark') return stored;
  return prefersDark ? 'dark' : 'light';
}

export function nextTheme(t: Theme): Theme {
  return t === 'dark' ? 'light' : 'dark';
}

function label(t: Theme): string {
  return t === 'dark' ? 'Switch to light' : 'Switch to dark';
}

export function initTheme(): void {
  const root = document.documentElement;
  const buttons = document.querySelectorAll<HTMLButtonElement>('[data-theme-switch]');
  const paint = () => {
    const t = resolveTheme(root.dataset.theme ?? null, false);
    buttons.forEach((b) => {
      const text = b.querySelector('[data-theme-label]');
      if (text) text.textContent = label(t);
    });
  };
  buttons.forEach((b) =>
    b.addEventListener('click', () => {
      const t = nextTheme(resolveTheme(root.dataset.theme ?? null, false));
      root.dataset.theme = t;
      try {
        localStorage.setItem(THEME_KEY, t);
      } catch {
        /* storage blocked: the choice lasts until the page is closed */
      }
      paint();
    }),
  );
  paint();
}
