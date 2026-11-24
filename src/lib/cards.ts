import { getCollection } from 'astro:content';
import { toCard, type Card } from './catalog';

/** Every board as a card, sorted by id, with families and makers. Build-only (reads the content collections). */
export async function loadCatalog() {
  const [boards, families, makers] = await Promise.all([getCollection('boards'), getCollection('families'), getCollection('makers')]);
  const makerName = new Map(makers.map((m) => [m.id, m.data.name]));
  const entries = boards.sort((a, b) => a.id.localeCompare(b.id));
  const cards: Card[] = entries.map((b) => {
    const name = makerName.get(b.data.maker);
    if (!name) throw new Error(`${b.id}: unknown maker "${b.data.maker}"`);
    return toCard(b.data, name);
  });
  return {
    boards: entries.map((b) => b.data),
    cards,
    families: families.map((f) => f.data),
    makers: makers.map((m) => m.data),
  };
}
