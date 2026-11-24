// npm run board:validate -- <id> [--dir <path>]
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

const args = process.argv.slice(2);
const di = args.indexOf('--dir');
const dir = di >= 0 ? args.splice(di, 2)[1] : undefined;
const id = args[0];
if (!id || id.startsWith('--') || (di >= 0 && !dir)) {
  console.error('usage: npm run board:validate -- <id> [--dir <path>]');
  process.exit(2);
}
const r = spawnSync('npx', ['vitest', 'run', 'tests/unit/board-one.test.ts', '--silent=false'], {
  stdio: 'inherit',
  env: { ...process.env, BOARD_ID: id, BOARD_DIR: resolve(dir ?? `boards/${id}`) },
});
process.exit(r.status ?? 1);
