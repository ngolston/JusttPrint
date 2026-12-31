import { Advanced } from './settings/Advanced';
import { useEffect, useRef, useState } from 'react';
import { callAction, settings } from './api';
import { pickFolder } from './components/FolderPicker';
import { ModalDialog } from './components/ModalDialog';
import { exposeGlobal, showMessage } from './page';
import { scanFolders } from './scan/scan';

declare global {
  interface Window {
    openStlHome?: () => void;
  }
}

const dirKey = (dir: string) => dir.replace(/[\\/]+$/, '').toLowerCase();

/** A stored JSON list of paths, trimmed and without duplicates. */
function parseDirList(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    return parsed
      .map((item) => String(item ?? '').trim())
      .filter((dir) => {
        if (!dir || seen.has(dirKey(dir))) return false;
        seen.add(dirKey(dir));
        return true;
      });
  } catch {
    return [];
  }
}

/** The old single stlHome setting: one path, or several separated by newlines, commas or semicolons. */
function parseLegacyHome(raw: string | null): string[] {
  const text = String(raw || '').trim();
  if (!text) return [];
  if (text.startsWith('[')) return parseDirList(text);
  return parseDirList(JSON.stringify(text.split(/[\r\n,;]+/)));
}

interface Form {
  homes: string[];
  excluded: string[];
  frequency: string;
  pathMetadata: boolean;
  direction: 'fromModel' | 'fromRoot';
  useDesigner: boolean;
  useParentModel: boolean;
  designerIndex: string;
  parentModelIndex: string;
  watch: boolean;
}

const EMPTY: Form = {
  homes: [],
  excluded: [],
  frequency: '60',
  pathMetadata: false,
  direction: 'fromModel',
  useDesigner: true,
  useParentModel: true,
  designerIndex: '1',
  parentModelIndex: '0',
  watch: true
};

/** What get-folder-watch-status returns (src/server/stl-home.js). */
interface WatchStatus {
  enabled: boolean;
  roots: { path: string; folders: number; error: string }[];
}

/** One line on folder watching: how many folders, or why one could not be watched. */
function watchSummary(status: WatchStatus | null): string {
  if (!status || !status.enabled || !status.roots.length) return '';
  const failed = status.roots.filter((root) => root.error);
  if (failed.length) return failed.map((root) => root.error).join(' ');
  const folders = status.roots.reduce((sum, root) => sum + root.folders, 0);
  return `Watching ${folders.toLocaleString()} folder${folders === 1 ? '' : 's'}.`;
}

async function loadForm(): Promise<Form> {
  const keys = [
    'stlHomeDirectories',
    'stlHome',
    'stlHomeExcludeDirectories',
    'stlHomeUpdateFrequency',
    'pathMetadataStlHomeEnabled',
    'pathMetadataStlHomeDirection',
    'pathMetadataUseDesigner',
    'pathMetadataUseParentModel',
    'pathMetadataDesignerIndex',
    'pathMetadataParentModelIndex',
    'stlHomeWatch'
  ];
  const [homes, legacy, excluded, frequency, enabled, direction, useDesigner, useParent, designerIndex, parentIndex, watch] = await Promise.all(
    keys.map((key) => settings.get<string | null>(key))
  );
  const list = parseDirList(homes);
  return {
    homes: list.length ? list : parseLegacyHome(legacy),
    excluded: parseDirList(excluded),
    frequency: frequency || '60',
    pathMetadata: enabled === '1',
    direction: direction === 'fromRoot' ? 'fromRoot' : 'fromModel',
    useDesigner: useDesigner !== '0',
    useParentModel: useParent !== '0',
    designerIndex: designerIndex != null && designerIndex !== '' ? String(designerIndex) : '1',
    parentModelIndex: parentIndex != null && parentIndex !== '' ? String(parentIndex) : '0',
    watch: watch !== '0'
  };
}

