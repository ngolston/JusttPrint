import { describe, expect, it } from 'vitest';
import type { Spool } from '../api';
import {
  dryingProgress,
  fieldFilter,
  fieldFilterLabel,
  fieldValues,
  isSpoolFilter,
  parseFilterChips,
  formatMoney,
  formatTimeLeft,
  formatWeight,
  matchesFilter,
  matchesSearch,
  numberOrNull,
  parseViews,
  printCostOf,
  runsOutShort,
  runsOutText,
  sortSpools,
  spoolNumber,
  spoolWhere
} from './format';

const spool = (over: Partial<Spool> = {}): Spool =>
  ({
    id: 1,
    display_name: 'PLA Basic Black',
    brand_name: 'Bambu Lab',
    material: 'PLA',
    material_type: 'PLA Basic',
    color_name: 'Black',
    location_name: 'Shelf 2',
    remaining: 640,
    stock: null,
    status: 'storage',
    loaded: [],
    drying: null,
    ...over
  }) as Spool;

describe('filament figures', () => {
  it('writes grams under a kilo and kilos above', () => {
    expect(formatWeight(640)).toBe('640 g');
    expect(formatWeight(18600)).toBe('18.6 kg');
    expect(formatWeight(1000)).toBe('1 kg');
    expect(formatWeight(-5)).toBe('0 g');
    expect(formatWeight(null)).toBe('0 g');
  });

  it('says how long a drying session has left', () => {
    const start = '2026-10-30T10:00:00Z';
    const now = Date.parse('2026-10-30T11:56:00Z');
    const progress = dryingProgress(start, 4, now);
    expect(progress.share).toBeCloseTo(116 / 240);
    expect(formatTimeLeft(progress.leftMs)).toBe('2 h 4 min left');
    expect(formatTimeLeft(3600_000)).toBe('1 h left');
    expect(formatTimeLeft(30_000)).toBe('1 min left');
    expect(formatTimeLeft(0)).toBe('Done');
    expect(dryingProgress('nonsense', 4)).toEqual({ share: 0, leftMs: 0 });
  });

  it('filters spools, keeping archived ones under Archived only', () => {
    expect(matchesFilter(spool(), 'all')).toBe(true);
    expect(matchesFilter(spool({ remaining: 18, stock: 'critical' }), 'low')).toBe(true);
    expect(matchesFilter(spool(), 'low')).toBe(false);
    expect(matchesFilter(spool({ material: 'PETG' }), 'material:petg')).toBe(true);
    expect(matchesFilter(spool({ status: 'archived', remaining: 0 }), 'low')).toBe(false);
    expect(matchesFilter(spool({ status: 'archived' }), 'archived')).toBe(true);
    expect(matchesFilter(spool({ drying: { id: 1, drying_temp: 50, target_hours: 4, started_at: '' } }), 'drying')).toBe(true);
    expect(matchesFilter(spool({ location_id: 7 }), 'place:7')).toBe(true);
    expect(matchesFilter(spool({ location_id: 8 }), 'place:7')).toBe(false);
    expect(matchesFilter(spool({ location_id: null }), 'place:7')).toBe(false);
    expect(matchesFilter(spool({ location_id: 7, status: 'archived' }), 'place:7')).toBe(false);
  });

  it('searches every word in the name, brand, material, color and place', () => {
    expect(matchesSearch(spool(), 'bambu black')).toBe(true);
    expect(matchesSearch(spool(), 'shelf')).toBe(true);
    expect(matchesSearch(spool(), 'petg')).toBe(false);
    expect(matchesSearch(spool(), '  ')).toBe(true);
  });

  it('finds a spool by its number', () => {
    expect(spoolNumber(spool({ id: 12 }))).toBe('#12');
    expect(matchesSearch(spool({ id: 12 }), '#12')).toBe(true);
    expect(matchesSearch(spool({ id: 1 }), '#12')).toBe(false);
    expect(matchesSearch(spool({ id: 12 }), '#12 black')).toBe(true);
    expect(matchesSearch(spool({ id: 12 }), '#12 petg')).toBe(false);
  });

  it('says where a spool is', () => {
    expect(spoolWhere(spool())).toBe('Shelf 2');
    expect(spoolWhere(spool({ location_name: null }))).toBe('No place');
    expect(spoolWhere(spool({ loaded: [{ printerId: 1, label: 'P1S · A4' }] }))).toBe('P1S · A4');
    expect(spoolWhere(spool({ status: 'archived' }))).toBe('Archived');
  });

  it('reads number fields, with a comma for decimals too', () => {
    expect(numberOrNull('')).toBe(null);
    expect(numberOrNull('1,75')).toBe(1.75);
    expect(numberOrNull('abc')).toBe(null);
  });
});

describe('formatMoney', () => {
  it('formats in the currency, and survives a code the browser does not know', () => {
    expect(formatMoney(18.8, 'USD')).toMatch(/18\.80/);
    expect(formatMoney(18.8, 'EUR')).toMatch(/€/);
    expect(formatMoney(null, 'USD')).toMatch(/0\.00/);
    expect(formatMoney(5, 'XYZ1')).toBe('5.00 XYZ1');
  });
});

