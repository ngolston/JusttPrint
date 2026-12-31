import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Ban, BarChart3, CheckCircle2, ChevronDown, CircleDot, CircleX, Clock, Coins, Database, Download, FilePlus2, Printer, Table2 } from 'lucide-react';
import { callAction, downloadUrl, settings, statistics, type PrintStatistics } from '../api';
import { PageHeader } from '../components/PageHeader';
import { Menu } from '../components/Menu';
import { showMessage } from '../page';
import { Button } from '../components/Button';
import { EmptyState, Panel, Skeleton, StatCard } from '../components/Panel';
import { Tabs } from '../components/Tabs';
import { formatMoney, formatWeight, printCostOf } from '../filament/format';
import { formatDuration } from '../print/printStatus';
import { formatDay, fromWeightInput, weightInputUnit } from '../units';
import { findMenuAction } from '../shell/menu';
import { useLibraryData } from '../shell/libraryData';
import { PrintCalendar } from '../stats/PrintCalendar';
import { FailureAnalysis } from '../stats/FailureAnalysis';
import { labelEvery, monthLabel, monthTitle, niceMax, percent, ticks } from '../stats/scale';

const PERIODS = [
  { id: '6', label: '6 months' },
  { id: '12', label: '12 months' },
  { id: '24', label: '2 years' },
  { id: '0', label: 'All time' }
] as const;
type PeriodId = (typeof PERIODS)[number]['id'];

const PERIOD_KEY = 'justtprint.statsPeriod';

function storedPeriod(): PeriodId {
  try {
    const value = localStorage.getItem(PERIOD_KEY);
    if (PERIODS.some((period) => period.id === value)) return value as PeriodId;
  } catch {
    /* private window */
  }
  return '12';
}

/** Series of the prints chart, in fixed order (validated palette: styles/stats.css). */
const OUTCOMES = [
  { key: 'printed', label: 'Printed', color: 'var(--jp-series-1)' },
  { key: 'failed', label: 'Failed', color: 'var(--jp-series-2)' },
  { key: 'cancelled', label: 'Cancelled', color: 'var(--jp-series-3)' }
] as const;

/** A month of any chart here: its key ("2026-03") and its numbers. */
type Month = { month: string };

const fmt = (n: number) => n.toLocaleString();

/** "12 h", "1,204 h", or "45 min" under an hour. */
const hoursText = (seconds: number) => (seconds >= 3600 ? `${fmt(Math.round(seconds / 3600))} h` : formatDuration(seconds));

/** Changes each time the library changes; the page loads the statistics again then. */
const changeTick = async () => Date.now();

/** Width of an element, kept up to date (charts draw in pixels so text never scales). */
function useWidth<T extends HTMLElement>(): [(el: T | null) => void, number] {
  const [el, setEl] = useState<T | null>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    if (!el) return undefined;
    setWidth(el.clientWidth);
    const observer = new ResizeObserver(() => setWidth(el.clientWidth));
    observer.observe(el);
    return () => observer.disconnect();
  }, [el]);
  return [setEl, width];
}

/** A bar whose top corners are rounded (the data end); the bottom stays on the baseline. */
function topRoundedBar(x: number, y: number, w: number, h: number, r = 4): string {
  const radius = Math.min(r, w / 2, h);
  return `M${x} ${y + h}V${y + radius}Q${x} ${y} ${x + radius} ${y}H${x + w - radius}Q${x + w} ${y} ${x + w} ${y + radius}V${y + h}Z`;
}

interface Series {
  key: string;
  label: string;
  color: string;
}

/**
 * Columns per month, stacked by series, one axis. Hover or focus a month for its numbers.
 * With one series there is no legend; the panel title names it.
 */
/** How a chart names its columns: months by default; days or weeks for the recent charts. */
interface Axis {
  /** The short label under a column (the first gets the year). */
  short: (key: string, first: boolean) => string;
  /** The full name in the tooltip, the column's label read aloud and the table. */
  full: (key: string) => string;
}
const MONTHS: Axis = { short: (key, first) => monthLabel(key, first), full: (key) => monthTitle(key) };

