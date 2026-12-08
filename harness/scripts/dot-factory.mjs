// Where a project's `.factory` is, and its text. The rules of the file are
// skills/dispatch/dot-factory.md. Its tables are read by heading and column,
// with the same reader as the policy tables (launch.mjs).
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

// The main checkout of the repository that holds `dir`: git lists it first,
// from any of its worktrees. Outside a repository it is `dir` itself. A bare
// repository has no main checkout: null.
export function mainCheckout(dir) {
  const git = (...args) => spawnSync('git', ['-C', dir, ...args], { encoding: 'utf8' });
  if (git('rev-parse', '--git-dir').status !== 0) return dir;
  const r = git('worktree', 'list', '--porcelain', '-z');
  if (r.status !== 0) throw new Error(`git cannot say where the main checkout is: ${(r.stderr || '').trim()}`);
  const first = r.stdout.split('\0\0')[0].split('\0');
  return first.includes('bare') ? null : first[0].replace(/^worktree /, '');
}

// { text } of the main checkout's file, never a worktree's own copy, so a
// branch cannot change the settings it is built under. { text: null } when
// there is none, with `folder` set when the old state folder is still there.
// Comments are dropped: a row inside one is not a setting.
export function readSettings(dir) {
  const main = mainCheckout(dir);
  if (main === null) return { text: null };
  try {
    return { text: fs.readFileSync(path.join(main, '.factory'), 'utf8').replace(/\r\n/g, '\n').replace(/<!--[\s\S]*?-->/g, '') };
  } catch (e) {
    if (e.code === 'ENOENT') return { text: null };
    if (e.code === 'EISDIR') return { text: null, folder: true };
    throw e;
  }
}
