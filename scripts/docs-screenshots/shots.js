'use strict';
/* global window */ // code passed to the browser (page.evaluate, addInitScript)

/**
 * The documentation screenshots (docs/images/*.png): each one opens a screen of the demo library
 * (demo-server.js) and frames it. shoot.js runs them all; each takes { page, base, shot, ask, ... }.
 */

const wait = (page, ms) => page.waitForTimeout(ms);
const button = (page, name) => page.getByRole('button', { name, exact: true }).first();

/** Open a page afresh (a full load, so nothing stays open from the shot before), the mouse out of the way. */
async function open(page, base, hash, ms = 2500) {
  await page.goto('about:blank');
  await page.goto(`${base}/${hash}`);
  await page.mouse.move(5, 895);
  await wait(page, ms);
}

/** Click the library card with this title (the Models page must be open); search for it when it is not drawn yet. */
async function card(page, title) {
  let el = page.locator('.jp-model-card', { hasText: title }).first();
  if (!(await el.isVisible().catch(() => false))) {
    await page.fill('input[placeholder^="Search models"]', title);
    await wait(page, 1500);
    el = page.locator('.jp-model-card', { hasText: title }).first();
  }
  await el.click();
  await page.mouse.move(5, 895);
  await wait(page, 1500);
  return el;
}

/** Close whatever dialog or drawer is open. */
async function escape(page) {
  await page.keyboard.press('Escape');
  await wait(page, 400);
}

