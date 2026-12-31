import { useEffect, useMemo, useState } from 'react';
import { formatTemperature } from '../units';
import {
  BookOpen,
  ChevronDown,
  CircleDot,
  Download,
  Layers,
  LayoutDashboard,
  LayoutGrid,
  MapPin,
  Pin,
  Plus,
  Star,
  Table2,
  Tag,
  Upload,
  Wrench,
  X
} from 'lucide-react';
import {
  alerts,
  filament,
  printers as printerApi,
  settings,
  type FilamentProfile,
  type FilamentSummary,
  type Printer,
  type PrinterLoads,
  type ReorderItem,
  type Spool
} from '../api';
import { LabelsDialog, ReorderTile, ShoppingListDialog } from '../filament/ReorderAndLabels';
import { LoadedStrip, loadedSpools } from '../printers/LoadedFilament';
import { navigate } from '../shell/routes';
import { LoadIntoPrinterDialog } from '../filament/LoadIntoPrinter';
import { Menu } from '../components/Menu';
import { PageHeader } from '../components/PageHeader';
import { BentoGrid, Tile, TileFigure } from '../components/Bento';
import { Button, IconButton, cx } from '../components/Button';
import { EditOnly } from '../components/EditOnly';
import { SpoolRing } from '../components/Filament';
import { EmptyState, Panel, Skeleton } from '../components/Panel';
import { useCan } from '../session';
import { useLibraryData } from '../shell/libraryData';
import {
  dryingProgress,
  formatMoney,
  formatTimeLeft,
  formatWeight,
  matchesFilter,
  matchesSearch,
  DEFAULT_SORT,
  fieldFilterLabel,
  isSpoolFilter,
  MAX_VIEWS,
  parseFieldFilter,
  parseFilterChips,
  parseViews,
  SORT_LABELS,
  sortSpools,
  spoolNumber,
  spoolWhere,
  type SpoolFilter,
  type SpoolLayout,
  type SpoolSort,
  type SpoolSortKey,
  type SpoolView
} from '../filament/format';
import {
  CatalogDialog,
  DryDialog,
  FinishDryingDialog,
  MoveDialog,
  PlacesDialog,
  SpoolFormDialog,
  SpoolmanDialog,
  WeighDialog,
  type SpoolPreset
} from '../filament/SpoolDialogs';
import { SpoolDrawer, type SpoolAction } from '../filament/SpoolDrawer';
import { FilamentProfileDialog, FilamentsDialog } from '../filament/FilamentsDialog';
import { SpoolTable } from '../filament/SpoolTable';
import { FilterChipDialog } from '../filament/FilterChipDialog';
import {
  BrandShelf,
  ColorWall,
  MaterialGuide,
  parseWidgetPrefs,
  shownWidgets,
  SpoolOfTheDay,
  WidgetsDialog,
  type WidgetPrefs
} from '../filament/FilamentWidgets';
import { ExportSpoolsDialog, ImportCsvDialog } from '../filament/SpoolTransferDialogs';
import { askText, showMessage } from '../page';

const loadPage = async () => {
  const [spools, summary, printers, loads, reorder] = await Promise.all([
    filament.spools(true),
    filament.summary(),
    printerApi.list().catch(() => [] as Printer[]),
    printerApi.loads().catch(() => [] as PrinterLoads[]),
    alerts.reorder().catch(() => [] as ReorderItem[])
  ]);
  return { spools, summary, printers, loads, reorder };
};

/** Printers with something loaded, and their slots (docs/merge-10.md, Phase 5). */
function LoadedTile({ printers, loads }: { printers: Printer[]; loads: PrinterLoads[] }) {
  const loaded = loads.filter((l) => loadedSpools(l).some((slot) => slot.spool));
  if (!loaded.length) return null;
  return (
    <Tile title="Loaded in printers" cols={2}>
      {loaded.map((l) => {
        const printer = printers.find((p) => p.id === l.printerId);
        const humidity = l.units.find((unit) => unit.humidity !== null)?.humidity;
        return (
          <button key={l.printerId} type="button" className="jp-filament__loaded" onClick={() => navigate('printers', String(l.printerId))}>
            <span className="jp-filament__loaded-head">
              <span className="jp-model-title">{printer?.nickname || 'Printer'}</span>
              <span className="jp-meta">
                {l.units.length
                  ? `${l.units.length === 1 ? 'AMS' : `${l.units.length} AMS`}${humidity !== undefined && humidity !== null ? ` · ${humidity}% humidity` : ''}`
                  : 'Own holder'}
              </span>
            </span>
            <LoadedStrip loads={l} />
          </button>
        );
      })}
    </Tile>
  );
}

