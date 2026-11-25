import type { Board } from '../schema/board';

export const FILTERS = [
  { id: 'wifi', label: 'Wi-Fi' },
  { id: 'bluetooth', label: 'Bluetooth' },
  { id: 'logic-5v', label: '5 V logic' },
  { id: 'breadboard', label: 'Fits a breadboard' },
  { id: 'linux', label: 'Runs Linux' },
  { id: 'arm-cortex', label: 'ARM Cortex' },
] as const;

export interface Card {
  id: string;
  name: string;
  makerId: string;
  makerName: string;
  families: string[];
  line: string;
  mask: string;
  filters: string[];
  search: string;
  /** A community design (spec 18.7): no single maker stands behind it. */
  community: boolean;
}

/** Boards that appear in listings: test fixture boards (ids starting `zz-test-`) have a page but are never listed. */
export function listed<T extends Pick<Board, 'id'>>(boards: T[]): T[] {
  return boards.filter((b) => !b.id.startsWith('zz-test-'));
}

export function toCard(board: Board, makerName: string): Card {
  const f = board.filters;
  const filters: string[] = [...f.wireless];
  if (f.logic === '5') filters.push('logic-5v');
  if (f.shape.includes('breadboard')) filters.push('breadboard');
  if (f.linux) filters.push('linux');
  if (f.armCortex) filters.push('arm-cortex');
  return {
    id: board.id,
    name: board.name,
    makerId: board.maker,
    makerName,
    families: board.families,
    line: `${makerName}. ${board.cardFacts.join(', ')}.`,
    mask: board.appearance.mask,
    filters,
    search: [board.name, makerName, ...board.aliases, f.core, ...board.families].join(' ').toLowerCase(),
    community: board.provenance === 'community',
  };
}

/** The board with `id`; if it is missing, the first board stands in and `warn` says so (a build warning). */
export function pickFeatured<T extends { id: string }>(boards: T[], id: string, warn: (message: string) => void = console.warn): T {
  const found = boards.find((b) => b.id === id);
  if (found) return found;
  if (boards.length === 0) throw new Error('there are no boards to feature');
  warn(`[board-explorer] featured board "${id}" not found; the home page shows "${boards[0].id}" instead.`);
  return boards[0];
}

/** Every active filter present, and every whitespace-separated query word found in the card's search text. */
export function matches(card: Pick<Card, 'filters' | 'search'>, query: string, active: string[]): boolean {
  if (!active.every((id) => card.filters.includes(id))) return false;
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((w) => card.search.includes(w));
}
