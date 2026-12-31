import { describe, expect, it } from 'vitest';
import {
  buildDisplayRecords,
  buildLayoutRows,
  cellPosition,
  dedupeModels,
  normalizePath,
  scrollTopForSelection,
  viewMetrics,
  visibleRows,
  CARD,
  cardPreviewHeight,
  type DisplayRecord,
  type GridModel,
  type Layout
} from './layout';

const none = { bundles: new Set<string>() };
const model = (id: number, filePath: string, extra: Partial<GridModel> = {}): GridModel => ({ id, filePath, ...extra });

describe('normalizePath', () => {
  it('uses forward slashes, decodes, trims and upper-cases the drive letter', () => {
    expect(normalizePath(' c:\\Models\\a%20b.stl ')).toBe('C:/Models/a b.stl');
    expect(normalizePath('/srv/models/x.stl')).toBe('/srv/models/x.stl');
    expect(normalizePath('/bad%zz')).toBe('/bad%zz');
  });
});

describe('dedupeModels', () => {
  it('keeps one model per path, preferring the copy with an id', () => {
    const noId = { filePath: 'C:\\a.stl' } as GridModel;
    const withId = model(7, 'c:/a.stl');
    expect(dedupeModels([noId, model(2, '/b.stl'), withId])).toEqual([withId, model(2, '/b.stl')]);
  });
});

describe('buildDisplayRecords', () => {
  it('shows the children after an expanded bundle', () => {
    const records = buildDisplayRecords([model(1, '/z/p.zip::a.stl'), model(2, '/z/p.zip::b.stl')], {
      bundles: new Set(['bundle:zip:/z/p.zip'])
    });
    expect(records.map((record) => record.key)).toEqual(['group:bundle:zip:/z/p.zip', 'child:bundle:zip:/z/p.zip:id:1', 'child:bundle:zip:/z/p.zip:id:2']);
    expect(records[1].type === 'model' && records[1].parentGroupKey).toBe('bundle:zip:/z/p.zip');
  });

  it('bundles ZIP entries by archive', () => {
    const records = buildDisplayRecords([model(1, '/z/pack.zip::a.stl'), model(2, '/z/pack.zip::b.stl'), model(3, '/loose.stl')], none);
    const bundle = records[0];
    expect(bundle.type === 'group' && [bundle.groupKind, bundle.groupKey, bundle.groupLabel]).toEqual(['bundle', 'bundle:zip:/z/pack.zip', 'pack.zip']);
  });

  it('a bundle of one stays a plain model, and a repeated path is shown once', () => {
    const records = buildDisplayRecords([model(1, '/z/solo.zip::a.stl'), model(1, '/z/solo.zip::a.stl')], none);
    expect(records).toEqual([{ type: 'model', key: 'model:id:1', model: model(1, '/z/solo.zip::a.stl') }]);
  });
});