describe('sortSpools and saved views (10.1)', () => {
  const list = [
    spool({ id: 1, display_name: 'Blue', color_hex: '#2f6fdf', remaining: 500, initial_weight: 1000, purchase_price: 20 }),
    spool({ id: 2, display_name: 'red', color_hex: '#d02020', remaining: 900, initial_weight: 1000, purchase_price: null }),
    spool({ id: 3, display_name: 'Gray', color_hex: '#808080', remaining: 200, initial_weight: 250, purchase_price: 15 })
  ];
  const ids = (spools: Spool[]) => spools.map((s) => s.id);
  it('sorts by name, grams, percent, color and price; empty values last', () => {
    expect(ids(sortSpools(list, { key: 'default', dir: 'asc' }))).toEqual([1, 2, 3]);
    expect(ids(sortSpools(list, { key: 'name', dir: 'asc' }))).toEqual([1, 3, 2]);
    expect(ids(sortSpools(list, { key: 'remaining', dir: 'desc' }))).toEqual([2, 1, 3]);
    expect(ids(sortSpools(list, { key: 'pct', dir: 'desc' }))).toEqual([2, 3, 1]);
    expect(ids(sortSpools(list, { key: 'color', dir: 'asc' }))).toEqual([2, 1, 3]);
    expect(ids(sortSpools(list, { key: 'price', dir: 'asc' }))).toEqual([3, 1, 2]);
    expect(ids(sortSpools(list, { key: 'price', dir: 'desc' }))).toEqual([1, 3, 2]);
    expect(ids(sortSpools(list, { key: 'id', dir: 'desc' }))).toEqual([3, 2, 1]);
  });
  it('reads saved views back, leaving out what is broken', () => {
    expect(parseViews('not json')).toEqual([]);
    expect(parseViews('{"name":"x"}')).toEqual([]);
    expect(
      parseViews(
        JSON.stringify([
          { name: ' Low PLA ', filter: 'material:PLA', search: 'basic', sort: { key: 'remaining', dir: 'desc' }, layout: 'table' },
          { name: '' },
          { name: 'Box', filter: 'place:4', sort: { key: 'id', dir: 'asc' } },
          { name: 'Odd', filter: 'drop table', sort: { key: 'x' } }
        ])
      )
    ).toEqual([
      { name: 'Low PLA', filter: 'material:PLA', search: 'basic', sort: { key: 'remaining', dir: 'desc' }, layout: 'table' },
      { name: 'Box', filter: 'place:4', search: '', sort: { key: 'id', dir: 'asc' }, layout: 'cards' },
      { name: 'Odd', filter: 'all', search: '', sort: { key: 'default', dir: 'asc' }, layout: 'cards' }
    ]);
  });
});

describe('runout text (10.2)', () => {
  it('says when a spool runs out and how fast it goes', () => {
    expect(runsOutText({ perDay: 12, daysLeft: 5.4, runsOut: '2026-11-05' })).toMatch(/^Runs out in about 5 days \(.+2026\) at 12 g a day$/);
    expect(runsOutText({ perDay: 0.3, daysLeft: 0.4, runsOut: '2026-10-31' })).toMatch(/^Runs out today .* at under 1 g a day$/);
    expect(runsOutText(null)).toBe('');
    expect(runsOutShort({ perDay: 5, daysLeft: 1.2, runsOut: '2026-11-01' })).toBe('1 day');
  });
});

describe('printCostOf (10.2)', () => {
  it("adds filament at its price per kg and electricity at the printer's watts", () => {
    expect(printCostOf({ grams: 250, perKg: 20, hours: 4, watts: 150, perKWh: 0.3 })).toEqual({ filamentCost: 5, electricityCost: 0.18, total: 5.18 });
    expect(printCostOf({ grams: -5, perKg: 20, hours: 0, watts: 150, perKWh: 0.3 }).total).toBe(0);
  });
});

describe('+ Filter chips', () => {
  const a = spool({ id: 1, brand_name: 'Bambu Lab', color_name: 'Black', loaded: [{ printerId: 3, label: 'P1S · A1' }] });
  const b = spool({ id: 2, brand_name: 'eSUN', material: 'PETG', material_type: 'Silk', color_name: 'Gold', location_name: 'Dry box' });
  const gone = spool({ id: 3, brand_name: 'eSUN', status: 'archived' });

  it('filters on any field, case aside, and keeps archived spools out unless the status asks for them', () => {
    expect([a, b, gone].filter((s) => matchesFilter(s, fieldFilter('brand', 'esun'))).map((s) => s.id)).toEqual([2]);
    expect([a, b].filter((s) => matchesFilter(s, fieldFilter('kind', 'Silk'))).map((s) => s.id)).toEqual([2]);
    expect([a, b].filter((s) => matchesFilter(s, fieldFilter('printer', 'P1S'))).map((s) => s.id)).toEqual([1]);
    expect([a, b].filter((s) => matchesFilter(s, fieldFilter('place', 'Dry box'))).map((s) => s.id)).toEqual([2]);
    expect([a, gone].filter((s) => matchesFilter(s, fieldFilter('status', 'Archived'))).map((s) => s.id)).toEqual([3]);
  });

  it('lists each value once, sorted, and names the chip after its field', () => {
    expect(fieldValues([a, b, gone], 'brand')).toEqual(['Bambu Lab', 'eSUN']);
    expect(fieldValues([a, b], 'printer')).toEqual(['P1S']);
    expect(fieldFilterLabel(fieldFilter('color', 'Gold'))).toBe('Color: Gold');
  });

  it('reads stored chips and opening chips it knows, and drops the rest', () => {
    expect(parseFilterChips(JSON.stringify(['field:brand=eSUN', 'field:brand=eSUN', 'field:nope=x', 'low', 42]))).toEqual(['field:brand=eSUN']);
    expect(parseFilterChips('not json')).toEqual([]);
    expect(isSpoolFilter('material:PLA')).toBe(true);
    expect(isSpoolFilter('field:kind=Silk')).toBe(true);
    expect(isSpoolFilter('field:bogus=1')).toBe(false);
    expect(parseViews(JSON.stringify([{ name: 'Gold', filter: 'field:color=Gold' }]))[0].filter).toBe('field:color=Gold');
  });
});
