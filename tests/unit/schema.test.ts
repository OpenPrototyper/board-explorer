import { describe, expect, it } from 'vitest';
import mini from '../fixtures/mini-board.json';
import { boardSchema, SHAPE_KINDS, HEADER_STYLES } from '../../src/schema/board';

describe('boardSchema', () => {
  it('accepts the minimal board', () => {
    expect(boardSchema.safeParse(mini).success).toBe(true);
  });
  it('rejects an unknown category', () => {
    const bad = structuredClone(mini) as any;
    bad.headers[0].pins[0].category = 'purple';
    expect(boardSchema.safeParse(bad).success).toBe(false);
  });
  it('rejects a source url that is not https', () => {
    const bad = structuredClone(mini) as any;
    bad.sources[0].url = 'http://example.com/x';
    expect(boardSchema.safeParse(bad).success).toBe(false);
  });
  it('rejects ids that are not url-safe', () => {
    const bad = structuredClone(mini) as any;
    bad.headers[0].pins[0].id = 'VCC 1';
    expect(boardSchema.safeParse(bad).success).toBe(false);
  });
  it('rejects a checkedOn that is not a date', () => {
    const bad = structuredClone(mini) as any;
    bad.checkedOn = 'yesterday';
    expect(boardSchema.safeParse(bad).success).toBe(false);
  });
});

describe('format additions', () => {
  const base = () => structuredClone(mini) as any;
  it('accepts the old format unchanged and fills the provenance default', () => {
    expect(boardSchema.parse(base()).provenance).toBe('maker');
  });
  it('accepts a double-row header, a span, a bottom face and holes', () => {
    const b = base();
    Object.assign(b.headers[0], { rows: 2, rowPitch: 2.54, rowStep: -1, order: 'by-row', face: 'bottom', style: 'male-both' });
    b.headers[0].pins[0].span = 4;
    b.headers[0].pins[0].category = 'nc';
    b.holes = [{ x: 1, z: 1, d: 3.2 }];
    expect(boardSchema.safeParse(b).success).toBe(true);
  });
  it('rejects a shape kind outside the library and a span below 1', () => {
    const b = base();
    b.parts = [{ id: 'p', name: 'P', summary: 's', src: [], shapes: [{ kind: 'spaceship', x: 0, z: 0, w: 1, d: 1, h: 1 }] }];
    expect(boardSchema.safeParse(b).success).toBe(false);
    const c = base();
    c.headers[0].pins[0].span = 0;
    expect(boardSchema.safeParse(c).success).toBe(false);
  });
  it('rejects degenerate geometry, naming the field', () => {
    const rejects = (edit: (b: any) => void) => {
      const b = base();
      b.parts[0].shapes[0].rot = 0;
      edit(b);
      const parsed = boardSchema.safeParse(b);
      return parsed.success ? [] : parsed.error.issues.map((i) => i.path.join('.'));
    };
    expect(rejects(() => {})).toEqual([]);
    expect(rejects((b) => (b.outline = { type: 'polygon', points: [[0, 0], [1, 1]] }))).toEqual(['outline.points']);
    expect(rejects((b) => (b.outline.radius = -1))).toEqual(['outline.radius']);
    expect(rejects((b) => (b.headers[0].pitch = 0))).toEqual(['headers.0.pitch']);
    expect(rejects((b) => (b.headers[0].pitch = -2.54))).toEqual(['headers.0.pitch']);
    expect(rejects((b) => Object.assign(b.headers[0], { rows: 2, rowPitch: 0 }))).toEqual(['headers.0.rowPitch']);
    expect(rejects((b) => (b.headers[0].pins = []))).toEqual(['headers.0.pins']);
    expect(rejects((b) => (b.size = { x: 0, z: -1, t: 0 }))).toEqual(['size.x', 'size.z', 'size.t']);
    expect(rejects((b) => Object.assign(b.parts[0].shapes[0], { w: 0, d: -1, h: -0.1 }))).toEqual(['parts.0.shapes.0.w', 'parts.0.shapes.0.d', 'parts.0.shapes.0.h']);
    expect(rejects((b) => (b.holes = [{ x: 0, z: 0, d: 0 }]))).toEqual(['holes.0.d']);
    expect(rejects((b) => (b.parts[0].shapes[0].rot = 45))).toEqual(['parts.0.shapes.0.rot']);
    expect(rejects((b) => (b.headers[0].firstNumber = 0))).toEqual(['headers.0.firstNumber']);
    expect(rejects((b) => (b.headers[0].firstNumber = 1.5))).toEqual(['headers.0.firstNumber']);
    expect(rejects((b) => (b.headers[0].firstNumber = 21))).toEqual([]);
    // Flat is allowed, and so is any right angle, either way round.
    expect(rejects((b) => (b.parts[0].shapes[0].h = 0))).toEqual([]);
    for (const rot of [90, 180, 270, -90, 360]) expect(rejects((b) => (b.parts[0].shapes[0].rot = rot))).toEqual([]);
  });
  it('exports the closed lists', () => {
    expect(SHAPE_KINDS).toHaveLength(47);
    expect(HEADER_STYLES).toHaveLength(11);
    expect(SHAPE_KINDS).toContain('usb-micro');
  });
});