describe('layout', () => {
  const five = buildDisplayRecords(
    [1, 2, 3, 4, 5].map((id) => model(id, `/${id}.stl`)),
    none
  );

  it('fills rows to the column count and stacks them with gaps', () => {
    const layout = buildLayoutRows(five, 2, 'detailed', 490, 450, 10, 20);
    expect(layout.rows.map((row) => [row.records.length, row.top])).toEqual([
      [2, 10],
      [2, 520],
      [1, 1030]
    ]);
    expect(layout.totalHeight).toBe(1030 + 490 + 10);
  });

  it('gives groups their own row in list view', () => {
    const records = buildDisplayRecords([model(1, '/z/p.zip::a'), model(2, '/z/p.zip::b'), model(3, '/c')], none);
    const layout = buildLayoutRows(records, 1, 'list', 52, 52, 10, 4);
    expect(layout.rows.map((row) => row.type)).toEqual(['group', 'models']);
  });

  it('fits as many card columns as the width allows and stretches them to fill it', () => {
    // 1536 px window beside the 220 px sidebar and the 360 px details panel: four cards (spec §16).
    const metrics = viewMetrics({ view: 'detailed', width: 1536 - 220 - 360, previewSize: 'm' });
    expect(metrics.columns).toBe(4);
    expect(metrics.cellWidth).toBe(Math.floor((956 - 48 - 3 * 16) / 4));
    expect(metrics.cellHeight).toBe(cardPreviewHeight(metrics.cellWidth) + CARD.footer);
    const row = buildLayoutRows(five, 4, 'detailed', metrics.cellHeight, metrics.groupHeight, metrics.paddingVertical, metrics.verticalGap).rows[0];
    expect(cellPosition(row, 3, metrics, 'detailed')).toEqual({
      top: CARD.paddingTop,
      left: 24 + 3 * (metrics.cellWidth + 16),
      width: metrics.cellWidth,
      height: metrics.cellHeight
    });
    expect(viewMetrics({ view: 'detailed', width: 1536 - 220, previewSize: 'm' }).columns).toBe(5);
    expect(viewMetrics({ view: 'detailed', width: 150, previewSize: 'm' }).columns).toBe(1);
    // An unfolded phone (669 px) and a folded one on its side (594 px): three.
    expect(viewMetrics({ view: 'detailed', width: 669, previewSize: 'm' }).columns).toBe(3);
    expect(viewMetrics({ view: 'detailed', width: 594, previewSize: 'm' }).columns).toBe(3);
    // A phone (390 px): two compact cards (spec §36).
    const phone = viewMetrics({ view: 'detailed', width: 390, previewSize: 'm' });
    expect([phone.columns, phone.cellWidth, phone.paddingHorizontal]).toEqual([2, Math.floor((390 - 24 - 12) / 2), 12]);
    expect(viewMetrics({ view: 'preview', width: 390, previewSize: 'm' }).columns).toBe(3);
  });

  it('scales preview tiles to fill the width with a fixed column count', () => {
    const metrics = viewMetrics({ view: 'preview', width: 1000, previewSize: 'm' });
    expect([metrics.columns, metrics.cellWidth]).toEqual([6, Math.floor((1000 - 10) / 6)]);
  });

  it('lists only rows near the viewport, and centers the selection', () => {
    const many = buildDisplayRecords(
      Array.from({ length: 40 }, (_, i) => model(i, `/${i}.stl`)),
      none
    );
    const layout = buildLayoutRows(many, 1, 'list', 52, 52, 10, 4);
    const shown = visibleRows(layout, 560, 300, 104);
    expect(shown[0].top).toBeGreaterThanOrEqual(560 - 104 - 52);
    expect(shown[shown.length - 1].top).toBeLessThanOrEqual(560 + 300 + 104);
    const target = scrollTopForSelection(layout, 300, (path) => path === '/20.stl');
    const row = layout.rows[20];
    expect(target).toBe(row.top - (300 - 52) / 2);
    expect(scrollTopForSelection(layout, 300, () => false)).toBeNull();
  });

  it('centers the row of a selected model, or of a group holding the selection', () => {
    const group: DisplayRecord = {
      type: 'group',
      key: 'group:bundle:g',
      groupKind: 'bundle',
      groupKey: 'bundle:g',
      groupLabel: 'G',
      children: [model(9, 'grouped.stl')],
      expanded: false
    };
    const layout: Layout = {
      totalHeight: 4000,
      rows: [
        { type: 'models', key: 'r1', top: 10, bottom: 210, height: 200, records: [{ type: 'model', key: 'a', model: model(1, 'a.stl') }] },
        { type: 'models', key: 'r2', top: 1800, bottom: 2000, height: 200, records: [group, { type: 'model', key: 'b', model: model(2, 'b.stl') }] }
      ]
    };
    expect(scrollTopForSelection(layout, 600, (path) => path === 'b.stl')).toBe(1600);
    expect(scrollTopForSelection(layout, 600, (path) => path === 'grouped.stl')).toBe(1600);
    expect(scrollTopForSelection(layout, 600, () => false)).toBeNull();
  });
});

describe('folders as models', () => {
  const library = [
    model(1, '/lib/Voltron/legs.stl'),
    model(2, '/lib/Cosplay/helmet.stl'),
    model(3, '/lib/Voltron/head.3mf'),
    model(4, '/lib/kit.zip::a.stl'),
    model(5, '/lib/kit.zip::b.stl'),
    model(6, 'url::https://makerworld.com/en/models/1')
  ];
  const kinds = (records: DisplayRecord[]) =>
    records.map((r) => (r.type === 'group' ? `${r.groupKind}:${r.groupLabel}:${r.children.length}` : `model:${r.model.filePath}`));

  it('shows each folder of two or more files as one card; ZIP files and online models as before', () => {
    expect(kinds(buildDisplayRecords(library, none, { folders: true }))).toEqual([
      'folder:Voltron:2',
      'model:/lib/Cosplay/helmet.stl',
      'bundle:kit.zip:2',
      'model:url::https://makerworld.com/en/models/1'
    ]);
  });

  it('is off unless asked, and an expanded folder is followed by its files', () => {
    expect(kinds(buildDisplayRecords(library, none)).filter((k) => k.startsWith('folder'))).toEqual([]);
    const open = buildDisplayRecords(library, { ...none, folders: new Set(['folder:/lib/voltron']) }, { folders: true });
    expect(kinds(open).slice(0, 3)).toEqual(['folder:Voltron:2', 'model:/lib/Voltron/legs.stl', 'model:/lib/Voltron/head.3mf']);
  });
});