/** An editable list of directories: Remove per row, and a path field with Add (or Enter). */
function DirList({
  id,
  items,
  empty,
  placeholder,
  pickTitle,
  onChange
}: {
  id: string;
  items: string[];
  empty: string;
  placeholder: string;
  pickTitle: string;
  onChange: (items: string[]) => void;
}) {
  const [draft, setDraft] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  function add(value = draft) {
    const dir = value.trim();
    if (!dir || items.some((item) => dirKey(item) === dirKey(dir))) return;
    onChange([...items, dir]);
    setDraft('');
    requestAnimationFrame(() => endRef.current?.scrollIntoView({ block: 'nearest' }));
  }

  async function browse() {
    const dir = await pickFolder({ title: pickTitle, initial: draft.trim() || items[items.length - 1], confirmLabel: 'Add This Folder' });
    if (dir) add(dir);
  }

  return (
    <>
      <ul id={`${id}-list`} className="stl-home-exclude-list">
        {items.length === 0 ? (
          <li className="stl-home-exclude-empty">{empty}</li>
        ) : (
          items.map((item, index) => (
            <li key={item} className="stl-home-exclude-item">
              <span className="stl-home-exclude-path" title={item}>
                {item}
              </span>
              <button type="button" className="secondary-button stl-home-exclude-remove" onClick={() => onChange(items.filter((_, other) => other !== index))}>
                Remove
              </button>
            </li>
          ))
        )}
      </ul>
      <div className="stl-home-exclude-add-row" ref={endRef}>
        <input
          type="text"
          id={`${id}-input`}
          placeholder={placeholder}
          autoComplete="off"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              add();
            }
          }}
        />
        <button type="button" id={`${id}-browse`} className="secondary-button" onClick={browse}>
          Browse…
        </button>
        <button type="button" id={`${id}-add`} className="secondary-button" onClick={() => add()}>
          Add
        </button>
      </div>
    </>
  );
}

/**
 * Settings → Scanning → STL Home: the library directories scanned on a timer, directories to skip, and
 * reading Designer and Title from folder names. Registers window.openStlHome.
 */
