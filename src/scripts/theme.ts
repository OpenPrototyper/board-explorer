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
  let picked = false;
  const stored = (): string | null => {
    try {
      return localStorage.getItem(THEME_KEY);
    } catch {
      return null;
    }
  };
  buttons.forEach((b) =>
    b.addEventListener('click', () => {
      const t = nextTheme(resolveTheme(root.dataset.theme ?? null, false));
      picked = true;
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
  // Nothing picked: the head script followed the device when the page loaded, and this follows it when it changes
  // (a phone going dark at sunset). Everything that reads the theme, the 3D stage too, follows data-theme. A browser
  // without matchMedia, or whose media lists cannot be listened to, just keeps the theme it loaded with.
  const device = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  if (typeof device?.addEventListener !== 'function') return;
  device.addEventListener('change', () => {
    if (picked) return;
    const t = resolveTheme(stored(), device.matches);
    if (root.dataset.theme !== t) root.dataset.theme = t;
    paint();
  });
}
