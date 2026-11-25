import { describe, expect, it } from 'vitest';
import mini from '../fixtures/mini-board.json';
import type { Board } from '../../src/schema/board';
import { longDate, sheetModel } from '../../src/lib/datasheet';
import { loadBoardFrom, loadBoards } from './helpers';

const esp = loadBoards().find((b) => b.id === 'esp32-devkitc-v4')!;

describe('sheetModel', () => {
  const s = sheetModel(esp, 'Espressif');
  it('builds the title facts', () => {
    expect(s.titleFacts).toEqual([['Maker', 'Espressif'], ['Variant', 'ESP32-DevKitC-32E'], ['Checked against sources', '24 November 2026']]);
  });
  it('builds one pin table per header', () => {
    expect(s.headers.map((h) => [h.label, h.rows.length])).toEqual([['J2', 19], ['J3', 19]]);
    expect(s.headers[0].rows[4]).toEqual({ no: 5, name: 'IO34 (printed 34)', code: '34', type: 'I', functions: 'ADC1_CH6', note: 'Input only' });
    expect(s.headers[0].rows[15].note).toBe('Do not use');
    expect(s.headers[1].rows[1].note).toBe('Default SPI MOSI');
  });
  it('adds what the board prints only where it differs from the name', () => {
    const rows = s.headers.flatMap((h) => h.rows);
    expect(rows.find((r) => r.name.startsWith('3V3'))!.name).toBe('3V3');
    expect(rows.find((r) => r.name.startsWith('D2'))!.name).toBe('D2');
    const same = { ...esp, headers: [{ ...esp.headers[0], pins: [{ ...esp.headers[0].pins[4], printed: 'IO34' }] }] };
    expect(sheetModel(same, 'Espressif').headers[0].rows[0].name).toBe('IO34');
  });
  it('builds three limit tables with the right columns', () => {
    expect(s.limitTables.map((t) => [t.title, t.columns])).toEqual([
      ['Absolute maximum ratings', ['MIN', 'MAX']],
      ['Recommended operating conditions', ['MIN', 'TYP', 'MAX']],
      ['What a pin can drive', ['TYP']],
    ]);
  });
  it('adds any of MIN, TYP, MAX that a row in the table fills, in that order', () => {
    const row = (v: Partial<Board['limits']['drive'][number]>) => ({ parameter: 'Test', unit: 'V', src: ['x'], ...v });
    const limits = {
      absoluteMax: [row({ max: '3.6' }), row({ typ: '3.3' })],
      recommended: [row({ min: '3.0' })],
      drive: [row({ max: '40' }), row({ min: '1' })],
    };
    expect(sheetModel({ ...esp, limits }, 'Espressif').limitTables.map((t) => [t.title, t.columns])).toEqual([
      ['Absolute maximum ratings', ['MIN', 'TYP', 'MAX']],
      ['Recommended operating conditions', ['MIN', 'TYP', 'MAX']],
      ['What a pin can drive', ['MIN', 'TYP', 'MAX']],
    ]);
    // An empty string fills nothing.
    const sparse = { absoluteMax: [row({ max: '3.6', typ: '' })], recommended: [], drive: [row({ max: '40' })] };
    expect(sheetModel({ ...esp, limits: sparse }, 'Espressif').limitTables.map((t) => t.columns)).toEqual([['MIN', 'MAX'], ['TYP', 'MAX']]);
  });
  it('leaves out empty tables and absent facts', () => {
    const m = sheetModel(mini as unknown as Board, 'Acme');
    expect(m.limitTables).toEqual([]);
    expect(m.titleFacts.map((f) => f[0])).toEqual(['Maker', 'Checked against sources']);
  });
  it('numbers a header from its firstNumber', () => {
    const b = structuredClone(esp);
    b.headers[1].firstNumber = 21;
    b.headers[1].pins.push({ ...b.headers[1].pins[0], id: 'extra' });
    const sheet = sheetModel(b, 'Espressif');
    expect(sheet.headers[1].rows.map((r) => r.no)).toEqual(Array.from({ length: 20 }, (_, i) => 21 + i));
    expect(sheet.headers[0].rows[0].no).toBe(1);
  });
  it('says a position that is not connected is not connected, and gives it nothing to type', () => {
    const fx = loadBoardFrom('tests/fixtures/boards/zz-test-everything');
    const nc = () => sheetModel(fx, 'Community design').headers[0].rows[8];
    expect(nc()).toEqual({ no: 9, name: 'NC', code: '', type: '', functions: '', note: 'Not connected' });
    fx.headers[0].pins[8].code = '9';
    expect([nc().code, nc().note]).toEqual(['', 'Not connected']);
  });
  it('says a community board is a community design, right after the maker', () => {
    const m = sheetModel(loadBoardFrom('tests/fixtures/boards/zz-test-everything'), 'Community design');
    expect(m.titleFacts).toEqual([['Maker', 'Community design'], ['Design', 'Community design'], ['Checked against sources', '24 November 2026']]);
    const variant = sheetModel({ ...esp, provenance: 'community', provenanceNote: 'Copies differ.' }, 'Espressif');
    expect(variant.titleFacts.map((f) => f[0])).toEqual(['Maker', 'Design', 'Variant', 'Checked against sources']);
  });
});

describe('longDate', () => {
  it('writes the date in words', () => {
    expect(longDate('2026-11-24')).toBe('24 November 2026');
    expect(longDate('2027-01-03')).toBe('3 January 2027');
  });
});
