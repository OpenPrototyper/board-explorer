import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { lockOwner, running, takeLock, takeOver } from '../../tools/board-lock.mjs';

const run = (...args: string[]) => {
  const r = spawnSync('node', ['tools/board-validate.mjs', ...args], { encoding: 'utf8' });
  return { code: r.status, out: (r.stdout ?? '') + (r.stderr ?? '') };
};

const tmp = mkdtempSync(join(tmpdir(), 'bx-'));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

// board:check with its lock in the temp folder, so these tests never touch a real run's lock (.board-check/.lock).
const checkLock = join(tmp, 'check.lock');
const check = (id: string) =>
  spawnSync('node', ['tools/board-check.mjs', id], { encoding: 'utf8', env: { ...process.env, BX_CHECK_LOCK: checkLock } });
/** A copy of the ESP32 board in a temp folder named like the id, with board.json passed through `edit`. */
function copy(name: string, edit: (b: any) => void, readme?: string): string {
  const dir = join(tmp, name, 'esp32-devkitc-v4');
  cpSync('boards/esp32-devkitc-v4', dir, { recursive: true });
  const b = JSON.parse(readFileSync(join(dir, 'board.json'), 'utf8'));
  edit(b);
  writeFileSync(join(dir, 'board.json'), JSON.stringify(b, null, 2));
  if (readme !== undefined) writeFileSync(join(dir, 'README.md'), readme);
  return dir;
}

