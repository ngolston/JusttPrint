'use strict';

/**
 * A JusttPrint server with a demo library, for the documentation screenshots
 * (scripts/docs-screenshots/shoot.js). Everything on screen is real data the app stores: the
 * models are generated STL files (models.js) and the test models, and the printers, spools,
 * prints, queue and collections are added through the same actions the web UI uses.
 *
 * It runs in the Docker image (DOCS_IMAGE, ace2123/justtprint:latest unless set), with the library
 * at /mnt/models and the Upload folder at /mnt/upload, as in the README's Docker setup, so the
 * paths on screen are the ones people see.
 *
 *   node scripts/docs-screenshots/demo-server.js      keeps it running and prints the address
 */

const { spawn } = require('child_process');
const fs = require('fs');
const net = require('net');
const os = require('os');
const path = require('path');
const { writeLibrary } = require('./models');

const ROOT = path.join(__dirname, '..', '..');
const PASSWORD = 'docs-demo-password';
const CHROME = ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => fs.existsSync(p));
const IMAGE = process.env.DOCS_IMAGE || 'ace2123/justtprint:latest';
/** Where the folders are inside the container. */
const LIBRARY = '/mnt/models';
const UPLOAD = '/mnt/upload';

const freePort = () =>
  new Promise((resolve) => {
    const s = net.createServer();
    s.listen(0, '127.0.0.1', () => {
      const { port } = s.address();
      s.close(() => resolve(port));
    });
  });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function start({ quiet = true } = {}) {
  const work = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), 'jp-docs-'));
  const hostLibrary = path.join(work, 'models');
  const data = path.join(work, 'data');
  const upload = path.join(work, 'upload');
  for (const dir of [data, upload]) fs.mkdirSync(dir, { recursive: true });
  // The models' paths as the server sees them, inside the container.
  const written = writeLibrary(hostLibrary).map((w) => ({
    ...w,
    filePath: path.posix.join(LIBRARY, path.relative(hostLibrary, w.filePath).split(path.sep).join('/'))
  }));
  fs.copyFileSync(path.join(ROOT, 'tests', 'fixtures', 'library', 'Designer B', 'box.3mf'), path.join(hostLibrary, 'Desk', 'parts-box.3mf'));

  const port = await freePort();
  const name = `justtprint-docs-${process.pid}`;
  const env = {
    JUSTTPRINT_PORT: String(port),
    JUSTTPRINT_PASSWORD: PASSWORD,
    STL_HOME: LIBRARY,
    JUSTTPRINT_UPLOAD_FOLDER: UPLOAD,
    JUSTTPRINT_ORGANIZE_DESTINATION: LIBRARY,
    PUID: String(process.getuid()),
    PGID: String(process.getgid())
  };
  const child = spawn(
    'docker',
    [
      'run',
      '--rm',
      '--name',
      name,
      '-p',
      `127.0.0.1:${port}:${port}`,
      '-v',
      `${hostLibrary}:${LIBRARY}`,
      '-v',
      `${upload}:${UPLOAD}`,
      '-v',
      `${data}:/root/.config/justtprint`,
      ...Object.entries(env).flatMap(([key, value]) => ['-e', `${key}=${value}`]),
      IMAGE
    ],
    { stdio: quiet ? 'ignore' : 'inherit' }
  );
  const library = LIBRARY;
  const base = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 480; i++) {
    try {
      if ((await fetch(`${base}/api/auth/status`)).status < 500) break;
    } catch (_) {
      /* not up yet */
    }
    await sleep(250);
  }
  const login = await fetch(`${base}/api/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: base },
    body: JSON.stringify({ password: PASSWORD })
  });
  if (!login.ok) throw new Error(`login failed: ${login.status}`);
  const cookie = (login.headers.get('set-cookie') || '').split(';')[0];
  const ask = async (channel, ...args) => {
    const r = await fetch(`${base}/api/actions/${channel}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: base, cookie },
      body: JSON.stringify({ args })
    });
    const body = await r.json().catch(() => ({}));
    if (!r.ok || 'error' in body) throw new Error(`${channel}: ${body.error || r.status}`);
    return body.result;
  };
  const stop = () =>
    new Promise((resolve) => {
      child.once('exit', () => {
        fs.rmSync(work, { recursive: true, force: true });
        resolve();
      });
      spawn('docker', ['stop', '-t', '15', name], { stdio: 'ignore' });
    });
  return { base, cookie, ask, stop, library, work, written, password: PASSWORD, chrome: CHROME };
}

