// npm run board:validate -- <id> [--dir <path>]
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

// Same pattern as ID_PATTERN in src/schema/board.ts.
const ID_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;


const args = process.argv.slice(2);
const di = args.indexOf('--dir');
const dir = di >= 0 ? args.splice(di, 2)[1] : undefined;
const id = args[0];
if (!id || id.startsWith('--') || (di >= 0 && !dir)) {
  console.error('usage: npm run board:validate -- <id> [--dir <path>]');
  process.exit(2);
}
if (!ID_PATTERN.test(id)) {
  console.error(`"${id}" is not a board id: use lowercase letters, digits and single hyphens, as in esp32-devkitc-v4`);
  process.exit(2);
}
// Each run gets its own cache folder so builders running at once cannot collide.
const cache = mkdtempSync(join(tmpdir(), 'bx-vitest-'));
const r = spawnSync('npx', ['vitest', 'run', 'tests/unit/board-one.test.ts', '--silent=false'], {
  stdio: 'inherit',
  env: { ...process.env, BX_CACHE_DIR: cache, BOARD_ID: id, BOARD_DIR: resolve(dir ?? `boards/${id}`) },
});
rmSync(cache, { recursive: true, force: true });
process.exit(r.status ?? 1);
