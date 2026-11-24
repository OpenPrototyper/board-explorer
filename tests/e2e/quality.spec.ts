import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const pages = ['/', '/boards/esp32-devkitc-v4/', '/boards/esp32-devkitc-v4/datasheet/', '/families/esp32/', '/makers/espressif/', '/add-a-board/'];
const widths = [320, 360, 390, 768, 1280];

for (const path of pages) {
  test(`${path} has no console errors and no failed requests`, async ({ page }) => {
    const problems: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
    page.on('pageerror', (e) => problems.push(String(e)));
    page.on('requestfailed', (r) => problems.push(`failed: ${r.url()}`));
    page.on('request', (r) => { if (!/^(http:\/\/127\.0\.0\.1:4321|data:|blob:)/.test(r.url())) problems.push(`external: ${r.url()}`); });
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    expect(problems).toEqual([]);
  });

  test(`${path} does not scroll sideways at any supported width`, async ({ page }) => {
    for (const width of widths) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(over, `${path} at ${width}px`).toBe(0);
    }
  });

  for (const scheme of ['light', 'dark'] as const) {
    test(`${path} passes automated accessibility checks in ${scheme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(path);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
    });
  }
}

test('interactive targets are at least 44 px tall', async ({ page }) => {
  await page.goto('/boards/esp32-devkitc-v4/');
  const short = await page.locator('button:visible, header a:visible').evaluateAll((els) =>
    els.filter((e) => e.getBoundingClientRect().height < 44).map((e) => e.textContent!.trim()));
  expect(short).toEqual([]);
});

test('reduced motion removes transitions', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/boards/esp32-devkitc-v4/');
  const d = await page.locator('#stage svg .pad.pn').first().evaluate((e) => getComputedStyle(e).transitionDuration);
  expect(d).toBe('0s');
});
