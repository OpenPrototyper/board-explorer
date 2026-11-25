import { describe, expect, it } from 'vitest';
import { nextPin, pinGroups, placePop } from '../../src/scripts/popup';

const view = { width: 390, height: 800 };
const pop = { width: 240, height: 160 };

describe('placePop', () => {
  it('goes to the right when there is room', () => {
    expect(placePop({ left: 40, top: 300, width: 20, height: 20 }, pop, view)).toEqual({ left: 68, top: 230 });
  });
  it('goes to the left when the right is too tight', () => {
    expect(placePop({ left: 340, top: 300, width: 20, height: 20 }, pop, view)).toEqual({ left: 92, top: 230 });
  });
  it('goes below when neither side fits, and stays inside the viewport', () => {
    const at = placePop({ left: 180, top: 100, width: 20, height: 20 }, pop, { width: 320, height: 800 });
    expect(at.top).toBe(128);
    expect(at.left).toBeGreaterThanOrEqual(8);
    expect(at.left + pop.width).toBeLessThanOrEqual(312);
  });
  it('stays inside the viewport even when the target is outside it', () => {
    const narrow = { width: 320, height: 700 };
    for (const top of [-300, 896, 2000]) {
      const at = placePop({ left: 40, top, width: 40, height: 14 }, { width: 304, height: 160 }, narrow);
      expect(at.top).toBeGreaterThanOrEqual(8);
      expect(at.top + 160).toBeLessThanOrEqual(692);
      expect(at.left).toBeGreaterThanOrEqual(8);
      expect(at.left + 304).toBeLessThanOrEqual(312);
    }
  });
  it('goes above when there is no room below either', () => {
    const at = placePop({ left: 140, top: 700, width: 20, height: 20 }, pop, { width: 320, height: 740 });
    expect(at.top).toBe(532);
  });
  it('never covers a pin on the 3D model (a 1 px target) where there is room beside, below or above it', () => {
    for (const view of [{ width: 320, height: 700 }, { width: 390, height: 844 }, { width: 1280, height: 900 }]) {
      const size = { width: Math.min(280, view.width - 16), height: 230 };
      for (let x = 0; x < view.width; x += 7) {
        for (let y = 0; y < view.height; y += 11) {
          const at = placePop({ left: x, top: y, width: 1, height: 1 }, size, view);
          expect(at.left).toBeGreaterThanOrEqual(8);
          expect(at.top).toBeGreaterThanOrEqual(8);
          expect(at.left + size.width).toBeLessThanOrEqual(view.width - 8);
          expect(at.top + size.height).toBeLessThanOrEqual(view.height - 8);
          const room = x + 9 + size.width <= view.width - 8 || x - 8 - size.width >= 8
            || y + 9 + size.height <= view.height - 8 || y - 8 - size.height >= 8;
          const covers = x + 1 > at.left && x < at.left + size.width && y + 1 > at.top && y < at.top + size.height;
          if (room) expect(covers, `${view.width}x${view.height} at ${x},${y}`).toBe(false);
        }
      }
    }
  });
  it('clamps vertically at the top and bottom edges', () => {
    expect(placePop({ left: 40, top: 4, width: 20, height: 20 }, pop, view).top).toBe(8);
    expect(placePop({ left: 40, top: 780, width: 20, height: 20 }, pop, view).top).toBe(632);
  });

  /** Whether two boxes overlap. */
  const meets = (a: { left: number; top: number; width: number; height: number }, b: typeof a) =>
    a.left < b.left + b.width && b.left < a.left + a.width && a.top < b.top + b.height && b.top < a.top + a.height;

  it('on a phone, goes below the pin first, then above, even where it would fit beside it', () => {
    const size = { width: 280, height: 230 };
    const phone = { width: 390, height: 844 };
    // Room to the right (x 40 + 9 + 280 < 382), but below comes first.
    expect(placePop({ left: 40, top: 300, width: 1, height: 1 }, size, phone, 8, { prefer: 'below' })).toEqual({ left: 8, top: 309 });
    expect(placePop({ left: 200, top: 700, width: 1, height: 1 }, size, phone, 8, { prefer: 'below' }).top).toBe(700 - 8 - 230);
  });

  it('never covers what it must avoid (the stage\'s buttons), and still leaves the pin in sight where there is room', () => {
    for (const [view, prefer] of [[{ width: 320, height: 700 }, 'below'], [{ width: 390, height: 844 }, 'below'], [{ width: 1280, height: 900 }, 'beside']] as const) {
      const size = { width: Math.min(280, view.width - 16), height: 230 };
      for (const barTop of [-200, 20, 120]) {
        // The stage's bar of buttons, two rows on a phone, with the canvas under it.
        const bar = { left: 16, top: barTop, width: Math.min(571, view.width - 32), height: view.width < 600 ? 104 : 52 };
        const canvasTop = barTop + bar.height;
        for (let x = 16; x < 16 + bar.width; x += 9) {
          for (let y = Math.max(canvasTop, 0); y < Math.min(canvasTop + 430, view.height); y += 13) {
            const target = { left: x, top: y, width: 1, height: 1 };
            const at = placePop(target, size, view, 8, { prefer, avoid: [bar] });
            const box = { ...at, ...size };
            expect(at.left).toBeGreaterThanOrEqual(8);
            expect(at.top).toBeGreaterThanOrEqual(8);
            expect(at.left + size.width).toBeLessThanOrEqual(view.width - 8);
            expect(at.top + size.height).toBeLessThanOrEqual(view.height - 8);
            expect(meets(box, bar), `${view.width}: bar at ${barTop}, pin ${x},${y}`).toBe(false);
            // Below the pin fits and is clear of the bar: then the pin stays in sight.
            if (y + 9 + size.height <= view.height - 8) expect(meets(box, target), `${view.width}: bar at ${barTop}, pin ${x},${y}`).toBe(false);
          }
        }
      }
    }
  });

  it('on a phone, with room below, keeps the pop-up under the pin rather than beside it', () => {
    const size = { width: 280, height: 230 };
    const phone = { width: 390, height: 844 };
    const bar = { left: 16, top: 20, width: 358, height: 104 };
    for (const x of [20, 60, 195, 330, 370]) {
      const at = placePop({ left: x, top: 200, width: 1, height: 1 }, size, phone, 8, { prefer: 'below', avoid: [bar] });
      expect(at.top).toBe(209);
    }
  });
});

