import { describe, expect, it } from 'vitest';
import mini from '../fixtures/mini-board.json';
import type { Board } from '../../src/schema/board';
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

describe('citedKeys', () => {
  it('returns keys in order and ignores code', () => {
    expect(citedKeys('See {a}, then `x{y}` and {b-2}.')).toEqual(['a', 'b-2']);
  });
});
