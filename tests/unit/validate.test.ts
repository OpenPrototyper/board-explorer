import { describe, expect, it } from 'vitest';
import mini from '../fixtures/mini-board.json';
import { boardSchema, type Board } from '../../src/schema/board';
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
  it('allows h 0 only on a pad or an antenna', () => {
    const b = clone();
    b.parts[0].shapes![0].h = 0;
    expect(only(b)).toEqual([{ path: 'parts[0].shapes[0].h', message: 'only a pad or an antenna may have h 0, not "' + b.parts[0].shapes![0].kind + '" (part "chip")' }]);
    b.parts[0].shapes![0].kind = 'pad';
    expect(only(b)).toEqual([]);
    b.parts[0].shapes![0].kind = 'antenna';
    expect(only(b)).toEqual([]);
  });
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

describe('validateBoard, checks every board needs', () => {
  const only = (b: Board) => validateBoard(b, ctx).map((i) => ({ path: i.path, message: i.message }));
  it('rejects a board with no family, naming the field', () => {
    const parsed = boardSchema.safeParse({ ...mini, families: [] });
    expect(parsed.success).toBe(false);
    expect(parsed.error!.issues.map((i) => i.path.join('.'))).toEqual(['families']);
  });
  it('checks citations in part fact values and limit-row notes', () => {
    const b = clone();
    b.parts[0].facts = [['Flash', '4 MB {gide}'], ['Pins {fine}', '3 {guide}']];
    b.limits.absoluteMax = [{ parameter: 'Supply', max: '3.6', unit: 'V', src: ['guide'], note: 'Any pin {nope}.' }];
    b.limits.drive = [{ parameter: 'Pin current', typ: '20', unit: 'mA', src: ['guide'], note: 'Per {Pin}.' }];
    expect(only(b)).toEqual([
      { path: 'parts[0].facts[0][1]', message: 'unknown source key "gide"' },
      { path: 'limits.absoluteMax[0].note', message: 'unknown source key "nope"' },
      { path: 'limits.drive[0].note', message: 'malformed citation "{Pin}"' },
      // A fact's name is plain text: no source key is looked up there, but a citation would show raw.
      { path: 'parts[0].facts[1][0]', message: 'citations are not shown in this field' },
    ]);
  });
  it('checks citations in key-fact labels and in bus names, which the pages render as rich text', () => {
    const b = clone();
    b.facts = [{ label: '3.3 V logic {gide}', src: ['guide'] }];
    b.headers[0].pins[2].buses = [{ bus: 'spi', role: 'MOSI {x}', signal: 'D {y}' }];
    expect(only(b)).toEqual([
      { path: 'facts[0].label', message: 'unknown source key "gide"' },
      { path: 'headers[0].pins[2].buses[0].role', message: 'unknown source key "x"' },
      { path: 'headers[0].pins[2].buses[0].signal', message: 'unknown source key "y"' },
    ]);
  });
  it('checks pins against a polygon outline: one inside passes, one outside is named', () => {
    const b = clone();
    // The rectangle of the board with a notch cut from its right edge around d1 at (2.54, 0).
    b.outline = { type: 'polygon', points: [[-20, -10], [20, -10], [20, -1], [1.5, -1], [1.5, 1], [20, 1], [20, 10], [-20, 10]] };
    expect(only(b)).toEqual([
      { path: 'headers[0].pins[2]', message: 'pin lies outside the board outline: "d1" at (2.54, 0)' },
    ]);
    b.headers[0].pins.pop();
    b.cardFacts = ['2 pins', 'Demo', 'Test'];
    expect(only(b)).toEqual([]);
  });
  it('reports a shape outside the outline unless it is marked overhang', () => {
    const b = clone();
    b.parts[0].shapes![0].x = 18;
    expect(only(b)).toEqual([
      { path: 'parts[0].shapes[0]', message: 'shape lies outside the board outline (part "chip")' },
    ]);
    b.parts[0].shapes![0].overhang = true;
    expect(only(b)).toEqual([]);
  });
  it('reports duplicate source keys and duplicate part ids', () => {
    const b = clone();
    b.sources.push({ ...b.sources[0], label: 'Mini guide again' });
    b.parts.push({ ...b.parts[0], name: 'Chip again', shapes: [] });
    expect(only(b)).toEqual([
      { path: 'sources[1].key', message: 'duplicate source key "guide"' },
      { path: 'parts[1].id', message: 'duplicate part id "chip"' },
    ]);
  });
});

