import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Every listed board has a picture of its model, as two files, one per theme (tools/pictures.mjs). A family tile
// reuses the picture of the board its `picture` names (spec 8).
const root = process.cwd();
const json = (path: string) => JSON.parse(readFileSync(join(root, path), 'utf8'));
const families: { id: string; picture?: string }[] = json('src/data/families.json');
const boards: { id: string; families: string[] }[] = readdirSync(join(root, 'boards'), { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(join(root, 'boards', d.name, 'board.json')))
  .map((d) => json(`boards/${d.name}/board.json`));
const pictured = families.filter((f) => boards.some((b) => b.families.includes(f.id)));
const listedBoards = boards.filter((b) => !b.id.startsWith('zz-test-'));
const pic = (id: string) => ['light', 'dark'].map((t) => `public/pictures/${id}-${t}.webp`);
const files = listedBoards.flatMap((b) => pic(b.id));
const familyFiles = pictured.flatMap((f) => pic(f.picture ?? ''));

/** A WebP's size in pixels, from the header of its first chunk (VP8X, VP8 or VP8L); null for anything else. */
function webpSize(b: Buffer): { width: number; height: number } | null {
  if (b.length < 30 || b.toString('latin1', 0, 4) !== 'RIFF' || b.toString('latin1', 8, 12) !== 'WEBP') return null;
  const chunk = b.toString('latin1', 12, 16);
  if (chunk === 'VP8X') return { width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) };
  if (chunk === 'VP8 ') return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
  if (chunk === 'VP8L' && b[20] === 0x2f) {
    const bits = b.readUInt32LE(21);
    return { width: 1 + (bits & 0x3fff), height: 1 + ((bits >>> 14) & 0x3fff) };
  }
  return null;
}

describe('board pictures', () => {
  it('has boards to picture', () => {
    expect(listedBoards.length).toBeGreaterThan(0);
    expect(pictured.length).toBeGreaterThan(0);
  });

  it.each(pictured.map((f) => [f.id, f.picture] as const))('%s: its picture is a board that lists the family', (id, picture) => {
    expect(picture, `${id} has no picture`).toBeTruthy();
    const board = boards.find((b) => b.id === picture);
    expect(board, `no board ${picture}`).toBeTruthy();
    expect(board!.families).toContain(id);
  });

  it.each(familyFiles)('family tile picture %s exists', (file) => {
    expect(existsSync(join(root, file)), `${file} is missing`).toBe(true);
  });

  it.each(files)('%s exists and is under 40 000 bytes', (file) => {
    expect(existsSync(join(root, file)), `${file} is missing`).toBe(true);
    expect(statSync(join(root, file)).size).toBeLessThan(40_000);
  });

  // Sharp on a 2x screen at the widest tile or card, 360 CSS px (spec 8): 720 x 450, 8:5.
  it.each(files)('%s is a WebP of exactly 720 x 450', (file) => {
    expect(webpSize(readFileSync(join(root, file)))).toEqual({ width: 720, height: 450 });
  });
});
