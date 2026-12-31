import { describe, expect, it } from 'vitest';
import { MENU, type MenuItem } from './menu';
import { ACCOUNT, HELP, MODEL_TOOLS, NAV, SETTINGS, SETTINGS_MOVED, itemsFor, navFor, navItems, replacedMenuLabels, settingsFor, toolsFor } from './nav';
import { formatRoute, parseRoute } from './routes';

const actionLabels = (items: MenuItem[]): string[] =>
  items.flatMap((item) => (item.kind === 'action' ? [item.label] : item.kind === 'submenu' ? actionLabels(item.items) : []));

describe('shell navigation', () => {
  it('gives every old menu action a place (spec §53)', () => {
    const replaced = replacedMenuLabels();
    const missing = actionLabels(MENU.flatMap((group) => group.items)).filter((label) => !replaced.has(label));
    expect(missing).toEqual([]);
  });

  it('lists every page under the headings Library and Printing', () => {
    expect(NAV.map((section) => [section.label ?? '', section.items.map((item) => item.label)])).toEqual([
      ['', ['Home']],
      ['Library', ['Models', 'Collections', 'Categories', 'Tags', 'Duplicates', 'History']],
      ['Printing', ['Queue', 'Printers', 'Filament', 'Statistics']],
      ['', ['Settings']]
    ]);
    // Every entry is a page and says what it is.
    for (const item of navItems()) {
      expect(item.page, item.id).toBeTruthy();
      expect(item.description, item.id).toBeTruthy();
    }
    expect(MODEL_TOOLS.map((item) => item.label)).toEqual(['Organize', 'Scan Library', 'AI Tagging', 'Print Roulette', 'View Entire Library']);
    expect(SETTINGS.map((g) => `${g.section}: ${g.label}`)).toEqual([
      'You: Appearance',
      'You: My Account',
      'Library: Library',
      'Library: Scanning',
      'Library: AI Tagging',
      'Library: Sharing',
      'Printing: Slicer',
      'Printing: Filament & Printers',
      'Server: Integrations',
      'Server: Users & Access',
      'Server: JusttPrint Backend',
      'Server: Backup'
    ]);
    // Every group, setting and tool says what it is for.
    for (const thing of [...SETTINGS, ...SETTINGS.flatMap((g) => g.items), ...HELP, ...MODEL_TOOLS]) expect(thing.description, thing.id).toBeTruthy();
    // Renamed groups' old addresses lead somewhere.
    for (const id of Object.values(SETTINGS_MOVED)) expect([...SETTINGS.map((g) => g.id), 'help']).toContain(id);
  });

  it('gives every entry an action or a page, and unique ids', () => {
    for (const item of [...navItems(), ...MODEL_TOOLS]) expect(!!item.page || typeof item.run === 'function').toBe(true);
    const navIds = navItems().map((item) => item.id);
    expect(new Set(navIds).size).toBe(navIds.length);
    const ids = SETTINGS.map((g) => g.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const list of [HELP, ACCOUNT, ...SETTINGS.map((g) => g.items)]) {
      expect(new Set(list.map((i) => i.id)).size).toBe(list.length);
    }
  });
});

describe('roles', () => {
  const labels = (role: string) => navItems(navFor(role)).map((item) => item.label);
  const tools = (role: string) => toolsFor(role).map((item) => item.label);

  it('shows viewers the pages that only look, editors the library tools, admins everything', () => {
    expect(labels('viewer')).toEqual(['Home', 'Models', 'Collections', 'Categories', 'History', 'Queue', 'Printers', 'Filament', 'Statistics', 'Settings']);
    expect(labels('editor')).toEqual(navItems().map((item) => item.label));
    expect(labels('admin')).toEqual(navItems().map((item) => item.label));
    expect(navFor(null)).toEqual([]);
    // Viewers get the tools that only look; editors also Organize and Scan Library (Organize's
    // settings are an admin's, Settings → Scanning → Organize); admins AI Tagging too.
    const looking = ['Print Roulette', 'View Entire Library'];
    expect(tools('viewer')).toEqual(looking);
    expect(tools('editor')).toEqual(['Organize', 'Scan Library', ...looking]);
    expect(tools('admin')).toEqual(['Organize', 'Scan Library', 'AI Tagging', ...looking]);
  });

  it('keeps server settings, backups and accounts for admins', () => {
    const viewerSettings = settingsFor('viewer').flatMap((g) => g.items.map((i) => i.id));
    for (const id of ['users', 'access', 'backup', 'https', 'restart', 'ai', 'mcp', 'stl-home', 'purge']) expect(viewerSettings).not.toContain(id);
    expect(viewerSettings).toEqual(expect.arrayContaining(['password', 'logout', 'my-alerts', 'stats']));
    expect(settingsFor('admin').flatMap((g) => g.items)).toHaveLength(SETTINGS.flatMap((g) => g.items).length);
    expect(itemsFor(ACCOUNT, 'viewer').map((i) => i.id)).toEqual(['account', 'password', 'logout']);
    expect(itemsFor(HELP, 'viewer', 'viewer').map((i) => i.id)).not.toContain('report');
  });
});

describe('routes', () => {
  it('reads pages and sections from the hash, and falls back to Home', () => {
    expect(parseRoute('#/settings/ai')).toEqual({ page: 'settings', section: 'ai' });
    expect(parseRoute('#/home')).toEqual({ page: 'home', section: '' });
    // #/library, the Models page's old address, still opens it.
    expect(parseRoute('#/library')).toEqual({ page: 'models', section: '' });
    // #/help, the old Help page, opens the Settings page's Help tab.
    expect(parseRoute('#/help')).toEqual({ page: 'settings', section: 'help' });
    expect(parseRoute('')).toEqual({ page: 'home', section: '' });
    expect(parseRoute('#/design-system')).toEqual({ page: 'home', section: '' });
    expect(parseRoute('#/nope')).toEqual({ page: 'home', section: '' });
    expect(formatRoute('settings', 'a b')).toBe('#/settings/a%20b');
    // A model's page carries its whole path.
    expect(parseRoute(formatRoute('model', '/library/Cosplay/helmet v2.stl'))).toEqual({ page: 'model', section: '/library/Cosplay/helmet v2.stl' });
    expect(parseRoute(formatRoute('model', 'url::https://makerworld.com/en/models/1'))).toEqual({
      page: 'model',
      section: 'url::https://makerworld.com/en/models/1'
    });
    expect(parseRoute(formatRoute('settings', 'a b')).section).toBe('a b');
  });
});

import { changesData } from '../api';

describe('library change signal', () => {
  it('fires after saves, not after reads or thumbnail and preview work', () => {
    for (const name of ['save-model', 'set-print-status', 'log-print-event', 'scan-directory', 'delete-file', 'save-printer', 'restore-database']) {
      expect(changesData(name)).toBe(true);
    }
    for (const name of [
      'get-library-counts',
      'getThumbnail',
      'getTotalModelCount',
      'read-model-file',
      'save-thumbnail',
      'add-thumbnail',
      'parse-3mf-preview',
      'show-context-menu',
      'calculate-file-hash',
      'report-server-thumbnail-progress',
      'delete-temp-file',
      'start-server-thumbnail-job'
    ]) {
      expect(changesData(name)).toBe(false);
    }
  });
});
