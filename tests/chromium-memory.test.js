'use strict';

// The thumbnail worker's Chromium starts again when it holds too much memory
// (src/server/chromium-memory.js, ipc/thumbnails.js): past the limit a running job stops after the
// model it is drawing and goes on in a new Chromium, as one job for the open pages.

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { LIMIT_MB, processTreeMb } = require('../src/server/chromium-memory');

/** A /proc with these processes: [pid, parent, command, Pss in MB]. */
function fakeProc(processes) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'jp-proc-'));
  for (const [pid, parent, command, mb] of processes) {
    fs.mkdirSync(path.join(dir, String(pid)));
    fs.writeFileSync(path.join(dir, String(pid), 'stat'), `${pid} (${command}) S ${parent} ${pid} ${pid} 0 -1 4194560`);
    fs.writeFileSync(path.join(dir, String(pid), 'smaps_rollup'), `00400000-ffff [rollup]\nRss:  ${mb * 2048} kB\nPss:  ${mb * 1024} kB\n`);
  }
  fs.mkdirSync(path.join(dir, 'self'));
  return dir;
}

function memoryOfAProcessTree() {
  const proc = fakeProc([
    [1, 0, 'node', 900],
    [10, 1, 'chromium', 100],
    [11, 10, 'chromium (renderer) x', 300],
    [12, 10, 'chromium', 50],
    [13, 11, 'odd ) name', 10],
    [20, 1, 'other', 999]
  ]);
  assert.strictEqual(processTreeMb(10, proc), 460, 'Chromium and its descendants only');
  assert.strictEqual(processTreeMb(99, proc), null, 'not running');
  assert.strictEqual(processTreeMb(10, path.join(proc, 'missing')), null, 'no /proc');
  fs.rmSync(proc, { recursive: true, force: true });
}

