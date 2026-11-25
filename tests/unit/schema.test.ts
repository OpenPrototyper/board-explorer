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
  it('exports the closed lists', () => {
    expect(SHAPE_KINDS).toHaveLength(47);
    expect(HEADER_STYLES).toHaveLength(11);
    expect(SHAPE_KINDS).toContain('usb-micro');
  });
});