const SHOTS = [
  {
    name: 'home',
    async run({ page, base, shot }) {
      // The first visit makes the small copies of the pictures Home shows; the second shows them.
      await open(page, base, '#/home', 6000);
      await open(page, base, '#/home', 6000);
      await shot();
    }
  },
  {
    name: 'library',
    async run({ page, base, shot }) {
      await open(page, base, '#/models');
      // A card in the first row, so the selected card and its details are both in the picture.
      await page.locator('.jp-model-card').nth(1).click();
      await page.mouse.move(5, 895);
      await wait(page, 1500);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page
        .locator('main, .jp-main, #react-root')
        .first()
        .evaluate((el) => el.scrollTo && el.scrollTo(0, 0));
      await wait(page, 800);
      await shot();
    }
  },
  {
    name: 'filters',
    async run({ page, base, shot }) {
      await open(page, base, '#/models');
      await button(page, 'All filters').click();
      await wait(page, 1000);
      await shot();
      await escape(page);
    }
  },
  {
    name: 'details',
    async run({ page, base, shot }) {
      await open(page, base, '#/models');
      await card(page, 'Spur gear 20T');
      const box = await page.locator('#model-details').boundingBox();
      await shot({ clip: { x: box.x, y: 64, width: box.width, height: 836 } });
    }
  },
  {
    name: 'model-page',
    async run({ page, base, shot }) {
      await open(page, base, '#/models');
      await card(page, 'Spur gear 20T');
      await page.click('#jp-details-open-page');
      await wait(page, 3000);
      await shot();
    }
  },
  {
    name: 'log-print',
    async run({ page, base, shot }) {
      await open(page, base, '#/models');
      await card(page, 'Phone stand');
      await page.click('#jp-details-log-print');
      await wait(page, 1500);
      await shot({ dialog: true });
      await escape(page);
    }
  },
  {
    name: 'edit-model',
    async run({ page, base, shot }) {
      await open(page, base, '#/models');
      await card(page, 'Phone stand');
      await page.click('#jp-details-edit');
      await wait(page, 1500);
      await shot({ dialog: true });
      await escape(page);
    }
  },
  {
    name: 'edit-mode',
    async run({ page, base, shot }) {
      await open(page, base, '#/models');
      await button(page, 'Select').click();
      await wait(page, 600);
      for (const t of ['Cable clip', 'Hex desk bin', 'Phone stand']) await card(page, t);
      await page.evaluate(() => window.scrollTo(0, 0));
      await wait(page, 800);
      await shot();
      await escape(page);
    }
  },
  {
    name: 'list-view',
    async run({ page, base, shot }) {
      await open(page, base, '#/models');
      await page.getByRole('button', { name: /list/i }).first().click();
      await wait(page, 1500);
      await shot();
      await page.getByRole('button', { name: /grid/i }).first().click();
      await wait(page, 600);
    }
  },
  {
    name: 'upload',
    async run({ page, base, shot }) {
      await open(page, base, '#/models');
      await button(page, 'Add New Model').click();
      await wait(page, 600);
      await shot({ name: 'add-menu' });
      await page
        .getByRole('menuitem', { name: /upload/i })
        .first()
        .click();
      await wait(page, 1500);
      await shot({ dialog: true });
      await escape(page);
    }
  },
  {
    name: 'add-links',
    async run({ page, base, shot }) {
      await open(page, base, '#/models');
      await button(page, 'Add New Model').click();
      await wait(page, 600);
      await page.getByRole('menuitem', { name: /link/i }).first().click();
      await wait(page, 1500);
      await shot({ dialog: true });
      await escape(page);
    }
  },
  {
    name: 'collections',
    async run({ page, base, shot }) {
      await open(page, base, '#/collections');
      await page.locator('text=Gift ideas').first().click();
      await wait(page, 2500);
      await shot();
    }
  },
  {
    name: 'share',
    async run({ page, base, shot }) {
      await open(page, base, '#/collections');
      await page.locator('text=Gift ideas').first().click();
      await wait(page, 2000);
      await page.getByRole('button', { name: /share/i }).first().click();
      await wait(page, 1500);
      await shot({ dialog: true });
      await escape(page);
    }
  },
  {
    name: 'categories',
    async run({ page, base, shot }) {
      await open(page, base, '#/categories');
      await shot();
    }
  },
  {
    name: 'tags',
    async run({ page, base, shot }) {
      await open(page, base, '#/tags');
      await shot();
    }
  },
  {
    name: 'notifications',
    async run({ page, base, shot }) {
      await open(page, base, '#/models');
      await page.click('#jp-notifications-button');
      await wait(page, 1000);
      await shot();
      await escape(page);
    }
  },
  {
    name: 'history',
    async run({ page, base, shot }) {
      await open(page, base, '#/history');
      await shot();
    }
  },
  {
    name: 'queue',
    async run({ page, base, shot }) {
      await open(page, base, '#/queue', 3000);
      await shot();
    }
  },
  {
    name: 'printers',
    async run({ page, base, shot }) {
      await open(page, base, '#/printers');
      await page.locator('text=P1S').first().click();
      await wait(page, 1500);
      await shot();
    }
  },
  {
    name: 'filament',
    async run({ page, base, shot }) {
      await open(page, base, '#/filament', 3000);
      await shot();
    }
  },
  {
    name: 'spool',
    async run({ page, base, shot }) {
      await open(page, base, '#/filament', 3000);
      await page.locator('.jp-spool-card', { hasText: 'Signal White' }).first().click();
      await wait(page, 1500);
      await shot({ dialog: true });
      await escape(page);
    }
  },
  {
    name: 'add-spool',
    async run({ page, base, shot }) {
      await open(page, base, '#/filament', 3000);
      await page
        .getByRole('button', { name: /add by hand/i })
        .first()
        .click();
      await wait(page, 1500);
      await shot({ dialog: true });
      await escape(page);
    }
  },
  {
    name: 'statistics',
    async run({ page, base, shot }) {
      await open(page, base, '#/stats', 4000);
      await shot();
    }
  },
  {
    name: 'settings',
    async run({ page, base, shot }) {
      await open(page, base, '#/settings');
      await shot();
    }
  },
  {
    name: 'api-keys',
    async run({ page, base, shot }) {
      await open(page, base, '#/settings/authentication');
      await page.click('#settings-tab-authentication').catch(() => {});
      await wait(page, 1000);
      await shot({ name: 'users' });
      await page.click('#settings-tab-account');
      await wait(page, 1500);
      const heading = page.getByText('API keys', { exact: true }).last();
      await heading.evaluate((el) => el.scrollIntoView({ block: 'start' }));
      await page.mouse.wheel(0, -90);
      await wait(page, 800);
      await shot();
    }
  },
  {
    name: 'slicer-settings',
    async run({ page, base, shot }) {
      await open(page, base, '#/settings');
      await page.click('#settings-tab-slicer');
      await wait(page, 1000);
      await shot();
    }
  }
];