const DAY = 86400000;
const daysAgo = (n, hour = 14) => {
  const d = new Date(Date.now() - n * DAY);
  d.setHours(hour, 20, 0, 0);
  return d.toISOString();
};

/** Fill the library: details, tags, categories, printers, spools, a year of prints, the queue, collections, an API key. */
async function seed(server) {
  const { ask, library, written } = server;
  await ask('scan-directory', library);
  for (let i = 0; i < 60; i++) {
    const models = await ask('get-all-models');
    if (models.length >= written.length + 1) break;
    await sleep(500);
  }
  // What each 3MF's plates need (the two-color project's filaments), read in the background.
  await ask('read-plate-filaments').catch(() => null);
  await ask('start-server-thumbnail-job', {}).catch(() => null);
  for (let i = 0; i < 240; i++) {
    const job = await ask('get-server-thumbnail-job-status').catch(() => null);
    if (!job || !job.running) break;
    await sleep(500);
  }

  const byName = (file) => path.posix.join(library, file);
  const details = {
    'Workshop/gear-20t.stl': {
      rating: 5,
      favorite: true,
      tags: ['gears', 'mechanical', 'functional'],
      notes: 'PETG, 0.2 mm, 4 walls. Fits a 4 mm shaft.',
      license: 'CC BY 4.0',
      source: 'https://www.printables.com/'
    },
    'Workshop/l-bracket.stl': { rating: 4, tags: ['functional', 'hardware'], license: 'CC0' },
    'Workshop/spool-holder.stl': { rating: 4, tags: ['printer upgrade', 'functional'] },
    'Workshop/wall-hook.stl': { rating: 3, tags: ['hooks', 'functional'] },
    'Desk/phone-stand.stl': { rating: 5, favorite: true, tags: ['desk', 'gift'], notes: 'Prints without supports when laid on its side.' },
    'Desk/cable-clip.stl': { rating: 4, tags: ['desk', 'cable management'] },
    'Desk/hex-bin.stl': { rating: 4, favorite: true, tags: ['desk', 'storage'] },
    'Home/spiral-vase.stl': { rating: 5, favorite: true, tags: ['vase mode', 'decor', 'gift'], notes: 'Vase mode, 0.6 mm nozzle looks best.' },
    'Home/plant-pot.stl': { rating: 4, tags: ['garden', 'decor'] },
    'Home/coaster.stl': { rating: 3, tags: ['kitchen', 'gift'] },
    'Home/drawer-knob.stl': { rating: 4, tags: ['hardware', 'kitchen'] },
    'Home/cookie-cutter-star.stl': { rating: 4, tags: ['kitchen', 'seasonal'] },
    'Desk/hex-bin-two-color.3mf': { rating: 5, tags: ['desk', 'storage', 'multi-color'] },
    'Desk/parts-box.3mf': { rating: 4, tags: ['storage', 'multi-color'], title: 'Parts box' }
  };
  for (const w of written) {
    const rel = path.posix.relative(library, w.filePath);
    const d = details[rel] || {};
    await ask('save-model', { filePath: w.filePath, title: w.title, designer: w.designer, tags: d.tags || [], ...d });
  }
  await ask('save-model', { filePath: byName('Desk/parts-box.3mf'), designer: 'Tidy Things', ...details['Desk/parts-box.3mf'] });
  // No welcome pop-up over the screenshots.
  await ask('save-setting', 'hasRunBefore', 'true');
  await ask('save-setting', 'whatsNewSeen', require(path.join(ROOT, 'package.json')).version);

  const categories = await ask('get-categories').catch(() => []);
  const names = new Set((categories.categories || categories || []).flatMap((c) => [c.name, ...(c.children || c.subcategories || []).map((x) => x.name)]));
  const place = async (file, list) => {
    const usable = list.filter((n) => names.has(n));
    if (usable.length) await ask('set-model-categories', byName(file), usable, 'manual').catch(() => null);
  };
  await place('Workshop/gear-20t.stl', ['Tools & Workshop']);
  await place('Workshop/l-bracket.stl', ['Tools & Workshop']);
  await place('Desk/phone-stand.stl', ['Office & Desk']);
  await place('Desk/hex-bin.stl', ['Office & Desk']);
  await place('Home/spiral-vase.stl', ['Home & Decor']);
  await place('Home/plant-pot.stl', ['Garden & Outdoor', 'Home & Decor']);

  // Printers, an AMS, places and spools.
  const p1s = await ask('save-printer', { nickname: 'P1S', manufacturer: 'Bambu Lab', model: 'P1S' });
  const mk4 = await ask('save-printer', { nickname: 'MK4', manufacturer: 'Prusa', model: 'MK4S' });
  const voron = await ask('save-printer', { nickname: 'Voron 2.4', manufacturer: 'Voron', model: '2.4 R2', firmwareType: 'Klipper' });
  await ask('add-ams-unit', p1s.id, {});
  const shelf = await ask('save-storage-location', { name: 'Shelf A' });
  const dryBox = await ask('save-storage-location', { name: 'Dry box' });
  const spoolSpecs = [
    ['Jet Black', 'PLA', 'Basic', '#1b1b1d', 'Bambu Lab', 1000, 640, shelf.id, 19.99],
    ['Bambu Green', 'PLA', 'Basic', '#00ae42', 'Bambu Lab', 1000, 820, shelf.id, 19.99],
    ['Galaxy Black', 'PETG', null, '#2a2733', 'Prusament', 1000, 910, dryBox.id, 29.99],
    ['Signal White', 'PETG', null, '#f2f2ef', 'Prusament', 1000, 260, dryBox.id, 29.99],
    ['Sunset Orange', 'PLA', 'Silk', '#f26a1b', 'Polymaker', 1000, 120, shelf.id, 24.99],
    ['Ocean Blue', 'PLA', 'Matte', '#2d6fd6', 'Polymaker', 1000, 980, shelf.id, 22.99],
    ['Ruby Red', 'PLA', 'Basic', '#c8202f', 'eSun', 1000, 450, shelf.id, 17.99],
    ['Grey', 'ASA', null, '#8a8d91', 'Polymaker', 1000, 700, dryBox.id, 27.99],
    ['Natural', 'TPU', '95A', '#e8e1cf', 'eSun', 500, 330, dryBox.id, 21.99],
    ['Lemon Yellow', 'PLA', 'Basic', '#f5d020', 'Bambu Lab', 1000, 35, shelf.id, 19.99]
  ];
  const spools = [];
  for (const [name, material, type, color, brand, initial, remaining, location, price] of spoolSpecs) {
    spools.push(
      await ask('save-spool', {
        name,
        material,
        material_type: type,
        color_hex: color,
        brand_name: brand,
        initial_weight: initial,
        remaining,
        location_id: location,
        spool_weight: 220,
        purchase_price: price,
        purchase_date: daysAgo(120).slice(0, 10),
        supplier: brand === 'Prusament' ? 'Prusa Research' : null,
        status: 'storage'
      })
    );
  }
  const loads = await ask('get-printer-loads');
  const p1sLoad = (loads || []).find((l) => l.printerId === p1s.id);
  const slots = p1sLoad ? p1sLoad.units.flatMap((u) => u.slots) : [];
  for (const [i, spool] of [spools[0], spools[1], spools[4], spools[5]].entries()) {
    if (slots[i]) await ask('set-loaded-spool', { slotId: slots[i].id }, spool.id);
  }
  await ask('set-loaded-spool', { printerId: mk4.id }, spools[2].id);
  await ask('set-loaded-spool', { printerId: voron.id }, spools[7].id);
  await ask('weigh-spool', spools[3].id, { weight: 480, withSpool: true, notes: 'After the bin prints' });
  await ask('start-drying', spools[8].id, { drying_temp: 50, target_hours: 6 });

  // A year of prints.
  const models = await ask('get-all-models');
  const pick = (file) => models.find((m) => m.filePath === byName(file));
  const printers = [p1s, mk4, voron];
  const plan = [
    ['Workshop/gear-20t.stl', 3],
    ['Desk/phone-stand.stl', 4],
    ['Desk/cable-clip.stl', 6],
    ['Desk/hex-bin.stl', 5],
    ['Home/spiral-vase.stl', 3],
    ['Home/plant-pot.stl', 2],
    ['Home/coaster.stl', 4],
    ['Workshop/wall-hook.stl', 3],
    ['Desk/parts-box.3mf', 2],
    ['Home/drawer-knob.stl', 2],
    ['Workshop/l-bracket.stl', 2]
  ];
  let n = 0;
  for (const [file, times] of plan) {
    const model = pick(file);
    if (!model) continue;
    for (let t = 0; t < times; t++) {
      n += 1;
      const printer = printers[n % 3];
      // Only the fuller spools, a little at a time, so the low ones stay as they were added.
      const spool = [spools[0], spools[1], spools[2], spools[5], spools[7]][n % 5];
      await ask('log-print-event', {
        filePath: model.filePath,
        outcome: n % 11 === 0 ? 'failed' : 'printed',
        quantity: n % 4 === 0 ? 2 : 1,
        printedAt: daysAgo(5 + ((n * 37) % 330), 9 + (n % 10)),
        printerId: printer.id,
        durationSeconds: 1800 + ((n * 977) % 14000),
        notes: n % 7 === 0 ? 'Perfect first layer' : '',
        spools: [{ spoolId: spool.id, grams: 4 + ((n * 7) % 18) }]
      });
    }
  }
  for (const file of ['Home/plant-pot.stl', 'Workshop/spool-holder.stl', 'Home/cookie-cutter-star.stl']) {
    const model = pick(file);
    if (model) await ask('add-to-queue', model.filePath, { printerId: file.includes('plant') ? p1s.id : null });
  }

  const desk = await ask('create-collection', { name: 'Desk setup', description: 'Everything on the office desk' });
  const gifts = await ask('create-collection', { name: 'Gift ideas', description: 'Quick prints to give away' });
  await ask('add-to-collection', desk.id, ['Desk/phone-stand.stl', 'Desk/cable-clip.stl', 'Desk/hex-bin.stl'].map(byName));
  await ask('add-to-collection', gifts.id, ['Home/spiral-vase.stl', 'Home/coaster.stl', 'Desk/phone-stand.stl', 'Home/cookie-cutter-star.stl'].map(byName));

  // The small copies of the pictures that Home and the cards use are made in the background.
  for (let i = 0; i < 60; i++) {
    const job = await ask('get-server-thumbnail-job-status').catch(() => null);
    if (!job || !job.running) break;
    await sleep(1000);
  }
  await sleep(20000);
  const key = await ask('create-my-api-key', { name: 'OrcaSlicer on the desk PC', role: 'editor' });
  return { printers: { p1s, mk4, voron }, spools, apiKey: key && key.token, key };
}

module.exports = { start, seed, sleep };

if (require.main === module) {
  (async () => {
    const server = await start({ quiet: !process.argv.includes('--verbose') });
    const seeded = await seed(server);
    console.log(`Demo server: ${server.base}  (password ${server.password})`);
    console.log(`Library: ${server.library}`);
    console.log(`API key: ${JSON.stringify(seeded.key)}`);
    process.on('SIGINT', async () => {
      await server.stop();
      process.exit(0);
    });
  })().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
