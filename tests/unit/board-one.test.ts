// Checks one board folder. Skipped unless BOARD_ID is set; run it with `npm run board:validate -- <id>`.
import { existsSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { layoutPoster } from '../../src/lib/poster';
import { TOKEN } from '../../src/lib/text';
import { validateBoard } from '../../src/schema/validate';
import { drawingIssues } from './drawing-issues';
import { ctx, loadBoardFrom } from './helpers';

const id = process.env.BOARD_ID;
const dir = resolve(process.env.BOARD_DIR ?? join('boards', id ?? ''));
const rel = relative(process.cwd(), dir);

const SKIP_KEYS = new Set(['id', 'key', 'url', 'src', 'mask', 'silk', 'pad', 'checkedOn']);
/** Keys that hold arrays of ids when their items are strings (a pin's `sharedWith`, a part's `pins`). */
const ID_LIST_KEYS = new Set(['pins', 'sharedWith']);
/** Every string in the board that a reader sees: not ids, urls, keys or colours. Skips by shape, so pin text is scanned. */
function textFields(v: unknown, path = ''): { path: string; text: string }[] {
  if (typeof v === 'string') return [{ path, text: v }];
  if (Array.isArray(v)) return v.flatMap((x, i) => textFields(x, `${path}[${i}]`));
  if (v && typeof v === 'object')
    return Object.entries(v).flatMap(([k, x]) => {
      if (SKIP_KEYS.has(k)) return [];
      if (ID_LIST_KEYS.has(k) && Array.isArray(x) && x.every((i) => typeof i === 'string')) return [];
      return textFields(x, path ? `${path}.${k}` : k);
    });
  return [];
}

function sourceKeys(research: any): string[] {
  const s = research?.sources;
  if (Array.isArray(s)) return s.map((x) => x?.key).filter(Boolean);
  if (s && typeof s === 'object') return Object.keys(s);
  return [];
}

describe.skipIf(!id)(`board ${id}`, () => {
  it('is complete, valid and follows the recipe rules', () => {
    const problems: string[] = [];
    const file = (n: string) => join(dir, n);
    if (!existsSync(file('board.json'))) throw new Error(`${rel}/board.json is missing`);
    let board: ReturnType<typeof loadBoardFrom>;
    try {
      board = loadBoardFrom(rel);
    } catch (e) {
      expect([(e as Error).message], 'board.json cannot be read').toEqual([]);
      return;
    }
    for (const i of validateBoard(board, { ...ctx(), folder: id })) problems.push(`${i.path}: ${i.message}`);

    let research: unknown;
    if (!existsSync(file('research.json'))) problems.push(`research.json is missing beside board.json in ${rel}`);
    else {
      try {
        research = JSON.parse(readFileSync(file('research.json'), 'utf8'));
        const have = new Set(sourceKeys(research));
        for (const s of board.sources)
          if (!have.has(s.key)) problems.push(`source "${s.key}" is in board.json but not in research.json`);
      } catch (e) {
        problems.push(`research.json: ${(e as Error).message}`);
      }
    }

    let readme = '';
    if (!existsSync(file('README.md'))) problems.push(`README.md is missing beside board.json in ${rel}`);
    else readme = readFileSync(file('README.md'), 'utf8');
    if (existsSync(file('README.md'))) {
      const lines = readme.split('\n');
      for (const p of board.parts)
        if ((p.shapes ?? []).some((s) => s.kind === 'box') && !lines.some((l) => /\bbox\b/i.test(l) && new RegExp(`(^|[^a-z0-9-])${p.id}($|[^a-z0-9-])`).test(l)))
          problems.push(`part "${p.id}" has a box shape, but README.md has no line with the word "box" and "${p.id}" saying why`);
    }

    for (const { path, text } of textFields(board)) {
      // Code is not prose: `while (!Serial);` keeps its "!". Code spans drop out by the one citation grammar.
      const prose = text.replace(TOKEN, (m, code?: string) => (code === undefined ? m : ''));
      if (prose.includes('—')) problems.push(`${path}: em dash in "${text}"`);
      if (/\s–\s/.test(prose)) problems.push(`${path}: spaced en dash in "${text}"`);
      if (prose.includes('!')) problems.push(`${path}: exclamation mark in "${text}"`);
    }

    try {
      problems.push(...drawingIssues(layoutPoster(board)));
    } catch (e) {
      problems.push(`flat drawing: ${(e as Error).message}`);
    }

    expect(problems, problems.join('\n')).toEqual([]);

    const pins = board.headers.reduce((n, h) => n + h.pins.length, 0);
    const shapes = board.parts.reduce((n, p) => n + (p.shapes?.length ?? 0), 0);
    const limitRows = board.limits.absoluteMax.length + board.limits.recommended.length + board.limits.drive.length;
    console.log(
      `${board.id}: OK. pins ${pins}, headers ${board.headers.length}, parts ${board.parts.length}, shapes ${shapes}, ` +
        `sources ${board.sources.length}, watch-outs ${board.watchOuts.length}, limit rows ${limitRows}`,
    );
  });
});
