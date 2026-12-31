#!/usr/bin/env node
'use strict';

/**
 * Takes the documentation screenshots (docs/images/*.png) from a demo library: starts JusttPrint
 * in Docker with it (demo-server.js), opens each screen in Chrome (shots.js) and the OrcaSlicer
 * plugin's tab (plugin.js), and saves them. Needs Docker and Google Chrome (or Chromium).
 *
 * The five of the in-app Quick Start Guide (guide-*.png) go to src/web/public/guide.
 *
 *   node scripts/docs-screenshots/shoot.js                 every screenshot, into docs/images
 *   ONLY=home,queue node scripts/docs-screenshots/shoot.js  just those
 *   OUT=/some/folder ...                                    somewhere else
 *   DOCS_BASE=http://127.0.0.1:1234 DOCS_API_KEY=jpk_...   use a demo server already running
 *                                                           (node scripts/docs-screenshots/demo-server.js)
 */

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { start, seed } = require('./demo-server');
const { SHOTS, GUIDE_SHOTS, PHONE_SHOTS, PLUGIN_SHOTS } = require('./shots');
const { openPlugin } = require('./plugin');

const OUT = process.env.OUT || path.join(__dirname, '..', '..', 'docs', 'images');
const GUIDE_OUT = process.env.OUT || path.join(__dirname, '..', '..', 'src', 'web', 'public', 'guide');
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const PASSWORD = 'docs-demo-password';
const CHROME = ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => fs.existsSync(p));
const wanted = (name) => !ONLY.length || ONLY.includes(name);

async function main() {
  let server = null;
  let base = process.env.DOCS_BASE;
  let apiKey = process.env.DOCS_API_KEY;
  if (!base) {
    console.log('Starting the demo server in Docker…');
    server = await start();
    const seeded = await seed(server);
    base = server.base;
    apiKey = seeded.apiKey;
  }
  fs.mkdirSync(OUT, { recursive: true });
  const login = await fetch(`${base}/api/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: base },
    body: JSON.stringify({ password: PASSWORD })
  });
  const [name, value] = (login.headers.get('set-cookie') || '').split(';')[0].split('=');
  const browser = await chromium.launch(CHROME ? { executablePath: CHROME } : {});
  let failed = 0;
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' });
    await context.addCookies([{ name, value, url: base }]);
    const page = await context.newPage();
    for (const s of SHOTS) {
      if (!wanted(s.name)) continue;
      const shot = async (opts = {}) => {
        const file = path.join(OUT, `${opts.name || s.name}.png`);
        if (opts.dialog) await page.locator('dialog[open], [role="dialog"]:visible').last().screenshot({ path: file });
        else if (opts.locator) await opts.locator.screenshot({ path: file });
        else await page.screenshot({ path: file, clip: opts.clip });
        console.log(`  ${path.relative(process.cwd(), file)}`);
      };
      try {
        await s.run({ page, base, shot });
      } catch (error) {
        failed += 1;
        console.log(`FAILED ${s.name}: ${error.message.split('\n')[0]}`);
      }
    }

    // 1200 × 800 drawn at 960 × 640, the size the guide shows them.
    const guide = await browser.newContext({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: 0.8, colorScheme: 'light' });
    await guide.addCookies([{ name, value, url: base }]);
    const guidePage = await guide.newPage();
    for (const s of GUIDE_SHOTS) {
      if (!wanted(s.name)) continue;
      try {
        await s.run({
          page: guidePage,
          base,
          shot: async () => {
            const file = path.join(GUIDE_OUT, `${s.name}.png`);
            await guidePage.screenshot({ path: file });
            console.log(`  ${path.relative(process.cwd(), file)}`);
          }
        });
      } catch (error) {
        failed += 1;
        console.log(`FAILED ${s.name}: ${error.message.split('\n')[0]}`);
      }
    }

    const phone = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
      colorScheme: 'light'
    });
    await phone.addCookies([{ name, value, url: base }]);
    const phonePage = await phone.newPage();
    for (const s of PHONE_SHOTS) {
      if (!wanted(s.name)) continue;
      try {
        await s.run({
          page: phonePage,
          base,
          shot: async () => {
            const file = path.join(OUT, `${s.name}.png`);
            await phonePage.screenshot({ path: file });
            console.log(`  ${path.relative(process.cwd(), file)}`);
          }
        });
      } catch (error) {
        failed += 1;
        console.log(`FAILED ${s.name}: ${error.message.split('\n')[0]}`);
      }
    }

    const plugin = await browser.newContext({ viewport: { width: 1180, height: 780 }, colorScheme: 'light' });
    for (const s of PLUGIN_SHOTS) {
      if (!wanted(s.name)) continue;
      const tab = await plugin.newPage();
      try {
        await openPlugin(tab, base, apiKey, { projectFile: s.project ? `/mnt/models/${s.project}` : null });
        await s.run({
          page: tab,
          shot: async () => {
            const file = path.join(OUT, `${s.name}.png`);
            await tab.screenshot({ path: file });
            console.log(`  ${path.relative(process.cwd(), file)}`);
          }
        });
      } catch (error) {
        failed += 1;
        console.log(`FAILED ${s.name}: ${error.message.split('\n')[0]}`);
      }
      await tab.close();
    }
  } finally {
    await browser.close();
    if (server) await server.stop();
  }
  if (failed) {
    console.log(`${failed} screenshot(s) failed`);
    process.exit(1);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
