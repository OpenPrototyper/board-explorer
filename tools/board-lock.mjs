// board:check's lock: a file only one run can create, holding that run's process id.
import { linkSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';

/** The process id a lock holds, or 0 when it holds none (no file, a folder, a file still being written). */
export function lockOwner(path) {
  try {
    const pid = Number(readFileSync(path, 'utf8').trim());
    return Number.isInteger(pid) && pid > 0 ? pid : 0;
  } catch {
    return 0;
  }
}

/** Whether a process runs under this id (EPERM: it runs, as someone else). */
export function running(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return e.code === 'EPERM';
  }
}

/** Creates the lock for `pid`; false when it exists already. */
function create(path, pid) {
  try {
    writeFileSync(path, String(pid), { flag: 'wx' });
    return true;
  } catch (e) {
    if (e.code === 'EEXIST') return false;
    throw e;
  }
}

/**
 * Takes over a lock that `stale`, a process that no longer runs, left behind. The lock is renamed out of the way
 * to a name only this run uses: of two runs that both read the same stale lock, only one rename can move it, and
 * only that run tries to create the lock. A run whose rename moved a lock that no longer holds `stale` (another
 * run took over first and made a fresh one) puts it back and gives up. The renamed file is removed.
 */
export function takeOver(path, stale, pid) {
  const moved = `${path}.${pid}`;
  try {
    renameSync(path, moved);
  } catch (e) {
    if (e.code === 'ENOENT') return false; // another run moved it first
    throw e;
  }
  if (lockOwner(moved) !== stale) {
    try {
      linkSync(moved, path); // back where it was, unless yet another run holds the place now
    } catch {}
    rmSync(moved, { force: true });
    return false;
  }
  rmSync(moved, { force: true });
  return create(path, pid);
}

/** Takes the lock for `pid`; a lock whose process no longer runs is taken over, and `warn` is told. */
export function takeLock(path, pid = process.pid, warn = console.warn) {
  if (create(path, pid)) return true;
  const stale = lockOwner(path);
  if (stale === 0 || running(stale)) return false;
  warn(`board:check: taking over the lock left by process ${stale}, which no longer runs (${path})`);
  return takeOver(path, stale, pid);
}

/** Removes the lock while it still holds `pid`. */
export function releaseLock(path, pid = process.pid) {
  if (lockOwner(path) === pid) rmSync(path, { force: true });
}