export function StlHomeDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [form, setForm] = useState<Form>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [watchStatus, setWatchStatus] = useState<WatchStatus | null>(null);

  useEffect(
    () =>
      exposeGlobal('openStlHome', () => {
        callAction<WatchStatus>('get-folder-watch-status').then(setWatchStatus, () => setWatchStatus(null));
        loadForm()
          .then(setForm)
          .catch((error) => console.error('[STL Home] Could not load the settings:', error))
          .finally(() => {
            if (!dialogRef.current?.open) dialogRef.current?.showModal();
          });
      }),
    []
  );

  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((previous) => ({ ...previous, [key]: value }));

  async function save() {
    if (saving) return;
    setSaving(true);
    try {
      const values: [string, string][] = [
        ['stlHomeDirectories', JSON.stringify(form.homes)],
        ['stlHome', form.homes[0] || ''],
        ['stlHomeExcludeDirectories', JSON.stringify(form.excluded)],
        ['stlHomeUpdateFrequency', form.frequency || '60'],
        ['pathMetadataStlHomeEnabled', form.pathMetadata ? '1' : '0'],
        ['pathMetadataStlHomeDirection', form.direction],
        ['pathMetadataUseDesigner', form.useDesigner ? '1' : '0'],
        ['pathMetadataUseParentModel', form.useParentModel ? '1' : '0'],
        ['pathMetadataDesignerIndex', form.designerIndex || '1'],
        ['pathMetadataParentModelIndex', form.parentModelIndex || '0'],
        ['stlHomeWatch', form.watch ? '1' : '0']
      ];
      for (const [key, value] of values) await settings.save(key, value);
      dialogRef.current?.close();
      // Scan the directories now; the server then rescans them on its interval.
      if (form.homes.length) scanFolders(form.homes, { stlHome: true }).catch((error) => console.error('STL Home scan on save:', error));
    } catch (error) {
      await showMessage('Error', `Failed to save STL Home: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setSaving(false);
    }
  }

  const indexField = (useKey: 'useDesigner' | 'useParentModel', indexKey: 'designerIndex' | 'parentModelIndex', id: string, label: string) => (
    <div className="form-group path-metadata-col">
      <div className="form-group checkbox-container stl-home-path-metadata-checkbox-row stl-home-use-row">
        <input type="checkbox" id={`stl-home-use-${id}`} checked={form[useKey]} onChange={(event) => set(useKey, event.target.checked)} />
        <label htmlFor={`stl-home-use-${id}`}>{label} from a folder</label>
      </div>
      <label htmlFor={`stl-home-${id}-index`}>Folder level</label>
      <input type="number" id={`stl-home-${id}-index`} min="0" value={form[indexKey]} onChange={(event) => set(indexKey, event.target.value)} />
    </div>
  );

  return (
    <ModalDialog
      id="stl-home-dialog"
      title="STL Home"
      dialogRef={dialogRef}
      description={<p className="setting-description">Saving scans them right away.</p>}
      footer={
        <>
          <button type="button" id="save-stl-home-button" className="is-primary" disabled={saving} onClick={save}>
            Save
          </button>
          <button type="button" id="cancel-stl-home-button" onClick={() => dialogRef.current?.close()}>
            Cancel
          </button>
        </>
      }
    >
      <div className="form-group" id="stl-home-directories-group">
        <label htmlFor="stl-home-directories-input">Library folders</label>
        <p className="setting-description">
          The folders as the container sees them, for example <code>/mnt/models</code>. You can add several.
        </p>
        <DirList
          id="stl-home-directories"
          items={form.homes}
          empty="No folders yet."
          placeholder="Enter a folder path"
          pickTitle="Add STL Home Directory"
          onChange={(homes) => set('homes', homes)}
        />
      </div>
      <div className="form-group" id="stl-home-watch-group">
        <div className="form-group checkbox-container">
          <input type="checkbox" id="stl-home-watch" checked={form.watch} onChange={(event) => set('watch', event.target.checked)} />
          <label htmlFor="stl-home-watch">Watch them for changes</label>
        </div>
        <p className="setting-description">New files show up within seconds. On network shares it can take until the next full scan (under Advanced).</p>
        {form.watch && watchSummary(watchStatus) && (
          <p id="stl-home-watch-status" className="setting-description">
            {watchSummary(watchStatus)}
          </p>
        )}
      </div>
      <Advanced id="stl-home-advanced" hint="Scan schedule, folders to skip, Designer and Title from folder names">
        <div className="form-group" id="stl-home-update-frequency-group">
          <label htmlFor="stl-home-update-frequency">Full scan every (minutes)</label>
          <input
            type="number"
            id="stl-home-update-frequency"
            min="1"
            max="1440"
            value={form.frequency}
            onChange={(event) => set('frequency', event.target.value)}
          />
          <p className="setting-description">Catches what watching misses.</p>
        </div>
        <div className="form-group" id="stl-home-exclude-group">
          <label htmlFor="stl-home-exclude-input">Folders to skip</label>
          <p className="setting-description">
            Scans skip these and everything in them. Folders starting with a dot are always skipped. Models already in the library stay until you remove them.
          </p>
          <DirList
            id="stl-home-exclude"
            items={form.excluded}
            empty="No folders skipped."
            placeholder="Enter a folder to skip"
            pickTitle="Exclude a Directory"
            onChange={(excluded) => set('excluded', excluded)}
          />
        </div>
        <div className="form-group" id="stl-home-path-metadata-group">
          <div className="form-group checkbox-container stl-home-path-metadata-checkbox-row">
            <input
              type="checkbox"
              id="stl-home-path-metadata-enabled"
              checked={form.pathMetadata}
              onChange={(event) => set('pathMetadata', event.target.checked)}
            />
            <label htmlFor="stl-home-path-metadata-enabled">Fill in Designer and Title from folder names</label>
          </div>
          <div id="stl-home-path-metadata-options" className={`stl-home-path-metadata-options${form.pathMetadata ? '' : ' grayed'}`}>
            <div className="form-group stl-home-path-direction-row">
              <label htmlFor="stl-home-path-direction">Count folders from</label>
              <select id="stl-home-path-direction" value={form.direction} onChange={(event) => set('direction', event.target.value as Form['direction'])}>
                <option value="fromModel">The model up</option>
                <option value="fromRoot">The library folder down</option>
              </select>
            </div>
            <p className="setting-description stl-home-path-intro">Only empty fields are filled in.</p>
            <p className="setting-description stl-home-path-direction-desc">
              {form.direction === 'fromRoot'
                ? 'Level 0 is the library folder, 1 the first folder in it, 2 the next.'
                : 'Level 0 is the folder the model is in, 1 the folder above it, 2 the next.'}
            </p>
            <p className="setting-description stl-home-path-example">
              <span className="path-example">Example: /models/Jane/Dragon/dragon.3mf</span>. Jane is level 1, Dragon is level{' '}
              {form.direction === 'fromRoot' ? 2 : 0}.
            </p>
            <div className="path-metadata-indices">
              {indexField('useDesigner', 'designerIndex', 'designer', 'Designer')}
              {indexField('useParentModel', 'parentModelIndex', 'parent-model', 'Title')}
            </div>
          </div>
        </div>
      </Advanced>
    </ModalDialog>
  );
}
