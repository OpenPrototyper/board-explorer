import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { boardSchema, type Board } from '../../src/schema/board';

const root = process.cwd();
const readJson = (path: string): unknown => JSON.parse(readFileSync(join(root, path), 'utf8'));

/** Parse `<dir>/board.json` with the schema; errors name the file. */
export function loadBoardFrom(dir: string): Board {
  const path = join(dir, 'board.json');
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(join(root, path), 'utf8'));
  } catch (e) {
    throw new Error(`${path}: ${(e as Error).message}`);
  }
  const parsed = boardSchema.safeParse(raw);
  if (!parsed.success) throw new Error(`${path}: ${parsed.error.message}`);
  return parsed.data;
}

/** Every `boards/<id>/board.json`, parsed with the schema, sorted by id. Folders without a board.json are skipped. */
export function loadBoards(): Board[] {
  const dirs = readdirSync(join(root, 'boards'), { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(root, 'boards', d.name, 'board.json')));
  return dirs
    .map((d) => {
      const board = loadBoardFrom(`boards/${d.name}`);
      if (board.id !== d.name) throw new Error(`boards/${d.name}/board.json: folder does not match id "${board.id}"`);
      return board;
    })
    .sort((a, b) => a.id.localeCompare(b.id));
}

/** Family and maker ids, as the validator takes them. */
export function ctx(): { families: string[]; makers: string[] } {
  const ids = (path: string) => (readJson(path) as { id: string }[]).map((x) => x.id);
  return { families: ids('src/data/families.json'), makers: ids('src/data/makers.json') };
}
