import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Each family tile shows one of our own boards (spec 8), as two files, one per theme (tools/family-pictures.mjs).
const root = process.cwd();
const json = (path: string) => JSON.parse(readFileSync(join(root, path), 'utf8'));
const families: { id: string; picture?: string }[] = json('src/data/families.json');
const boards: { id: string; families: string[] }[] = readdirSync(join(root, 'boards'), { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(join(root, 'boards', d.name, 'board.json')))
  .map((d) => json(`boards/${d.name}/board.json`));
const pictured = families.filter((f) => boards.some((b) => b.families.includes(f.id)));
const files = pictured.flatMap((f) => ['light', 'dark'].map((t) => `public/families/${f.id}-${t}.webp`));

describe('family pictures', () => {
  it('has a family with a board to picture', () => {
    expect(pictured.length).toBeGreaterThan(0);
  });

  it.each(pictured.map((f) => [f.id, f.picture] as const))('%s: its picture is a board that lists the family', (id, picture) => {
    expect(picture, `${id} has no picture`).toBeTruthy();
    const board = boards.find((b) => b.id === picture);
    expect(board, `no board ${picture}`).toBeTruthy();
    expect(board!.families).toContain(id);
  });

  it.each(files)('%s exists and is under 40 000 bytes', (file) => {
    expect(existsSync(join(root, file)), `${file} is missing`).toBe(true);
    expect(statSync(join(root, file)).size).toBeLessThan(40_000);
  });

  it('weighs under 500 000 bytes in all', () => {
    const total = files.reduce((n, f) => n + (existsSync(join(root, f)) ? statSync(join(root, f)).size : 0), 0);
    expect(total).toBeLessThan(500_000);
  });
});
