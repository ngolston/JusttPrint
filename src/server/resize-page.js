'use strict';

const crypto = require('crypto');

/**
 * Pictures made smaller (thumbnail-worker.js resizeImage) in a page of their own in the thumbnail
 * worker's Chromium, not in the worker page that draws thumbnails.
 *
 * Measured with large pictures (a few MB each, made smaller one after another): the renderer of
 * the page that does it grows by about the decoded size of each picture and does not give it back
 * while the page is open, even after a full garbage collection; only closing the page frees it.
 * Left alone it grew until the system killed the renderer, and then page.evaluate never answered,
 * so whatever waited for the picture waited for ever.
 *
 * So here:
 * - one reduction at a time, in a page that is closed after USES_PER_PAGE reductions and after
 *   IDLE_MS without any (the next one opens a new page);
 * - each reduction has TIMEOUT_MS; a page that does not answer in time, crashes or closes is
 *   dropped, and the reduction answers null, as when Chromium is not running (callers try again
 *   later instead of taking the picture for one that cannot be decoded);
 * - a picture that cannot be decoded still throws, and so does one that crashed or hung its page
 *   MAX_LOST times: the callers stop at a null and start with the same picture the next time, so
 *   that one picture would hold up every picture after it.
 * Closing this page never touches a thumbnail job running in the worker page.
 */

const TIMEOUT_MS = 60 * 1000;
const USES_PER_PAGE = 10;
const IDLE_MS = 60 * 1000;
const MAX_LOST = 3;
/** Pictures remembered for it (only their hashes). */
const LOST_KEPT = 200;
/** Puppeteer's errors for a page that went away (not a picture that cannot be decoded). */
const GONE = /TargetCloseError|Target closed|Session closed|Execution context was destroyed|Protocol error/i;

/** @typedef {{ browser: any, page: any, uses: number, lost: ((reason: string) => void) | null }} Entry */
/** @type {Entry | null} */
let current = null;
/** @type {NodeJS.Timeout | null} */
let idleTimer = null;
/** The reductions in order: each one starts when the one before it ended. */
let queue = Promise.resolve();
const options = { timeoutMs: TIMEOUT_MS, usesPerPage: USES_PER_PAGE, idleMs: IDLE_MS };

/** How often a picture crashed or hung its page, by its hash. @type {Map<string, number>} */
const lostCounts = new Map();
const hashOf = (dataUrl) => crypto.createHash('sha1').update(dataUrl).digest('hex');

function countLost(dataUrl) {
  const key = hashOf(dataUrl);
  const count = (lostCounts.get(key) || 0) + 1;
  lostCounts.delete(key);
  lostCounts.set(key, count);
  if (lostCounts.size > LOST_KEPT) {
    const [oldest] = lostCounts.keys();
    lostCounts.delete(oldest);
  }
}

/* global Image, document -- shrinkInPage runs in the page (page.evaluate), not in Node. */

