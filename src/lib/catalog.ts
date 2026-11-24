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
  };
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
