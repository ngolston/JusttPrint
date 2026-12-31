/**
 * Where everything lives in the JusttPrint 5 shell: the sidebar (spec §7), the Settings page
 * groups (spec §47), the Help page and the account menu. Every action of the old menu bar
 * (menu.ts) has a place here; nav.test.ts checks that nothing is lost (spec §53).
 *
 * Screens that are still dialogs open as dialogs; later phases turn them into pages.
 */
import {
  Archive,
  BarChart3,
  BookOpen,
  BellRing,
  Coins,
  Box,
  CircleDot,
  FolderHeart,
  FolderInput,
  Shapes,
  Link2,
  Brush,
  ClipboardList,
  Copy,
  CircleUserRound,
  Cpu,
  Database,
  Globe,
  FileCog,
  FolderTree,
  Gift,
  Gauge,
  HardDrive,
  ExternalLink,
  HelpCircle,
  History,
  Home,
  Image,
  Info,
  Keyboard,
  KeyRound,
  Library,
  ListChecks,
  LogOut,
  type LucideIcon,
  Package,
  Printer,
  RefreshCw,
  RotateCcw,
  Scan,
  ScanSearch,
  Settings,
  ShieldCheck,
  Shuffle,
  Smartphone,
  Sparkles,
  Tags,
  Trash2,
  Upload,
  UserCog,
  Wrench
} from 'lucide-react';
import { scanDirectory, scanStlHome } from '../scan/scan';
import { stlHomeDirectories } from '../scan/stlHome';
import { findMenuAction } from './menu';
import { navigate, type PageId } from './routes';
import { getCurrentUser, roleAllows, type Role } from '../session';
import { openFolderSetup } from '../startup/FolderSetup';
import { runOrganize } from '../upload/inbox';

/** Run an old menu action by its label, looked up when clicked. */
const menu = (label: string) => () => {
  void findMenuAction(label)?.();
};
/** An old menu action that changes what the library shows: show the library, then run it. */
const inLibrary = (label: string) => () => {
  navigate('models');
  menu(label)();
};
/** Call a screen's global (window.openX), if that screen is loaded. */
const open = (name: string) => () => {
  const fn = (window as unknown as Record<string, unknown>)[name];
  if (typeof fn === 'function') fn();
};

export interface NavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  /** A page of the shell, shown as the active row while open. */
  page?: PageId;
  /** Otherwise an action (most still open dialogs). */
  run?: () => void;
  /** One line on what it is (the sidebar's tooltip, a menu's second line). */
  description?: string;
  /** Old menu bar labels this item replaces. */
  replaces?: string[];
  /** The least role that sees it (default viewer). */
  role?: Role;
}

/** Scan the STL Home folders; without any, an admin chooses them (startup/FolderSetup.tsx), others scan one folder. */
export async function scanLibrary() {
  const dirs = await stlHomeDirectories().catch(() => []);
  if (dirs.length) await scanStlHome();
  else if (getCurrentUser()?.role === 'admin') openFolderSetup();
  else await scanDirectory();
}

/** A part of the sidebar: its heading (Home and Settings have none) and its pages. */
export interface NavSection {
  id: string;
  label?: string;
  items: NavItem[];
}

/** The sidebar: every page, one click away, under the same Library and Printing headings as Settings. */
export const NAV: NavSection[] = [
  { id: 'home', items: [{ id: 'home', label: 'Home', description: 'Your library and printers at a glance.', icon: Home, page: 'home' }] },
  {
    id: 'library',
    label: 'Library',
    items: [
      { id: 'models', label: 'Models', description: 'Every model in your library.', icon: Library, page: 'models' },
      { id: 'collections', label: 'Collections', description: 'Your saved sets of models.', icon: FolderHeart, page: 'collections' },
      { id: 'categories', label: 'Categories', description: 'Browse models by what they are.', icon: Shapes, page: 'categories' },
      {
        id: 'tags',
        label: 'Tags',
        description: 'Rename, merge and remove tags.',
        icon: Tags,
        page: 'tags',
        replaces: ['Tag Manager'],
        role: 'editor'
      },
      {
        id: 'duplicates',
        label: 'Duplicates',
        description: 'Find models you have twice.',
        icon: Copy,
        page: 'duplicates',
        replaces: ['De-Dup'],
        role: 'editor'
      },
      { id: 'history', label: 'History', description: 'What changed, and who changed it.', icon: History, page: 'history' }
    ]
  },
  {
    id: 'printing',
    label: 'Printing',
    items: [
      { id: 'queue', label: 'Queue', description: 'What you print next.', icon: ListChecks, page: 'queue' },
      {
        id: 'printers',
        label: 'Printers',
        description: 'Status, AMS slots and maintenance.',
        icon: Printer,
        page: 'printers',
        replaces: ['Printer Manager']
      },
      { id: 'filament', label: 'Filament', description: 'Your spools and how much is left.', icon: CircleDot, page: 'filament' },
      { id: 'stats', label: 'Statistics', description: 'Prints, time and filament used.', icon: BarChart3, page: 'stats' }
    ]
  },
  { id: 'settings', items: [{ id: 'settings', label: 'Settings', description: 'Set up JusttPrint, and Help.', icon: Settings, page: 'settings' }] }
];

