// Checks one board folder. Skipped unless BOARD_ID is set; run it with `npm run board:validate -- <id>`.
import { existsSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { layoutPoster } from '../../src/lib/poster';
import { validateBoard } from '../../src/schema/validate';
import { ctx, loadBoardFrom } from './helpers';

const id = process.env.BOARD_ID;
const dir = resolve(process.env.BOARD_DIR ?? join('boards', id ?? ''));
const rel = relative(process.cwd(), dir);

const SKIP_KEYS = new Set(['id', 'key', 'url', 'src', 'pins', 'sharedWith', 'mask', 'silk', 'pad', 'checkedOn']);
/** Every string in the board that a reader sees: not ids, urls, keys or colours. */
function textFields(v: unknown, path = ''): { path: string; text: string }[] {
  if (typeof v === 'string') return [{ path, text: v }];
  if (Array.isArray(v)) return v.flatMap((x, i) => textFields(x, `${path}[${i}]`));
  if (v && typeof v === 'object')
    return Object.entries(v).flatMap(([k, x]) => (SKIP_KEYS.has(k) ? [] : textFields(x, path ? `${path}.${k}` : k)));
  return [];
}

function sourceKeys(research: any): string[] {
  const s = research?.sources;
  if (Array.isArray(s)) return s.map((x) => x?.key).filter(Boolean);
  if (s && typeof s === 'object') return Object.keys(s);
  return [];
}

const EPS = 1e-9;
type R = { x: number; y: number; w: number; h: number };
const inside = (r: R, W: number, H: number) => r.x >= -EPS && r.y >= -EPS && r.x + r.w <= W + EPS && r.y + r.h <= H + EPS;
const overlap = (a: R, b: R) => a.x < b.x + b.w - EPS && b.x < a.x + a.w - EPS && a.y < b.y + b.h - EPS && b.y < a.y + a.h - EPS;

describe.skipIf(!id)(`board ${id}`, () => {
  it('is complete, valid and follows the recipe rules', () => {
    const problems: string[] = [];
    const file = (n: string) => join(dir, n);
    if (!existsSync(file('board.json'))) throw new Error(`${rel}/board.json is missing`);
    const board = loadBoardFrom(rel);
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
    const hasBoxLine = readme.split('\n').some((l) => /\bbox\b/i.test(l));
    if (existsSync(file('README.md')) && !hasBoxLine)
      for (const p of board.parts)
        (p.shapes ?? []).forEach((s, i) => {
          if (s.kind === 'box')
            problems.push(`part "${p.id}" shape ${i} is a box, but README.md has no line saying why (a line with the word "box")`);
        });

    for (const { path, text } of textFields(board)) {
      if (text.includes('—')) problems.push(`${path}: em dash in "${text}"`);
      if (/\s–\s/.test(text)) problems.push(`${path}: spaced en dash in "${text}"`);
      if (text.includes('!')) problems.push(`${path}: exclamation mark in "${text}"`);
    }

    try {
      const poster = layoutPoster(board);
      const { width: W, height: H } = poster;
      const pills = [...poster.pills, ...poster.callouts.flatMap((c) => c.pills)];
      const box = (what: string, r: R) => {
        if (!inside(r, W, H)) problems.push(`flat drawing: "${what}" lies outside the drawing`);
      };
      pills.forEach((p) => box(`pill ${p.pinId}`, p));
      poster.callouts.forEach((c) => box(`callout ${c.headerId}`, c));
      poster.marks.forEach((m) => box(`mark ${m.headerId}`, m));
      for (let i = 0; i < pills.length; i++)
        for (let j = i + 1; j < pills.length; j++)
          if (overlap(pills[i], pills[j]))
            problems.push(`flat drawing: pills of "${pills[i].pinId}" and "${pills[j].pinId}" overlap`);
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