describe('validateBoard, final review checks', () => {
  const only = (b: Board) => validateBoard(b, ctx).map((i) => ({ path: i.path, message: i.message }));
  /** The mini board with a second header of two pins, so header ids can clash. */
  const twoHeaders = () => {
    const b = clone();
    b.headers.push({ ...structuredClone(b.headers[0]), id: 'j2', label: 'J2', origin: { x: -2.54, z: 5 }, pins: [
      { id: 'a1', name: 'A1', category: 'analog', src: ['guide'] },
      { id: 'a2', name: 'A2', category: 'analog', src: ['guide'] },
    ] });
    b.cardFacts = ['5 pins', 'Demo', 'Test'];
    return b;
  };
  it('reports a duplicate header id', () => {
    const b = twoHeaders();
    expect(only(b)).toEqual([]);
    b.headers[1].id = 'j1';
    expect(only(b)).toEqual([{ path: 'headers[1].id', message: 'duplicate header id "j1"' }]);
  });
  it('reports a duplicate watch-out id', () => {
    const b = clone();
    const w = { id: 'hot', title: 'It runs warm', text: 'Let it cool {guide}.', badge: 'note' as const };
    b.watchOuts = [w, { ...w, title: 'Again' }];
    expect(only(b)).toEqual([{ path: 'watchOuts[1].id', message: 'duplicate watch-out id "hot"' }]);
  });
  it('reports two-row keys on a one-row header', () => {
    const b = clone();
    b.headers[0].order = 'by-row';
    b.headers[0].rowPitch = 2.54;
    b.headers[0].rowStep = -1;
    expect(only(b)).toEqual([
      { path: 'headers[0].order', message: 'order only applies when rows is 2' },
      { path: 'headers[0].rowPitch', message: 'rowPitch only applies when rows is 2' },
      { path: 'headers[0].rowStep', message: 'rowStep only applies when rows is 2' },
    ]);
    b.headers[0].rows = 1;
    expect(only(b)).toHaveLength(3);
    b.headers[0].rows = 2;
    b.headers[0].pins.pop();
    b.cardFacts = ['2 pins', 'Demo', 'Test'];
    expect(only(b)).toEqual([]);
  });
  it('reports a citation in a field shown as plain text', () => {
    const b = clone();
    b.watchOuts = [{ id: 'w', title: 'Hot {guide}', text: 'Fine {guide}.', badge: 'note' }];
    b.parts[0].facts = [['Flash {guide}', '4 MB {guide}']];
    b.conflicts = [{ topic: 'Size {guide}', text: 'Fine {guide}.' }];
    b.cardFacts = ['3 pins', 'Demo {guide}', 'Test'];
    b.limits.recommended = [{ parameter: 'Supply {guide}', min: '3.0 {guide}', typ: '3.3', max: '{Bad}', unit: 'V', src: ['guide'], note: 'Fine {guide}.' }];
    const plain = 'citations are not shown in this field';
    expect(only(b)).toEqual([
      { path: 'cardFacts[1]', message: plain },
      { path: 'watchOuts[0].title', message: plain },
      { path: 'parts[0].facts[0][0]', message: plain },
      { path: 'conflicts[0].topic', message: plain },
      { path: 'limits.recommended[0].parameter', message: plain },
      { path: 'limits.recommended[0].min', message: plain },
      { path: 'limits.recommended[0].max', message: plain },
    ]);
  });
  it('takes digits on a seven-segment shape only, as a whole number from 1', () => {
    const b = clone();
    b.parts[0].shapes = [{ kind: 'seven-segment', x: 0, z: 0, w: 8, d: 4, h: 2, digits: 2 }];
    expect(only(b)).toEqual([]);
    b.parts[0].shapes = [{ kind: 'chip', x: 0, z: 0, w: 8, d: 4, h: 2, digits: 2 }];
    expect(only(b)).toEqual([{ path: 'parts[0].shapes[0].digits', message: 'only a seven-segment shape has digits (part "chip")' }]);
    for (const digits of [0, 1.5]) {
      const raw = { ...clone(), parts: [{ ...clone().parts[0], shapes: [{ kind: 'seven-segment', x: 0, z: 0, w: 8, d: 4, h: 2, digits }] }] };
      expect(boardSchema.safeParse(raw).success, `digits ${digits}`).toBe(false);
    }
  });

  it('still wants an overhanging shape to overlap the board', () => {
    const b = clone();
    // A socket 100 mm off the board.
    b.parts[0].shapes = [{ kind: 'usb-c', x: 100, z: 0, w: 7.35, d: 8.94, h: 3.2, overhang: true }];
    expect(only(b)).toEqual([
      { path: 'parts[0].shapes[0]', message: 'shape lies off the board (part "chip"): an overhang must still overlap the outline' },
    ]);
    // The Uno R3's USB-B socket: past the board's -x edge by 6 mm, overlapping it by 10 (wip/boards/arduino-uno-r3).
    const uno = clone();
    uno.size = { x: 68.58, z: 53.34, t: 1.6 };
    uno.parts[0].shapes = [{ kind: 'usb-b', x: -32.755, z: -11.43, w: 15.75, d: 11.8, h: 10.9, rot: 180, overhang: true }];
    expect(only(uno)).toEqual([]);
    // A polygon outline: the overlap is taken against the outline's bounding box.
    uno.outline = { type: 'polygon', points: [[-34.29, -26.67], [34.29, -26.67], [34.29, 26.67], [-34.29, 26.67]] };
    expect(only(uno)).toEqual([]);
    uno.parts[0].shapes![0].x = -42.5;
    expect(only(uno).map((i) => i.path)).toEqual(['parts[0].shapes[0]']);
  });
});