/** The Models page's Tools menu: actions that run at once (or open their dialog). */
export const MODEL_TOOLS: NavItem[] = [
  // Runs Organize at once (upload/inbox.ts), with its settings (Settings → Scanning → Organize).
  {
    id: 'organize',
    label: 'Organize',
    description: 'File new uploads into their folders.',
    icon: FolderTree,
    run: () => void runOrganize(),
    replaces: ['Organize Library'],
    role: 'editor'
  },
  { id: 'scan', label: 'Scan Library', description: 'Look for new and changed files now.', icon: ScanSearch, run: () => void scanLibrary(), role: 'editor' },
  // Tags models now (tags/AiTagRunDialog.tsx); without an AI service, its settings open.
  {
    id: 'ai',
    label: 'AI Tagging',
    description: 'Let the AI suggest tags for your models.',
    icon: Sparkles,
    run: open('openAiTagging'),
    replaces: ['AI Config'],
    role: 'admin'
  },
  {
    id: 'roulette',
    label: 'Print Roulette',
    description: 'Not sure what to print? Pick one at random.',
    icon: Shuffle,
    run: inLibrary('Print Roulette'),
    replaces: ['Print Roulette']
  },
  {
    id: 'entire',
    label: 'View Entire Library',
    description: 'Clear every filter and show all models.',
    icon: Library,
    run: inLibrary('View Entire Library'),
    replaces: ['View Entire Library']
  }
];

/** Every sidebar entry, without the headings. */
export const navItems = (sections: NavSection[] = NAV): NavItem[] => sections.flatMap((section) => section.items);

export interface SettingsItem {
  id: string;
  label: string;
  description: string;
  icon: LucideIcon;
  run: () => void;
  replaces?: string[];
  danger?: boolean;
  /** Other words people may search for (Find a setting). */
  keywords?: string;
  /** A settings form shown inside the Settings page: its dialog's id and the global that opens it. */
  embed?: { dialog: string; open: string };
  /** The least role that sees it (default admin: settings change the whole server). */
  role?: Role;
}

export interface SettingsGroup {
  id: string;
  label: string;
  /** The heading the group is listed under: You, Library, Printing, Server. */
  section: string;
  /** One line on what the group is for, under its name. */
  description: string;
  /** Shown beside the group in the Settings page's list. */
  icon: LucideIcon;
  items: SettingsItem[];
}

