import type { Board, LimitRow, Pin } from '../schema/board';
import { BUS_LABEL, categoryLabel } from './key';
import { pinNumber } from './pins';
import { longDate } from './text';

export { longDate };

export interface SheetPinRow { no: number; name: string; code: string; type: string; functions: string; note: string }
export interface Sheet {
  titleFacts: [string, string][];
  headers: { label: string; rows: SheetPinRow[] }[];
  limitTables: { title: string; lead: string; columns: ('MIN' | 'TYP' | 'MAX')[]; rows: LimitRow[]; note?: string }[];
  parts: { name: string; partNumber: string; summary: string; src: string[] }[];
}

/** "Not connected", then the warning, the pin's buses and "Input only". Citations stay as {keys}; the page renders them. */
function pinNote(pin: Pin): string {
  const level = pin.warning?.level;
  const bits: string[] = [];
  if (pin.category === 'nc') bits.push(categoryLabel('nc'));
  if (level === 'do-not-use') bits.push('Do not use');
  else if (level === 'careful') bits.push(pin.warning!.text);
  for (const b of pin.buses ?? []) bits.push(`${b.default ? 'Default ' : ''}${BUS_LABEL[b.bus]} ${b.signal ?? b.role}`);
  if (pin.tags?.some((t) => t.id === 'input-only')) bits.push('Input only');
  return bits.reduce((out, bit) => (out === '' ? bit : `${out}${out.endsWith('.') ? ' ' : '. '}${bit}`), '');
}

type Column = Sheet['limitTables'][number]['columns'][number];
const COLUMNS = [['MIN', 'min'], ['TYP', 'typ'], ['MAX', 'max']] as const;
/** A table's usual columns, plus any a row in it fills, always in MIN, TYP, MAX order: no value is dropped. */
const columns = (usual: Column[], rows: LimitRow[]): Column[] =>
  COLUMNS.filter(([c, k]) => usual.includes(c) || rows.some((r) => r[k])).map(([c]) => c);

export function sheetModel(board: Board, makerName: string): Sheet {
  const l = board.limits;
  const tables: Sheet['limitTables'] = [
    { title: 'Absolute maximum ratings', lead: 'Go past these and the board can be damaged for good.', columns: columns(['MIN', 'MAX'], l.absoluteMax), rows: l.absoluteMax },
    { title: 'Recommended operating conditions', lead: 'Stay inside these for a board that behaves.', columns: columns(['MIN', 'TYP', 'MAX'], l.recommended), rows: l.recommended },
    { title: 'What a pin can drive', lead: l.driveNote ?? '', columns: columns(['TYP'], l.drive), rows: l.drive },
  ].filter((t) => t.rows.length > 0);
  if (l.note && tables.length > 0) tables[tables.length - 1].note = l.note;

  return {
    titleFacts: [
      ['Maker', makerName],
      ...(board.provenance === 'community' ? [['Design', 'Community design'] as [string, string]] : []),
      ...(board.variant ? [['Variant', board.variant] as [string, string]] : []),
      ['Checked against sources', longDate(board.checkedOn)],
    ],
    headers: board.headers.map((h) => ({
      label: h.label,
      rows: h.pins.map((pin, i) => ({
        no: pinNumber(h, i),
        // The vendor's name, and what the board prints where that differs: "IO34 (printed 34)".
        name: pin.printed !== undefined && pin.printed !== pin.name ? `${pin.name} (printed ${pin.printed})` : pin.name,
        // The number is what you type in code; a pin to avoid, or one not connected, must not look like one to type.
        code: pin.warning?.level === 'do-not-use' || pin.category === 'nc' ? '' : (pin.code ?? ''),
        type: pin.type ?? '',
        functions: (pin.functions ?? []).join(', '),
        note: pinNote(pin),
      })),
    })),
    limitTables: tables,
    parts: board.parts.map((p) => ({ name: p.name, partNumber: p.partNumber ?? '', summary: p.summary, src: p.src })),
  };
}
