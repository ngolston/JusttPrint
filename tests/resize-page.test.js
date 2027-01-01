'use strict';

// The page that makes pictures smaller (src/server/resize-page.js): its own page, closed after a
// few reductions and when idle; a reduction that does not answer in time, or whose page crashes,
// answers null instead of waiting for ever; a picture that cannot be decoded still throws.

const assert = require('assert');
const { EventEmitter } = require('events');
const resizePage = require('../src/server/resize-page');

/** A page that answers each evaluate with `behave(n)` (n: its reductions so far). */
function fakeBrowser(behave) {
  const pages = [];
  return {
    pages,
    async newPage() {
      const page = new EventEmitter();
      page.closed = false;
      page.calls = 0;
      page.isClosed = () => page.closed;
      page.close = async () => {
        if (page.closed) return;
        page.closed = true;
        page.emit('close');
      };
      page.evaluate = (fn, src, max, q) => {
        assert.strictEqual(typeof fn, 'function');
        page.calls++;
        return behave(page, src, max, q);
      };
      pages.push(page);
      return page;
    }
  };
}

const small = (src) => Promise.resolve({ width: 2000, height: 1000, dataUrl: `small:${src}` });
const silence = console.warn;
const warnings = [];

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
  console.warn = (...args) => warnings.push(args.join(' '));
  resizePage.configure({ timeoutMs: 200, usesPerPage: 3, idleMs: 300 });

  // No browser: null, as before.
  assert.strictEqual(await resizePage.shrink(null, 'a', 1024, 0.85), null);

  // Its own page, used for usesPerPage reductions, then closed; the next one opens a new page.
  const browser = fakeBrowser((page, src) => small(src));
  for (const n of [1, 2, 3, 4])
    assert.deepStrictEqual(await resizePage.shrink(browser, `p${n}`, 1024, 0.85), { width: 2000, height: 1000, dataUrl: `small:p${n}` });
  assert.strictEqual(browser.pages.length, 2, 'a new page after three reductions');
  assert.ok(browser.pages[0].closed, 'the used page is closed (its memory goes with it)');
  assert.ok(!browser.pages[1].closed);
  // Idle: closed after idleMs.
  await new Promise((resolve) => setTimeout(resolve, 400));
  assert.ok(browser.pages[1].closed, 'an idle page is closed');

  // One at a time: a second reduction waits for the first.
  let running = 0;
  let most = 0;
  const slow = fakeBrowser(async (page, src) => {
    running++;
    most = Math.max(most, running);
    await new Promise((resolve) => setTimeout(resolve, 20));
    running--;
    return { width: 1, height: 1, dataUrl: src };
  });
  const both = await Promise.all([resizePage.shrink(slow, 'x', 10, 1), resizePage.shrink(slow, 'y', 10, 1)]);
  assert.deepStrictEqual(
    both.map((r) => r.dataUrl),
    ['x', 'y']
  );
  assert.strictEqual(most, 1, 'never two at once');

  // A page that never answers (its renderer was killed): null after timeoutMs, and the page is dropped.
  const hung = fakeBrowser((page, src) => (hung.pages.length === 1 ? new Promise(() => {}) : small(src)));
  const t0 = Date.now();
  assert.strictEqual(await resizePage.shrink(hung, 'stuck', 1024, 0.85), null);
  assert.ok(Date.now() - t0 < 1000, 'it does not wait for ever');
  assert.ok(hung.pages[0].closed, 'the page that did not answer is closed');
  assert.ok(
    warnings.some((w) => /not made smaller in 0 s/.test(w)),
    warnings.join('\n')
  );
  assert.strictEqual((await resizePage.shrink(hung, 'next', 1024, 0.85)).dataUrl, 'small:next', 'the next one gets a new page');
  assert.strictEqual(hung.pages.length, 2);

  // A page that crashes during a reduction: null at once (no waiting for the timeout).
  const crashing = fakeBrowser((page, src) => {
    if (crashing.pages.length > 1) return small(src);
    setTimeout(() => page.emit('error', new Error('Page crashed!')), 10);
    return new Promise(() => {});
  });
  const t1 = Date.now();
  assert.strictEqual(await resizePage.shrink(crashing, 'boom', 1024, 0.85), null);
  assert.ok(Date.now() - t1 < 150, `answered when the page crashed (${Date.now() - t1} ms)`);
  assert.ok(crashing.pages[0].closed);
  assert.ok(warnings.some((w) => /crashed/.test(w)));
  assert.strictEqual((await resizePage.shrink(crashing, 'after', 1024, 0.85)).dataUrl, 'small:after');

  // Puppeteer's error for a page that went away: null, not "cannot be decoded".
  const closing = fakeBrowser((page, src) => {
    if (closing.pages.length > 1) return small(src);
    const error = new Error('Protocol error (Runtime.callFunctionOn): Target closed');
    error.name = 'TargetCloseError';
    return Promise.reject(error);
  });
  assert.strictEqual(await resizePage.shrink(closing, 'gone', 1024, 0.85), null);
  assert.ok(closing.pages[0].closed);

  // A picture that cannot be decoded still throws (callers keep the original), and the page stays.
  const broken = fakeBrowser(() => Promise.reject(new Error('EncodingError: The source image cannot be decoded.')));
  await assert.rejects(resizePage.shrink(broken, 'bad', 1024, 0.85), /cannot be decoded/);
  assert.strictEqual(broken.pages.length, 1);
  assert.ok(!broken.pages[0].closed, 'a picture that does not decode does not close the page');
  // ...and the queue goes on after a failure.
  await assert.rejects(resizePage.shrink(broken, 'bad again', 1024, 0.85), /cannot be decoded/);

  // A page that cannot be opened in time: null, and the page that opens late is closed.
  let late = null;
  const slowOpen = {
    newPage: () =>
      new Promise((resolve) =>
        setTimeout(() => {
          late = { closed: false, close: async () => (late.closed = true) };
          resolve(late);
        }, 300)
      )
  };
  assert.strictEqual(await resizePage.shrink(slowOpen, 'x', 1, 1), null);
  await new Promise((resolve) => setTimeout(resolve, 200));
  assert.ok(late && late.closed, 'the late page is closed');

  // A picture that crashes its page every time: null (try again later) three times, then it throws like one that cannot be
  // decoded, so the callers leave it and go on. Other pictures are not affected.
  const poison = fakeBrowser((page, src) => {
    if (src !== 'poison') return small(src);
    setTimeout(() => page.emit('error', new Error('Page crashed!')), 5);
    return new Promise(() => {});
  });
  for (let n = 0; n < resizePage.MAX_LOST; n++) assert.strictEqual(await resizePage.shrink(poison, 'poison', 1024, 0.85), null);
  const opened = poison.pages.length;
  await assert.rejects(resizePage.shrink(poison, 'poison', 1024, 0.85), /stopped 3 times/);
  assert.strictEqual(poison.pages.length, opened, 'it is not tried again');
  assert.strictEqual((await resizePage.shrink(poison, 'fine', 1024, 0.85)).dataUrl, 'small:fine');

  // Chromium stopping as a whole does not count against the picture.
  for (let n = 0; n <= resizePage.MAX_LOST; n++) {
    const stopping = fakeBrowser((page) => {
      setTimeout(() => page.close(), 5);
      return new Promise(() => {});
    });
    assert.strictEqual(await resizePage.shrink(stopping, 'innocent', 1024, 0.85), null);
  }
  assert.strictEqual((await resizePage.shrink(poison, 'innocent', 1024, 0.85)).dataUrl, 'small:innocent');

  // Another browser (Chromium restarted): the old page is left, a page of the new one is used.
  const first = fakeBrowser((page, src) => small(src));
  const second = fakeBrowser((page, src) => small(src));
  await resizePage.shrink(first, 'a', 1, 1);
  await resizePage.shrink(second, 'b', 1, 1);
  assert.ok(first.pages[0].closed && second.pages.length === 1);

  console.warn = silence;
  console.log('resize-page tests passed');
  finished = true;
  clearTimeout(keepAlive);
  process.exit(0);
}

main().catch((error) => {
  console.warn = silence;
  console.error(error);
  process.exit(1);
});
