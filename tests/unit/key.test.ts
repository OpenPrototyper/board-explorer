import { describe, expect, it } from 'vitest';
import { KEY, WARNINGS, TAG_LABEL, BUS_LABEL, categoryLabel } from '../../src/lib/key';

describe('colour key', () => {
  it('has the five colours in order with the approved values', () => {
    expect(KEY.map((k) => [k.id, k.color, k.ink])).toEqual([
      ['power', '#AA3A38', '#FFFFFF'],
      ['ground', '#8A96AB', '#0B1322'],
      ['digital', '#5E9F6D', '#0B1322'],
      ['analog', '#ED6300', '#0B1322'],
      ['bus', '#0956C8', '#FFFFFF'],
    ]);
  });
  it('has the two warnings', () => {
    expect(WARNINGS.map((w) => [w.id, w.label])).toEqual([['careful', 'Careful'], ['do-not-use', 'Do not use']]);
  });
  it('labels every category', () => {
    expect(categoryLabel('analog')).toBe('Analog in');
    expect(categoryLabel('control')).toBe('Control');
  });
});

describe('label additions', () => {
  it('labels the new category, bus and tag', () => {
    expect(categoryLabel('nc')).toBe('Not connected');
    expect(BUS_LABEL.debug).toBe('Debug');
    expect(TAG_LABEL['5v-tolerant']).toBe('5 V tolerant');
  });
});
