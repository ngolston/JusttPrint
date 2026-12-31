/**
 * Calls to the server's HTTP API: POST /api/actions/<name> with { args } (src/server/api.js);
 * reads made at once go together through POST /api/batch.
 * Each action the React screens use gets a typed function below.
 */

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * The page's WebSocket id goes with each call, so the server can ask this page (in-page
 * dialogs, Puter AI) and send it progress events (src/server/api.js, CLIENT_HEADER).
 */
function clientHeaders(): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const clientId = window.electron?.getClientId?.();
  if (clientId) headers['X-JusttPrint-Client'] = clientId;
  return headers;
}

/**
 * Lists and settings many parts of a page ask for at once (the filters, the details, the shell):
 * the same request, sent again within a moment, gets the same answer instead of another trip to
 * the backend (9.6). Any change made from this page, and any message from the backend, forgets them.
 */
const SHARED_READS = new Set([
  'get-categories',
  'get-designers',
  'get-titles',
  'get-licenses',
  'get-all-tags',
  'get-setting',
  'get-additional-file-types-catalog',
  'get-filter-facets',
  'get-library-counts',
  'get-collections'
]);
const SHARED_MS = 1500;
/** Answers kept for SHARED_READS, and any read while it is on its way (asked again, it waits for the same answer). */
const shared = new Map<string, { at: number; answer: Promise<unknown>; pending: boolean }>();

/** Forget the shared answers (something changed). */
export function forgetSharedReads() {
  shared.clear();
}

/** Reads (get-…, getThumbnail), which can travel together in a batch. */
const batchable = (name: string) => /^get/.test(name) && !changesData(name);

export async function callAction<T>(name: string, ...args: unknown[]): Promise<T> {
  if (!batchable(name)) {
    // The reads asked for before go first, so a change never overtakes them.
    flushReads();
    if (changesData(name)) shared.clear();
    return sendAction<T>(name, args);
  }
  const key = `${name} ${JSON.stringify(args)}`;
  const now = Date.now();
  const known = shared.get(key);
  // Each caller gets its own copy: one sorting or changing its list must not change another's.
  const copy = (answer: Promise<unknown>) => answer.then((value) => (value && typeof value === 'object' ? structuredClone(value) : value)) as Promise<T>;
  if (known && (known.pending || (SHARED_READS.has(name) && now - known.at < SHARED_MS))) return copy(known.answer);
  const answer = queueRead<T>(name, args);
  const entry = { at: now, answer: answer as Promise<unknown>, pending: true };
  shared.set(key, entry);
  answer.then(
    () => {
      entry.pending = false;
      // Only SHARED_READS are kept after they arrive.
      if (!SHARED_READS.has(name) && shared.get(key) === entry) shared.delete(key);
    },
    () => {
      // A failed read is not kept.
      if (shared.get(key) === entry) shared.delete(key);
    }
  );
  return copy(answer);
}

// ---- Batches: the reads a page makes at once, in one request -----------------------------------

/**
 * Reads asked for in the same moment (one task of the page: all of Home's widgets as they mount,
 * a page of thumbnails) go to the backend together (POST /api/batch, src/server/api.js), each
 * answered as soon as it is done. They leave as soon as that task ends; only pictures wait a few
 * milliseconds for the cards drawn after them. Behind a reverse proxy or a tunnel every request costs a round trip, so Home's widgets
 * and their pictures load in a few requests instead of a hundred.
 */
const BATCH_MAX = 50;
let flushQueued = false;
/** Pictures wait a moment for the cards drawn just after them (nothing depends on their order). */
const PICTURE_WAIT_MS = 10;
let pictureTimer: ReturnType<typeof setTimeout> | null = null;
interface QueuedRead {
  name: string;
  args: unknown[];
  resolve: (value: unknown) => void;
  reject: (error: unknown) => void;
}
let queued: QueuedRead[] = [];

function queueRead<T>(name: string, args: unknown[]): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    queued.push({ name, args, resolve: resolve as (value: unknown) => void, reject });
    if (queued.length >= BATCH_MAX) flushReads();
    else if (name === 'getThumbnail') {
      if (!flushQueued && !pictureTimer) pictureTimer = setTimeout(flushReads, PICTURE_WAIT_MS);
    } else if (!flushQueued) {
      flushQueued = true;
      queueMicrotask(flushReads);
    }
  });
}

function flushReads() {
  flushQueued = false;
  if (pictureTimer) clearTimeout(pictureTimer);
  pictureTimer = null;
  const calls = queued;
  queued = [];
  if (calls.length === 1) sendAction(calls[0].name, calls[0].args).then(calls[0].resolve, calls[0].reject);
  else if (calls.length > 1) void sendBatch(calls);
}

async function sendBatch(calls: QueuedRead[]) {
  let response: Response;
  try {
    response = await fetch('/api/batch', {
      method: 'POST',
      credentials: 'same-origin',
      headers: clientHeaders(),
      body: JSON.stringify({ calls: calls.map(({ name, args }) => ({ name, args })) })
    });
  } catch (error) {
    // Cut off by the page going away: never settle, so no caller logs it.
    if (!leaving) calls.forEach((call) => call.reject(error));
    return;
  }
  if (response.status === 401) {
    window.location.href = `/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`;
  }
  if (!response.ok || !response.body) {
    // A backend without batches: each call on its own.
    if (response.status === 404) {
      calls.forEach((call) => sendAction(call.name, call.args).then(call.resolve, call.reject));
      return;
    }
    const failed = new ApiError(`HTTP ${response.status}`, response.status);
    calls.forEach((call) => call.reject(failed));
    return;
  }
  const settled = new Set<number>();
  const answer = (line: string) => {
    let data: { i?: number; result?: unknown; error?: string; status?: number };
    try {
      data = JSON.parse(line);
    } catch {
      return;
    }
    const at = Number(data.i);
    const call = calls[at];
    if (!call || settled.has(at)) return;
    settled.add(at);
    if (data.error !== undefined) call.reject(new ApiError(data.error, data.status ?? 500));
    else call.resolve(data.result);
  };
  // One line per call, as each is done (empty lines keep the connection alive).
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = '';
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += value;
      let end: number;
      while ((end = buffer.indexOf('\n')) >= 0) {
        const line = buffer.slice(0, end);
        buffer = buffer.slice(end + 1);
        if (line.trim()) answer(line);
      }
    }
    if (buffer.trim()) answer(buffer);
  } catch (error) {
    if (leaving) return;
    calls.forEach((call, at) => {
      if (!settled.has(at)) call.reject(error);
    });
    return;
  }
  const missing = new ApiError('No answer from the JusttPrint backend', 502);
  calls.forEach((call, at) => {
    if (!settled.has(at)) call.reject(missing);
  });
}

/**
 * Set while the page is going away (a reload, such as after saving the units, or leaving): a
 * request the browser then cuts off is not an error anyone should see.
 */
let leaving = false;
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  window.addEventListener('beforeunload', () => {
    leaving = true;
    // Still here a moment later (the leaving was called off): requests count again.
    setTimeout(() => {
      leaving = false;
    }, 5000);
  });
  window.addEventListener('pageshow', () => {
    leaving = false;
  });
}

