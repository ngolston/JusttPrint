'use strict';
/* global window */ // code passed to the browser (page.evaluate, addInitScript)

/**
 * The OrcaSlicer plugin's tab for the documentation screenshots: the plugin's own page
 * (orca-plugin/justtprint.py, PAGE), with its messages answered from the demo server's plugin
 * routes (/api/orca/...) with an API key, the way the plugin's Python side answers them inside
 * OrcaSlicer. What OrcaSlicer itself would say about the open project comes from a library model's
 * 3MF (`projectFile`: the filaments JusttPrint read from it, as if that file were open on the plate);
 * the last slice is left empty.
 */

const { execFileSync } = require('child_process');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');

function pluginPage() {
  const code = 'import sys; sys.path.insert(0, "orca-plugin"); import justtprint; print(justtprint.PAGE); print("\\x00" + justtprint.PLUGIN_VERSION)';
  const out = execFileSync('python3', ['-I', '-c', code], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1e8 });
  const [html, version] = out.split('\x00');
  return { html, version: version.trim() };
}

/** Open the plugin's tab in `page`, connected to `base` with `apiKey`. */
async function openPlugin(page, base, apiKey, { projectFile = null } = {}) {
  const { html, version } = pluginPage();
  const call = async (method, route, query, body) => {
    const url = new URL(base + route);
    for (const [k, v] of Object.entries(query || {}))
      if (v !== undefined && v !== null && v !== '' && v !== false) url.searchParams.set(k, v === true ? '1' : String(v));
    const r = await fetch(url, {
      method,
      headers: { authorization: `Bearer ${apiKey}`, 'content-type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined
    });
    const data = await r.json();
    if (!r.ok) throw new Error(data.error || `HTTP ${r.status}`);
    return data;
  };
  const hello = await call('GET', '/api/orca/hello');
  const settings = {
    server: 'http://nas.local:5000',
    has_key: true,
    auto_send: false,
    verify_tls: true,
    export_folder: '~/Downloads',
    take_off: true,
    printer_id: null,
    view: {}
  };
  const state = () => ({
    type: 'state',
    settings,
    connection: { ok: true, ...hello, pluginVersion: version },
    last_slice: null,
    last_export: null,
    project_path: null,
    opened_model: null,
    device_id: null,
    print_sent: null,
    last_print: null
  });
  const answer = async (m) => {
    switch (m.type) {
      case 'ready':
        return [state()];
      case 'models': {
        const pageOf = await call('GET', '/api/orca/models', {
          q: m.q,
          sort: m.sort,
          status: m.status,
          offset: m.offset,
          limit: m.limit,
          favorite: m.favorite,
          tag: m.tag,
          category: m.category
        });
        return [{ type: 'models', ...pageOf, seq: m.seq }];
      }
      case 'filters':
        return [{ type: 'filters', ...(await call('GET', '/api/orca/filters')) }];
      case 'model':
        return [{ type: 'model', model: (await call('GET', `/api/orca/models/${m.id}`)).model }];
      case 'spool':
        return [{ type: 'spool', spool: (await call('GET', `/api/orca/spools/${m.id}`)).spool }];
      case 'spools':
        return [{ type: 'spools', spools: (await call('GET', '/api/orca/spools')).spools }];
      case 'printers':
        return [{ type: 'printers', printers: (await call('GET', '/api/orca/printers')).printers }];
      case 'project-filaments': {
        if (!projectFile) return [{ type: 'project-filaments', needs: [] }];
        const r = await fetch(`${base}/api/actions/get-model-filament`, {
          method: 'POST',
          headers: { authorization: `Bearer ${apiKey}`, 'content-type': 'application/json' },
          body: JSON.stringify({ args: [projectFile] })
        });
        const { result } = await r.json();
        const needs = ((result && result.check && result.check.needs) || []).map((n, i) => ({
          slot: n.slot || i + 1,
          material: n.material || null,
          color: n.color || null,
          grams: n.grams || null
        }));
        return [{ type: 'project-filaments', needs }];
      }
      default:
        return [];
    }
  };
  await page.exposeFunction('jpPluginSend', async (m) => {
    try {
      return await answer(m);
    } catch (error) {
      return [{ type: 'toast', text: error.message, level: 'error' }];
    }
  });
  await page.addInitScript(() => {
    let handler = null;
    window.orca = {
      postMessage: (m) => {
        window.jpPluginSend(m).then((replies) => replies.forEach((r) => handler && handler(r)));
      },
      onMessage: (fn) => {
        handler = fn;
      }
    };
  });
  await page.route('http://orcaslicer.plugin/', (r) => r.fulfill({ contentType: 'text/html', body: html }));
  await page.goto('http://orcaslicer.plugin/');
  await page.evaluate(() => window.orca.postMessage({ type: 'ready' }));
  await page.waitForTimeout(2000);
}

module.exports = { openPlugin };