describe('validateBoard, the outline check and rounding', () => {
  const only = (b: Board) => validateBoard(b, ctx).map((i) => ({ path: i.path, message: i.message }));
  it('accepts a shape that touches the edge, though its corner rounds to 25.400000000000002', () => {
    // The Feather RP2040's side button (wip/boards/feather-rp2040): 24.015 + 2.77 / 2 against an edge at 25.4.
    const b = clone();
    b.size = { x: 50.8, z: 22.86, t: 1.57 };
    b.parts[0].shapes = [{ kind: 'button-side', x: 24.015, z: -3.873, w: 2.77, d: 5, h: 1.5 }];
    expect(24.015 + 2.77 / 2).toBe(25.400000000000002);
    expect(only(b)).toEqual([]);
    b.outline = { type: 'polygon', points: [[-25.4, -11.43], [25.4, -11.43], [25.4, 11.43], [-25.4, 11.43]] };
    expect(only(b)).toEqual([]);
    // 0.01 mm past the edge is still outside, on both kinds of outline.
    b.parts[0].shapes![0].x = 24.025;
    const outside = [{ path: 'parts[0].shapes[0]', message: 'shape lies outside the board outline (part "chip")' }];
    expect(only(b)).toEqual(outside);
    b.outline = { type: 'rounded-rect', radius: 2.54 };
    expect(only(b)).toEqual(outside);
  });
});

describe('citedKeys', () => {
  it('returns keys in order and ignores code', () => {
    expect(citedKeys('See {a}, then `x{y}` and {b-2}.')).toEqual(['a', 'b-2']);
  });
});