describe('nextPin', () => {
  const groups = [['a1', 'a2', 'a3'], ['b1', 'b2']];
  it('moves down and up within a header and stops at the ends', () => {
    expect(nextPin(groups, 'a1', 'ArrowDown')).toBe('a2');
    expect(nextPin(groups, 'a3', 'ArrowDown')).toBe('a3');
    expect(nextPin(groups, 'a1', 'ArrowUp')).toBe('a1');
    expect(nextPin(groups, 'b2', 'ArrowUp')).toBe('b1');
  });
  it('moves across to the same position, clamped to the shorter header', () => {
    expect(nextPin(groups, 'a2', 'ArrowRight')).toBe('b2');
    expect(nextPin(groups, 'a3', 'ArrowRight')).toBe('b2');
    expect(nextPin(groups, 'b1', 'ArrowLeft')).toBe('a1');
  });
  it('goes to the first and last pin of the header', () => {
    expect(nextPin(groups, 'a2', 'Home')).toBe('a1');
    expect(nextPin(groups, 'a1', 'End')).toBe('a3');
  });
  it('ignores other keys', () => {
    expect(nextPin(groups, 'a1', 'x')).toBeUndefined();
  });
});

describe('pinGroups', () => {
  // Pills in drawing order: two aligned headers, then a two-row callout (pills on both sides) and a one-row callout.
  const pills = [
    { pin: 'l1', header: 'left' }, { pin: 'l2', header: 'left' },
    { pin: 'r1', header: 'right' }, { pin: 'r2', header: 'right' },
    { pin: 'b1', header: 'block' }, { pin: 'b2', header: 'block' }, { pin: 'b3', header: 'block' }, { pin: 'b4', header: 'block' },
    { pin: 'e1', header: 'end' },
  ];
  it('groups pills by header, not by side, in the order the headers come', () => {
    expect(pinGroups(pills)).toEqual([['l1', 'l2'], ['r1', 'r2'], ['b1', 'b2', 'b3', 'b4'], ['e1']]);
  });
  it('lets the arrow keys cross into and out of a callout', () => {
    const g = pinGroups(pills);
    expect(nextPin(g, 'r2', 'ArrowRight')).toBe('b2');
    expect(nextPin(g, 'b2', 'ArrowDown')).toBe('b3');
    expect(nextPin(g, 'b3', 'ArrowRight')).toBe('e1');
    expect(nextPin(g, 'e1', 'ArrowRight')).toBe('l1');
    expect(nextPin(g, 'l1', 'ArrowLeft')).toBe('e1');
    expect(nextPin(g, 'b1', 'End')).toBe('b4');
  });
});
