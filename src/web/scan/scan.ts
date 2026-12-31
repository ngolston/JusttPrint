/**
 * Scanning: Scan Directory (a folder the user types), Scan STL Home, and the scan after saving
 * the STL Home settings. The server indexes the files; this page shows the progress, then hands
 * models without thumbnails to the server's thumbnail job and offers to show the new models.
 * The server also scans STL Home by itself (at startup and on its interval); pages refresh when
 * it says so ('refresh-grid').
 */
import { useSyncExternalStore } from 'react';
import { callAction, settings } from '../api';
import { runSearch } from '../filters/search';
import { filterActions } from '../filters/store';
import { onServerEvent, showMessage } from '../page';
import { pickFolder } from '../components/FolderPicker';
import { invalidateThumbnail } from '../thumbnails/cache';
import { startThumbnailJob } from '../thumbnails/jobs';
import { stlHomeDirectories } from './stlHome';
import { navigate } from '../shell/routes';

export interface ScanProgress {
  /** "Checking files: 120", then "Saving models: 40 / 120". */
  text: string;
  /** 0–100, or null while the total is unknown. */
  percent: number | null;
}

let progress: ScanProgress | null = null;
const listeners = new Set<() => void>();
function setProgress(next: ScanProgress | null) {
  progress = next;
  listeners.forEach((listener) => listener());
}

/** How the last scan from this page ended: how many models are new, since when, how many folders failed. */
export interface ScanResult {
  found: number;
  /** When the scan started, to show the new models (added since then). */
  since: string;
  failed: number;
  /** Changes with every scan, so the same numbers twice still show. */
  id: number;
}

let result: ScanResult | null = null;
let resultId = 0;
function setResult(next: ScanResult | null) {
  result = next;
  listeners.forEach((listener) => listener());
}

/** The last scan's result until it is dismissed (scan/ScanToast.tsx), or null. */
export function useScanResult(): ScanResult | null {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => result
  );
}

export const dismissScanResult = () => setResult(null);

/** Show the models a scan added (the toast's Show Them). */
export function showNewModels(since: string) {
  filterActions.showAddedSince(since);
  navigate('models');
}

/** The running scan's progress, or null when none runs. */
export function useScanProgress(): ScanProgress | null {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => progress
  );
}

/** Reload what depends on the library's contents: pickers, the folder tree, the grid. */
async function refreshLibraryViews() {
  window.libraryFilters?.reloadOptions();
  window.detailsFields?.reloadOptions();
  window.multiEdit?.reloadOptions();
  window.bundleDetails?.reloadOptions();
  window.folderTree?.refresh().catch(() => {});
  await runSearch({ force: true, preserveScroll: true });
}

const SKIPPED_NOTICE_SETTING = 'hideSkippedFileSizeNotice';

async function skippedNotice(count: number) {
  if (count <= 0 || (await settings.get<string | null>(SKIPPED_NOTICE_SETTING).catch(() => null)) === '1') return;
  const message =
    count === 1
      ? '1 file was skipped because it is larger than the max file size. You can set the max file size under Settings → Scanning → File Size.'
      : `${count} files were skipped because they are larger than the max file size. You can set the max file size under Settings → Scanning → File Size.`;
  if ((await showMessage('Files Skipped', message, ['Okay', 'Never show again'])) === 'Never show again') {
    await settings.save(SKIPPED_NOTICE_SETTING, '1');
  }
}

interface ScanAnswer {
  newFilesCount?: number;
  skippedDueToSize?: number;
}

/** Scan folders (one after another) with progress in the sidebar. */
export async function scanFolders(dirs: string[], options: { stlHome?: boolean } = {}) {
  if (progress || !dirs.length) return;
  const started = new Date().toISOString();
  let checked = 0;
  setResult(null);
  setProgress({ text: 'Gathering files...', percent: null });
  const offs = [
    // Scan events can arrive out of order: keep the count from going backwards.
    onServerEvent('scan-progress', (p: { processed?: number }) => {
      checked = Math.max(checked, Number(p?.processed) || 0);
      setProgress({ text: `Checking files: ${checked}`, percent: null });
    }),
    onServerEvent('db-progress', (p: { processed?: number; total?: number }) => {
      const total = Number(p?.total) || 0;
      setProgress({ text: `Saving models: ${p?.processed || 0} / ${total}`, percent: total ? ((Number(p?.processed) || 0) / total) * 100 : null });
    })
  ];
  let found = 0;
  let skipped = 0;
  const failures: string[] = [];
  try {
    // Every folder's files first, then the models whose files are gone (src/server/relink-moved.js):
    // a model moved between these folders keeps its details whichever folder comes first.
    const scanOptions = options.stlHome ? { isStlHomeScan: true } : {};
    for (const dir of dirs) {
      try {
        const result = await callAction<ScanAnswer | null>('scan-directory', dir, { ...scanOptions, removeMissing: false });
        found += Number(result?.newFilesCount) || 0;
        skipped += Number(result?.skippedDueToSize) || 0;
      } catch (error) {
        console.error('Error scanning', dir, error);
        failures.push(`${dir}: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
    // Also for a folder that could not be scanned because it is gone: its models were relinked above or are gone.
    for (const dir of dirs)
      await callAction('remove-missing-models', dir, scanOptions).catch((error) => console.error('Error dropping missing models', dir, error));
  } finally {
    offs.forEach((off) => off());
    setProgress(null);
  }

  // The server renders thumbnails for whatever still lacks one (the grid renders visible cards
  // itself if the server's worker is not available).
  const missing = await callAction<unknown[]>('get-models-without-thumbnails').catch(() => []);
  if (missing.length) startThumbnailJob('missing', { background: true, quiet: true });

  if (failures.length) await showMessage('Scan Error', `Some folders could not be scanned:\n\n${failures.join('\n')}`);
  // The scan notice (scan/ScanToast.tsx) says how it went, with Show Them for new models.
  setResult({ found, since: started, failed: failures.length, id: ++resultId });
  invalidateThumbnail();
  await refreshLibraryViews();
  await skippedNotice(skipped);
}

/** Scan Directory: choose a folder on the server (starting from the first STL Home). */
export async function scanDirectory() {
  if (progress) return;
  const homes = await stlHomeDirectories();
  const dir = (await pickFolder({ title: 'Scan Directory', initial: homes[0], confirmLabel: 'Scan This Folder' }))?.trim();
  if (!dir) return;
  await callAction('save-directory', dir).catch(() => {});
  filterActions.clearAll();
  await scanFolders([dir]);
}

/** Scan STL Home: every STL Home directory. */
export async function scanStlHome() {
  if (progress) return;
  const homes = await stlHomeDirectories();
  if (!homes.length) return void showMessage('STL Home', 'Set STL Home directories in Settings first (Settings → Scanning → STL Home).');
  await callAction('save-directory', homes[0]).catch(() => {});
  filterActions.clearAll();
  await scanFolders(homes, { stlHome: true });
}

if (typeof window !== 'undefined') {
  // The server scanned STL Home or finished a thumbnail job.
  onServerEvent('refresh-grid', () => {
    if (progress) return;
    invalidateThumbnail();
    refreshLibraryViews().catch((error) => console.error('Error refreshing after a server update:', error));
  });
  // Plates' filament read, or spools changed in another browser: the cards' Ready to print badges.
  onServerEvent('filament-check-changed', () => {
    if (progress) return;
    refreshLibraryViews().catch((error) => console.error('Error refreshing after a filament change:', error));
  });
}
