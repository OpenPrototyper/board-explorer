import type { Board, Header, Pin } from '../schema/board';
import { BUS_LABEL, KEY, TAG_LABEL, categoryLabel } from './key';
import { TOKEN } from './text';

export interface PlacedPin { pin: Pin; header: Header; no: number; x: number; z: number; row: 0 | 1 }

/**
 * Where pin `index` (from 0) sits: the single source of truth for pin positions (spec 18.4).
 * `along` is the distance from the origin along the header's axis, in pitch steps; it may end in .5 for a span.
 */
export function pinPosition(header: Header, index: number): { x: number; z: number; row: 0 | 1; along: number } {
  let along: number;
  let row: 0 | 1 = 0;
  if (header.rows === 2) {
    if (header.order === 'by-row') {
      const k = header.pins.length / 2;
      along = index % k;
      row = Math.floor(index / k) as 0 | 1;
    } else {
      along = Math.floor(index / 2);
      row = (index % 2) as 0 | 1;
    }
  } else {
    const before = header.pins.slice(0, index).reduce((n, p) => n + (p.span ?? 1), 0);
    along = before + ((header.pins[index]?.span ?? 1) - 1) / 2;
  }
  const main = along * header.pitch * header.step;
  const cross = row * (header.rowStep ?? 1) * (header.rowPitch ?? header.pitch);
  const alongX = header.axis === 'x';
  return {
    x: header.origin.x + (alongX ? main : cross),
    z: header.origin.z + (alongX ? cross : main),
    row,
    along,
  };
}

/** The number shown for pin `index` (from 0): counted from the header's `firstNumber`, 1 unless it says otherwise. */
export const pinNumber = (header: Header, index: number): number => (header.firstNumber ?? 1) + index;

/** Every pin with its position on the board, in header order, then pin order. */
export function placedPins(board: Board): PlacedPin[] {
  return board.headers.flatMap((header) =>
    header.pins.map((pin, i) => {
      const { x, z, row } = pinPosition(header, i);
      return { pin, header, no: pinNumber(header, i), x, z, row };
    }),
  );
}

export type FocusId = string;

const allPins = (board: Board): Pin[] => board.headers.flatMap((h) => h.pins);

function selects(pin: Pin, focus: FocusId, board: Board): boolean {
  const level = pin.warning?.level;
  if (focus === 'careful' || focus === 'do-not-use') return level === focus;
  if (focus.startsWith('watch:')) {
    const w = board.watchOuts.find((x) => x.id === focus.slice(6));
    return w?.pins?.includes(pin.id) ?? false;
  }
  if (level === 'do-not-use') return false;
  if (focus === 'analog') return pin.category === 'analog' || (pin.tags?.some((t) => t.id === 'analog-in') ?? false);
  if (focus === 'bus') return pin.category === 'bus' || (pin.buses?.length ?? 0) > 0;
  return pin.category === focus;
}

/** Pin ids a focus lights, in board order. */
export function focusPins(board: Board, focus: FocusId): string[] {
  return allPins(board).filter((p) => selects(p, focus, board)).map((p) => p.id);
}

/** Only the focuses that select at least one pin: key, then warnings, then watch-outs. */
export function focusIds(board: Board): FocusId[] {
  const all = [...KEY.map((k) => k.id as FocusId), 'careful', 'do-not-use', ...board.watchOuts.map((w) => `watch:${w.id}`)];
  return all.filter((f) => focusPins(board, f).length > 0);
}

export function focusMap(board: Board): Record<FocusId, string[]> {
  return Object.fromEntries(focusIds(board).map((f) => [f, focusPins(board, f)]));
}

export interface PinTag { label: string; tone: 'analog' | 'bus' | 'careful' | 'note' }

/** Careful first, then buses, then tags; a limited tag's label ends with '*'. */
export function pinTags(pin: Pin): PinTag[] {
  const out: PinTag[] = [];
  if (pin.warning?.level === 'careful') out.push({ label: 'Careful', tone: 'careful' });
  for (const bus of new Set(pin.buses?.map((b) => b.bus))) out.push({ label: BUS_LABEL[bus], tone: 'bus' });
  for (const t of pin.tags ?? []) {
    out.push({ label: TAG_LABEL[t.id] + (t.limited ? '*' : ''), tone: t.id === 'analog-in' ? 'analog' : 'note' });
  }
  return out;
}

export interface PinPop {
  name: string;
  code?: string;
  printed?: string;
  category: string;
  tags: PinTag[];
  warning?: string;
  note?: string;
  shared: string[];
}

// formatText's grammar (TOKEN): a code span wins, a citation outside code is dropped.
function plain(text: string): string {
  const code: string[] = [];
  const held = text.replace(TOKEN, (_m, c: string | undefined) =>
    c === undefined ? '' : `\uE000${code.push(c) - 1}\uE001`,
  );
  return held
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([.,;:!?)])/g, '$1')
    .trim()
    .replace(/\uE000(\d+)\uE001/g, (_m, i: string) => code[Number(i)]);
}

/** Pop-up data for every pin, keyed by pin id, as plain strings. */
export function pinPops(board: Board): Record<string, PinPop> {
  const partNames = new Map(board.parts.map((p) => [p.id, p.name]));
  const pops: Record<string, PinPop> = {};
  for (const pin of allPins(board)) {
    const shared = (pin.sharedWith ?? []).map((id) => {
      const name = partNames.get(id);
      if (name === undefined) throw new Error(`pin "${pin.id}" is shared with unknown part "${id}"`);
      return name;
    });
    const pop: PinPop = { name: pin.name, category: categoryLabel(pin.category), tags: pinTags(pin), shared };
    if (pin.code !== undefined) pop.code = pin.code;
    if (pin.printed !== undefined) pop.printed = pin.printed;
    if (pin.warning) pop.warning = plain(pin.warning.text);
    if (pin.note !== undefined) pop.note = plain(pin.note);
    pops[pin.id] = pop;
  }
  return pops;
}