/** The order choices: each sort key in the direction people mostly want, and some reversed. */
const SORT_OPTIONS: [SpoolSortKey, 'asc' | 'desc', string][] = [
  ['default', 'asc', SORT_LABELS.default],
  ['remaining', 'desc', 'Most grams left'],
  ['remaining', 'asc', 'Fewest grams left'],
  ['pct', 'asc', 'Emptiest first (%)'],
  ['name', 'asc', 'Name, A–Z'],
  ['id', 'asc', 'Number'],
  ['material', 'asc', 'Material'],
  ['color', 'asc', 'Color'],
  ['place', 'asc', 'Where'],
  ['price', 'desc', 'Dearest first'],
  ['lastUsed', 'desc', 'Last used']
];

type Dialog =
  | { kind: 'spool'; spool?: Spool; preset?: SpoolPreset }
  | { kind: 'weigh' | 'dry' | 'move' | 'load'; spool: Spool }
  | { kind: 'finish-drying'; sessionId: number; name: string }
  | { kind: 'profile'; profile: FilamentProfile | null }
  | { kind: 'catalog' | 'spoolman' | 'places' | 'shopping' | 'labels' | 'filaments' | 'export' | 'csv' };

/** "24 spools · 3 running low · 1 drying". */
function headline(summary: FilamentSummary, drying: number) {
  if (!summary.spoolCount) return 'The filament you own, how much is left, and where it is.';
  return [
    `${summary.spoolCount} ${summary.spoolCount === 1 ? 'spool' : 'spools'}`,
    summary.lowCount ? `${summary.lowCount} running low` : '',
    drying ? `${drying} drying` : ''
  ]
    .filter(Boolean)
    .join(' · ');
}

function OnHand({ summary, rows }: { summary: FilamentSummary; rows: number }) {
  const top = summary.materials[0]?.grams || 1;
  return (
    <Tile variant="ink" title="On hand" cols={2} rows={rows}>
      <div className="jp-filament__onhand">
        <TileFigure
          value={formatWeight(summary.grams)}
          label={`${summary.spoolCount} ${summary.spoolCount === 1 ? 'spool' : 'spools'}${summary.worth > 0 ? `, worth about ${formatMoney(summary.worth, summary.currency)}` : ''}`}
          size="lg"
        />
      </div>
      {summary.colors.length > 0 && (
        <div className="jp-filament__palette" role="img" aria-label="Your colors, sized by how much of each you have">
          {summary.colors.map((c, index) => (
            <span key={`${c.color}-${index}`} style={{ flexGrow: c.grams, background: c.color }} title={`${c.name}: ${formatWeight(c.grams)}`} />
          ))}
        </div>
      )}
      <ul className="jp-filament__materials" aria-label="Grams per material">
        {summary.materials.slice(0, 6).map((m, index) => (
          <li key={m.material}>
            <span className="jp-filament__material">{m.material}</span>
            <span className="jp-filament__bar">
              <span className={cx(index === 0 && 'is-top')} style={{ width: `${Math.max(2, Math.round((m.grams / top) * 100))}%` }} />
            </span>
            <span className="jp-filament__kg">{formatWeight(m.grams)}</span>
          </li>
        ))}
      </ul>
    </Tile>
  );
}

