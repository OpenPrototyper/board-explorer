import { describe, expect, it } from 'vitest';
import { openTo, initPrintRows } from '../../src/scripts/rows';

// The project has no DOM library, so these are the few members openTo reads: a tag, a parent and, on a details, open.
type Node = { tagName: string; open?: boolean; parentElement: Node | null };
const node = (tagName: string, parentElement: Node | null = null, open = false): Node => ({ tagName, open, parentElement });

describe('openTo', () => {
  it('opens every closed details round an element and reports it', () => {
    const a = node('DETAILS');
    const b = node('DETAILS', a);
    const t = node('P', b);
    expect(openTo(t as unknown as Element)).toBe(true);
    expect(a.open && b.open).toBe(true);
    expect(openTo(t as unknown as Element)).toBe(false);
    expect(openTo(null)).toBe(false);
  });
  it('opens the element itself when it is a closed details', () => {
    const d = node('DETAILS');
    expect(openTo(d as unknown as Element)).toBe(true);
    expect(d.open).toBe(true);
  });
});

describe('printing', () => {
  // Three rows of the board page, one already open; a fourth, a plain one, is not a details at all.
  const row = (open: boolean) => ({ open });
  it('opens every closed row on beforeprint and closes only those again on afterprint', () => {
    const rows = [row(true), row(false), row(false)];
    const target = new EventTarget();
    initPrintRows(target, { querySelectorAll: () => rows } as unknown as ParentNode);
    target.dispatchEvent(new Event('beforeprint'));
    expect(rows.map((r) => r.open)).toEqual([true, true, true]);
    target.dispatchEvent(new Event('afterprint'));
    expect(rows.map((r) => r.open)).toEqual([true, false, false]);
  });
});