export const SETTINGS: SettingsGroup[] = [
  {
    id: 'appearance',
    label: 'Appearance',
    section: 'You',
    description: 'How JusttPrint looks.',
    icon: Brush,
    items: [
      {
        id: 'theme',
        keywords: 'dark light color scheme background lighting thumbnail',
        label: 'Theme',
        description: 'Light or dark for you. Admins also set the color, lighting and background of model thumbnails.',
        icon: Brush,
        run: menu('Theme'),
        replaces: ['Theme'],
        embed: { dialog: 'settings-dialog', open: 'openThemeSettings' },
        role: 'viewer'
      }
    ]
  },
  {
    id: 'account',
    label: 'My Account',
    section: 'You',
    description: 'Your own sign-in, alerts and password. Nobody else is affected.',
    icon: CircleUserRound,
    items: [
      {
        id: 'sign-in-security',
        keywords: '2fa two-factor totp api keys devices sessions',
        label: 'Sign-in & security',
        description: 'Two-factor sign-in, the devices you are signed in on, and your API keys.',
        icon: ShieldCheck,
        run: open('openSignInSecurity'),
        embed: { dialog: 'sign-in-security-dialog', open: 'openSignInSecurity' },
        role: 'viewer'
      },
      {
        id: 'my-alerts',
        keywords: 'notifications email discord quiet hours digest bell',
        label: 'My alerts',
        description: 'Which alerts reach you, and where: the bell, email or Discord. Also quiet hours and a weekly digest.',
        icon: BellRing,
        run: open('openMyAlerts'),
        embed: { dialog: 'my-alerts-dialog', open: 'openMyAlerts' },
        role: 'viewer'
      },
      {
        id: 'password',
        keywords: 'login',
        label: 'Change Password',
        description: 'Change the password you log in with.',
        icon: KeyRound,
        run: open('openChangePassword'),
        role: 'viewer'
      },
      { id: 'logout', label: 'Log Out', description: 'Log out of this browser.', icon: LogOut, run: menu('Log Out'), replaces: ['Log Out'], role: 'viewer' }
    ]
  },
  {
    id: 'library',
    label: 'Library',
    section: 'Library',
    description: 'How full your library is, and tools to tidy it.',
    icon: Library,
    items: [
      {
        id: 'stats',
        label: 'Library Stats',
        description: 'How many models you have, their sizes, and which details are still missing.',
        icon: Database,
        run: menu('Library Stats'),
        replaces: ['Library Stats'],
        role: 'viewer'
      },
      {
        id: 'metadata',
        label: 'Metadata Manager',
        description: 'Rename or remove designers, licenses and titles across every model at once.',
        icon: FileCog,
        run: menu('Metadata Manager'),
        replaces: ['Metadata Manager'],
        role: 'editor'
      },
      {
        id: 'clear-new',
        label: 'Clear New Flag',
        description: 'Take the New badge off every model.',
        icon: RotateCcw,
        run: menu('Clear New Flag'),
        replaces: ['Clear New Flag'],
        role: 'editor'
      },
      {
        id: 'missing',
        label: 'Generate Missing Thumbnails',
        description: 'Make pictures for the models that have none.',
        icon: Image,
        run: menu('Generate Missing Thumbnails'),
        replaces: ['Generate Missing Thumbnails'],
        role: 'editor'
      },
      {
        id: 'regenerate',
        label: 'Regenerate Thumbnails',
        description: 'Make every picture again, for example after changing the thumbnail colors. Takes a while.',
        icon: Image,
        run: menu('Regenerate Thumbnails'),
        replaces: ['Regenerate Thumbnails'],
        role: 'editor'
      },
      {
        id: 'purge',
        label: 'Purge Models',
        description: 'Remove models of chosen file types from the library. You choose the types before anything is removed.',
        icon: Trash2,
        run: menu('Purge Models'),
        replaces: ['Purge Models'],
        danger: true
      }
    ]
  },
  {
    id: 'scanning',
    label: 'Scanning',
    section: 'Library',
    description: 'Where your models are, and what gets added to the library.',
    icon: ScanSearch,
    items: [
      {
        id: 'stl-home',
        keywords: 'folders directory watch schedule path',
        label: 'STL Home',
        description: 'The folders your models are in. Start here: JusttPrint scans them and keeps watching for new files.',
        icon: HardDrive,
        run: menu('STL Home'),
        replaces: ['STL Home'],
        embed: { dialog: 'stl-home-dialog', open: 'openStlHome' }
      },
      {
        id: 'organize',
        keywords: 'upload folder destination structure',
        label: 'Organize',
        description: 'Where uploads arrive, where Organize files them, and how the folders are named.',
        icon: FolderInput,
        run: open('openOrganizeSettings'),
        embed: { dialog: 'organize-settings-dialog', open: 'openOrganizeSettings' }
      },
      {
        id: 'file-types',
        keywords: 'extensions stl 3mf obj step exclude skip',
        label: 'File Types',
        description: 'Which file types a scan adds, which folders it skips, and what it reads from 3MF files.',
        icon: Box,
        run: menu('File Type'),
        replaces: ['File Type'],
        embed: { dialog: 'file-type-settings-dialog', open: 'openFileTypeSettings' }
      },
      {
        id: 'performance',
        keywords: 'max size limit mb performance',
        label: 'File Size',
        description: 'The largest file a scan adds. Raise it if big models do not show up.',
        icon: Gauge,
        run: menu('Performance'),
        replaces: ['Performance'],
        embed: { dialog: 'performance-settings-dialog', open: 'openPerformanceSettings' }
      },
      {
        id: 'scan-folder',
        label: 'Scan a Folder',
        description: 'Add the models of one folder once, without watching it.',
        icon: Scan,
        run: menu('Scan Directory'),
        replaces: ['Scan Directory']
      }
    ]
  },
  {
    id: 'ai',
    label: 'AI Tagging',
    section: 'Library',
    description: 'The AI that tags and categorizes models. Optional.',
    icon: Sparkles,
    items: [
      {
        id: 'ai',
        keywords: 'openai puter ollama lm studio key model prompt categories',
        label: 'AI Tagging',
        description: 'Choose the AI service that suggests tags and categories from pictures of your models.',
        icon: Sparkles,
        run: menu('AI Config'),
        embed: { dialog: 'ai-config-dialog', open: 'openAiConfig' }
      }
    ]
  },
  {
    id: 'sharing',
    label: 'Sharing',
    section: 'Library',
    description: 'Links that show a model or collection to people without an account.',
    icon: Link2,
    items: [
      {
        id: 'links',
        label: 'Share Links',
        description: 'Every read-only link you have made to a model or collection. Turn one off to stop it working.',
        icon: Link2,
        run: open('openShareLinks'),
        embed: { dialog: 'share-links-dialog', open: 'openShareLinks' },
        role: 'editor'
      }
    ]
  },
  {
    id: 'slicer',
    label: 'Slicer',
    section: 'Printing',
    description: 'What Open in Slicer starts on your computer.',
    icon: Box,
    items: [
      {
        id: 'slicers',
        keywords: 'orcaslicer bambu studio prusaslicer cura helper plugin',
        label: 'Slicers',
        description: 'What Open in Slicer starts. OrcaSlicer works right away; other slicers need the helper on each computer.',
        icon: Wrench,
        run: menu('Slicer'),
        replaces: ['Slicer'],
        embed: { dialog: 'slicer-dialog', open: 'openSlicerSettings' }
      }
    ]
  },
  {
    id: 'printers',
    label: 'Filament & Printers',
    section: 'Printing',
    description: 'Prices, units, low-stock alerts and the filament catalogue.',
    icon: Printer,
    items: [
      {
        id: 'filament-settings',
        keywords: 'currency price electricity units grams ounces celsius fahrenheit date format',
        label: 'Filament settings',
        description: 'Currency, electricity price, units and the date format for spools, prices and prints.',
        icon: Coins,
        run: open('openFilamentSettings'),
        embed: { dialog: 'filament-settings-dialog', open: 'openFilamentSettings' },
        role: 'admin'
      },
      {
        id: 'alerts',
        keywords: 'low stock discord email smtp webhook notifications',
        label: 'Alerts & webhooks',
        description: 'When a spool counts as running low, and where alerts go: Discord, email or a webhook.',
        icon: BellRing,
        run: open('openAlertsSettings'),
        embed: { dialog: 'alerts-settings-dialog', open: 'openAlertsSettings' },
        role: 'admin'
      },
      {
        id: 'catalog-sources',
        keywords: 'spoolmandb brands filaments',
        label: 'Filament catalogue',
        description: 'The list Add from catalogue searches. Download SpoolmanDB here for more brands.',
        icon: BookOpen,
        run: open('openCatalogSources'),
        embed: { dialog: 'catalog-sources-dialog', open: 'openCatalogSources' },
        role: 'admin'
      },
      {
        id: 'printers',
        label: 'Printers',
        description: 'Add printers and see their status, loaded spools and maintenance.',
        icon: Printer,
        run: () => navigate('printers'),
        role: 'viewer'
      },
      {
        id: 'filament',
        label: 'Filament',
        description: 'Your spools: how much is left, where they are, and drying.',
        icon: CircleDot,
        run: () => navigate('filament'),
        role: 'viewer'
      },
      {
        id: 'parts',
        label: 'Parts Manager',
        description: 'Spare parts you keep for your printers, and how many are left.',
        icon: Package,
        run: menu('Parts Manager'),
        replaces: ['Parts Manager'],
        role: 'editor'
      }
    ]
  },
  {
    id: 'integrations',
    label: 'Integrations',
    section: 'Server',
    description: 'Connect model sites and other apps.',
    icon: Globe,
    items: [
      {
        id: 'makerworld',
        keywords: 'bambu lab account login translate translation',
        label: 'MakerWorld',
        description: 'Sign in to download MakerWorld models, and choose how their names are translated to English.',
        icon: Globe,
        run: open('openMakerWorldSettings'),
        embed: { dialog: 'makerworld-settings-dialog', open: 'openMakerWorldSettings' }
      },
      {
        id: 'thingiverse',
        keywords: 'token download',
        label: 'Thingiverse',
        description: 'Lets Add Links download files from Thingiverse. Needs a free API token.',
        icon: KeyRound,
        run: open('openThingiverseSettings'),
        embed: { dialog: 'thingiverse-settings-dialog', open: 'openThingiverseSettings' }
      },
      {
        id: 'home-assistant',
        label: 'Home Assistant',
        description: 'Shows each spool as a sensor in Home Assistant, with the grams left.',
        icon: Home,
        run: open('openHomeAssistant'),
        embed: { dialog: 'home-assistant-dialog', open: 'openHomeAssistant' },
        role: 'admin'
      },
      {
        id: 'mcp',
        keywords: 'claude cursor api token',
        label: 'MCP Server',
        description: 'Let an AI app (Claude, Cursor, VS Code) search and update your library.',
        icon: Cpu,
        run: open('openMcpServerSettings'),
        replaces: ['Settings'],
        embed: { dialog: 'mcp-server-settings-dialog', open: 'openMcpServerSettings' }
      },
      {
        id: 'filamenthub',
        label: 'Import from FilamentHub',
        description: 'FilamentHub is being retired. Bring its spools, printers, prints and alerts over here.',
        icon: Upload,
        run: open('openFilamentHubImport'),
        embed: { dialog: 'filamenthub-import-dialog', open: 'openFilamentHubImport' },
        role: 'admin'
      }
    ]
  },
  {
    id: 'authentication',
    label: 'Users & Access',
    section: 'Server',
    description: 'The people and apps that may use this library.',
    icon: UserCog,
    items: [
      {
        id: 'users',
        keywords: 'accounts roles guest viewer editor admin permissions',
        label: 'Users',
        description: 'Who can log in, and what each person may do.',
        icon: UserCog,
        run: open('openUsers'),
        embed: { dialog: 'users-dialog', open: 'openUsers' }
      },
      {
        id: 'access',
        keywords: 'api token scripts',
        label: 'JusttPrint Backend Access',
        description: 'The API token that lets MCP clients and scripts in as an admin.',
        icon: KeyRound,
        run: menu('JusttPrint Backend Access'),
        replaces: ['JusttPrint Backend Access'],
        embed: { dialog: 'server-access-dialog', open: 'openServerAccess' }
      }
    ]
  },
  {
    id: 'server',
    label: 'JusttPrint Backend',
    section: 'Server',
    description: 'The part of JusttPrint that runs in your container: its address and restarting it.',
    icon: Cpu,
    items: [
      {
        id: 'https',
        keywords: 'ssl tls certificate port lets encrypt',
        label: 'HTTPS / SSL',
        description: 'The port JusttPrint listens on, and a certificate for a secure https:// address.',
        icon: ShieldCheck,
        run: menu('HTTPS / SSL'),
        replaces: ['HTTPS / SSL'],
        embed: { dialog: 'https-settings-dialog', open: 'openHttpsSettings' }
      },
      {
        id: 'restart',
        label: 'Restart JusttPrint Backend',
        description: 'Needed after some changes. Disconnects everyone for a moment.',
        icon: RefreshCw,
        run: menu('Restart JusttPrint Backend'),
        replaces: ['Restart JusttPrint Backend']
      }
    ]
  },
  {
    id: 'backup',
    label: 'Backup',
    section: 'Server',
    description: 'Keep copies of your library’s details, and put one back.',
    icon: Archive,
    items: [
      {
        id: 'backup',
        keywords: 'restore export import versions schedule database',
        label: 'Backup and Restore',
        description: 'Automatic backups of your library’s details, and restoring one.',
        icon: Archive,
        run: menu('Backup/Restore'),
        replaces: ['Backup/Restore'],
        embed: { dialog: 'backup-restore-dialog', open: 'openBackupRestore' }
      }
    ]
  }
];

