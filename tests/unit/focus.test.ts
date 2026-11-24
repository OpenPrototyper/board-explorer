import { describe, expect, it } from 'vitest';
import { nextFocus } from '../../src/scripts/focus';

describe('nextFocus', () => {
  it('selects, switches and toggles off', () => {
    expect(nextFocus(null, 'careful', false)).toBe('careful');
    expect(nextFocus('careful', 'power', false)).toBe('power');
    expect(nextFocus('careful', 'careful', false)).toBe(null);
  });
  it('never toggles off from a reveal button', () => {
    expect(nextFocus('watch:wifi-analog', 'watch:wifi-analog', true)).toBe('watch:wifi-analog');
  });
});
