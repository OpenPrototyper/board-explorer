import { describe, expect, it } from 'vitest';
import { nextTheme, resolveTheme } from '../../src/scripts/theme';

describe('theme', () => {
  it('uses a valid stored choice', () => {
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
  });
  it('follows the device when nothing valid is stored', () => {
    expect(resolveTheme(null, true)).toBe('dark');
    expect(resolveTheme(null, false)).toBe('light');
    expect(resolveTheme('banana', true)).toBe('dark');
    expect(resolveTheme('', false)).toBe('light');
  });
  it('toggles', () => {
    expect(nextTheme('dark')).toBe('light');
    expect(nextTheme('light')).toBe('dark');
  });
});
