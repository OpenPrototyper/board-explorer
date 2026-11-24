import { describe, expect, it } from 'vitest';
import mini from '../fixtures/mini-board.json';
import type { Board } from '../../src/schema/board';
import { ctx as realCtx, loadBoards } from './helpers';
import { citedKeys, validateBoard } from '../../src/schema/validate';

const ctx = { families: ['demo'], makers: ['acme'] };
const clone = () => structuredClone(mini) as unknown as Board;

describe('validateBoard', () => {
  it('finds nothing wrong with the minimal board', () => {
    expect(validateBoard(clone(), ctx)).toEqual([]);
  });
  it('names the board, path and value for an unknown source key', () => {
    const b = clone();
    b.headers[0].pins[0].src = ['gide'];
    expect(validateBoard(b, ctx)).toEqual([
      { board: 'mini', path: 'headers[0].pins[0].src', message: 'unknown source key "gide"' },
    ]);
  });
  it('checks citations inside rich text', () => {
    const b = clone();
    b.summary = 'A small board {nope}.';
    expect(validateBoard(b, ctx)).toEqual([
      { board: 'mini', path: 'summary', message: 'unknown source key "nope"' },
    ]);
  });
  it('reports duplicate pin ids, unknown pin references, unknown family and maker', () => {
    const b = clone();
    b.headers[0].pins[1].id = 'vcc';
    b.parts[0].pins = ['ghost'];
    b.families = ['nowhere'];
    b.maker = 'nobody';
    const messages = validateBoard(b, ctx).map((i) => `${i.path}: ${i.message}`);
    expect(messages).toEqual([
      'maker: unknown maker "nobody"',
      'families[0]: unknown family "nowhere"',
      'headers[0].pins[1].id: duplicate pin id "vcc"',
      'parts[0].pins[0]: unknown pin id "ghost"',
    ]);
  });
  it('reports a pad outside the board outline', () => {
    const b = clone();
    b.headers[0].origin = { x: 500, z: 0 };
    expect(validateBoard(b, ctx).some((i) => i.message.startsWith('pin lies outside the board'))).toBe(true);
  });
  it('reports a limit row or fact with no source', () => {
    const b = clone();
    b.facts = [{ label: '3.3 V logic', src: [] }];
    b.limits.recommended = [{ parameter: 'Supply', unit: 'V', src: [] }];
    const paths = validateBoard(b, ctx).map((i) => i.path);
    expect(paths).toEqual(['facts[0].src', 'limits.recommended[0].src']);
  });
});

describe('validateBoard, wider checks', () => {
  const only = (b: Board, c: object = ctx) => validateBoard(b, c as typeof ctx).map((i) => ({ path: i.path, message: i.message }));
  it('reports a sharedWith part that does not exist', () => {
    const b = clone();
    b.headers[0].pins[0].sharedWith = ['ghost'];
    expect(only(b)).toEqual([{ path: 'headers[0].pins[0].sharedWith[0]', message: 'unknown part id "ghost"' }]);
  });
  it('reports an odd pin count on a two-row header', () => {
    const b = clone();
    b.headers[0].rows = 2;
    expect(only(b)).toEqual([{ path: 'headers[0]', message: 'a two-row header needs an even number of pins' }]);
  });
  it('reports span on a two-row header', () => {
    const b = clone();
    b.headers[0].rows = 2;
    b.headers[0].pins.pop();
    b.headers[0].pins[0].span = 2;
    b.cardFacts = ['2 pins', 'Demo', 'Test'];
    expect(only(b)).toEqual([
      { path: 'headers[0].pins[0].span', message: 'span is only allowed on a single-row header' },
    ]);
  });
  it('wants a note on a community board, and checks its citations', () => {
    const b = clone();
    b.provenance = 'community';
    expect(only(b)).toEqual([{ path: 'provenanceNote', message: 'a community board needs a provenanceNote' }]);
    b.provenanceNote = 'Made by many {nope}.';
    expect(only(b)).toEqual([{ path: 'provenanceNote', message: 'unknown source key "nope"' }]);
  });
  it('reports a pin count in a label that differs from the headers', () => {
    const b = clone();
    b.facts = [{ label: '40 pins', src: ['guide'] }];
    b.cardFacts = ['5 pins', 'Demo', 'Test'];
    expect(only(b)).toEqual([
      { path: 'facts[0].label', message: 'says 40 pins but the headers have 3' },
      { path: 'cardFacts[0]', message: 'says 5 pins but the headers have 3' },
    ]);
  });
  it('reports a folder that does not match the id', () => {
    expect(only(clone(), { ...ctx, folder: 'other' })).toEqual([
      { path: 'id', message: 'folder "other" does not match id "mini"' },
    ]);
  });
  it('reports a malformed citation but not code or valid ones', () => {
    const b = clone();
    b.summary = 'Bad {Guide} and {a_b} and { x } but `{Fine}` ok.';
    expect(only(b)).toEqual([
      { path: 'summary', message: 'malformed citation "{Guide}"' },
      { path: 'summary', message: 'malformed citation "{a_b}"' },
      { path: 'summary', message: 'malformed citation "{ x }"' },
    ]);
  });
  it('reports a hole outside the outline', () => {
    const b = clone();
    b.holes = [{ x: 500, z: 0, d: 3 }];
    expect(only(b)).toEqual([{ path: 'holes[0]', message: 'hole lies outside the board outline' }]);
  });
  it('skips the outline check for castellated and edge headers', () => {
    const b = clone();
    b.headers[0].origin = { x: 500, z: 0 };
    b.headers[0].style = 'castellated';
    expect(only(b)).toEqual([]);
    b.headers[0].style = 'edge';
    expect(only(b)).toEqual([]);
  });
  it('passes the ESP32 board with its folder name', () => {
    const esp = loadBoards().find((x) => x.id === 'esp32-devkitc-v4')!;
    expect(validateBoard(esp, { ...realCtx(), folder: esp.id })).toEqual([]);
  });
});

describe('citedKeys', () => {
  it('returns keys in order and ignores code', () => {
    expect(citedKeys('See {a}, then `x{y}` and {b-2}.')).toEqual(['a', 'b-2']);
  });
});
