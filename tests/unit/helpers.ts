import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { boardSchema, type Board } from '../../src/schema/board';

const root = process.cwd();
const readJson = (path: string): unknown => JSON.parse(readFileSync(join(root, path), 'utf8'));

/** Every `boards/<id>/board.json`, parsed with the schema, sorted by id. */
export function loadBoards(): Board[] {
  const dirs = readdirSync(join(root, 'boards'), { withFileTypes: true }).filter((d) => d.isDirectory());
  return dirs
    .map((d) => {
      const path = `boards/${d.name}/board.json`;
      const parsed = boardSchema.safeParse(readJson(path));
      if (!parsed.success) throw new Error(`${path}: ${parsed.error.message}`);
      return parsed.data;
    })
    .sort((a, b) => a.id.localeCompare(b.id));
}

/** Family and maker ids, as the validator takes them. */
export function ctx(): { families: string[]; makers: string[] } {
  const ids = (path: string) => (readJson(path) as { id: string }[]).map((x) => x.id);
  return { families: ids('src/data/families.json'), makers: ids('src/data/makers.json') };
}
