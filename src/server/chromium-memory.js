'use strict';

/**
 * How much memory the thumbnail worker's Chromium holds, and how much is too much.
 *
 * Drawing thumbnails one after another with software WebGL (SwiftShader), the GPU process and the
 * worker page's renderer keep growing, with no levelling off over thousands of models, and only a
 * new Chromium gives the memory back. ipc/thumbnails.js starts one when this says so.
 * Linux only (it reads /proc); elsewhere the memory is unknown and nothing is restarted.
 */
const fs = require('fs');

const LIMIT_MB = 1500;
/** During a job, memory is looked at no more often than this (not for every model). */
const CHECK_MS = 15 * 1000;

/** Memory (proportional set size, MB) of process `rootPid` and all its descendants, or null when unknown. */
function processTreeMb(rootPid, procDir = '/proc') {
  let names;
  try {
    names = fs.readdirSync(procDir).filter((name) => /^\d+$/.test(name));
  } catch (_) {
    return null;
  }
  /** @type {Map<number, number[]>} */
  const children = new Map();
  for (const name of names) {
    try {
      // The parent is the 2nd field after the command name, which is in parentheses and may hold spaces.
      const stat = fs.readFileSync(`${procDir}/${name}/stat`, 'utf8');
      const parent = Number(stat.slice(stat.lastIndexOf(')') + 2).split(' ')[1]);
      children.set(parent, [...(children.get(parent) || []), Number(name)]);
    } catch (_) {
      /* gone meanwhile */
    }
  }
  let kb = 0;
  let found = false;
  const todo = [rootPid];
  while (todo.length) {
    const pid = /** @type {number} */ (todo.pop());
    try {
      const rollup = fs.readFileSync(`${procDir}/${pid}/smaps_rollup`, 'utf8');
      kb += Number((rollup.match(/^Pss:\s+(\d+)/m) || [])[1] || 0);
      found = true;
    } catch (_) {
      /* gone meanwhile */
    }
    todo.push(...(children.get(pid) || []));
  }
  return found ? Math.round(kb / 1024) : null;
}

module.exports = { LIMIT_MB, CHECK_MS, processTreeMb };