/** The page's code: the picture at most `max` px on its longest side, as WebP (it keeps transparency). */
async function shrinkInPage(src, max, q) {
  const image = new Image();
  image.src = src;
  await image.decode();
  const width = image.naturalWidth;
  const height = image.naturalHeight;
  const scale = Math.min(1, max / Math.max(width, height));
  const w = Math.max(1, Math.round(width * scale));
  const h = Math.max(1, Math.round(height * scale));
  const bitmap = await createImageBitmap(image, { resizeWidth: w, resizeHeight: h, resizeQuality: 'high' });
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  /** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d')).drawImage(bitmap, 0, 0);
  bitmap.close();
  return { width, height, dataUrl: canvas.toDataURL('image/webp', q) };
}

/** Close the page (its renderer goes, and the memory with it). */
function drop(entry) {
  if (current === entry) current = null;
  if (entry.lost) entry.lost('closed');
  try {
    Promise.resolve(entry.page.close()).catch(() => {});
  } catch (_) {
    /* already gone */
  }
}

/** A timer that does not keep the process alive. */
function later(fn, ms) {
  const timer = setTimeout(fn, ms);
  if (timer.unref) timer.unref();
  return timer;
}

/** The page for `browser`: the open one while it has reductions left, else a new one. */
async function pageFor(browser) {
  if (current && (current.browser !== browser || current.uses >= options.usesPerPage || current.page.isClosed())) drop(current);
  if (current) return current;
  /** @type {NodeJS.Timeout | undefined} */
  let timer;
  const opening = browser.newPage();
  const page = await Promise.race([
    opening,
    new Promise((_, reject) => {
      timer = later(() => {
        // A page that opens after all is closed, not left behind.
        Promise.resolve(opening)
          .then((late) => late.close())
          .catch(() => {});
        reject(new Error('no new page in time'));
      }, options.timeoutMs);
    })
  ]).finally(() => clearTimeout(timer));
  /** @type {Entry} */
  const entry = { browser, page, uses: 0, lost: null };
  // A renderer that crashed (out of memory) never answers: what waits on it is told now.
  page.on('error', () => {
    if (entry.lost) entry.lost('crashed');
    drop(entry);
  });
  page.on('close', () => {
    if (entry.lost) entry.lost('closed');
    if (current === entry) current = null;
  });
  current = entry;
  return entry;
}

async function shrinkNow(browser, dataUrl, maxDimension, quality) {
  if (idleTimer) clearTimeout(idleTimer);
  idleTimer = null;
  // (No hashing while nothing was ever lost: these are strings of megabytes.)
  if (lostCounts.size && (lostCounts.get(hashOf(dataUrl)) || 0) >= MAX_LOST) throw new Error(`the page stopped ${MAX_LOST} times on this picture`);
  let entry;
  try {
    entry = await pageFor(browser);
  } catch (error) {
    console.warn(`[Thumbnail worker] Could not open a page to make a picture smaller: ${error instanceof Error ? error.message : error}`);
    return null;
  }
  entry.uses++;
  /** @type {NodeJS.Timeout | undefined} */
  let timer;
  /** @type {Promise<null>} */
  const lost = new Promise((resolve) => {
    entry.lost = (reason) => {
      entry.lost = null;
      if (reason === 'crashed') countLost(dataUrl);
      console.warn(`[Thumbnail worker] The page making a picture smaller ${reason}; it opens again for the next one`);
      resolve(null);
    };
    timer = later(() => {
      entry.lost = null;
      countLost(dataUrl);
      console.warn(`[Thumbnail worker] A picture was not made smaller in ${Math.round(options.timeoutMs / 1000)} s; the page opens again for the next one`);
      drop(entry);
      resolve(null);
    }, options.timeoutMs);
  });
  try {
    return await Promise.race([entry.page.evaluate(shrinkInPage, dataUrl, maxDimension, quality), lost]);
  } catch (error) {
    // The page went away under the reduction (it crashed, or Chromium stopped): not the picture's fault.
    if (entry.page.isClosed() || current !== entry || GONE.test(`${error && error.name} ${error && error.message}`)) {
      drop(entry);
      return null;
    }
    throw error;
  } finally {
    clearTimeout(timer);
    entry.lost = null;
    if (current === entry) {
      if (entry.uses >= options.usesPerPage) drop(entry);
      else idleTimer = later(() => current === entry && drop(entry), options.idleMs);
    }
  }
}

/**
 * A smaller copy of an image (a data URL) made in `browser`: { width, height, dataUrl }, or null
 * when it cannot be made now (no browser, or its page did not answer). Throws when the image
 * cannot be decoded.
 * @param {import('puppeteer').Browser | null} browser
 * @param {string} dataUrl
 * @param {number} maxDimension
 * @param {number} quality
 */
function shrink(browser, dataUrl, maxDimension, quality) {
  if (!browser) return Promise.resolve(null);
  const run = queue.then(() => shrinkNow(browser, dataUrl, maxDimension, quality));
  queue = run.catch(() => {});
  return run;
}

/** Tests: shorter times, fewer uses. */
function configure(next) {
  Object.assign(options, next);
}

module.exports = { shrink, configure, TIMEOUT_MS, USES_PER_PAGE, IDLE_MS, MAX_LOST };