/** Groups that were renamed, split or merged: their old addresses (#/settings/advanced) still open the right one. */
export const SETTINGS_MOVED: Record<string, string> = { authentication: 'account', advanced: 'library', about: 'help' };

export const HELP: SettingsItem[] = [
  { id: 'whats-new', label: "What's New", description: 'The changes in this version.', icon: Gift, run: open('openWhatsNew') },
  {
    id: 'guide',
    label: 'Quick Start Guide',
    description: 'A short tour of JusttPrint.',
    icon: BookOpen,
    run: menu('Quick Start Guide'),
    replaces: ['Quick Start Guide']
  },
  { id: 'install', label: 'Install App', description: 'Add JusttPrint to your home screen or desktop.', icon: Smartphone, run: open('openInstallApp') },
  {
    id: 'shortcuts',
    label: 'Keyboard Shortcuts',
    description: 'Every shortcut in one list.',
    icon: Keyboard,
    run: menu('Keyboard Shortcuts'),
    replaces: ['Keyboard Shortcuts']
  },
  {
    id: 'docs',
    label: 'Installing and Setup',
    description: 'The README: Docker, environment variables, network shares.',
    icon: Info,
    run: menu('Server Mode Info'),
    replaces: ['Server Mode Info']
  },
  { id: 'github', label: 'GitHub', description: 'Releases, issues and source code.', icon: ExternalLink, run: menu('GitHub'), replaces: ['GitHub'] },
  {
    id: 'report',
    label: 'System Report',
    description: 'Details to include when reporting a problem.',
    icon: ClipboardList,
    run: menu('System Report'),
    replaces: ['System Report'],
    role: 'admin'
  },
  { id: 'about', label: 'About JusttPrint', description: 'Version, updates and license.', icon: Info, run: menu('About'), replaces: ['About'] }
];