async function sendAction<T>(name: string, args: unknown[]): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api/actions/${encodeURIComponent(name)}`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: clientHeaders(),
      body: JSON.stringify({ args })
    });
  } catch (error) {
    // Cut off by the page going away: never settle, so no caller logs it.
    if (leaving) return new Promise<T>(() => {});
    throw error;
  }
  if (response.status === 401) {
    window.location.href = `/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`;
  }
  // Long calls start with keep-alive spaces; JSON.parse skips them.
  const text = await response.text();
  let data: { result?: T; error?: string };
  try {
    data = text.trim() ? JSON.parse(text) : {};
  } catch {
    throw new ApiError(`Unexpected response from the JusttPrint backend (HTTP ${response.status})`, response.status);
  }
  if (!response.ok || data.error !== undefined) {
    throw new ApiError(data.error || `HTTP ${response.status}`, response.status);
  }
  if (typeof window !== 'undefined' && changesData(name)) {
    shared.clear();
    window.dispatchEvent(new Event(LIBRARY_CHANGED));
  }
  return data.result as T;
}

/** Fired on window after an action that may have changed library data (the shell refreshes its counts). */
export const LIBRARY_CHANGED = 'jp:library-changed';

/**
 * True for actions that may change library data: everything except reads and checks, and the
 * frequent ones that only touch previews, thumbnails, menus or progress.
 */
export function changesData(name: string): boolean {
  if (/^(get|read|list|is|has|check|fetch|test|benchmark|open|download|preview|search|find|count|load|export|compute|resolve)[-A-Z]/.test(name)) return false;
  return !/thumbnail|^(parse|cancel|show|calculate|report|extract)-|^delete-temp-file$/.test(name);
}

export interface ServerAccessInfo {
  apiToken: string;
  passwordFromEnv: boolean;
  /** The admin account whose password JUSTTPRINT_PASSWORD sets, if any. */
  envUsername: string | null;
  minPasswordLength: number;
}

export const serverAccess = {
  info: () => callAction<ServerAccessInfo>('get-server-access-info'),
  /** Change the logged-in user's own password (logs them out everywhere). */
  setPassword: (currentPassword: string, newPassword: string) => callAction<unknown>('set-server-password', currentPassword, newPassword),
  regenerateToken: () => callAction<{ apiToken: string }>('regenerate-server-api-token')
};

export type UserRole = 'viewer' | 'editor' | 'admin';

export interface UserAccount {
  id: number;
  username: string;
  role: UserRole;
  /** May delete files from disk: admins always, editors when an admin allows it. */
  canDeleteFiles?: boolean;
  createdAt: string | null;
  lastLoginAt: string | null;
  /** The JUSTTPRINT_PASSWORD account: stays an admin, password set by the variable. */
  fromEnv: boolean;
  /** Two-factor sign-in is on (10.2). */
  twoFactor?: boolean;
}

/** Settings → Users & Access → Users (admins). */
export const users = {
  list: () => callAction<{ users: UserAccount[]; minPasswordLength: number; requireTwoFactor?: boolean }>('list-users'),
  /** Admins: turn someone's two-factor sign-in off (a lost phone); they are signed out. */
  resetTwoFactor: (id: number) => callAction<UserAccount>('reset-two-factor', id),
  setRequireTwoFactor: (on: boolean) => callAction<{ required: boolean; signedOut: string[] }>('set-require-two-factor', on),
  create: (details: { username: string; password: string; role: UserRole; canDeleteFiles?: boolean }) => callAction<UserAccount>('create-user', details),
  update: (id: number, changes: { role?: UserRole; password?: string; canDeleteFiles?: boolean }) => callAction<UserAccount>('update-user', id, changes),
  remove: (id: number) => callAction<unknown>('delete-user', id)
};

export interface UploadInfo {
  /** Lower-case extensions with the dot (".stl"). */
  extensions: string[];
  maxBytes: number;
  /** Size of the pieces to send (src/server/uploads.js). */
  chunkBytes: number;
  /** Scans skip larger files (Settings → Scanning → File Size): they are uploaded but not added. */
  scanMaxBytes: number;
  /** Pictures, videos and documents a model folder takes, by kind (src/server/model-folders.js). */
  mediaExtensions?: Partial<Record<MediaKind, string[]>>;
}

/** The kinds of media a model folder keeps, each in its own subfolder (image/, video/, document/, other/: any other file). */
export type MediaKind = 'image' | 'video' | 'document' | 'other';

export interface UploadResult {
  fileName: string;
  filePath: string;
  size: number;
}

/** An upload in pieces on the server (src/server/upload-sessions.js). */
interface UploadSession {
  id: string;
  size: number;
  received: number;
  fileName: string;
  folder: string;
}

/** An upload error; `received` is where the server's copy stands, when it said. */
export class UploadError extends ApiError {
  constructor(
    message: string,
    status: number,
    readonly received?: number
  ) {
    super(message, status);
    this.name = 'UploadError';
  }
}

async function uploadRequest<T>(url: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(url, { credentials: 'same-origin', ...init });
  if (response.status === 401) window.location.href = '/login';
  const data = (await response.json().catch(() => ({}))) as T & { error?: string; received?: number };
  if (!response.ok || data.error) throw new UploadError(data.error || `HTTP ${response.status}`, response.status, data.received);
  return data;
}

const sessionUrl = (id: string) => `/api/upload/sessions/${encodeURIComponent(id)}`;

/** Send one piece; progress in bytes of this piece. */
function sendPiece(id: string, offset: number, piece: Blob, onProgress: (loaded: number) => void, signal?: AbortSignal): Promise<{ received: number }> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open('PUT', `${sessionUrl(id)}?offset=${offset}`);
    request.withCredentials = true;
    request.setRequestHeader('Content-Type', 'application/octet-stream');
    request.upload.onprogress = (event) => onProgress(event.loaded);
    request.onload = () => {
      let data: { error?: string; received?: number } = {};
      try {
        data = JSON.parse(request.responseText || '{}');
      } catch {
        /* not JSON (a proxy's error page) */
      }
      if (request.status === 401) window.location.href = '/login';
      if (request.status >= 200 && request.status < 300 && !data.error) resolve({ received: Number(data.received) });
      else reject(new UploadError(data.error || `HTTP ${request.status}`, request.status, data.received));
    };
    request.onerror = () => reject(new UploadError('The connection to the JusttPrint backend was lost', 0));
    request.onabort = () => reject(new UploadError('Cancelled', 0));
    const abort = () => request.abort();
    signal?.addEventListener('abort', abort, { once: true });
    request.onloadend = () => signal?.removeEventListener('abort', abort);
    request.send(piece);
  });
}

/** Pauses before each retry of a piece that failed (about 2 minutes in all). */
export const RETRY_DELAYS_MS = [1000, 2000, 4000, 8000, 15000, 30000, 30000, 30000];

/** Errors that sending again cannot fix (bad file, no permission, too large, disk full, upload gone). */
const isPermanent = (status: number) => [400, 403, 404, 413, 507].includes(status);

const wait = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(new UploadError('Cancelled', 0));
      },
      { once: true }
    );
  });

export interface UploadOptions {
  chunkBytes: number;
  signal?: AbortSignal;
  /** The session of an earlier attempt at this file: continue it when the server still has it. */
  resumeId?: string | null;
  /** Called with the session id once the server has one (to resume after a reload). */
  onSession?: (id: string, received: number) => void;
  /** Fraction of the file the server has, as pieces go out. */
  onProgress?: (fraction: number) => void;
  /** A piece failed; retrying after `delayMs`. */
  onRetry?: (attempt: number, delayMs: number) => void;
}

/**
 * Upload a file into a library folder in pieces, retrying a piece that fails and continuing
 * where the server's copy stands. Resolves when the file has its name in the folder.
 */
export async function uploadFile(file: File, folder: string, options: UploadOptions): Promise<UploadResult> {
  const { chunkBytes, signal, resumeId, onSession, onProgress, onRetry } = options;
  let session: UploadSession | null = null;
  if (resumeId) {
    session = await uploadRequest<UploadSession>(sessionUrl(resumeId)).catch(() => null);
    if (session && (session.size !== file.size || session.folder !== folder || session.fileName !== file.name)) session = null;
  }
  if (!session) {
    session = await uploadRequest<UploadSession>('/api/upload/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ folder, name: file.name, size: file.size })
    });
  }
  const { id } = session;
  let received = session.received;
  onSession?.(id, received);
  const piece = Math.max(256, chunkBytes || 16 * 1024 * 1024);
  let attempt = 0;
  while (received < file.size) {
    const end = Math.min(file.size, received + piece);
    const at = received;
    try {
      received = (await sendPiece(id, at, file.slice(at, end), (loaded) => onProgress?.((at + loaded) / Math.max(1, file.size)), signal)).received;
      attempt = 0;
      onProgress?.(received / Math.max(1, file.size));
    } catch (error) {
      if (signal?.aborted) throw error;
      const status = error instanceof ApiError ? error.status : 0;
      if (status === 409 && error instanceof UploadError && error.received !== undefined) {
        received = error.received;
        continue;
      }
      if (isPermanent(status)) throw error;
      if (attempt >= RETRY_DELAYS_MS.length) {
        throw new UploadError(
          `The connection was lost. Upload again to continue from ${Math.round((received / Math.max(1, file.size)) * 100)}%.`,
          status,
          received
        );
      }
      const delay = RETRY_DELAYS_MS[attempt++];
      onRetry?.(attempt, delay);
      await wait(delay, signal);
      // The piece may have arrived even though its answer did not.
      try {
        received = (await uploadRequest<UploadSession>(sessionUrl(id))).received;
      } catch (statusError) {
        if (statusError instanceof ApiError && statusError.status === 404) throw statusError;
      }
    }
  }
  return uploadRequest<UploadResult>(`${sessionUrl(id)}/finish`, { method: 'POST' });
}

/** Give up an upload: the server deletes what it has. */
export function cancelUpload(id: string): Promise<unknown> {
  return uploadRequest(sessionUrl(id), { method: 'DELETE' }).catch(() => null);
}

export const uploads = {
  info: () => callAction<UploadInfo>('get-upload-info'),
  /** Scan the folder after a batch so the new models show up. */
  /** `partOf`: the model whose page the files were uploaded on; its model files become its parts. */
  finish: (folder: string, filePaths: string[], partOf?: string) =>
    callAction<{
      newModels: number;
      inLibrary: number;
      media?: number;
      notAdded?: { name: string; reason: string }[];
      /** Model files that became parts of `partOf`. */
      parts?: number;
    }>('add-uploaded-files', folder, filePaths, ...(partOf ? [partOf] : []))
};

export interface PrintStatistics {
  /** 0 for all time. */
  months: number;
  from: string;
  to: string;
  firstPrintMonth: string | null;
  /** `seconds`: print time logged in the period (failed prints too); `timedPrints`: prints with a time. */
  totals: { printed: number; failed: number; cancelled: number; successRate: number | null; seconds: number; timedPrints: number };
  byMonth: { month: string; printed: number; failed: number; cancelled: number; added: number; hours: number }[];
  designers: { name: string; printed: number; models: number }[];
  models: { id: number; fileName: string; filePath: string; printed: number }[];
  printers: { id: number | null; name: string; printed: number; failed: number; successRate: number | null; seconds: number }[];
  /** Filament taken off spools by logged prints, and its cost at each spool's price. */
  filament: FilamentUse;
  /** The library's currency (ISO 4217). */
  currency: string;
  /** The print calendar: the last 53 weeks by day (UTC), whatever the period. */
  calendar: { day: string; printed: number; failed: number }[];
}

export interface FilamentUse {
  grams: number;
  cost: number;
  /** Grams from spools with a price (the cost covers only these). */
  pricedGrams: number;
  byMonth: { month: string; grams: number; cost: number }[];
  models: { id: number; name: string; filePath: string; grams: number; cost: number }[];
  printers: { id: number | null; name: string; grams: number; cost: number }[];
  materials: { material: string; grams: number }[];
  /** The last 30 days and 12 weeks whatever the period, and cost per kg (docs/plan-10.1.md, Phase 7). */
  recent: {
    daily: { day: string; grams: number }[];
    /** Up to three materials keep their own column color; `other` holds the rest. */
    weekly: { materials: string[]; rows: ({ week: string; other: number } & Record<string, number | string>)[] };
    costPerKg: { material: string; perKg: number; spools: number }[];
  };
}

/** Each account's sign-in security (src/server/server-auth.js; docs/plan-10.1.md, Phase 12). */
export interface MySession {
  id: string;
  current: boolean;
  createdAt: string;
  lastSeenAt: string;
  userAgent: string | null;
  ip: string | null;
}
export interface MyApiKey {
  id: number;
  name: string;
  role: UserRole;
  /** The key's first characters, to tell keys apart. */
  prefix: string;
  createdAt: string;
  lastUsedAt: string | null;
}
export const signInSecurity = {
  twoFactor: () => callAction<{ enabled: boolean; recoveryCodesLeft: number; required: boolean }>('get-two-factor'),
  startTwoFactor: () => callAction<{ secret: string; otpauthUrl: string; qrSvg: string }>('start-two-factor'),
  enableTwoFactor: (code: string) => callAction<{ recoveryCodes: string[] }>('enable-two-factor', code),
  disableTwoFactor: (password: string) => callAction<{ enabled: boolean }>('disable-two-factor', password),
  newRecoveryCodes: (password: string) => callAction<{ recoveryCodes: string[] }>('new-recovery-codes', password),
  sessions: () => callAction<MySession[]>('list-my-sessions'),
  endSession: (id: string) => callAction<{ ended: boolean }>('end-my-session', id),
  endOtherSessions: () => callAction<{ ended: number }>('end-other-sessions'),
  apiKeys: () => callAction<MyApiKey[]>('list-my-api-keys'),
  createApiKey: (input: { name: string; role: UserRole }) => callAction<{ key: MyApiKey; token: string }>('create-my-api-key', input),
  deleteApiKey: (id: number) => callAction<{ deleted: boolean }>('delete-my-api-key', id)
};

/** Home Assistant: one sensor per spool (src/server/home-assistant.js; docs/plan-10.1.md, Phase 11). */
export interface HomeAssistantStatus {
  url: string;
  enabled: boolean;
  tokenSet: boolean;
  lastPush: { at: string; pushed: number; removed: number; errors: number; message: string | null } | null;
}
export const homeAssistant = {
  get: () => callAction<HomeAssistantStatus>('get-home-assistant'),
  /** `token`: a new one, '' to remove it, left out to keep it. */
  save: (input: { url?: string; enabled?: boolean; token?: string }) => callAction<HomeAssistantStatus>('save-home-assistant', input),
  test: () => callAction<{ ok: boolean; message: string }>('test-home-assistant'),
  push: () => callAction<NonNullable<HomeAssistantStatus['lastPush']> & { skipped?: boolean }>('push-home-assistant')
};

/** Each person's alerts (src/server/personal-alerts.js; docs/plan-10.1.md, Phase 9). */
export type AlertChannel = 'bell' | 'email' | 'discord';
export interface AlertPrefs {
  email: string | null;
  /** A Discord webhook is set (it is never sent back). */
  discordSet: boolean;
  kinds: Record<string, Record<AlertChannel, boolean>>;
  quietHours: { from: string; to: string } | null;
  weeklyDigest: boolean;
  /** get-alert-prefs only: each kind's name. */
  kinds_meta?: Record<string, string>;
}
export const myAlerts = {
  get: () => callAction<AlertPrefs>('get-alert-prefs'),
  /** `discordWebhook`: a new one, '' to remove it, left out to keep it. */
  save: (prefs: Omit<AlertPrefs, 'discordSet' | 'kinds_meta'> & { discordWebhook?: string }) => callAction<AlertPrefs>('save-alert-prefs', prefs),
  test: () => callAction<{ sent: string[] }>('send-test-alert')
};

/** What importing a CSV of spools would do (src/core/spool-transfer.js). */
export interface SpoolCsvPreview {
  headers: string[];
  /** Each column's field, or null for none. */
  mapping: (string | null)[];
  fields: Record<string, string>;
  rows: number;
  already: number;
  problems: { line: number; error: string }[];
  problemCount: number;
  sample: (SpoolInput & { location: string | null })[];
}

/** What a print costs (src/server/print-cost.js; docs/plan-10.1.md, Phase 8). */
export interface PrintCost {
  currency: string;
  quantity: number;
  /** The filament the model needs is known. */
  known: boolean;
  lines: {
    label: string;
    color: string | null;
    spool: string | null;
    grams: number | null;
    perKg: number | null;
    cost: number | null;
    basis: 'spool' | 'material' | 'none';
  }[];
  grams: number;
  filamentCost: number;
  /** Colors with no price to go on. */
  unpriced: number;
  seconds: number | null;
  watts: number | null;
  pricePerKWh: number | null;
  kwh: number | null;
  electricityCost: number | null;
  total: number;
}

export const printCost = {
  estimate: (input: {
    filePath: string;
    plates?: number[] | null;
    printerId?: number | null;
    quantity?: number;
    hours?: number | null;
    watts?: number | null;
  }) => callAction<PrintCost>('get-print-cost', input)
};

/** When a spool runs out at the rate prints used it over the last 30 days (filament-forecast.js). */
export interface SpoolForecast {
  perDay: number;
  daysLeft: number;
  /** "2026-11-12" */
  runsOut: string;
}

export const statistics = {
  get: (months: number) => callAction<PrintStatistics>('get-print-statistics', { months })
};

export interface Tag {
  id: number;
  name: string;
  model_count: number;
}

export const tags = {
  list: () => callAction<Tag[]>('get-all-tags'),
  create: (name: string) => callAction<{ id: number; name: string }>('save-tag', name),
  /** Renaming onto an existing name merges the two tags (`undo` says how to split them again). */
  rename: (id: number, newName: string) =>
    callAction<{ success: boolean; id: number; name: string; merged: boolean; undo?: TagRestore }>('rename-tag', id, newName),
  remove: (id: number) => callAction<{ success: boolean; name: string | null; modelIds: number[] }>('delete-tag', id),
  /** Undo of a delete or merge: the tag comes back on its models. */
  restore: (request: TagRestore) => callAction<{ id: number; name: string; linked: number }>('restore-tag', request)
};

/** A Category, or a Subcategory (parent_id is its Category's id) (src/core/categories.js). */
export interface Category {
  id: number;
  name: string;
  parent_id: number | null;
  /** Words that point to it in folder names, tags and model names (Categorize Library). */
  keywords: string[];
  model_count: number;
}

/** Categorize Library (src/server/category-scan.js). */
export interface CategoryScan {
  id: number;
  running: boolean;
  stopping: boolean;
  phase: 'free' | 'ai' | 'move' | 'done';
  useAi: boolean;
  total: number;
  processed: number;
  /** Models placed, by where their place came from (site, folder, tag, name, ai). */
  placed: Record<string, number>;
  /** Every model looked at again (not the ones a person placed). */
  again: boolean;
  left: number;
  aiTotal: number;
  aiDone: number;
  noPicture: number;
  error: string | null;
  /** What the AI placed (to check them; the first 500). */
  aiPlaced: { filePath: string; fileName: string; category: string; subcategory: string }[];
  /** Organize's model folders moved into the folders of their places, and those that could not be. */
  moved?: number;
  moveFailed?: { name: string; error: string }[];
}

export const categories = {
  list: () => callAction<{ categories: Category[]; uncategorized: number }>('get-categories'),
  update: (id: number, changes: { keywords?: string }) => callAction<{ id: number; name: string }>('update-category', id, changes),
  /** `source`: who placed it ('manual' unless Undo puts back a place the site or the AI gave). */
  setForModel: (filePath: string, names: string[], source?: string | null) =>
    source ? callAction<string[]>('set-model-categories', filePath, names, source) : callAction<string[]>('set-model-categories', filePath, names),
  scan: () => callAction<{ job: CategoryScan | null; aiReady: boolean; aiService?: string }>('get-category-scan'),
  startScan: (useAi: boolean, again = false) => callAction<CategoryScan | { busy: true }>('start-category-scan', { useAi, again }),
  stopScan: () => callAction<{ success: boolean }>('stop-category-scan'),
  dismissScan: () => callAction<{ success: boolean }>('dismiss-category-scan')
};

/** What restore-tag puts back: the tag `name` on `modelIds`; after a merge, also splits it from `intoId`. */
export interface TagRestore {
  name: string;
  modelIds: number[];
  intoId?: number;
  intoName?: string;
  addedModelIds?: number[];
}

export interface Part {
  id: number;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  notes: string;
  low_stock: number;
}

export interface PartInput {
  id?: number;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  notes: string;
  lowStock: number;
}

export const parts = {
  list: () => callAction<Part[]>('get-all-parts'),
  /** Creates the part, or updates it when `id` is set. */
  save: (part: PartInput) => callAction<Part>('save-part', part),
  remove: (id: number) => callAction<unknown>('delete-part', id)
};

export const settings = {
  get: <T = string | null>(key: string) => callAction<T>('get-setting', key),
  save: (key: string, value: unknown) => callAction<unknown>('save-setting', key, value)
};

export const folders = {
  /** The scanned folders as a tree (src/core/folder-tree-lib.js buildFolderForest). */
  tree: () => callAction<import('./folders/tree').FolderForest>('get-folder-tree')
};

export interface Printer {
  id: number;
  nickname: string;
  manufacturer: string | null;
  model: string | null;
  printer_type: string | null;
  firmware_type: string | null;
  is_klipper: number;
  web_url: string | null;
  notes: string | null;
  total_prints?: number;
  last_printed_at?: string | null;
  due_reminders_count?: number;
  created_at?: string;
  /** manual | octoprint | moonraker | bambu (docs/merge-10.md, Phase 5). */
  connection_type?: string | null;
  serial_number?: string | null;
  api_url?: string | null;
  /** An API key or access code is kept on the server (it is never sent to the browser). */
  has_api_secret?: boolean;
  /** Watts while printing (cost estimate). */
  power_watts?: number | null;
  /** Bambu live: log finished prints by themselves (1, the default) or not (0). */
  auto_log?: number;
  /** Hours printed: the print times of its logged prints. */
  print_hours?: number;
  status?: string | null;
  last_seen_at?: string | null;
}

/** A spool as an AMS slot or a printer's holder shows it (src/core/printer-ams.js). */
/** Whether a spool is running low, by the low-stock rules (src/core/low-stock.js): the server's one answer. */
export type SpoolStock = 'critical' | 'low' | null;

export interface LoadedSpool {
  id: number;
  name: string;
  brand_name: string | null;
  material: string | null;
  color_hex: string | null;
  initial_weight: number;
  remaining: number;
  /** Running low, by the low-stock rules. */
  stock: SpoolStock;
}

export interface PrinterLoads {
  printerId: number;
  direct: LoadedSpool | null;
  units: {
    id: number;
    unit_index: number;
    /** The printer's own number for this AMS (Bambu live status), else null. */
    live_id: number | null;
    name: string;
    humidity: number | null;
    slots: {
      id: number;
      slot_index: number;
      label: string;
      spool: LoadedSpool | null;
      /** What the printer last said is in the tray (Bambu live status). */
      printer_tray: { type: string | null; color: string | null } | null;
    }[];
  }[];
}

/** A Bambu Lab printer's live status over the LAN (src/server/bambu-live.js `summarize`). */
export interface PrinterLive {
  printerId: number;
  connected: boolean;
  /** Why it is not connected (wrong access code, could not connect…). */
  error: string | null;
  state: 'printing' | 'paused' | 'finished' | 'failed' | 'idle' | 'offline' | null;
  job: string | null;
  /** The library model the job was printed from, when one has its name. */
  model: { filePath: string; title: string } | null;
  progress: number | null;
  remainingMinutes: number | null;
  layer: number | null;
  totalLayers: number | null;
  nozzle: number | null;
  nozzleTarget: number | null;
  bed: number | null;
  bedTarget: number | null;
  /** The tray feeding the printer now: 'A1'…, 'Holder', or null. */
  feeding: string | null;
  ams: {
    id: number;
    humidity: number | null;
    humidityLevel: number | null;
    temperature: number | null;
    trays: ({ type: string | null; name: string | null; color: string | null; remain: number | null } | null)[];
  }[];
  external: { type: string | null; color: string | null } | null;
  /** The printer's errors now (bambu-hms.js): its code, the text Bambu gives it, a page about it. */
  errors: { code: string; text: string | null; url: string }[];
  /** While printing: 1 Silent, 2 Standard, 3 Sport, 4 Ludicrous. */
  speed: number | null;
  /** The chamber light, when the printer says. */
  light: 'on' | 'off' | null;
  updatedAt: string | null;
}

export interface PrinterInput {
  id: number | null;
  nickname: string;
  manufacturer: string | null;
  model: string | null;
  printerType: string | null;
  firmwareType: string | null;
  isKlipper: boolean;
  webUrl: string | null;
  notes: string | null;
  connectionType?: string;
  serialNumber?: string | null;
  apiUrl?: string | null;
  /** Given only to change it: a value sets it, '' clears it. */
  apiSecret?: string | null;
  /** Watts while printing; null clears it, left out keeps it. */
  powerWatts?: number | null;
  /** Bambu live: log finished prints by themselves. */
  autoLog?: boolean;
}

export interface PrinterReminder {
  id: number;
  printer_id: number;
  title: string;
  maintenance_type: string | null;
  due_date: string;
  interval_days: number;
  /** Every so many print hours (null: by date only), with the printer's hours now and when it is due. */
  interval_hours?: number | null;
  hours_now?: number;
  hours_due?: number;
  notes: string | null;
  status: 'pending' | 'completed' | string;
}

export interface MaintenanceLog {
  id: number;
  printer_id: number;
  maintenance_type: string;
  title: string | null;
  description: string | null;
  performed_at: string;
}

export const printers = {
  list: () => callAction<Printer[]>('get-all-printers'),
  save: (printer: PrinterInput) => callAction<Printer>('save-printer', printer),
  remove: (id: number) => callAction<unknown>('delete-printer', id),
  reminders: (printerId: number) => callAction<PrinterReminder[]>('get-printer-reminders', printerId),
  saveReminder: (reminder: {
    printerId: number;
    title: string;
    maintenanceType: string;
    dueDate: string | null;
    intervalDays: number;
    intervalHours?: number | null;
    notes: string | null;
  }) => callAction<PrinterReminder>('save-printer-reminder', reminder),
  completeReminder: (id: number, notes: string) => callAction<unknown>('complete-printer-reminder', { id, notes }),
  removeReminder: (id: number) => callAction<unknown>('delete-printer-reminder', id),
  logs: (printerId: number) => callAction<MaintenanceLog[]>('get-printer-maintenance-logs', printerId),
  saveLog: (entry: { printerId: number; maintenanceType: string; title: string; performedAt: string; description: string | null }) =>
    callAction<MaintenanceLog>('save-printer-maintenance-log', entry),
  removeLog: (id: number) => callAction<unknown>('delete-printer-maintenance-log', id),
  /** What is loaded in every printer, or one (src/core/printer-ams.js). */
  loads: (printerId: number | null = null) => callAction<PrinterLoads[]>('get-printer-loads', printerId),
  addAms: (printerId: number, options: { name?: string; slots?: number } = {}) => callAction<number>('add-ams-unit', printerId, options),
  updateAms: (unitId: number, changes: { name?: string; humidity?: number | null }) => callAction<unknown>('update-ams-unit', unitId, changes),
  removeAms: (unitId: number) => callAction<boolean>('delete-ams-unit', unitId),
  /** Load a spool into a slot or onto a printer's own holder; null empties it. */
  load: (where: { slotId?: number; printerId?: number }, spoolId: number | null) => callAction<unknown>('set-loaded-spool', where, spoolId),
  /** Bambu Lab cloud: the signed-in account's printers, added to Printers (admin). */
  importBambu: () => callAction<{ created: number; updated: number; unchanged: number; total: number }>('import-bambu-printers'),
  /** Bambu Lab live status (LAN), one entry per printer followed. */
  live: () => callAction<PrinterLive[]>('get-printer-live'),
  /** Pause, resume, stop, speed (1–4) or light ('on' / 'off'), src/server/bambu-control.js. */
  control: (printerId: number, action: 'pause' | 'resume' | 'stop' | 'speed' | 'light', value?: number | string) =>
    callAction<{ ok: boolean }>('control-printer', printerId, action, value ?? null)
};

/** A place spools are kept (src/core/storage-locations.js). */
export interface StorageLocation {
  id: number;
  name: string;
  description: string | null;
  is_dry_box: number;
  spool_count?: number;
}

/** A kind of filament (src/core/filament-profiles.js). */
export interface FilamentProfile {
  id: number;
  brand_id: number | null;
  brand_name: string | null;
  name: string;
  material: string;
  color_name: string | null;
  color_hex: string | null;
  diameter: number;
  density: number | null;
  print_temp_min: number | null;
  print_temp_max: number | null;
  bed_temp_min: number | null;
  bed_temp_max: number | null;
  drying_temp: number | null;
  drying_hours: number | null;
  max_print_speed?: number | null;
  /** The slicer's flow ratio, and HueForge's transmission distance (for QR labels). */
  flow_ratio?: number | null;
  td?: number | null;
  product_url: string | null;
  photo_url?: string | null;
  /** An uploaded photo (/api/photo/…), else the link in photo_url, else null. */
  photo?: string | null;
  notes?: string | null;
  source: 'manual' | 'catalog' | 'spoolman';
  spool_count?: number;
}

/** A filament profile as the Filaments dialog saves it (brand by name or id). */
export type FilamentProfileInput = Partial<Omit<FilamentProfile, 'id' | 'spool_count' | 'source'>> & { id?: number; material: string };

export interface FilamentBrand {
  id: number;
  name: string;
  website?: string | null;
  profile_count: number;
  spool_count: number;
}

export interface DryingSession {
  id: number;
  spool_id: number;
  drying_temp: number | null;
  target_hours: number | null;
  started_at: string;
  finished_at: string | null;
  humidity_before: number | null;
  humidity_after: number | null;
  notes: string | null;
  /** get-drying-sessions only: the spool it is drying. */
  spool_name?: string | null;
  profile_name?: string | null;
  material?: string | null;
  color_hex?: string | null;
}

export type SpoolStatus = 'active' | 'storage' | 'archived';

/** A spool as get-spools returns it (src/core/spools.js). Weights in grams. */
export interface Spool {
  id: number;
  profile_id: number | null;
  brand_id: number | null;
  location_id: number | null;
  name: string | null;
  display_name: string;
  /** An uploaded photo (/api/photo/…), else a link, else null (docs/plan-10.1.md, Phase 2). */
  photo?: string | null;
  /** When it runs out at its recent rate; null when not used lately (Phase 7). */
  forecast?: SpoolForecast | null;
  profile_name: string | null;
  brand_name: string | null;
  location_name: string | null;
  color_name: string | null;
  material: string;
  material_type: string | null;
  color_hex: string | null;
  color_hex_2: string | null;
  color_hex_3: string | null;
  color_hex_4: string | null;
  initial_weight: number;
  spool_weight: number | null;
  used_weight: number;
  remaining: number;
  /** Running low, by the low-stock rules. */
  stock: SpoolStock;
  purchase_date: string | null;
  purchase_price: number | null;
  supplier: string | null;
  product_url: string | null;
  lot_nr: string | null;
  status: SpoolStatus;
  notes: string | null;
  registered_at: string;
  last_used_at: string | null;
  profile_drying_temp: number | null;
  profile_drying_hours: number | null;
  /** From its filament, for QR labels. */
  profile_print_temp_min?: number | null;
  profile_print_temp_max?: number | null;
  profile_bed_temp_min?: number | null;
  profile_bed_temp_max?: number | null;
  profile_flow_ratio?: number | null;
  profile_td?: number | null;
  loaded: { printerId: number; label: string }[];
  drying: { id: number; drying_temp: number | null; target_hours: number | null; started_at: string } | null;
}

export interface SpoolDetail extends Spool {
  weighings: { id: number; measured_weight: number; net_weight: number; notes: string | null; logged_at: string }[];
  dryings: DryingSession[];
}

export interface FilamentSummary {
  spoolCount: number;
  grams: number;
  lowCount: number;
  archivedCount: number;
  materials: { material: string; grams: number }[];
  colors: { color: string; grams: number; name: string }[];
  /** What the filament left is worth at the spools' prices (spools without one count 0). */
  worth: number;
  currency: string;
}

/** A filament in the catalogue (search-filament-catalog; src/core/filament-catalog.js). */
export interface CatalogFilament {
  id: number;
  brand: string;
  brand_id: number;
  name: string;
  material: string;
  color_name: string | null;
  color_hex: string | null;
  diameter: number | null;
  weight: number | null;
  spool_weight: number | null;
  density: number | null;
  print_temp_min: number | null;
  print_temp_max: number | null;
  bed_temp_min: number | null;
  bed_temp_max: number | null;
  product_url: string | null;
  /** The sources it was merged from (none for one added by hand). */
  sources: CatalogSourceId[];
  /** Added by hand. */
  manual: boolean;
  /** Changed by hand: updates leave its details alone. */
  edited: boolean;
}

export type CatalogSourceId = '3dfilamentprofiles' | 'spoolmandb';

/** What one update of a source did. */
export interface CatalogReport {
  source: CatalogSourceId;
  entries: number;
  added: number;
  merged: number;
  duplicates: number;
  updated: number;
  removed: number;
  brands: number;
}

/** A source of the filament catalogue: how many entries it has and when its list is from. */
export interface CatalogSource {
  id: CatalogSourceId;
  name: string;
  count: number;
  fetchedAt: string | null;
  checkedAt: string | null;
  report: CatalogReport | null;
}

/** What the catalogue holds (get-catalog-sources). */
export interface CatalogStatus {
  sources: CatalogSource[];
  filaments: number;
  brands: number;
  manual: number;
  /** Source entries merged into another (duplicates). */
  merged: number;
  url: string;
  /** After a check: SpoolmanDB had nothing new. */
  upToDate?: boolean;
  report?: CatalogReport | null;
}

export interface CatalogBrand {
  id: number;
  name: string;
  count: number;
  renamed: boolean;
}

export type CatalogFilamentInput = Partial<Omit<CatalogFilament, 'sources' | 'manual' | 'edited' | 'brand_id'>> & { brand: string; material: string };

export const catalogSources = {
  get: () => callAction<CatalogStatus>('get-catalog-sources'),
  checkSpoolmanDb: (force = false) => callAction<CatalogStatus>('refresh-spoolmandb', { force }),
  removeSpoolmanDb: () => callAction<CatalogStatus>('remove-spoolmandb'),
  brands: (search: string, limit = 200) => callAction<CatalogBrand[]>('get-catalog-brands', { search, limit }),
  renameBrand: (id: number, name: string) => callAction<{ brand: CatalogBrand; merged: number }>('rename-catalog-brand', id, name),
  mergeBrands: (fromIds: number[], intoId: number) => callAction<{ brand: CatalogBrand; merged: number }>('merge-catalog-brands', fromIds, intoId),
  suggestions: () => callAction<{ id: number; name: string; count: number }[][]>('get-catalog-brand-suggestions'),
  ignoreSuggestion: (ids: number[]) => callAction<boolean>('ignore-catalog-brand-suggestion', ids),
  saveFilament: (filament: CatalogFilamentInput) => callAction<CatalogFilament>('save-catalog-filament', filament),
  deleteFilament: (id: number) => callAction<boolean>('delete-catalog-filament', id)
};

export interface SpoolmanImport {
  imported: number;
  alreadyHere: number;
  skipped: number;
  problems: string[];
  brands: number;
  profiles: number;
  locations: number;
}

/** What the spool form sends: a Spool's columns, `remaining` for grams left, a brand by name. */
export type SpoolInput = Partial<Omit<Spool, 'loaded' | 'drying' | 'remaining'>> & {
  remaining?: number | null;
  brand_name?: string | null;
  /** Adding: how many of the same spool (1 to 50). */
  copies?: number;
};

/** One needed color and the spool the check picked (src/core/filament-check.js checkNeeds). */
export interface FilamentCheckNeed {
  slot: number;
  material: string | null;
  color: string | null;
  colorName: string;
  /** Null when the file does not say (an unsliced project). */
  grams: number | null;
  spool: { id: number; name: string; where: string | null; available: number; color: string | null } | null;
  left: number | null;
  short: number | null;
  ok: boolean;
}

export interface FilamentCheckResult {
  ready: boolean;
  missing: string[];
  needs: FilamentCheckNeed[];
}

/** An item of the print queue (src/core/print-queue.js listQueue). */
export interface QueueItem {
  id: number;
  position: number;
  /** null: every plate. */
  plate: number | null;
  printerId: number | null;
  printerName: string | null;
  createdAt: string;
  model: { id: number; filePath: string; fileName: string; title: string | null; designer: string | null; printStatus: string | null };
  /** The model's plates (from 1); empty when not known. */
  plates: number[];
  /** What the plate (or every plate) needs, one entry per filament; empty when not known. */
  needs: QueueNeed[];
  /** Print time from the model's 3MF, or null when it does not say. */
  seconds: number | null;
  /** Null when its filament is not known or there are no spools. */
  check: FilamentCheckResult | null;
}

/** One filament a queued or printing model needs. */
export interface QueueNeed {
  material: string | null;
  color: string | null;
  grams: number | null;
}

/** A model printing now (src/core/print-queue.js listPrinting). */
export interface PrintingItem {
  plate: number | null;
  printerId: number | null;
  printerName: string | null;
  /** When the queue started it; null for a model set to Printing elsewhere. */
  startedAt: string | null;
  /** The sliced file sent to the printer, if any. */
  sentFile: string | null;
  model: QueueItem['model'];
  needs: QueueNeed[];
  seconds: number | null;
}

/** The print queue (docs/merge-10.md, Phase 6). */
export const printQueue = {
  list: () => callAction<QueueItem[]>('get-print-queue'),
  printing: () => callAction<PrintingItem[]>('get-printing-now'),
  add: (filePath: string, options: { plate?: number | null; printerId?: number | null } = {}) => callAction<number>('add-to-queue', filePath, options),
  update: (id: number, changes: { plate?: number | null; printerId?: number | null }) => callAction<unknown>('update-queue-item', id, changes),
  move: (id: number, toIndex: number) => callAction<unknown>('move-queue-item', id, toIndex),
  remove: (id: number) => callAction<unknown>('remove-from-queue', id),
  start: (id: number) => callAction<unknown>('start-queue-item', id)
};

/** A model to choose for a sliced file (src/server/sliced-inbox.js). */
export interface ModelChoice {
  filePath: string;
  name: string;
}
/** A sliced file in the inbox: filed beside its model, or waiting for one to be chosen. */
export interface InboxItem {
  id: number;
  fileName: string;
  status: 'waiting' | 'filed';
  message: string | null;
  queued: boolean;
  at: string;
  model: ModelChoice | null;
  suggestions: ModelChoice[];
}
export interface InboxStatus {
  folder: string;
  error: string | null;
  items: InboxItem[];
}

/** The sliced-files inbox (Print Queue page). */
export const slicedInbox = {
  status: () => callAction<InboxStatus>('get-sliced-inbox'),
  setFolder: (folder: string) => callAction<{ folder: string }>('set-sliced-inbox-folder', folder),
  check: () => callAction<{ filed: number; waiting: number }>('check-sliced-inbox'),
  file: (id: number, filePath: string) => callAction<{ model: ModelChoice; queued: number }>('file-sliced-inbox', id, filePath),
  ignore: (id: number) => callAction<unknown>('ignore-sliced-inbox', id),
  findModels: (text: string) => callAction<ModelChoice[]>('find-models-by-name', text)
};

/** One print the failure detector watches (src/server/failure-detection.js). */
export interface DetectionWatch {
  printerId: number;
  pictures: number;
  score: number | null;
  level: 'warming' | 'ok' | 'warning' | 'failing';
  warmingUp: boolean;
  checkedAt: string | null;
  error: string | null;
  alertedAt: string | null;
  paused: boolean;
  flagged: boolean;
}
export interface FailureDetection {
  enabled: boolean;
  url: string;
  selfUrl: string;
  intervalSeconds: number;
  sensitivity: 'low' | 'medium' | 'high';
  autoPause: boolean;
  printers: number[] | null;
  tokenSet: boolean;
  watching: DetectionWatch[];
}

export const failureDetection = {
  get: () => callAction<FailureDetection>('get-failure-detection'),
  save: (config: Partial<Omit<FailureDetection, 'watching' | 'tokenSet'>> & { token?: string }) =>
    callAction<FailureDetection>('save-failure-detection', config),
  test: (printerId?: number | null) => callAction<{ ok: boolean; detections: number; score: number }>('test-failure-detection', printerId ?? null)
};

/** Home's This month (src/core/month-summary.js). */
export interface MonthSummary {
  since: string;
  prints: number;
  printed: number;
  failed: number;
  successRate: number | null;
  grams: number;
  weeks: { start: string; prints: number }[];
}

export const home = {
  month: () => callAction<MonthSummary>('get-month-summary')
};

export interface LowStockRule {
  id: number;
  name: string;
  low_threshold_pct: number;
  critical_threshold_pct: number;
  material_filter: string | null;
  notify_discord: number;
  notify_email: number;
  is_active: number;
}

/** A spool to buy again (src/core/low-stock.js reorderList). */
export interface ReorderItem {
  id: number;
  name: string;
  brand: string | null;
  material: string | null;
  color: string | null;
  remaining: number;
  initial: number;
  pct: number;
  supplier: string | null;
  productUrl: string | null;
  price: number | null;
  location: string | null;
  severity: 'low' | 'critical';
  forecast?: SpoolForecast | null;
}

export interface AlertDeliveryStatus {
  discord: { set: boolean };
  email: { host: string; port: number | null; secure: boolean; user: string; from: string; to: string; passwordSet: boolean; ready: boolean };
}

export interface Webhook {
  id: number;
  name: string;
  url: string;
  events: string[];
  has_secret: boolean;
  is_active: boolean;
  last_triggered_at: string | null;
  last_status_code: number | null;
}

/** Low-stock alerts, the reorder list and webhooks (docs/merge-10.md, Phase 8). */
export const alerts = {
  reorder: () => callAction<ReorderItem[]>('get-reorder-list'),
  checkNow: () => callAction<number>('check-low-stock'),
  rules: () => callAction<{ rules: LowStockRule[]; defaultRule: LowStockRule }>('get-low-stock-rules'),
  saveRule: (
    rule: Partial<Omit<LowStockRule, 'is_active' | 'notify_discord' | 'notify_email'>> & {
      is_active?: boolean | number;
      notify_discord?: boolean | number;
      notify_email?: boolean | number;
    }
  ) => callAction<LowStockRule>('save-low-stock-rule', rule),
  removeRule: (id: number) => callAction<boolean>('delete-low-stock-rule', id),
  delivery: () => callAction<AlertDeliveryStatus>('get-alert-delivery'),
  saveDelivery: (input: {
    discordWebhookUrl?: string;
    smtp?: { host?: string; port?: number | string | null; secure?: boolean; user?: string; password?: string; from?: string; to?: string };
  }) => callAction<AlertDeliveryStatus>('save-alert-delivery', input),
  testDelivery: (kind: 'discord' | 'email') => callAction<boolean>('test-alert-delivery', kind),
  webhooks: () => callAction<{ webhooks: Webhook[]; events: string[] }>('get-webhooks'),
  saveWebhook: (webhook: { id?: number; name: string; url: string; events: string[]; is_active?: boolean; secret?: string }) =>
    callAction<Webhook>('save-webhook', webhook),
  removeWebhook: (id: number) => callAction<boolean>('delete-webhook', id),
  testWebhook: (id: number) => callAction<number>('test-webhook', id)
};

/** Spools, filament, places and drying (Filament page). */
export const filament = {
  spools: (includeArchived = true) => callAction<Spool[]>('get-spools', { includeArchived }),
  spool: (id: number) => callAction<SpoolDetail | null>('get-spool', id),
  summary: () => callAction<FilamentSummary>('get-filament-summary'),
  saveSpool: (spool: SpoolInput) => callAction<SpoolDetail & { added?: number }>('save-spool', spool),
  weigh: (id: number, weighing: { weight: number; withSpool: boolean; notes?: string | null }) => callAction<SpoolDetail>('weigh-spool', id, weighing),
  move: (id: number, locationId: number | null) => callAction<SpoolDetail>('move-spool', id, locationId),
  archive: (id: number, archived: boolean) => callAction<SpoolDetail>('archive-spool', id, archived),
  removeSpool: (id: number) => callAction<boolean>('delete-spool', id),
  importSpoolman: (data: unknown) => callAction<SpoolmanImport>('import-spoolman', data),
  brands: () => callAction<FilamentBrand[]>('get-filament-brands'),
  profiles: (options: { search?: string; material?: string } = {}) => callAction<FilamentProfile[]>('get-filament-profiles', options),
  saveProfile: (profile: FilamentProfileInput) => callAction<FilamentProfile>('save-filament-profile', profile),
  removeProfile: (id: number) => callAction<boolean>('delete-filament-profile', id),
  /** Renaming onto another brand's name merges them (`merged`). */
  saveBrand: (brand: { id?: number; name: string; website?: string | null }) => callAction<FilamentBrand & { merged?: boolean }>('save-filament-brand', brand),
  removeBrand: (id: number) => callAction<boolean>('delete-filament-brand', id),
  /** Spools out as CSV or JSON, and a CSV in with its columns matched (docs/plan-10.1.md, Phase 10). */
  exportSpools: (options: { format: 'csv' | 'json'; includeArchived: boolean }) =>
    callAction<{ filename: string; mime: string; content: string }>('export-spools', options),
  previewCsv: (input: { text: string; mapping?: (string | null)[] | null }) => callAction<SpoolCsvPreview>('preview-spool-csv', input),
  importCsv: (input: { text: string; mapping: (string | null)[] }) =>
    callAction<{ added: number; already: number; placesAdded: number; problems: { line: number; error: string }[]; problemCount: number }>(
      'import-spool-csv',
      input
    ),
  /** A picture (`dataUrl`, shrunk by filament/photos.ts), a link (`url`), or null for none. */
  /** The addresses the labels' QR codes open (docs/plan-10.1.md, Phase 5; paths, null for none). */
  labelLinks: (input: { spoolIds: number[]; placeIds: number[] }) =>
    callAction<{ public: boolean; spools: Record<string, string | null>; places: Record<string, string | null> }>('get-label-links', input),
  setSpoolPhoto: (id: number, photo: PhotoInput | null) => callAction<SpoolDetail>('set-spool-photo', id, photo),
  setFilamentPhoto: (id: number, photo: PhotoInput | null) => callAction<FilamentProfile>('set-filament-photo', id, photo),
  searchCatalog: (query: string, limit = 50) => callAction<{ total: number; items: CatalogFilament[] }>('search-filament-catalog', query, { limit }),
  addFromCatalog: (id: number) => callAction<{ profile: FilamentProfile; entry: CatalogFilament; materialType: string | null }>('add-catalog-filament', id),
  locations: () => callAction<StorageLocation[]>('get-storage-locations'),
  saveLocation: (location: { id?: number; name: string; description?: string | null; is_dry_box?: boolean }) =>
    callAction<StorageLocation>('save-storage-location', location),
  removeLocation: (id: number) => callAction<boolean>('delete-storage-location', id),
  drying: () => callAction<DryingSession[]>('get-drying-sessions'),
  startDrying: (
    spoolId: number,
    session: { drying_temp?: number | null; target_hours?: number | null; humidity_before?: number | null; notes?: string | null }
  ) => callAction<DryingSession>('start-drying', spoolId, session),
  /** What a model needs and the spools that would give it (src/core/filament-check.js). */
  forModel: (filePath: string, options: { plates?: number[] | null; printerId?: number | null } = {}) =>
    callAction<{ tracked: boolean; plates: number[]; source: string | null; check: FilamentCheckResult | null }>('get-model-filament', filePath, options),
  finishDrying: (sessionId: number, result: { humidity_after?: number | null; notes?: string | null } = {}) =>
    callAction<DryingSession>('finish-drying', sessionId, result)
};

export interface LibraryStats {
  totalModels: number;
  totalBytes: number;
  fileTypes: { stl: number; threeMf: number; other: number; stlBytes: number; threeMfBytes: number; otherBytes: number };
  archivedModels: number;
  /** Percent of models with each field set, as strings with one decimal ("12.5"), or 0 for an empty library. */
  percentages: { withDesigner: string | number; withTitle: string | number; withLicense: string | number; withTags: string | number };
  tags: { total: number; mostUsed: { name: string; count: number } | null };
}

/** Sidebar Library Storage (src/core/library-storage.js). `volume` is null without a readable STL Home. */
export interface LibraryStorage {
  libraryBytes: number;
  modelCount: number;
  volume: { path: string; totalBytes: number; usedBytes: number; freeBytes: number } | null;
}

/** Home's Needs attention (src/core/library-attention.js). `backup` is for admins only. */
export interface LibraryAttention {
  untagged: number;
  unlicensed: number;
  uncategorized: number;
  /** Models waiting in the Upload folder for Organize (src/server/upload-inbox.js). */
  unorganized?: number;
  noThumbnail: number;
  /** Sets of identical files (the Duplicates page). */
  duplicateSets: number;
  backup: { kind: 'failed'; message: string } | { kind: 'late'; since: string } | null;
}

/** Queue badge and dashboard figures (src/core/library-counts.js). */
export interface LibraryCounts {
  models: number;
  printed: number;
  queued: number;
  printing: number;
  printers: number;
  /** Models the spools on hand cover (the filament check); 0 without spools. */
  readyToPrint?: number;
  /** Models added in the last 7 days. */
  addedThisWeek?: number;
}

export const library = {
  stats: () => callAction<LibraryStats>('get-stats'),
  storage: () => callAction<LibraryStorage>('get-library-storage'),
  attention: () => callAction<LibraryAttention>('get-library-attention'),
  counts: () => callAction<LibraryCounts>('get-library-counts'),
  activity: (limit?: number) => callAction<ActivityItem[]>('get-recent-activity', ...(limit == null ? [] : [limit])),
  /** Logged prints, newest first; only one outcome when given. */
  recentPrints: (limit: number, outcome?: string | null, printerId?: number) =>
    callAction<PrintActivity[]>('get-recent-prints', limit, ...(printerId != null ? [outcome || '', printerId] : outcome ? [outcome] : []))
};

/** Dashboard Recent Activity (src/core/recent-activity.js), newest first. */
export interface PrintActivity {
  kind: 'print';
  id: number;
  at: string;
  outcome: string;
  quantity: number;
  filePath: string;
  fileName: string | null;
  /** The model's Title, when it has one. */
  title?: string | null;
  printer: string | null;
}
export type ActivityItem = PrintActivity | { kind: 'added'; at: string; day: string; count: number };

export interface ServerGpuInfo {
  available: boolean;
  serverMode?: boolean;
  glBackend?: string;
  activeRenderer?: string | null;
  /** The WebGL of the server's thumbnail renderer (headless Chromium); null when it is not running. */
  workerWebgl?: {
    vendor: string | null;
    renderer: string | null;
    version: string | null;
    shadingLanguage: string | null;
    maxTextureSize: number | null;
    webgl2: boolean;
  } | null;
  usingSwiftShader?: boolean;
  nvidia?: {
    available: boolean;
    message?: string;
    gpus?: { index: string; name: string; driverVersion: string; memoryTotalMiB: string; memoryUsedMiB: string; utilizationPercent: string }[];
  } | null;
  nvidiaVisibleDevices?: string | null;
  nvidiaDriverCapabilities?: string | null;
  warnings?: string[];
  error?: string | null;
}

export type FilesystemBenchmark =
  | { success: true; iterations: number; write: { time: number; speedMBps: string }; read: { time: number; speedMBps: string } }
  | { success: false; error: string };

export type DatabaseBenchmark =
  | { success: true; write: { time: number; operations: number; opsPerSec: string }; read: { time: number; operations: number; opsPerSec: string } }
  | { success: false; error: string };

export const systemReport = {
  gpu: () => callAction<ServerGpuInfo>('get-gpu-info'),
  benchmarkFilesystem: () => callAction<FilesystemBenchmark>('benchmark-filesystem'),
  benchmarkDatabase: () => callAction<DatabaseBenchmark>('benchmark-database')
};

export type FileResult = { success: true; filePath: string } | { success: false; message?: string };

export const backup = {
  /** Writes a backup file in the data folder; download it from /api/download/<path>. */
  create: () => callAction<FileResult>('backup-database'),
  /** Replaces the library database with an uploaded backup (.db, base64). */
  restore: (base64: string) => callAction<{ success: boolean; message?: string }>('restore-database', { base64 }),
  exportLibrary: () => callAction<FileResult>('export-library'),
  /** Merges a library export (JSON text) into the library. */
  importLibrary: (json: string) => callAction<{ success: boolean; imported?: number; updated?: number; message?: string }>('import-library', { json })
};

/** Automatic backups (src/server/auto-backup.js), as Settings → Backup shows them. */
export interface AutoBackupStatus {
  enabled: boolean;
  intervalHours: number;
  keep: number;
  /** Where backups go: the chosen folder, or the default on the data volume. */
  directory: string;
  /** The chosen folder; '' means the default. */
  customDirectory: string;
  defaultDirectory: string;
  lastRun: string;
  lastAttempt: string;
  lastError: string;
  /** Settings the container's environment variables set (they win at every start). */
  setByEnvironment: string[];
  running: boolean;
  nextRun: string | null;
  backups: { name: string; path: string; size: number; date: string }[];
  folderProblem: string;
}

export interface AutoBackupSettings {
  enabled?: boolean;
  intervalHours?: number;
  keep?: number;
  directory?: string;
}

/** Backups and exports earlier versions left in the data folder (src/server/download-files.js). */
export interface LeftoverDownloads {
  folder: string;
  files: { name: string; size: number; date: string }[];
  totalBytes: number;
}

export const leftoverDownloads = {
  list: () => callAction<LeftoverDownloads>('get-leftover-downloads'),
  remove: () => callAction<{ count: number; bytes: number }>('delete-leftover-downloads')
};

export const autoBackup = {
  status: () => callAction<AutoBackupStatus>('get-auto-backup'),
  save: (settings: AutoBackupSettings) => callAction<AutoBackupStatus>('save-auto-backup', settings),
  runNow: () => callAction<{ success: boolean; message?: string; status: AutoBackupStatus }>('run-auto-backup'),
  /** Replaces the library database with an automatic backup, by file name. */
  restore: (name: string) => callAction<{ success: boolean; message?: string }>('restore-auto-backup', name)
};

export function downloadUrl(filePath: string): string {
  return `/api/download/${encodeURIComponent(filePath)}`;
}

export interface McpConnectionInfo {
  running: boolean;
  port: number;
  url: string;
  /** Other addresses the endpoint answers on (LAN addresses, 127.0.0.1, a <server-host> placeholder). */
  urls: string[];
  /** { mcpServers: { justtprint: { url, headers: { Authorization } } } } with the server's API token. */
  clientConfig: { mcpServers: Record<string, { url: string; headers?: Record<string, string> }> };
  tools: string[];
}

export const mcp = {
  connectionInfo: () => callAction<McpConnectionInfo>('get-mcp-connection-info')
};

export interface FileTypeEntry {
  id: string;
  label: string;
}

export const fileTypes = {
  /** The optional file types a scan can also pick up (OBJ, STEP, ...). */
  catalog: () => callAction<FileTypeEntry[]>('get-additional-file-types-catalog'),
  countModels: (ids: string[]) => callAction<number>('get-model-count-by-file-type-ids', ids),
  removeModels: (ids: string[]) => callAction<unknown>('remove-models-by-file-type-ids', ids)
};

export type TlsMode = 'off' | 'custom' | 'letsencrypt' | 'selfsigned';

export interface TlsSettings {
  tlsCertPath: string;
  tlsKeyPath: string;
  tlsCaPath: string;
  tlsDomain: string;
  tlsEmail: string;
  tlsAgreeTos: boolean;
  tlsUseStaging: boolean;
  tlsRedirectHttp: boolean;
  serverHttpPort: string;
}

export interface TlsStatus {
  envOverride: boolean;
  portEnvOverride?: boolean;
  tlsMode: TlsMode;
  scheme: 'http' | 'https';
  source: string;
  cert: { expiresAt?: string; daysRemaining?: number } | null;
  missingFiles: boolean;
  lastError: string | null;
  appPort: number;
  settings: TlsSettings;
}

export interface TlsResult {
  success: boolean;
  message?: string;
  status?: TlsStatus;
}

export const tls = {
  status: () => callAction<TlsStatus>('get-tls-status'),
  /** Saves the settings and restarts the listener; with issueNow, also requests a Let's Encrypt certificate. */
  apply: (payload: TlsSettings & { tlsMode: TlsMode; issueNow?: boolean }) => callAction<TlsResult>('apply-tls-settings', payload),
  generateSelfSigned: (payload: { hostname: string; tlsDomain: string; tlsRedirectHttp: boolean; serverHttpPort: string }) =>
    callAction<TlsResult>('generate-self-signed-cert', payload)
};

export const ai = {
  /** Asks the model to tag a test image; Puter.com runs in this page (puter-ai-chat-request). */
  test: (apiKey: string, endpoint: string, model: string, service: string) =>
    callAction<{ success: boolean; tags?: string[]; error?: string }>('test-ai-config', apiKey, endpoint, model, service),
  defaultPrompt: () => callAction<string>('get-default-ai-prompt')
};

export const purge = {
  /** Removes every model from the library database (files on disk are untouched). */
  allModels: () => callAction<boolean>('purge-models', { confirmedInDialog: true })
};

export interface Slicer {
  id?: number;
  name: string;
  path: string;
}

export const slicers = {
  list: () => callAction<Slicer[]>('get-slicers'),
  /** Replaces the whole slicer list. */
  replaceAll: (list: Slicer[]) => callAction<unknown>('clear-and-save-slicers', list)
};

export type MetadataType = 'designer' | 'title' | 'license';

export interface MetadataEntry {
  type: MetadataType;
  name: string;
  model_count: number;
}

/** A notification for the bell (src/server/notifications.js). */
export interface AppNotification {
  id: number;
  createdAt: string;
  level: 'info' | 'success' | 'warning' | 'error';
  title: string;
  body: string | null;
  /** A page to open, e.g. '#/printers/3'. */
  link: string | null;
  unread: boolean;
}

export const notifications = {
  /** The newest the caller may see, and how many are unread. */
  list: () => callAction<{ items: AppNotification[]; unread: number }>('get-notifications', { limit: 50 }),
  /** Everything up to `id` is read (for this account, in every browser). */
  markRead: (id: number) => callAction<{ success: boolean }>('mark-notifications-read', id),
  /** Clear the list up to `id` (for this account, in every browser). */
  clear: (id: number) => callAction<{ success: boolean }>('clear-notifications', id)
};

export const metadata = {
  /** Every designer, title and license in use, with how many models use it. */
  list: () => callAction<MetadataEntry[]>('get-all-metadata'),
  /** Renaming onto an existing name merges the two. */
  rename: (type: MetadataType, oldName: string, newName: string) =>
    callAction<{ merged?: boolean; updated?: number; modelIds?: number[] }>('rename-metadata', type, oldName, newName),
  /** Clears the value on every model that has it. */
  remove: (type: MetadataType, name: string) => callAction<{ updated?: number; modelIds?: number[] }>('delete-metadata', type, name),
  /** Undo: `name` again on `modelIds`, for those still at `current` (empty after a delete). */
  restore: (request: { type: MetadataType; name: string; current: string; modelIds: number[] }) =>
    callAction<{ restored?: number }>('restore-metadata', request)
};

export interface OrganizeJob {
  sourceDir: string;
  destDir: string;
  includeZips: boolean;
  /** Folder levels under the destination, e.g. ['designer', 'title']. */
  layers: string[];
}

export interface OrganizePreview {
  ok: boolean;
  error?: string;
  spaceError?: string;
  enoughSpace?: boolean;
  destWillBeCreated?: boolean;
  copyCount?: number;
  copyBytes?: number;
  resumeCount?: number;
  zipCount?: number;
  zipEntryCount?: number;
  noTitleCount?: number;
  emptyLayers?: { label?: string; folder: string; count: number }[];
  freeBytes?: number | null;
  marginBytes?: number;
  sample?: { from: string; to: string; zipEntryCount?: number }[];
  skippedCount?: number;
  reasonCounts?: Record<string, number>;
}

export interface OrganizeResult {
  ok: boolean;
  error?: string;
  moved?: number;
  skipped?: number;
  failedCount?: number;
  failed?: { from?: string; error: string }[];
  warningCount?: number;
  zipModels?: number;
}

export const organize = {
  /** Scanned folders the organizer may move models out of. */
  sources: () => callAction<{ path: string }[]>('list-organize-sources'),
  preview: (job: OrganizeJob) => callAction<OrganizePreview>('organize-library-preview', job),
  run: (job: OrganizeJob) => callAction<OrganizeResult>('organize-library-run', job)
};

export interface DuplicateFile {
  filePath: string;
  size?: number;
  /** Same shape, any resolution: the file's triangle count. */
  triangles?: number | null;
}

export interface DuplicateGroup {
  hash: string;
  files: DuplicateFile[];
}

export interface HashProgress {
  processed: number;
  total: number;
  success?: number;
  failed?: number;
}

export const dedup = {
  /** Groups of identical files (by hash); older servers sent { hash: files }. */
  groups: async (options: { includeZip: boolean; filters?: Record<string, unknown> }): Promise<DuplicateGroup[]> => {
    const raw = await callAction<DuplicateGroup[] | Record<string, DuplicateFile[]>>('get-duplicates', options);
    if (!raw) return [];
    const list = Array.isArray(raw) ? raw : Object.entries(raw).map(([hash, files]) => ({ hash, files }));
    return list.filter((group) => group && Array.isArray(group.files) && group.files.length > 1);
  },
  modelsWithoutHash: (filters: Record<string, unknown> | null) => callAction<number>('getModelsWithoutHash', filters),
  isGeneratingHashes: () => callAction<boolean>('is-generating-hashes'),
  /** Starts hash generation in the background; progress comes as hash-generation-progress events. */
  generateHashes: (filters: Record<string, unknown> | null) =>
    callAction<{ started?: boolean; alreadyRunning?: boolean; total?: number; failed?: number }>('generateMissingHashes', filters),
  thumbnail: (filePath: string) => callAction<string | null>('getThumbnail', filePath),
  /** Deletes the file from disk (permanently) and removes it from the library. */
  deleteFile: (filePath: string) => callAction<boolean>('delete-file', filePath),
  /** Same geometry, different files; with `similar`, the same shape at any mesh resolution (src/server/geometry-job.js). */
  geometryGroups: (filters: Record<string, unknown> | null, includeZip = false, similar = false) =>
    callAction<{ groups: DuplicateGroup[]; missing: number; running: boolean; processed: number; total: number }>('get-geometry-duplicates', {
      ...(filters ? { filters } : {}),
      includeZip,
      ...(similar ? { similar: true } : {})
    }),
  /** Starts fingerprinting in the background; progress comes as geometry-progress events. */
  startGeometry: (filters: Record<string, unknown> | null) =>
    callAction<{ started?: boolean; alreadyRunning?: boolean; total: number }>('start-geometry-scan', filters ? { filters } : null)
};

/** Values in use across the library, for the details panel's pickers. */
export const libraryValues = {
  designers: () => callAction<string[]>('get-designers'),
  /** Each designer and license with its model count (the Library's filter bar). */
  facets: () => callAction<{ designers: { name: string; count: number }[]; licenses: { name: string; count: number }[] }>('get-filter-facets'),
  titles: () => callAction<string[]>('get-titles'),
  licenses: () => callAction<string[]>('get-licenses')
};

export interface PrintEvent {
  id: number;
  model_id: number;
  printed_at: string;
  outcome: string;
  quantity: number;
  notes: string | null;
  printer_nickname?: string | null;
  printer_name?: string | null;
  printer_model?: string | null;
  printer_type?: string | null;
  parts?: { id: number; name?: string | null; quantity: number }[];
  /** Filament taken off spools (docs/merge-10.md, Phase 4). */
  spools?: { spoolId: number | null; grams: number; name: string; color: string | null }[];
  /** Photos of the print (docs/plan-10.1.md, Phase 2). */
  photos?: PrintPhoto[];
  /** How long it took (docs/plan-10.1.md, Phase 3). */
  duration_seconds?: number | null;
}

export interface PrintPhoto {
  id: number;
  url: string;
  caption: string | null;
}

/** A photo to keep: a picture as a data URL, or a link. */
export type PhotoInput = { dataUrl: string; caption?: string | null } | { url: string };

export interface LogPrintInput {
  printedAt: string;
  outcome: string;
  quantity: number;
  notes: string;
  printerId: number | null;
  parts: { id: number; quantity: number }[];
  /** For one 3MF with several plates: the plates printed (a Printed log ticks only these in its kit). */
  plates?: number[];
  /** Grams taken off each spool (all copies), and the plate when only one was printed. */
  spools?: { spoolId: number; grams: number }[];
  plateIndex?: number | null;
  /** How long it took (one model). */
  durationSeconds?: number | null;
}

export const prints = {
  events: (modelId: number) => callAction<PrintEvent[]>('get-print-events', modelId),
  log: (filePath: string, input: LogPrintInput) => callAction<{ eventId?: number } | null>('log-print-event', { ...input, filePath }),
  addPhoto: (eventId: number, photo: { dataUrl: string; caption?: string | null }) => callAction<PrintPhoto>('add-print-photo', eventId, photo),
  removePhoto: (photoId: number) => callAction<boolean>('delete-print-photo', photoId),
  logMany: (filePaths: string[], input: LogPrintInput) => callAction<unknown>('log-print-events-batch', { ...input, filePaths }),
  removeEvent: (id: number) => callAction<unknown>('delete-print-event', id),
  setStatus: (filePaths: string[], printStatus: string) =>
    filePaths.length === 1
      ? callAction<unknown>('set-print-status', { filePath: filePaths[0], printStatus })
      : callAction<unknown>('set-print-status-batch', { filePaths, printStatus })
};

/** The full model record (fields vary; only the ones the screens read are typed where used). */
export const models = {
  get: <T = Record<string, unknown>>(filePath: string) => callAction<T | null>('get-model', filePath),
  /** The model without its pictures (fast); the model page fetches them apart with `pictures`. */
  withoutPictures: <T = Record<string, unknown>>(filePath: string) => callAction<T | null>('get-model', filePath, { pictures: false }),
  /** The pictures the model page's gallery shows (data URLs). */
  pictures: (filePath: string) => callAction<string[]>('get-model-pictures', filePath)
};

/** A model's stored images (data URLs); the first is the one the grid shows. */
export const thumbnails = {
  list: (filePath: string) => callAction<string[]>('get-all-thumbnails', filePath),
  setDefault: (filePath: string, index: number) => callAction<unknown>('set-default-thumbnail', filePath, index),
  remove: (filePath: string, index: number) => callAction<unknown>('delete-thumbnail', filePath, index)
};

export interface CollectionSummary {
  id: number;
  name: string;
  description: string;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
  modelCount: number;
  /** The most recently added model, for the cover. */
  coverPath: string | null;
  /** A saved search: its models are what the search finds now. */
  smart?: boolean;
  /** The library filters of a smart collection's search (filters/query.ts SavedSearch). */
  query?: unknown;
}

export interface CollectionModel {
  id: number;
  filePath: string;
  fileName: string;
  designer: string | null;
  license: string | null;
  print_status: string | null;
  print_count: number | null;
  printed: number | null;
  bundleKey?: string | null;
  bundleLabel?: string | null;
  bundleKind?: string | null;
  added_at: string;
}

export interface CollectionDetail extends CollectionSummary {
  models: CollectionModel[];
}

/** Collections (src/core/collections.js). Everyone reads; editors change. */
export const collections = {
  list: () => callAction<CollectionSummary[]>('get-collections'),
  get: (id: number) => callAction<CollectionDetail>('get-collection', id),
  /** For each collection, how many of these models are already in it. */
  membership: (filePaths: string[]) =>
    callAction<{ models: number; collections: (CollectionSummary & { selectedInIt: number })[] }>('get-collection-membership', filePaths),
  create: (name: string, description = '') => callAction<CollectionSummary>('create-collection', { name, description }),
  /** A smart collection: `query` the library's filters, `filters` the get-models-filtered payload. */
  createSmart: (name: string, query: unknown, filters: Record<string, unknown>) =>
    callAction<CollectionSummary>('create-collection', { name, smart: { query, filters } }),
  update: (id: number, changes: { name?: string; description?: string; smart?: { query: unknown; filters: Record<string, unknown> } }) =>
    callAction<CollectionSummary>('update-collection', id, changes),
  remove: (id: number) => callAction<unknown>('delete-collection', id),
  add: (id: number, filePaths: string[]) => callAction<{ added: number; name: string }>('add-to-collection', id, filePaths),
  take: (id: number, filePaths: string[]) => callAction<{ removed: number; name: string }>('remove-from-collection', id, filePaths)
};

export type ShareKind = 'model' | 'collection';

export interface ShareLink {
  token: string;
  kind: ShareKind;
  targetId: number;
  targetName: string | null;
  allowDownload: boolean;
  /** A 3D view on the page: always with downloads, optional on view-only links. */
  allowPreview: boolean;
  createdBy: string | null;
  createdAt: string;
  expiresAt: string | null;
  expired: boolean;
  views: number;
  lastViewedAt: string | null;
}

export interface ShareTarget {
  kind: ShareKind;
  /** A collection's id (or a model's). */
  targetId?: number;
  /** A model's file path. */
  filePath?: string;
}

/** Read-only share links (src/core/share-links.js); the page is /s/<token>. */
export const shareLinks = {
  create: (target: ShareTarget, options: { allowDownload: boolean; allowPreview?: boolean; expiresInDays: number }) =>
    callAction<ShareLink>('create-share-link', { ...target, ...options }),
  list: (target?: ShareTarget) => callAction<ShareLink[]>('get-share-links', target ?? null),
  revoke: (token: string) => callAction<unknown>('revoke-share-link', token),
  url: (token: string) => `${window.location.origin}/s/${token}`
};
