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
  it('clamps vertically at the top and bottom edges', () => {
    expect(placePop({ left: 40, top: 4, width: 20, height: 20 }, pop, view).top).toBe(8);
    expect(placePop({ left: 40, top: 780, width: 20, height: 20 }, pop, view).top).toBe(632);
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