/** The pictures of the in-app Quick Start Guide (src/web/QuickStartGuide.tsx), 960 × 640. */
const GUIDE_SHOTS = [
  {
    name: 'guide-library',
    async run({ page, base, shot }) {
      await open(page, base, '#/models', 3000);
      await shot();
    }
  },
  {
    name: 'guide-details',
    async run({ page, base, shot }) {
      await open(page, base, '#/models', 3000);
      await page.locator('.jp-model-card').nth(1).click();
      await page.mouse.move(5, 795);
      await wait(page, 1500);
      await page.evaluate(() => window.scrollTo(0, 0));
      await wait(page, 800);
      await shot();
    }
  },
  {
    name: 'guide-filter',
    async run({ page, base, shot }) {
      await open(page, base, '#/models', 3000);
      await button(page, 'All filters').click();
      await wait(page, 1000);
      await shot();
    }
  },
  {
    name: 'guide-home',
    async run({ page, base, shot }) {
      // Twice, as for home: the second visit has the small pictures.
      await open(page, base, '#/home', 5000);
      await open(page, base, '#/home', 5000);
      await shot();
    }
  },
  {
    name: 'guide-settings',
    async run({ page, base, shot }) {
      await open(page, base, '#/settings/scanning', 2500);
      await shot();
    }
  }
];

/** On a phone (390 × 844 at 2×, touch). Each takes { page, base, shot }. */
const PHONE_SHOTS = [
  {
    name: 'phone-home',
    async run({ page, base, shot }) {
      await open(page, base, '#/home', 6000);
      await open(page, base, '#/home', 6000);
      await shot();
    }
  }
];

/** The OrcaSlicer plugin's tab (plugin.js), in a window the size of OrcaSlicer's tab area. Each takes { page, shot }. */
const PLUGIN_SHOTS = [
  {
    name: 'plugin-library',
    async run({ page, shot }) {
      await shot();
    }
  },
  {
    name: 'plugin-model',
    async run({ page, shot }) {
      await page.locator('.card', { hasText: 'Spur gear 20T' }).first().click();
      await wait(page, 1500);
      await shot();
      await escape(page);
    }
  },
  {
    name: 'plugin-filament',
    async run({ page, shot }) {
      await page.click('#tabs button[data-tab="filament"]');
      await wait(page, 1500);
      await shot();
    }
  },
  {
    name: 'plugin-project',
    // The two-color hex bin's sliced project stands in for the project open in OrcaSlicer (shoot.js passes its file).
    project: 'Desk/hex-bin-two-color.3mf',
    async run({ page, shot }) {
      await page.click('#tabs button[data-tab="filament"]');
      await wait(page, 800);
      await page.click('#project-chip');
      await wait(page, 1500);
      await shot();
      await page.click('#project-chip');
    }
  },
  {
    name: 'plugin-spool',
    async run({ page, shot }) {
      await page.click('#tabs button[data-tab="filament"]');
      await wait(page, 800);
      await page.locator('.spool', { hasText: 'Signal White' }).first().click();
      await wait(page, 1500);
      await shot();
      await escape(page);
    }
  },
  {
    name: 'plugin-printers',
    async run({ page, shot }) {
      await page.click('#tabs button[data-tab="printers"]');
      await wait(page, 1500);
      await shot();
    }
  }
];

module.exports = { SHOTS, GUIDE_SHOTS, PHONE_SHOTS, PLUGIN_SHOTS, open, card, escape, button, wait };
