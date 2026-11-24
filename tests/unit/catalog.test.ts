import { describe, expect, it } from 'vitest';
import { matches, toCard } from '../../src/lib/catalog';
import { loadBoards } from './helpers';

const card = toCard(loadBoards().find((b) => b.id === 'esp32-devkitc-v4')!, 'Espressif');

describe('catalog', () => {
  it('builds a card', () => {
    expect(card).toMatchObject({ id: 'esp32-devkitc-v4', name: 'ESP32-DevKitC V4', makerName: 'Espressif', line: 'Espressif. 3.3 V logic, Wi-Fi and Bluetooth, Fits a breadboard.', mask: '#1B2333' });
    expect(card.filters.sort()).toEqual(['bluetooth', 'breadboard', 'wifi']);
  });
  it('matches by words in any order, ignoring case', () => {
    expect(matches(card, 'devkitc esp32', [])).toBe(true);
    expect(matches(card, 'ESPRESSIF', [])).toBe(true);
    expect(matches(card, 'wroom', [])).toBe(true);
    expect(matches(card, '', [])).toBe(true);
    expect(matches(card, 'arduino', [])).toBe(false);
  });
  it('requires every active filter', () => {
    expect(matches(card, '', ['wifi', 'breadboard'])).toBe(true);
    expect(matches(card, '', ['wifi', 'linux'])).toBe(false);
    expect(matches(card, 'esp32', ['logic-5v'])).toBe(false);
  });
});
