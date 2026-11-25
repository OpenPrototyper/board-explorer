import { describe, expect, it } from 'vitest';
import { hasUnderside, viewerModel } from '../../src/lib/viewer-model';
import { loadBoardFrom } from './helpers';

const esp = () => loadBoardFrom('boards/esp32-devkitc-v4');
const everything = () => loadBoardFrom('tests/fixtures/boards/zz-test-everything');

describe('hasUnderside', () => {
  it('is false for a board with nothing on its bottom face, only pins through it', () => {
    expect(hasUnderside(viewerModel(esp()))).toBe(false);
  });

  it('is true for a header on the bottom face, or a part shape there', () => {
    expect(hasUnderside(viewerModel(everything()))).toBe(true);
    const header = esp();
    header.headers[0]!.face = 'bottom';
    expect(hasUnderside(viewerModel(header))).toBe(true);
    const shape = esp();
    const part = shape.parts.find((p) => (p.shapes ?? []).length > 0)!;
    part.shapes![0]!.face = 'bottom';
    expect(hasUnderside(viewerModel(shape))).toBe(true);
  });
});

describe('viewerModel', () => {
  it('places every pin of the ESP32 board', () => {
    const m = viewerModel(esp());
    expect(m.headers).toHaveLength(2);
    const pins = m.headers.flatMap((h) => h.pins);
    expect(pins).toHaveLength(38);
    expect(pins[0].x).toBeCloseTo(-22.88);
    expect(pins[0].z).toBeCloseTo(12.7);
  });

  it('keeps the module part with its 2 shapes and carries no citations', () => {
    const m = viewerModel(esp());
    expect(m.parts.find((p) => p.id === 'module')?.shapes).toHaveLength(2);
    expect(JSON.stringify(m)).not.toMatch(/\{[a-z0-9]+(-[a-z0-9]+)*\}/);
  });

  it('carries face, rows, row and span from the fixture', () => {
    const m = viewerModel(everything());
    const h = (id: string) => m.headers.find((x) => x.id === id)!;
    expect(h('under').face).toBe('bottom');
    expect(h('block').rows).toBe(2);
    expect(h('block').pins[1].row).toBe(1);
    expect(h('left').face).toBe('top');
    expect(h('left').rowPitch).toBe(h('left').pitch);
    expect(h('left').rows).toBe(1);
    expect(m.headers.flatMap((x) => x.pins).find((p) => p.id === 'ring0')?.span).toBe(4);
  });

  it('numbers pins from the header\'s firstNumber, 1 unless it says otherwise', () => {
    const b = everything();
    b.headers[1]!.firstNumber = 21;
    const m = viewerModel(b);
    expect(m.headers[0]!.pins.map((p) => p.no).slice(0, 2)).toEqual([1, 2]);
    expect(m.headers[1]!.pins.map((p) => p.no).slice(0, 2)).toEqual([21, 22]);
  });

  it('survives JSON unchanged', () => {
    for (const b of [esp(), everything()]) {
      const m = viewerModel(b);
      expect(JSON.parse(JSON.stringify(m))).toEqual(m);
    }
  });

  it('normalises rot and rejects other values', () => {
    const rots = (rot: number) => {
      const b = esp();
      b.parts[0].shapes = [{ kind: 'box', x: 0, z: 0, w: 1, d: 1, h: 1, rot }];
      return viewerModel(b).parts[0].shapes[0].rot;
    };
    expect([0, 90, 180, 270, 360, -90, 450].map(rots)).toEqual([0, 90, 180, 270, 0, 270, 90]);
    expect(() => rots(45)).toThrow('rot must be a multiple of 90');
  });

  it('keeps parts without shapes', () => {
    const m = viewerModel(everything());
    expect(m.parts.length).toBe(everything().parts.length);
    expect(m.parts.every((p) => Array.isArray(p.shapes))).toBe(true);
  });
});