function Dryer({ spools, onFinish }: { spools: Spool[]; onFinish: (spool: Spool) => void }) {
  const canEdit = useCan('editor');
  return (
    <Tile title="Dryer" cols={2}>
      {spools.map((spool) => {
        const drying = spool.drying!;
        const progress = dryingProgress(drying.started_at, drying.target_hours);
        return (
          <div key={spool.id} className="jp-filament__drying">
            <SpoolRing
              color={spool.color_hex || '#9aa4b4'}
              remaining={progress.share * 1000}
              stock={null}
              capacity={1000}
              size={64}
              name={`${spool.display_name}, drying`}
            />
            <div className="jp-filament__drying-text">
              <div className="jp-model-title">{spool.display_name}</div>
              <div className="jp-meta">
                {formatTemperature(drying.drying_temp)} · {formatTimeLeft(progress.leftMs)}
              </div>
            </div>
            {canEdit && (
              <Button size="sm" onClick={() => onFinish(spool)}>
                Finish
              </Button>
            )}
          </div>
        );
      })}
    </Tile>
  );
}

function SpoolCard({ spool, onOpen }: { spool: Spool; onOpen: () => void }) {
  const empty = spool.stock === 'critical';
  return (
    <li>
      <button type="button" className={cx('jp-spool-card', empty && 'is-empty', spool.status === 'archived' && 'is-archived')} onClick={onOpen}>
        <span className="jp-spool-card__top">
          <SpoolRing color={spool.color_hex || '#9aa4b4'} remaining={spool.remaining} capacity={spool.initial_weight} stock={spool.stock} size={64} />
          <span className="jp-spool-card__names">
            <span className="jp-spool-card__name">{spool.display_name}</span>
            <span className="jp-spool-card__brand">
              <span className="jp-spool-card__number">{spoolNumber(spool)}</span> · {spool.brand_name || 'No brand'}
            </span>
          </span>
          {spool.photo && <img className="jp-spool-card__photo" src={spool.photo} alt="" loading="lazy" />}
        </span>
        <span className="jp-spool-card__grams">
          <span className={cx('jp-spool-card__left', empty && 'is-empty')}>{formatWeight(spool.remaining)}</span>
          <span className="jp-meta">of {formatWeight(spool.initial_weight)}</span>
        </span>
        <span className="jp-spool-card__pills">
          <span className="jp-pill">{spool.material_type || spool.material}</span>
          <span className="jp-pill">{spoolWhere(spool)}</span>
        </span>
      </button>
    </li>
  );
}

/**
 * Filament (docs/design-bento.md, J2 · Filament; docs/merge-10.md, Phase 3): what is on hand and
 * drying, ways to add spools, and every spool with its ring. A spool opens its drawer, where it is
 * weighed, dried, moved, edited or archived. Tiles whose data comes in later phases (reorder,
 * loaded in printers, use this month) are left out until then.
 */