async function jobs() {
  const worker = require('../src/server/thumbnail-worker');
  const database = require('../src/core/database');
  const events = require('../src/server/events');
  const notifications = require('../src/server/notifications');
  const modelFolders = require('../src/server/model-folders');
  let missing = 0; // models without a thumbnail: the last ones of the library
  let added = 0; // models added during the job, without one either
  let memory = 400;
  let restarts = 0;
  let connected = true;
  let now = Date.now();
  const sent = [];
  const completed = [];
  const notices = [];
  let onConnect = () => {};
  Date.now = () => now;
  database.db = /** @type {any} */ ({
    prepare: () => ({ all: () => Array.from({ length: missing + added }, (_, i) => ({ filePath: `/m${100 - missing + i}.stl` })), run: () => {} })
  });
  modelFolders.onlyCoverSql = () => '';
  modelFolders.reapplyAllCovers = () => 0;
  notifications.notify = (notice) => notices.push(notice.body);
  events.broadcast = (channel, payload) => channel === 'thumbnail-job-complete' && completed.push(payload);
  Object.assign(worker, {
    ready: () => connected,
    send: (channel, payload) => sent.push(payload ? payload.mode : channel),
    memoryMb: () => memory,
    whenConnected: (callback) => (onConnect = callback),
    restart: () => {
      restarts++;
      connected = false;
    }
  });
  require('../src/server/ipc/thumbnails');
  const { ipcMain } = require('../src/server/runtime');
  const call = (name, payload) => /** @type {Function} */ (ipcMain._handlers.get(name))({}, payload);
  const status = async () => (await call('get-server-thumbnail-job-status')).status;
  const progress = () => {
    now += 60000;
    return call('report-server-thumbnail-progress', { processed: 1, total: 9 });
  };
  const complete = (result) => call('report-server-thumbnail-complete', result);
  const chromiumIsBack = async () => {
    memory = 400;
    connected = true;
    onConnect();
    await new Promise((resolve) => setImmediate(resolve));
  };
  const begin = async (mode, count) => {
    for (const list of [sent, completed, notices]) list.length = 0;
    restarts = 0;
    memory = 400;
    missing = count;
    added = 0;
    assert.strictEqual((await call('start-server-thumbnail-job', { mode })).success, true);
  };
  const stopAsked = () => sent.includes('cancel-server-thumbnail-job');

  // A Regenerate All of 9 models, past the limit after 2.
  await begin('all', 9);
  missing = 8;
  await progress();
  assert.ok(!stopAsked(), 'under the limit: the job goes on');
  missing = 7;
  added = 20; // a scan found more: they do not hide the two drawn
  memory = LIMIT_MB + 1;
  await progress();
  await progress();
  assert.deepStrictEqual(sent, ['all', 'cancel-server-thumbnail-job'], 'past the limit: asked once to stop');
  assert.strictEqual(restarts, 0, 'not in the middle of a model');
  await complete({ cancelled: true, mode: 'all', count: 9 });
  assert.strictEqual(restarts, 1, 'a new Chromium once the worker has stopped');
  assert.strictEqual(await status(), 'running', 'still the same job');
  assert.deepStrictEqual(completed, [], 'open pages are not told that it ended');
  await chromiumIsBack();
  assert.deepStrictEqual(sent.slice(2), ['missing'], 'the new Chromium draws the rest');
  missing = added = 0;
  await complete({ cancelled: false, mode: 'missing', count: 7 });
  assert.strictEqual(await status(), 'idle');
  assert.deepStrictEqual([completed.length, completed[0].cancelled, completed[0].count], [1, false, 9], 'one end, with every model');
  assert.deepStrictEqual(notices, ['9 thumbnails rendered.']);
  await chromiumIsBack();
  assert.strictEqual(sent.length, 3, 'nothing more to draw');

  // A model that fails stays without a thumbnail: one that takes all the memory does not restart Chromium for ever.
  await begin('missing', 5);
  memory = LIMIT_MB + 1;
  await progress();
  assert.ok(!stopAsked(), 'nothing drawn yet: on to the next model');
  missing = 4;
  await progress();
  assert.ok(stopAsked(), 'one drawn');

  // Someone stops the job while it is stopping for memory: it does not go on.
  await call('cancel-server-thumbnail-job');
  await complete({ cancelled: true, mode: 'missing', count: 5 });
  assert.strictEqual(await status(), 'idle');
  assert.strictEqual(completed[0].cancelled, true);
  assert.strictEqual(restarts, 1, 'its memory is given back all the same');
  await chromiumIsBack();
  assert.ok(!sent.slice(1).includes('missing'), 'not started again');

  // Someone stops it between the two Chromiums.
  await begin('missing', 5);
  missing = 4;
  memory = LIMIT_MB + 1;
  await progress();
  await complete({ cancelled: true, mode: 'missing', count: 5 });
  assert.strictEqual((await call('cancel-server-thumbnail-job')).success, true);
  assert.strictEqual(await status(), 'idle');
  assert.strictEqual(completed[0].cancelled, true);
  await chromiumIsBack();
  assert.ok(!sent.slice(1).includes('missing'), 'not started again');

  // A job that ends by itself past the limit: a new Chromium, and no other job.
  await begin('missing', 1);
  missing = 0;
  memory = LIMIT_MB + 1;
  await complete({ cancelled: false, mode: 'missing', count: 1 });
  assert.strictEqual(restarts, 1);
  await chromiumIsBack();
  assert.deepStrictEqual(sent, ['missing']);

  // Memory unknown (not Linux): as before.
  await begin('missing', 5);
  missing = 4;
  memory = null;
  await progress();
  await complete({ cancelled: false, mode: 'missing', count: 5 });
  assert.ok(!stopAsked());
  assert.strictEqual(restarts, 0);
}

memoryOfAProcessTree();
jobs().then(
  () => {
    console.log('chromium-memory tests passed');
    process.exit(0);
  },
  (error) => {
    console.error(error);
    process.exit(1);
  }
);