function MonthChart({
  months,
  series,
  label,
  height = 220,
  axis = MONTHS,
  format = fmt
}: {
  months: Month[];
  series: readonly Series[];
  label: string;
  height?: number;
  axis?: Axis;
  /** How values read in the tooltip and on the axis (grams in the chosen unit, say). */
  format?: (n: number) => string;
}) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);
  const valueOf = (month: Month, key: string) => Number((month as unknown as Record<string, number>)[key]) || 0;
  const totals = months.map((month) => series.reduce((sum, s) => sum + valueOf(month, s.key), 0));
  const top = niceMax(Math.max(0, ...totals));
  const left = 36;
  const bottom = 26;
  const plotW = Math.max(0, width - left - 4);
  const plotH = height - bottom - 8;
  const band = months.length ? plotW / months.length : 0;
  const barW = Math.max(2, Math.min(36, band * 0.62));
  const y = (value: number) => 8 + plotH - (value / top) * plotH;
  const every = labelEvery(months.length, plotW);
  const activeMonth = active == null ? null : months[active];

  return (
    <div className="jp-chart" ref={ref}>
      {width > 0 && (
        <svg width={width} height={height} role="img" aria-label={label}>
          {ticks(top).map((tick) => (
            <g key={tick} className="jp-chart__grid">
              <line x1={left} x2={width - 4} y1={y(tick)} y2={y(tick)} />
              <text x={left - 8} y={y(tick)} dy="0.32em" textAnchor="end">
                {format(tick)}
              </text>
            </g>
          ))}
          {months.map((month, index) => {
            const cx = left + band * index + band / 2;
            let base = 0;
            const parts = series.map((s) => ({ s, value: valueOf(month, s.key) })).filter((part) => part.value > 0);
            return (
              <g key={month.month} className={active === index ? 'is-active' : undefined}>
                {parts.map((part, partIndex) => {
                  const y0 = y(base);
                  base += part.value;
                  const y1 = y(base);
                  // 2px surface gap between stacked segments.
                  const h = Math.max(1, y0 - y1 - (partIndex > 0 ? 2 : 0));
                  const isTop = partIndex === parts.length - 1;
                  return isTop ? (
                    <path key={part.s.key} d={topRoundedBar(cx - barW / 2, y1, barW, h)} fill={part.s.color} />
                  ) : (
                    <rect key={part.s.key} x={cx - barW / 2} y={y1} width={barW} height={h} fill={part.s.color} />
                  );
                })}
                {index % every === 0 && (
                  <text className="jp-chart__x" x={cx} y={height - 8} textAnchor="middle">
                    {axis.short(month.month, index === 0)}
                  </text>
                )}
                {/* Hit area: the whole column, wider than the bar. */}
                <rect
                  className="jp-chart__hit"
                  role="img"
                  x={left + band * index}
                  y={8}
                  width={band}
                  height={plotH}
                  tabIndex={0}
                  aria-label={`${axis.full(month.month)}: ${series.map((s) => `${s.label} ${format(valueOf(month, s.key))}`).join(', ')}`}
                  onMouseEnter={() => setActive(index)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(index)}
                  onBlur={() => setActive(null)}
                />
              </g>
            );
          })}
          <line className="jp-chart__baseline" x1={left} x2={width - 4} y1={y(0)} y2={y(0)} />
        </svg>
      )}
      {activeMonth && active != null && (
        <div className="jp-chart__tooltip" role="presentation" style={{ left: Math.min(Math.max(8, left + band * active + band / 2), width - 8), top: 4 }}>
          <div className="jp-chart__tooltip-title">{axis.full(activeMonth.month)}</div>
          {series.map((s) => (
            <div key={s.key} className="jp-chart__tooltip-row">
              {series.length > 1 && <span className="jp-chart__swatch" style={{ background: s.color }} />}
              <span>{s.label}</span>
              <span className="jp-chart__tooltip-value">{format(valueOf(activeMonth, s.key))}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Legend({ series }: { series: readonly Series[] }) {
  return (
    <ul className="jp-chart__legend" aria-label="Legend">
      {series.map((s) => (
        <li key={s.key}>
          <span className="jp-chart__swatch" style={{ background: s.color }} />
          {s.label}
        </li>
      ))}
    </ul>
  );
}

/** The months as a table (for screen readers, and anyone who wants the numbers). */
function MonthTable({
  months,
  series,
  axis = MONTHS,
  format = fmt,
  firstColumn = 'Month'
}: {
  months: Month[];
  series: readonly Series[];
  axis?: Axis;
  format?: (n: number) => string;
  firstColumn?: string;
}) {
  return (
    <div className="jp-stats__table-wrap">
      <table className="jp-stats__table">
        <thead>
          <tr>
            <th scope="col">{firstColumn}</th>
            {series.map((s) => (
              <th key={s.key} scope="col">
                {s.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {months.map((month) => (
            <tr key={month.month}>
              <th scope="row">{axis.full(month.month)}</th>
              {series.map((s) => (
                <td key={s.key}>{format(Number((month as unknown as Record<string, number>)[s.key]) || 0)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface Ranked {
  key: string | number;
  label: ReactNode;
  title: string;
  value: number;
  detail?: string;
}

/** A ranked list with bars on one scale and the value written beside each. */
function RankedBars({ rows, unit, empty, format }: { rows: Ranked[]; unit: string; empty: string; format?: (n: number) => string }) {
  if (!rows.length) return <p className="jp-meta jp-stats__empty">{empty}</p>;
  const max = Math.max(...rows.map((row) => row.value), 1);
  // With `format` the value says its own unit (grams in the chosen unit, money).
  const text = (n: number) => (format ? format(n) : `${fmt(n)} ${unit}`);
  return (
    <ol className="jp-ranked">
      {rows.map((row) => (
        <li key={row.key} className="jp-ranked__row" title={`${row.title}: ${text(row.value)}${row.detail ? ` · ${row.detail}` : ''}`}>
          <span className="jp-ranked__label">{row.label}</span>
          <span className="jp-ranked__track">
            <span className="jp-ranked__bar" style={{ width: `${Math.max(2, (row.value / max) * 100)}%` }} />
          </span>
          <span className="jp-ranked__value">
            {format ? format(row.value) : fmt(row.value)}
            {row.detail && <span className="jp-ranked__detail"> · {row.detail}</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}

/**
 * A running total as a line (it only grows, so a line reads it better than columns): 2px line,
 * a marker and a guide on the month pointed at, with its value.
 */
function TotalLine({
  months,
  label,
  format,
  height = 180
}: {
  months: { month: string; total: number }[];
  label: string;
  format: (n: number) => string;
  height?: number;
}) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);
  const top = niceMax(Math.max(0, ...months.map((m) => m.total)));
  const left = 56;
  const bottom = 26;
  const plotW = Math.max(0, width - left - 12);
  const plotH = height - bottom - 8;
  const step = months.length > 1 ? plotW / (months.length - 1) : 0;
  const x = (index: number) => left + step * index;
  const y = (value: number) => 8 + plotH - (value / top) * plotH;
  const every = labelEvery(months.length, plotW);
  const path = months.map((m, index) => `${index ? 'L' : 'M'}${x(index)} ${y(m.total)}`).join('');
  const point = active == null ? null : months[active];
  return (
    <div className="jp-chart" ref={ref}>
      {width > 0 && months.length > 0 && (
        <svg width={width} height={height} role="img" aria-label={label} onMouseLeave={() => setActive(null)}>
          {ticks(top).map((tick) => (
            <g key={tick} className="jp-chart__grid">
              <line x1={left} x2={width - 12} y1={y(tick)} y2={y(tick)} />
              <text x={left - 8} y={y(tick)} dy="0.32em" textAnchor="end">
                {format(tick)}
              </text>
            </g>
          ))}
          <path d={path} fill="none" stroke="var(--jp-series-1)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          {point && active != null && (
            <g className="jp-chart__guide">
              <line x1={x(active)} x2={x(active)} y1={8} y2={8 + plotH} />
              <circle cx={x(active)} cy={y(point.total)} r={5} fill="var(--jp-series-1)" stroke="var(--jp-surface-1)" strokeWidth={2} />
            </g>
          )}
          {months.map((m, index) => (
            <g key={m.month}>
              {index % every === 0 && (
                <text className="jp-chart__x" x={x(index)} y={height - 8} textAnchor="middle">
                  {monthLabel(m.month, index === 0)}
                </text>
              )}
              <rect
                className="jp-chart__hit"
                role="img"
                tabIndex={0}
                x={x(index) - Math.max(step, 12) / 2}
                y={8}
                width={Math.max(step, 12)}
                height={plotH}
                aria-label={`${monthTitle(m.month)}: ${format(m.total)} in all`}
                onMouseEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
                onBlur={() => setActive(null)}
              />
            </g>
          ))}
        </svg>
      )}
      {point && active != null && (
        <div className="jp-chart__tooltip" role="presentation" style={{ left: Math.min(Math.max(8, x(active)), width - 8), top: 4 }}>
          <div className="jp-chart__tooltip-title">{monthTitle(point.month)}</div>
          <div className="jp-chart__tooltip-row">
            <span>In all</span>
            <span className="jp-chart__tooltip-value">{format(point.total)}</span>
          </div>
        </div>
      )}
    </div>
  );
}

/** "Oct 2": a day under its column; "October 2, 2026" in full. */
const DAYS: Axis = {
  short: (key, first) => {
    const date = new Date(`${key}T12:00:00Z`);
    return first || date.getUTCDate() === 1
      ? date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' })
      : String(date.getUTCDate());
  },
  full: (key) => formatDay(`${key}T12:00:00Z`)
};
/** A week by its Monday: "Oct 26"; "Week of Oct 26, 2026" in full. */
const WEEKS: Axis = {
  short: (key) => new Date(`${key}T12:00:00Z`).toLocaleDateString(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' }),
  full: (key) => `Week of ${formatDay(`${key}T12:00:00Z`)}`
};
/** The materials of the weekly chart: three keep a series color in fixed order, the rest are Other. */
const MATERIAL_COLORS = ['var(--jp-series-1)', 'var(--jp-series-2)', 'var(--jp-series-3)'];

/** Cost per kg by material: what the spools with a price cost (Phase 7). */
function CostPerKg({ rows, currency }: { rows: PrintStatistics['filament']['recent']['costPerKg']; currency: string }) {
  return (
    <Panel title="What filament costs per kg">
      <RankedBars
        unit=""
        format={(n) => formatMoney(n, currency)}
        empty="Give your spools a price to see what each material costs."
        rows={rows.map((r) => ({
          key: r.material,
          label: r.material,
          title: r.material,
          value: r.perKg,
          detail: `${r.spools} ${r.spools === 1 ? 'spool' : 'spools'}`
        }))}
      />
    </Panel>
  );
}

/**
 * The last 30 days and 12 weeks, whatever the period (docs/plan-10.1.md, Phase 7): grams per day,
 * the running total over the period, and the weeks by material.
 */
function RecentFilament({ stats }: { stats: PrintStatistics }) {
  const [table, setTable] = useState(false);
  const recent = stats.filament.recent;
  const daily = recent.daily.map((d) => ({ month: d.day, grams: d.grams }));
  const weeklySeries: Series[] = [
    ...recent.weekly.materials.map((material, index) => ({ key: material, label: material, color: MATERIAL_COLORS[index] })),
    { key: 'other', label: 'Other', color: 'var(--jp-chart-other)' }
  ];
  const weekly = recent.weekly.rows.map((row) => ({ ...row, month: row.week }));
  const anyWeekly = weekly.some((row) => weeklySeries.some((s) => Number((row as Record<string, unknown>)[s.key]) > 0));
  let total = 0;
  const running = stats.filament.byMonth.map((m) => ({ month: m.month, total: (total += m.grams) }));
  return (
    <>
      <div className="jp-stats__grid">
        <Panel title="The last 30 days" className="jp-stats__daily">
          <MonthChart
            months={daily}
            series={[{ key: 'grams', label: 'Filament', color: 'var(--jp-series-1)' }]}
            label="Filament used per day, the last 30 days"
            height={180}
            axis={DAYS}
            format={formatWeight}
          />
        </Panel>
        <Panel title="Filament used, running total">
          <TotalLine months={running} label="Filament used in all, month by month" format={formatWeight} />
        </Panel>
      </div>
      <Panel title="The last 12 weeks by material" className="jp-stats__wide">
        {anyWeekly ? (
          <>
            <div className="jp-stats__chart-bar">
              <Legend series={weeklySeries} />
              <Button size="sm" variant="ghost" icon={Table2} aria-pressed={table} onClick={() => setTable(!table)}>
                {table ? 'Show chart' : 'Show table'}
              </Button>
            </div>
            {table ? (
              <MonthTable months={weekly} series={weeklySeries} axis={WEEKS} format={formatWeight} firstColumn="Week" />
            ) : (
              <MonthChart months={weekly} series={weeklySeries} label="Filament used per week by material" axis={WEEKS} format={formatWeight} />
            )}
          </>
        ) : (
          <p className="jp-meta jp-stats__empty">No filament logged in the last 12 weeks.</p>
        )}
      </Panel>
    </>
  );
}

/** A small calculator for a print not in the library (or not sliced): the same sums as a model's page. */
function CostCalculator({ stats }: { stats: PrintStatistics }) {
  const rates = stats.filament.recent.costPerKg;
  const [grams, setGrams] = useState('100');
  const [perKg, setPerKg] = useState(rates[0] ? String(rates[0].perKg) : '20');
  const [hours, setHours] = useState('3');
  const [watts, setWatts] = useState('120');
  const [perKWh, setPerKWh] = useState('');
  useEffect(() => {
    settings.get<string | null>('electricityPrice').then(
      (value) => value && setPerKWh(String(value)),
      () => {}
    );
  }, []);
  const n = (text: string) => Number(String(text).replace(',', '.')) || 0;
  const gramsValue = fromWeightInput(grams) ?? 0;
  const result = printCostOf({ grams: gramsValue, perKg: n(perKg), hours: n(hours), watts: n(watts), perKWh: n(perKWh) });
  const money = (value: number) => formatMoney(value, stats.currency);
  return (
    <Panel title="What would a print cost?" className="jp-stats__wide">
      <div className="jp-cost-calc" id="jp-cost-calc">
        <label>
          <span className="jp-label">Filament ({weightInputUnit()})</span>
          <input className="jp-input" inputMode="decimal" id="jp-calc-grams" value={grams} onChange={(e) => setGrams(e.target.value)} />
        </label>
        <label>
          <span className="jp-label">Price per kg</span>
          <input className="jp-input" inputMode="decimal" id="jp-calc-perkg" value={perKg} onChange={(e) => setPerKg(e.target.value)} list="jp-calc-rates" />
          <datalist id="jp-calc-rates">
            {rates.map((r) => (
              <option key={r.material} value={r.perKg}>
                {r.material}
              </option>
            ))}
          </datalist>
        </label>
        <label>
          <span className="jp-label">Hours</span>
          <input className="jp-input" inputMode="decimal" id="jp-calc-hours" value={hours} onChange={(e) => setHours(e.target.value)} />
        </label>
        <label>
          <span className="jp-label">Printer (W)</span>
          <input className="jp-input" inputMode="decimal" id="jp-calc-watts" value={watts} onChange={(e) => setWatts(e.target.value)} />
        </label>
        <label>
          <span className="jp-label">Price per kWh</span>
          <input className="jp-input" inputMode="decimal" id="jp-calc-kwh" value={perKWh} placeholder="0.30" onChange={(e) => setPerKWh(e.target.value)} />
        </label>
        <output className="jp-cost-calc__result" htmlFor="jp-calc-grams jp-calc-perkg jp-calc-hours jp-calc-watts jp-calc-kwh" aria-live="polite">
          <span className="jp-cost-calc__total" id="jp-calc-total">
            {money(result.total)}
          </span>
          <span className="jp-meta">
            {money(result.filamentCost)} filament + {money(result.electricityCost)} electricity
          </span>
        </output>
      </div>
      <p className="jp-meta jp-stats__note">A model&apos;s page works this out from its plates, your spools&apos; prices and the printer you choose.</p>
    </Panel>
  );
}

/**
 * Filament used by logged prints and what it cost (docs/merge-10.md, Phase 10): only prints
 * logged with the spools they used count; cost is at each spool's price.
 */
function FilamentSection({ stats }: { stats: PrintStatistics }) {
  const use = stats.filament;
  const money = (n: number) => formatMoney(n, stats.currency);
  const priced = use.cost > 0;
  const costOf = (row: { cost: number }) => (priced && row.cost > 0 ? money(row.cost) : undefined);
  if (!use.grams) {
    return (
      <div id="jp-stats-filament">
        <Panel title="Filament used" className="jp-stats__wide">
          <EmptyState icon={CircleDot} title="No filament logged in this period">
            When you log a print with the spools it used, the grams and their cost show up here.
          </EmptyState>
        </Panel>
        {stats.filament.recent.costPerKg.length > 0 && <CostPerKg rows={stats.filament.recent.costPerKg} currency={stats.currency} />}
      </div>
    );
  }
  return (
    <section className="jp-stats__filament" id="jp-stats-filament" aria-label="Filament used">
      <div className="jp-stats__tiles">
        <StatCard icon={CircleDot} value={formatWeight(use.grams)} label="Filament used" />
        <StatCard
          icon={Coins}
          tone="violet"
          value={priced ? money(use.cost) : '—'}
          label={priced ? (use.pricedGrams < use.grams ? `Cost (${formatWeight(use.pricedGrams)} with a price)` : 'Filament cost') : 'Cost (no spool prices)'}
        />
      </div>
      <Panel title="Filament used per month" className="jp-stats__wide">
        <MonthChart
          months={use.byMonth}
          series={[{ key: 'grams', label: 'Filament', color: 'var(--jp-series-1)' }]}
          label="Filament used per month"
          height={180}
          format={formatWeight}
        />
        <p className="jp-meta jp-stats__note">
          From prints logged with the spools they used. Cost is each print&apos;s grams at its spool&apos;s price
          {priced ? '' : '; give your spools a price to see it'}.
        </p>
      </Panel>
      <RecentFilament stats={stats} />
      <div className="jp-stats__grid">
        <Panel title="Models by filament">
          <RankedBars
            unit="g"
            format={formatWeight}
            empty="No model has filament logged."
            rows={use.models.map((m) => ({ key: m.id, label: m.name, title: m.filePath, value: Math.round(m.grams), detail: costOf(m) }))}
          />
        </Panel>
        <Panel title="Printers by filament">
          <RankedBars
            unit="g"
            format={formatWeight}
            empty="No prints are logged with a printer."
            rows={use.printers.map((p) => ({
              key: p.id ?? 'none',
              label: p.id == null ? 'Printer not chosen' : p.name || 'Unnamed printer',
              title: p.id == null ? 'Prints logged without choosing a printer' : p.name || 'Unnamed printer',
              value: Math.round(p.grams),
              detail: costOf(p)
            }))}
          />
        </Panel>
        <Panel title="Materials">
          <RankedBars
            unit="g"
            format={formatWeight}
            empty="No materials logged."
            rows={use.materials.map((m) => ({ key: m.material, label: m.material, title: m.material, value: Math.round(m.grams) }))}
          />
        </Panel>
        <CostPerKg rows={stats.filament.recent.costPerKg} currency={stats.currency} />
      </div>
    </section>
  );
}

function StatsSkeleton() {
  return (
    <div className="jp-stats__tiles">
      {[0, 1, 2, 3, 4].map((i) => (
        <Skeleton key={i} height={88} radius="lg" />
      ))}
    </div>
  );
}

/** Export (src/server/exports.js): write the file on the server, then download it. */
async function exportData(what: 'history' | 'models' | 'everything', months: number) {
  try {
    const result = await callAction<{ filePath: string; name: string }>('export-data', { what, months });
    const link = document.createElement('a');
    link.href = downloadUrl(result.filePath);
    link.download = result.name;
    link.click();
  } catch (error) {
    await showMessage('Export', error instanceof Error ? error.message : String(error));
  }
}

/** Export: the print history and models as CSV, or everything as one Excel workbook (the period chosen). */
function ExportMenu({ months }: { months: number }) {
  return (
    <Menu
      label="Export"
      items={[
        { id: 'history', label: 'Print History (.csv)', onSelect: () => void exportData('history', months) },
        { id: 'models', label: 'Models (.csv)', onSelect: () => void exportData('models', months) },
        { id: 'everything', label: 'Everything (Excel)', onSelect: () => void exportData('everything', months) }
      ]}
      trigger={(props) => (
        <button
          type="button"
          id="jp-stats-export"
          className="jp-btn jp-btn--secondary jp-btn--md"
          title="Download the print history, models and statistics"
          {...props}
        >
          <Download size={16} aria-hidden="true" />
          <span>Export</span>
          <ChevronDown size={16} aria-hidden="true" />
        </button>
      )}
    />
  );
}

/**
 * Statistics (#/stats): prints per month, success rate, the designers, models and
 * printers printed most, and how the library grew. Only what the print log and library hold.
 */
export function StatsPage() {
  const [period, setPeriod] = useState<PeriodId>(storedPeriod);
  const [showTable, setShowTable] = useState(false);
  const [stats, setStats] = useState<PrintStatistics | null>(null);
  const [error, setError] = useState('');
  // Refetch when the library changes (a print logged in another tab or browser).
  const counts = useLibraryData(changeTick);
  const ticket = useRef(0);

  useEffect(() => {
    const mine = ++ticket.current;
    setError('');
    statistics
      .get(Number(period))
      .then((result) => {
        if (mine === ticket.current) setStats(result);
      })
      .catch((err) => {
        if (mine === ticket.current) setError(err instanceof Error ? err.message : String(err));
      });
    try {
      localStorage.setItem(PERIOD_KEY, period);
    } catch {
      /* private window */
    }
  }, [period, counts]);

  const totals = stats?.totals;
  const finished = totals ? totals.printed + totals.failed : 0;
  const added = stats ? stats.byMonth.reduce((sum, month) => sum + month.added, 0) : 0;
  const anyPrints = !!totals && totals.printed + totals.failed + totals.cancelled > 0;
  const periodText = period === '0' ? 'all time' : `the last ${PERIODS.find((p) => p.id === period)?.label}`;

  return (
    <div className="jp-page__inner jp-stats">
      <PageHeader
        title="Statistics"
        description={
          <>
            What you printed, how it went and the filament it took, {periodText}
            {stats ? ` (${monthTitle(stats.from)} – ${monthTitle(stats.to)})` : ''}. It counts the prints you log.
          </>
        }
        actions={
          <>
            <Tabs<PeriodId> label="Period" items={PERIODS.map((p) => ({ id: p.id, label: p.label }))} value={period} onChange={setPeriod} />
            <ExportMenu months={Number(period)} />
          </>
        }
      />

      {error && (
        <EmptyState icon={BarChart3} title="Could not load the statistics" tone="danger">
          {error}
        </EmptyState>
      )}
      {!stats && !error && <StatsSkeleton />}

      {stats && totals && (
        <>
          <div className="jp-stats__tiles" id="jp-stats-tiles">
            <StatCard icon={Printer} value={fmt(totals.printed)} label="Prints" />
            <StatCard
              icon={CheckCircle2}
              tone="success"
              value={percent(totals.successRate)}
              label={finished ? `Success rate (${fmt(totals.printed)} of ${fmt(finished)})` : 'Success rate'}
            />
            <StatCard icon={CircleX} tone="danger" value={fmt(totals.failed)} label="Failed" />
            <StatCard icon={Ban} tone="neutral" value={fmt(totals.cancelled)} label="Cancelled" />
            <StatCard icon={FilePlus2} tone="violet" value={fmt(added)} label="Models added" />
            {totals.seconds > 0 && (
              <StatCard
                icon={Clock}
                tone="neutral"
                value={hoursText(totals.seconds)}
                label={`Print time (${fmt(totals.timedPrints)} ${totals.timedPrints === 1 ? 'print' : 'prints'} with a time)`}
              />
            )}
          </div>

          <Panel title="Prints per month" className="jp-stats__wide">
            {anyPrints ? (
              <>
                <div className="jp-stats__chart-bar">
                  <Legend series={OUTCOMES} />
                  <Button size="sm" variant="ghost" icon={Table2} aria-pressed={showTable} onClick={() => setShowTable(!showTable)}>
                    {showTable ? 'Show chart' : 'Show table'}
                  </Button>
                </div>
                {showTable ? (
                  <MonthTable months={stats.byMonth} series={OUTCOMES} />
                ) : (
                  <MonthChart months={stats.byMonth} series={OUTCOMES} label="Prints per month by outcome" />
                )}
                <p className="jp-meta jp-stats__note">
                  Success rate counts printed out of printed and failed; cancelled prints are left out. Months are in UTC.
                </p>
              </>
            ) : (
              <EmptyState icon={Printer} title="No prints logged in this period">
                Log a print from a model&apos;s menu, its details, or the Queue, and it shows up here.
              </EmptyState>
            )}
          </Panel>

          {anyPrints && <FailureAnalysis months={Number(period)} refresh={counts} />}

          {stats.calendar && <PrintCalendar days={stats.calendar} />}

          <div className="jp-stats__grid">
            <Panel title="Top designers">
              <RankedBars
                unit="prints"
                empty="No printed models with a designer yet."
                rows={stats.designers.map((d) => ({
                  key: d.name,
                  label: d.name,
                  title: d.name,
                  value: d.printed,
                  detail: `${d.models} ${d.models === 1 ? 'model' : 'models'}`
                }))}
              />
            </Panel>
            <Panel title="Most printed models">
              <RankedBars
                unit="prints"
                empty="Nothing printed yet."
                rows={stats.models.map((m) => ({ key: m.id, label: m.fileName, title: m.filePath, value: m.printed }))}
              />
            </Panel>
            <Panel title="Printers">
              <RankedBars
                unit="prints"
                empty="No prints are logged with a printer."
                rows={stats.printers.map((p) => ({
                  key: p.id ?? 'none',
                  label: p.id == null ? 'Printer not chosen' : p.name || 'Unnamed printer',
                  title: p.id == null ? 'Prints logged without choosing a printer' : p.name || 'Unnamed printer',
                  value: p.printed,
                  detail: [`${percent(p.successRate)} success`, p.seconds ? hoursText(p.seconds) : ''].filter(Boolean).join(' · ')
                }))}
              />
            </Panel>
          </div>

          {totals.seconds > 0 && (
            <Panel title="Print hours per month" className="jp-stats__wide">
              <MonthChart
                months={stats.byMonth}
                series={[{ key: 'hours', label: 'Hours', color: 'var(--jp-series-1)' }]}
                label="Hours of printing per month"
                height={180}
              />
              <p className="jp-meta jp-stats__note">From prints logged with how long they took; failed prints count too (the printer was busy).</p>
            </Panel>
          )}

          <FilamentSection stats={stats} />
          <CostCalculator stats={stats} />

          <Panel title="Models added per month" className="jp-stats__wide">
            {added > 0 ? (
              <MonthChart
                months={stats.byMonth}
                series={[{ key: 'added', label: 'Models added', color: 'var(--jp-series-1)' }]}
                label="Models added to the library per month"
                height={180}
              />
            ) : (
              <p className="jp-meta jp-stats__empty">No models were added in this period.</p>
            )}
            <div className="jp-stats__chart-bar">
              <span className="jp-meta">File types, sizes and metadata completeness are in Library Stats.</span>
              <Button
                size="sm"
                variant="ghost"
                icon={Database}
                onClick={() => {
                  void findMenuAction('Library Stats')?.();
                }}
              >
                Library Stats
              </Button>
            </div>
          </Panel>
        </>
      )}
    </div>
  );
}