export function FilamentPage({ section = '' }: { section?: string }) {
  const canEdit = useCan('editor');
  const data = useLibraryData(loadPage);
  const [filter, setFilter] = useState<SpoolFilter>('all');
  const [search, setSearch] = useState('');
  // The place whose spools show (Places → a place's name), for its chip.
  const [placeShown, setPlaceShown] = useState<{ id: number; name: string } | null>(null);
  // The list's order and layout, and the saved views: kept per person (docs/plan-10.1.md, Phase 4).
  const [sort, setSort] = useState<SpoolSort>(DEFAULT_SORT);
  const [layout, setLayoutState] = useState<SpoolLayout>('cards');
  const [views, setViews] = useState<SpoolView[]>([]);
  useEffect(() => {
    settings.get<string | null>('spoolLayout').then(
      (value) => value === 'table' && setLayoutState('table'),
      () => {}
    );
    settings.get<string | null>('spoolViews').then(
      (value) => setViews(parseViews(value)),
      () => {}
    );
    settings.get<string | null>('filamentWidgets').then(
      (value) => setWidgets(parseWidgetPrefs(value)),
      () => {}
    );
    settings.get<string | null>('spoolFilterChips').then(
      (value) => setAddedChips(parseFilterChips(value)),
      () => {}
    );
    settings.get<string | null>('spoolStartFilter').then(
      (value) => {
        const start = value && isSpoolFilter(value) && !value.startsWith('place:') ? value : 'all';
        setStartFilter(start);
        if (start !== 'all') setFilter((current) => (current === 'all' ? start : current));
      },
      () => {}
    );
  }, []);
  // The widgets shown and their order (Widgets), kept per person.
  const [widgets, setWidgetsState] = useState<WidgetPrefs>(() => parseWidgetPrefs(null));
  const [choosingWidgets, setChoosingWidgets] = useState(false);
  const setWidgets = (next: WidgetPrefs) => setWidgetsState(next);
  const keepWidgets = (next: WidgetPrefs) => {
    setWidgetsState(next);
    settings.save('filamentWidgets', JSON.stringify(next)).catch(() => {});
  };
  // Chips added with + Filter, and the chip the page opens on: kept per person.
  const [addedChips, setAddedChips] = useState<SpoolFilter[]>([]);
  const [startFilter, setStartFilter] = useState<SpoolFilter>('all');
  const [addingChip, setAddingChip] = useState(false);
  const keepChips = (next: SpoolFilter[]) => {
    setAddedChips(next);
    settings.save('spoolFilterChips', JSON.stringify(next)).catch(() => {});
  };
  const addChip = (chip: SpoolFilter) => {
    if (!addedChips.includes(chip)) keepChips([...addedChips, chip]);
    setFilter(chip);
    setAddingChip(false);
  };
  const removeChip = (chip: SpoolFilter) => {
    keepChips(addedChips.filter((c) => c !== chip));
    if (filter === chip) setFilter('all');
    if (startFilter === chip) startOn('all');
  };
  const startOn = (chip: SpoolFilter) => {
    setStartFilter(chip);
    settings.save('spoolStartFilter', chip).catch(() => {});
  };
  const setLayout = (next: SpoolLayout) => {
    setLayoutState(next);
    settings.save('spoolLayout', next).catch(() => {});
  };
  const keepViews = (next: SpoolView[]) => {
    setViews(next);
    settings.save('spoolViews', JSON.stringify(next)).catch(() => {});
  };
  const applyView = (view: SpoolView) => {
    setFilter(view.filter);
    setSearch(view.search);
    setSort(view.sort);
    setLayout(view.layout);
  };
  const saveView = async () => {
    const name = (await askText('Save view', 'A name for this filter, search, order and layout:', ''))?.trim();
    if (!name) return;
    const view: SpoolView = { name: name.slice(0, 60), filter, search, sort, layout };
    keepViews([...views.filter((v) => v.name.toLowerCase() !== view.name.toLowerCase()), view].slice(-MAX_VIEWS));
  };
  const removeView = async (view: SpoolView) => {
    if ((await showMessage('Delete view?', `Delete the saved view ${view.name}?`, ['Delete', 'Cancel'])) === 'Delete')
      keepViews(views.filter((v) => v !== view));
  };
  const activeView = views.find((v) => v.filter === filter && v.search === search && v.sort.key === sort.key && v.sort.dir === sort.dir && v.layout === layout);
  // #/filament/<id> (a spool's label) opens that spool.
  const [openId, setOpenIdState] = useState<number | null>(() => (Number(section) > 0 ? Number(section) : null));
  useEffect(() => {
    if (Number(section) > 0) setOpenIdState(Number(section));
  }, [section]);
  const setOpenId = (id: number | null) => {
    setOpenIdState(id);
    if (id === null && section) navigate('filament', '', { replace: true });
  };
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const close = () => setDialog(null);

  const spools = data?.spools;
  const summary = data?.summary;
  const drying = useMemo(() => (spools || []).filter((spool) => spool.drying && spool.status !== 'archived'), [spools]);
  const shown = useMemo(
    () =>
      sortSpools(
        (spools || []).filter((spool) => matchesFilter(spool, filter) && matchesSearch(spool, search)),
        sort
      ),
    [spools, filter, search, sort]
  );
  const materials = summary?.materials.map((m) => m.material) || [];
  const chips: [SpoolFilter, string][] = [
    ['all', 'All'],
    ['low', 'Running low'],
    ...(drying.length ? [['drying', 'Drying'] as [SpoolFilter, string]] : []),
    // Every material on hand gets a chip, so a new one (the first PA-CF) shows up by itself.
    ...materials.map((m) => [`material:${m}`, m] as [SpoolFilter, string]),
    ...(summary?.archivedCount ? [['archived', `Archived (${summary.archivedCount})`] as [SpoolFilter, string]] : []),
    ...(filter.startsWith('place:') ? [[filter, placeLabel(Number(filter.slice(6)))] as [SpoolFilter, string]] : []),
    // A field filter from a saved view that is no chip of its own.
    ...(parseFieldFilter(filter) && !addedChips.includes(filter) ? [[filter, fieldFilterLabel(filter)] as [SpoolFilter, string]] : [])
  ];
  // The chip the page opens on, if it can still be shown (a material with no spools left cannot).
  const chipLabel = (id: SpoolFilter) => chips.find(([chip]) => chip === id)?.[1] || (addedChips.includes(id) ? fieldFilterLabel(id) : '');
  function placeLabel(id: number) {
    return (placeShown?.id === id ? placeShown.name : (spools || []).find((spool) => spool.location_id === id)?.location_name) || 'This place';
  }
  const showPlace = (place: { id: number; name: string }) => {
    setPlaceShown({ id: place.id, name: place.name });
    setFilter(`place:${place.id}`);
    setSearch('');
    close();
    requestAnimationFrame(() => document.getElementById('jp-filament-all')?.scrollIntoView({ block: 'start', behavior: 'smooth' }));
  };
  // A widget's link (a brand, a material): those spools, in the list below.
  const showFilter = (next: SpoolFilter) => {
    setFilter(next);
    setSearch('');
    requestAnimationFrame(() => document.getElementById('jp-filament-all')?.scrollIntoView({ block: 'start', behavior: 'smooth' }));
  };
  // From Home's widgets: #/filament/spool-<id> opens a spool, show-<filter> lists spools, shopping the reorder list.
  useEffect(() => {
    const spool = /^spool-(\d+)$/.exec(section);
    if (spool) setOpenId(Number(spool[1]));
    else if (section.startsWith('show-')) showFilter(section.slice(5) as SpoolFilter);
    else if (section === 'shopping') setDialog({ kind: 'shopping' });
    // showFilter, setOpenId and setDialog only set state.
  }, [section]);
  // #/filament/place-<id> (a place's QR label): the spools in that place.
  useEffect(() => {
    const m = /^place-(\d+)$/.exec(section);
    if (!m) return;
    const id = Number(m[1]);
    let alive = true;
    filament.locations().then(
      (list) => alive && showPlace({ id, name: list.find((place) => place.id === id)?.name || 'This place' }),
      () => alive && showPlace({ id, name: 'This place' })
    );
    return () => {
      alive = false;
    };
    // showPlace only sets state.
  }, [section]);

  const onAction = (action: SpoolAction, spool: Spool) => {
    if (action === 'edit') setDialog({ kind: 'spool', spool });
    else if (action === 'finish-drying' && spool.drying) setDialog({ kind: 'finish-drying', sessionId: spool.drying.id, name: spool.display_name });
    else if (action === 'weigh' || action === 'dry' || action === 'move' || action === 'load') setDialog({ kind: action, spool });
  };

  const addButtons = (
    <EditOnly>
      <div className="jp-filament__add-buttons">
        <Button variant="primary" icon={BookOpen} onClick={() => setDialog({ kind: 'catalog' })} id="jp-add-from-catalog">
          Add from catalogue
        </Button>
        <Button icon={Plus} onClick={() => setDialog({ kind: 'spool' })} id="jp-add-spool">
          Add by hand
        </Button>
        <Button variant="ghost" icon={Upload} onClick={() => setDialog({ kind: 'spoolman' })} id="jp-import-spoolman">
          Import from Spoolman
        </Button>
        <Button variant="ghost" icon={Upload} onClick={() => setDialog({ kind: 'csv' })} id="jp-import-csv-open">
          Import a CSV
        </Button>
      </div>
    </EditOnly>
  );

  return (
    <div className="jp-page__inner jp-filament">
      <PageHeader
        title="Filament"
        count={summary && headline(summary, drying.length)}
        description="The spools you own, how much is left on each, and where they are."
        actions={
          <>
            <Menu
              label="Filament tools"
              items={[
                {
                  id: 'filaments',
                  elementId: 'jp-filament-profiles',
                  label: 'Filaments',
                  description: 'The kinds you use: temperatures, density, drying.',
                  icon: Layers,
                  onSelect: () => setDialog({ kind: 'filaments' })
                },
                ...(canEdit
                  ? [
                      {
                        id: 'places',
                        elementId: 'jp-filament-places',
                        label: 'Places',
                        description: 'Shelves and dry boxes your spools are in.',
                        icon: MapPin,
                        onSelect: () => setDialog({ kind: 'places' })
                      },
                      {
                        id: 'labels',
                        elementId: 'jp-filament-labels',
                        label: 'QR Labels',
                        description: 'Print labels to stick on your spools.',
                        icon: Tag,
                        onSelect: () => setDialog({ kind: 'labels' })
                      }
                    ]
                  : []),
                {
                  id: 'export',
                  elementId: 'jp-export-spools-open',
                  label: 'Export',
                  description: 'Save your spools as a file.',
                  icon: Download,
                  onSelect: () => setDialog({ kind: 'export' })
                },
                {
                  id: 'widgets',
                  elementId: 'jp-filament-widgets',
                  label: 'Widgets',
                  description: 'Choose the tiles this page shows.',
                  icon: LayoutDashboard,
                  onSelect: () => setChoosingWidgets(true)
                }
              ]}
              trigger={(props) => (
                <button type="button" id="jp-filament-tools" className="jp-btn jp-btn--secondary jp-btn--md" {...props}>
                  <Wrench size={16} aria-hidden="true" />
                  <span>Tools</span>
                  <ChevronDown size={16} aria-hidden="true" />
                </button>
              )}
            />
            {canEdit && (
              <Menu
                label="Add spool"
                items={[
                  {
                    id: 'catalog',
                    label: 'From the catalogue',
                    description: 'Quickest: find the brand and color.',
                    icon: BookOpen,
                    onSelect: () => setDialog({ kind: 'catalog' })
                  },
                  { id: 'hand', label: 'By hand', description: 'Type in what the spool says.', icon: Plus, onSelect: () => setDialog({ kind: 'spool' }) },
                  {
                    id: 'spoolman',
                    label: 'Import from Spoolman',
                    description: 'Bring over a whole inventory.',
                    icon: Upload,
                    onSelect: () => setDialog({ kind: 'spoolman' })
                  },
                  { id: 'csv', label: 'Import a CSV', description: 'From a spreadsheet.', icon: Upload, onSelect: () => setDialog({ kind: 'csv' }) }
                ]}
                trigger={(props) => (
                  <button type="button" id="jp-filament-add" className="jp-btn jp-btn--primary jp-btn--md" {...props}>
                    <Plus size={16} aria-hidden="true" />
                    <span>Add spool</span>
                    <ChevronDown size={16} aria-hidden="true" />
                  </button>
                )}
              />
            )}
          </>
        }
      />

      {!data || !summary || !spools ? (
        <div className="jp-home__skeleton">
          <Skeleton height={210} />
          <Skeleton height={120} />
        </div>
      ) : !spools.length ? (
        <Panel>
          <EmptyState icon={CircleDot} title="No spools yet" action={addButtons}>
            Pick your filament from the catalogue, type it in, or bring over your Spoolman inventory.
          </EmptyState>
        </Panel>
      ) : (
        <>
          {shownWidgets(widgets).length > 0 && (
            <BentoGrid label="Filament overview">
              {shownWidgets(widgets).map((id) => {
                switch (id) {
                  case 'on-hand':
                    return summary.spoolCount > 0 ? <OnHand key={id} summary={summary} rows={drying.length ? 2 : 1} /> : null;
                  case 'add':
                    return (
                      <Tile key={id} variant="quiet" title="Add a spool" cols={2}>
                        <p className="jp-filament__add-text">Pick it from the filament catalogue, type it in, or bring over your Spoolman inventory.</p>
                        {addButtons}
                      </Tile>
                    );
                  case 'reorder':
                    return <ReorderTile key={id} items={data.reorder} onOpen={() => setDialog({ kind: 'shopping' })} />;
                  case 'loaded':
                    return <LoadedTile key={id} printers={data.printers} loads={data.loads} />;
                  case 'dryer':
                    return drying.length > 0 ? (
                      <Dryer
                        key={id}
                        spools={drying}
                        onFinish={(spool) => spool.drying && setDialog({ kind: 'finish-drying', sessionId: spool.drying.id, name: spool.display_name })}
                      />
                    ) : null;
                  case 'color-wall':
                    return <ColorWall key={id} spools={spools} onOpen={(spool) => setOpenId(spool.id)} />;
                  case 'material-guide':
                    return <MaterialGuide key={id} spools={spools} onShow={showFilter} />;
                  case 'brand-shelf':
                    return <BrandShelf key={id} spools={spools} onShow={showFilter} />;
                  case 'spool-of-the-day':
                    return <SpoolOfTheDay key={id} spools={spools} onOpen={(spool) => setOpenId(spool.id)} />;
                  default:
                    return null;
                }
              })}
            </BentoGrid>
          )}

          <section className="jp-filament__all" aria-labelledby="jp-filament-all">
            <div className="jp-filament__toolbar">
              <h2 className="jp-section-title" id="jp-filament-all">
                All spools
              </h2>
              <div className="jp-filament__chips" role="group" aria-label="Show">
                {chips.map(([id, label]) => (
                  <button key={id} type="button" className={cx('jp-chip', filter === id && 'is-on')} aria-pressed={filter === id} onClick={() => setFilter(id)}>
                    {startFilter === id && id !== 'all' && <Pin size={12} aria-label="The page opens here" />}
                    {label}
                  </button>
                ))}
                {addedChips.map((chip) => (
                  <span key={chip} className={cx('jp-chip jp-filament__view jp-filament__added', filter === chip && 'is-on')}>
                    <button type="button" className="jp-filament__view-apply" aria-pressed={filter === chip} onClick={() => setFilter(chip)}>
                      {startFilter === chip && <Pin size={12} aria-label="The page opens here" />}
                      {fieldFilterLabel(chip)}
                    </button>
                    <button
                      type="button"
                      className="jp-filament__view-remove"
                      aria-label={`Remove the filter ${fieldFilterLabel(chip)}`}
                      onClick={() => removeChip(chip)}
                    >
                      <X size={12} aria-hidden="true" />
                    </button>
                  </span>
                ))}
                <button type="button" className="jp-chip" id="jp-add-filter-chip" onClick={() => setAddingChip(true)}>
                  <Plus size={12} aria-hidden="true" /> Filter
                </button>
              </div>
              <input
                className="jp-input jp-filament__search"
                type="search"
                aria-label="Search spools"
                placeholder="Search spools"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <div className="jp-filament__toolbar jp-filament__toolbar--views">
              <div className="jp-filament__chips" role="group" aria-label="Saved views">
                {views.map((view) => (
                  <span key={view.name} className={cx('jp-chip jp-filament__view', activeView === view && 'is-on')}>
                    <button type="button" className="jp-filament__view-apply" aria-pressed={activeView === view} onClick={() => applyView(view)}>
                      <Star size={12} aria-hidden="true" />
                      {view.name}
                    </button>
                    <button
                      type="button"
                      className="jp-filament__view-remove"
                      aria-label={`Delete the view ${view.name}`}
                      onClick={() => void removeView(view)}
                    >
                      <X size={12} aria-hidden="true" />
                    </button>
                  </span>
                ))}
                {!activeView && (
                  <button type="button" className="jp-chip" id="jp-save-view" onClick={() => void saveView()}>
                    <Plus size={12} aria-hidden="true" /> Save view
                  </button>
                )}
                {filter !== startFilter && !filter.startsWith('place:') && (
                  <button
                    type="button"
                    className="jp-chip"
                    id="jp-start-filter"
                    title={`Open the Filament page on ${chipLabel(filter) || 'this chip'} from now on`}
                    onClick={() => startOn(filter)}
                  >
                    <Pin size={12} aria-hidden="true" /> Start here
                  </button>
                )}
              </div>
              <label className="jp-filament__sort">
                <span className="jp-meta">Sort</span>
                <select
                  className="jp-input"
                  id="jp-spool-sort"
                  value={`${sort.key}:${sort.dir}`}
                  onChange={(event) => {
                    const [key, dir] = event.target.value.split(':');
                    setSort({ key: key as SpoolSortKey, dir: dir === 'desc' ? 'desc' : 'asc' });
                  }}
                >
                  {!SORT_OPTIONS.some(([key, dir]) => key === sort.key && dir === sort.dir) && (
                    <option value={`${sort.key}:${sort.dir}`}>
                      {SORT_LABELS[sort.key]} ({sort.dir === 'asc' ? 'up' : 'down'})
                    </option>
                  )}
                  {SORT_OPTIONS.map(([key, dir, label]) => (
                    <option key={`${key}:${dir}`} value={`${key}:${dir}`}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <div className="jp-filament__layout" role="group" aria-label="Show as">
                <IconButton icon={LayoutGrid} label="Cards" pressed={layout === 'cards'} onClick={() => setLayout('cards')} id="jp-spool-layout-cards" />
                <IconButton icon={Table2} label="Table" pressed={layout === 'table'} onClick={() => setLayout('table')} id="jp-spool-layout-table" />
              </div>
            </div>
            {shown.length && layout === 'table' ? (
              <SpoolTable spools={shown} sort={sort} onSort={setSort} onOpen={(spool) => setOpenId(spool.id)} />
            ) : shown.length ? (
              <ul className="jp-filament__grid" aria-label="Spools">
                {shown.map((spool) => (
                  <SpoolCard key={spool.id} spool={spool} onOpen={() => setOpenId(spool.id)} />
                ))}
              </ul>
            ) : (
              <p className="jp-meta">No spools here.</p>
            )}
          </section>
        </>
      )}

      {openId !== null && <SpoolDrawer spoolId={openId} onClose={() => setOpenId(null)} onAction={onAction} />}
      {dialog?.kind === 'spool' && (
        <SpoolFormDialog spool={dialog.spool} preset={dialog.preset} onClose={close} onCatalog={() => setDialog({ kind: 'catalog' })} />
      )}
      {dialog?.kind === 'weigh' && <WeighDialog spool={dialog.spool} onClose={close} />}
      {dialog?.kind === 'dry' && <DryDialog spool={dialog.spool} onClose={close} />}
      {dialog?.kind === 'move' && <MoveDialog spool={dialog.spool} onClose={close} />}
      {dialog?.kind === 'load' && <LoadIntoPrinterDialog spool={dialog.spool} onClose={close} />}
      {dialog?.kind === 'finish-drying' && <FinishDryingDialog sessionId={dialog.sessionId} name={dialog.name} onClose={close} />}
      {dialog?.kind === 'catalog' && <CatalogDialog onClose={close} onPicked={(preset) => setDialog({ kind: 'spool', preset })} />}
      {dialog?.kind === 'spoolman' && <SpoolmanDialog onClose={close} />}
      {dialog?.kind === 'places' && <PlacesDialog onClose={close} onShow={showPlace} />}
      {dialog?.kind === 'export' && <ExportSpoolsDialog onClose={close} />}
      {dialog?.kind === 'csv' && <ImportCsvDialog onClose={close} />}
      {dialog?.kind === 'filaments' && (
        <FilamentsDialog
          onClose={close}
          onEdit={(profile) => setDialog({ kind: 'profile', profile })}
          onAddSpool={(profile) => setDialog({ kind: 'spool', preset: { profile } })}
        />
      )}
      {dialog?.kind === 'profile' && <FilamentProfileDialog profile={dialog.profile} onClose={() => setDialog({ kind: 'filaments' })} />}
      {dialog?.kind === 'shopping' && <ShoppingListDialog items={data?.reorder || []} onClose={close} />}
      {dialog?.kind === 'labels' && <LabelsDialog spools={data?.spools || []} onClose={close} />}
      {choosingWidgets && <WidgetsDialog prefs={widgets} onChange={keepWidgets} onClose={() => setChoosingWidgets(false)} />}
      {addingChip && <FilterChipDialog spools={data?.spools || []} onAdd={addChip} onClose={() => setAddingChip(false)} />}
    </div>
  );
}