// Each run starts its own vitest with Astro's Vite setup (a few seconds), and some tests make two runs.
describe('board:validate', { timeout: 60_000 }, () => {
  it('passes for the ESP32 board and prints a summary', () => {
    const r = run('esp32-devkitc-v4');
    expect(r.code, r.out).toBe(0);
    expect(r.out).toMatch(/pins \d+, headers \d+, parts \d+, shapes \d+, sources \d+, watch-outs \d+, limit rows \d+/);
  });

  it('fails when a pin shares with a part that does not exist', () => {
    const dir = copy('shared', (b) => (b.headers[0].pins[0].sharedWith = ['no-such-part']));
    const r = run('esp32-devkitc-v4', '--dir', dir);
    expect(r.code).not.toBe(0);
    expect(r.out).toContain('no-such-part');
  });

  it('fails on a dash used as punctuation and on an exclamation mark', () => {
    const dir = copy('text', (b) => (b.summary = 'A board — with a dash! And 3.0–3.6 V is fine.'));
    const r = run('esp32-devkitc-v4', '--dir', dir);
    expect(r.code).not.toBe(0);
    expect(r.out).toContain('em dash');
    expect(r.out).toContain('exclamation');
  });

  it('allows ranges and a source in research.json given as an array', () => {
    const dir = copy('ok', (b) => (b.summary = b.summary + ' Range 3.0–3.6 V.'));
    const rs = JSON.parse(readFileSync(join(dir, 'research.json'), 'utf8'));
    rs.sources = Object.entries(rs.sources).map(([key, v]: [string, any]) => ({ key, ...v }));
    writeFileSync(join(dir, 'research.json'), JSON.stringify(rs));
    const r = run('esp32-devkitc-v4', '--dir', dir);
    expect(r.code, r.out).toBe(0);
  });

  it('fails when research.json or README.md is missing, or a source is not researched', () => {
    const dir = copy('missing', () => {});
    rmSync(join(dir, 'research.json'));
    rmSync(join(dir, 'README.md'));
    const r = run('esp32-devkitc-v4', '--dir', dir);
    expect(r.code).not.toBe(0);
    expect(r.out).toContain('research.json is missing');
    expect(r.out).toContain('README.md is missing');
    const dir2 = copy('nosrc', () => {});
    const rs = JSON.parse(readFileSync(join(dir2, 'research.json'), 'utf8'));
    delete rs.sources[Object.keys(rs.sources)[0]];
    writeFileSync(join(dir2, 'research.json'), JSON.stringify(rs));
    const r2 = run('esp32-devkitc-v4', '--dir', dir2);
    expect(r2.code).not.toBe(0);
    expect(r2.out).toContain('not in research.json');
  });

  it('fails when a box shape has no README line naming its part and the word box', () => {
    const edit = (b: any) => b.parts[0].shapes.push({ kind: 'box', x: 0, z: 0, w: 1, d: 1, h: 1 });
    const id = JSON.parse(readFileSync('boards/esp32-devkitc-v4/board.json', 'utf8')).parts[0].id;
    const r = run('esp32-devkitc-v4', '--dir', copy('box', edit, `# Notes\nA box somewhere else.\n${id} has no such word.\n`));
    expect(r.code).not.toBe(0);
    expect(r.out).toContain(`part "${id}" has a box shape`);
    const ok = run('esp32-devkitc-v4', '--dir', copy('box-ok', edit, `# Notes\nThe ${id} is drawn as a box because no shape fits.\n`));
    expect(ok.code, ok.out).toBe(0);
  });

  it('finds dashes and exclamation marks in pin text', () => {
    const r1 = run('esp32-devkitc-v4', '--dir', copy('pin-dash', (b) => (b.headers[0].pins[0].note = 'Reads fine — mostly.')));
    expect(r1.code).not.toBe(0);
    expect(r1.out).toContain('em dash');
    const r2 = run('esp32-devkitc-v4', '--dir', copy('pin-bang', (b) => (b.headers[0].pins[0].warning = { level: 'careful', text: 'Watch out!' })));
    expect(r2.code).not.toBe(0);
    expect(r2.out).toContain('exclamation');
  });

  it('reads code spans as code: no voice check inside backticks, the text around them still checked', () => {
    const ok = run('esp32-devkitc-v4', '--dir', copy('code', (b) => (b.headers[0].pins[0].note = 'Add `while (!Serial);`')));
    expect(ok.code, ok.out).toBe(0);
    const dash = run('esp32-devkitc-v4', '--dir', copy('code-dash', (b) => (b.headers[0].pins[0].note = 'Add `while (!Serial);` — then wait!')));
    expect(dash.code).not.toBe(0);
    expect(dash.out).toContain('em dash');
    expect(dash.out).toContain('exclamation');
  });

  it('refuses ids that are not board ids', () => {
    for (const id of ['..', 'a/../b', 'Esp32', '-x']) {
      for (const tool of ['board-validate', 'board-check']) {
        const r = spawnSync('node', [`tools/${tool}.mjs`, id], { encoding: 'utf8', env: { ...process.env, BX_CHECK_LOCK: checkLock } });
        expect(r.status, `${tool} ${id}`).not.toBe(0);
        expect(r.stderr).toContain('is not a board id');
      }
    }
  });

  it('reports a broken board.json as a problem line, not a crash', () => {
    const dir = copy('broken', () => {});
    writeFileSync(join(dir, 'board.json'), '{ "id": ');
    const r = run('esp32-devkitc-v4', '--dir', dir);
    expect(r.code).not.toBe(0);
    expect(r.out).toContain('board.json cannot be read');
    expect(r.out).toContain('board.json:');
    const dir2 = copy('badschema', (b) => delete b.summary);
    const r2 = run('esp32-devkitc-v4', '--dir', dir2);
    expect(r2.code).not.toBe(0);
    expect(r2.out).toContain('board.json cannot be read');
  });

  it('runs board:check one at a time: a run finding a live lock exits at once and leaves the lock alone', () => {
    writeFileSync(checkLock, String(process.pid)); // this test's own process, which is running
    try {
      const started = Date.now();
      const r = check('no-such-board');
      expect(r.status).toBe(1);
      expect(r.stderr).toContain('board:check is already running (one at a time)');
      expect(r.stderr).toContain(checkLock); // the lock BX_CHECK_LOCK names, not the real one
      expect(Date.now() - started).toBeLessThan(5_000);
      expect(readFileSync(checkLock, 'utf8')).toBe(String(process.pid));
    } finally {
      rmSync(checkLock, { force: true });
    }
  });

  it('lets go of the board:check lock when a run fails', () => {
    const r = check('no-such-board');
    expect(r.status).toBe(1);
    expect(r.stdout + r.stderr).toContain('board.json is missing');
    expect(existsSync(checkLock)).toBe(false);
  });

  it('takes over a lock left by a run that no longer runs, with a warning', () => {
    const dead = spawnSync('node', ['-e', '']).pid!; // finished, so nothing runs under this id
    writeFileSync(checkLock, String(dead));
    const r = check('no-such-board');
    expect(r.stderr).toContain(`board:check: taking over the lock left by process ${dead}, which no longer runs`);
    expect(r.status).toBe(1);
    expect(r.stdout + r.stderr).toContain('board.json is missing'); // it went on to validate
    expect(existsSync(checkLock)).toBe(false);
  });

  it('lets exactly one of two runs take over the same stale lock', () => {
    const dir = mkdtempSync(join(tmp, 'race-'));
    const path = join(dir, 'check.lock');
    const dead = spawnSync('node', ['-e', '']).pid!;
    writeFileSync(path, String(dead));
    // Runs a and b both read the lock before either acts, so both see the same process that no longer runs.
    const [a, b] = [process.pid, process.ppid];
    expect([lockOwner(path), lockOwner(path)]).toEqual([dead, dead]);
    expect(running(dead)).toBe(false);
    // Then a takes it over, and b, a moment late, tries the same.
    expect([takeOver(path, dead, a), takeOver(path, dead, b)]).toEqual([true, false]);
    expect(lockOwner(path)).toBe(a);
    expect(readdirSync(dir)).toEqual(['check.lock']); // nothing renamed is left behind
    // b, starting afresh, finds a running and is turned away.
    expect(takeLock(path, b, () => {})).toBe(false);
    expect(lockOwner(path)).toBe(a);
  });

  it('matches the part id in the box rule as a whole word', () => {
    const edit = (b: any) => {
      b.parts[0].id = 'j1';
      b.parts[0].shapes.push({ kind: 'box', x: 0, z: 0, w: 1, d: 1, h: 1 });
    };
    const r = run('esp32-devkitc-v4', '--dir', copy('word', edit, 'The j10 is drawn as a box.\n'));
    expect(r.out).toContain('part "j1" has a box shape');
  });
});
