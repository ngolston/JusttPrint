'use strict';

// The thumbnail worker's Chromium (src/server/thumbnail-worker.js): pictures are made smaller in
// a page of their own (src/server/resize-page.js), so a reduction never waits on the worker page
// (busy with a thumbnail job, or dead); and a worker page that crashes restarts Chromium instead
// of leaving the server with a page that never answers.

const assert = require('assert');
const { EventEmitter } = require('events');
const Module = require('module');

const killed = [];
const pages = [];
function fakePage(url) {
  const page = new EventEmitter();
  page.url = url;
  page.closed = false;
  page.isClosed = () => page.closed;
  page.close = async () => {
    page.closed = true;
    page.emit('close');
  };
  page.goto = async (target) => {
    page.url = target;
  };
  // The worker page is busy for ever (a long thumbnail job, or a renderer that is gone).
  page.evaluate = (fn, src) =>
    String(page.url).includes('pv-thumbnail-worker') ? new Promise(() => {}) : Promise.resolve({ width: 4, height: 4, dataUrl: `small:${src}` });
  pages.push(page);
  return page;
}
const browser = new EventEmitter();
browser.newPage = async () => fakePage('about:blank');
browser.setCookie = async () => {};
browser.process = () => ({ kill: (signal) => killed.push(signal) });
const fakePuppeteer = { launch: async () => browser };
const load = Module._load;
Module._load = function (request, ...rest) {
  return request === 'puppeteer' ? fakePuppeteer : load.call(this, request, ...rest);
};

const worker = require('../src/server/thumbnail-worker');

// The module's timers do not keep a process alive: this one does, so a promise that never settles
// fails the test (after 30 s) instead of ending it quietly with exit code 0.
let finished = false;
const keepAlive = setTimeout(() => {
  console.error('FAIL the test did not finish in 30 s');
  process.exit(1);
}, 30000);
process.on('exit', (code) => {
  if (!finished && code === 0) {
    console.error('FAIL the test ended before it finished');
    process.exitCode = 1;
  }
});

async function main() {
  const silence = [console.log, console.warn, console.error];
  const logged = [];
  console.log = console.warn = console.error = (...args) => logged.push(args.join(' '));
  try {
    await worker.start({ origin: () => 'http://127.0.0.1:5000', sessionToken: () => 'token' });
    const workerPage = pages.find((page) => String(page.url).includes('pv-thumbnail-worker'));
    assert.ok(workerPage, 'the worker page opened');

    const answer = await Promise.race([
      worker.resizeImage('data:image/png;base64,AAAA', 1024, 0.85),
      new Promise((resolve) => setTimeout(() => resolve('waited'), 2000))
    ]);
    assert.deepStrictEqual(answer, { width: 4, height: 4, dataUrl: 'small:data:image/png;base64,AAAA' }, 'made in its own page, not the busy worker page');
    assert.ok(pages.length >= 2 && pages.some((page) => page !== workerPage), 'a second page');

    // The worker page's renderer crashed: Chromium is killed, so it starts again ('disconnected').
    assert.deepStrictEqual(killed, []);
    // (Puppeteer's emitter does not throw for an 'error' nobody listens to; Node's does.)
    workerPage.on('error', () => {});
    workerPage.emit('error', new Error('Page crashed!'));
    assert.deepStrictEqual(killed, ['SIGKILL'], 'Chromium restarted when the worker page crashed');
    assert.ok(
      logged.some((line) => /worker page crashed/.test(line)),
      logged.join('\n')
    );
  } finally {
    [console.log, console.warn, console.error] = silence;
    worker.stop();
  }
  console.log('thumbnail-worker-pages tests passed');
  finished = true;
  clearTimeout(keepAlive);
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