/** The account button in the top bar. */
export const ACCOUNT: SettingsItem[] = [
  { id: 'account', label: 'My Account', description: '', icon: CircleUserRound, run: () => navigate('settings', 'account'), role: 'viewer' },
  { id: 'password', label: 'Change Password', description: '', icon: KeyRound, run: open('openChangePassword'), role: 'viewer' },
  { id: 'users', label: 'Users', description: '', icon: UserCog, run: () => navigate('settings', 'authentication') },
  { id: 'access', label: 'JusttPrint Backend Access', description: '', icon: KeyRound, run: menu('JusttPrint Backend Access') },
  { id: 'logout', label: 'Log Out', description: '', icon: LogOut, run: menu('Log Out'), role: 'viewer' }
];

const allowed = (role: string | null | undefined) => (item: NavItem) => roleAllows(role, item.role || 'viewer');

/** The sidebar's sections with the entries the user's role may use (none before anyone logs in). */
export const navFor = (role: string | null | undefined): NavSection[] =>
  role ? NAV.map((section) => ({ ...section, items: section.items.filter(allowed(role)) })).filter((section) => section.items.length > 0) : [];

/** The Models page's tools the user's role may use. */
export const toolsFor = (role: string | null | undefined): NavItem[] => (role ? MODEL_TOOLS.filter(allowed(role)) : []);

/** Settings, Help or account entries the user's role may use (settings default to admin, Help to viewer). */
export const itemsFor = (items: SettingsItem[], role: string | null | undefined, fallback: Role = 'admin') =>
  items.filter((item) => roleAllows(role, item.role || fallback));

/** Settings groups with at least one entry for this role. */
export const settingsFor = (role: string | null | undefined) =>
  SETTINGS.map((group) => ({ ...group, items: itemsFor(group.items, role) })).filter((group) => group.items.length > 0);

/** Old menu labels that have a place in the shell. */
export function replacedMenuLabels(): Set<string> {
  const labels = new Set<string>();
  const add = (item: { replaces?: string[] }) => item.replaces?.forEach((label) => labels.add(label));
  navItems().forEach(add);
  MODEL_TOOLS.forEach(add);
  SETTINGS.forEach((group) => group.items.forEach(add));
  HELP.forEach(add);
  ACCOUNT.forEach(add);
  return labels;
}
