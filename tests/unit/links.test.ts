import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const sources = (readdirSync(join(root, 'src'), { recursive: true }) as string[])
  .filter((f) => /\.(astro|ts)$/.test(f))
  .map((f) => ({ file: f, text: readFileSync(join(root, 'src', f), 'utf8') }));

describe('links', () => {
  // A relative link breaks when the host serves a page without its trailing slash.
  it('are never relative to the current page', () => {
    const relative = sources.flatMap(({ file, text }) =>
      [...text.matchAll(/href\s*[=:]\s*\{?\s*["'`](\.\.?\/[^"'`]*)/gi)].map((m) => `${file}: ${m[1]}`));
    expect(relative).toEqual([]);
  });
  it('get their trailing slash on Vercel, as Astro builds them', () => {
    const vercel = JSON.parse(readFileSync(join(root, 'vercel.json'), 'utf8'));
    expect(vercel.trailingSlash).toBe(true);
  });
});
