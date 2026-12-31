import { useEffect, useState, useSyncExternalStore } from 'react';
import { Menu as MenuIcon, X } from 'lucide-react';
import { library, type LibraryCounts } from '../api';
import { cx } from '../components/Button';
import { useCurrentUser } from '../session';
import { useAdopt } from './adopt';
import { useLibraryData } from './libraryData';
import { navFor, type NavItem, type NavSection } from './nav';
import { navigate, type PageId } from './routes';

/** Whether a media query matches, following resizes. */
export function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (listener) => {
      const list = window.matchMedia(query);
      list.addEventListener('change', listener);
      return () => list.removeEventListener('change', listener);
    },
    () => window.matchMedia(query).matches
  );
}

export function useQueueCount(): number {
  const counts = useLibraryData<LibraryCounts>(library.counts);
  return counts ? counts.queued + counts.printing : 0;
}

// ---- Collapsed or not: kept in this browser, from page to page -------------------------------

const COLLAPSED_KEY = 'jp-nav-collapsed';
const collapsedListeners = new Set<() => void>();
let collapsed = (() => {
  try {
    return localStorage.getItem(COLLAPSED_KEY) === '1';
  } catch {
    return false;
  }
})();

function setCollapsed(value: boolean) {
  collapsed = value;
  try {
    localStorage.setItem(COLLAPSED_KEY, value ? '1' : '0');
  } catch {
    // Private windows may refuse; the choice then lasts until a reload.
  }
  collapsedListeners.forEach((listener) => listener());
}

/** Whether ☰ has shrunk the sidebar to its icons. */
export function useNavCollapsed(): boolean {
  return useSyncExternalStore(
    (listener) => {
      collapsedListeners.add(listener);
      return () => collapsedListeners.delete(listener);
    },
    () => collapsed
  );
}

// ---- The sidebar -------------------------------------------------------------------------------

function NavRow({ item, page, badge }: { item: NavItem; page: PageId; badge: number }) {
  const Icon = item.icon;
  const current = item.page === page;
  return (
    <li className={cx('jp-nav__item', current && 'is-active')}>
      <button
        type="button"
        className={cx('jp-nav__row', current && 'is-active')}
        data-nav={item.label}
        aria-current={current ? 'page' : undefined}
        title={item.description ? `${item.label}: ${item.description}` : item.label}
        onClick={() => item.page && navigate(item.page)}
      >
        <Icon size={18} aria-hidden="true" />
        <span className="jp-nav__label">{item.label}</span>
        {badge > 0 && (
          <span className="jp-nav__badge" aria-label={`${badge} in the queue`}>
            {badge}
          </span>
        )}
      </button>
    </li>
  );
}

/**
 * The sidebar: every page on a dark rail, one click each, under the headings Library and Printing;
 * Settings stays at the bottom. ☰ shrinks it to icons (remembered in this browser). Tablets always
 * show the icons; on phones it is a drawer with the names. What runs in the background shows above
 * Settings.
 */
export function Sidebar({ page, onClose }: { page: PageId; onClose: () => void }) {
  const queue = useQueueCount();
  const user = useCurrentUser();
  const shrunk = useNavCollapsed();
  const phone = useMedia('(max-width: 700px)');
  const tablet = useMedia('(max-width: 1023px)');
  const rail = !phone && (shrunk || tablet);
  // Background job progress (src/web/scan/Progress.tsx).
  const [jobs, setJobs] = useState<HTMLDivElement | null>(null);
  useAdopt('#sidebar-progress-slot', jobs);
  const sections = navFor(user?.role);

  useEffect(() => {
    document.body.classList.toggle('jp-nav-collapsed', shrunk);
  }, [shrunk]);

  const list = (section: NavSection) => (
    <div key={section.id} className={cx('jp-nav__section', section.id === 'settings' && 'jp-nav__section--end')}>
      {section.label && (
        <div className="jp-nav__heading" id={`jp-nav-${section.id}`}>
          <span>{section.label}</span>
        </div>
      )}
      <ul className="jp-nav__list" aria-labelledby={section.label ? `jp-nav-${section.id}` : undefined}>
        {section.items.map((item) => (
          <NavRow key={item.id} item={item} page={page} badge={item.id === 'queue' ? queue : 0} />
        ))}
      </ul>
    </div>
  );
  return (
    <nav className={cx('jp-sidebar', rail && 'is-rail')} id="jp-sidebar" aria-label="Main">
      <button type="button" className="jp-sidebar__close jp-icon-btn jp-icon-btn--md" aria-label="Close menu" title="Close menu" onClick={onClose}>
        <X size={18} aria-hidden="true" />
      </button>
      <div className="jp-sidebar__head">
        <button
          type="button"
          id="jp-nav-toggle"
          className="jp-sidebar__toggle"
          aria-label={shrunk ? 'Expand menu' : 'Collapse menu'}
          title={shrunk ? 'Expand menu' : 'Collapse menu'}
          aria-expanded={!shrunk}
          onClick={() => setCollapsed(!shrunk)}
        >
          <MenuIcon size={20} aria-hidden="true" />
        </button>
        <button type="button" className="jp-brand" onClick={() => navigate('home')} title="Home">
          <span className="jp-brand__logo">
            <img src="assets/logo.png" alt="" />
          </span>
          <span className="jp-brand__text">
            <span className="jp-brand__name">JusttPrint</span>
            <span className="jp-brand__tagline">Your 3D Printing Library</span>
          </span>
        </button>
      </div>
      <div className="jp-nav">{sections.filter((section) => section.id !== 'settings').map(list)}</div>
      <div className="jp-jobs" ref={setJobs} />
      {sections.filter((section) => section.id === 'settings').map(list)}
    </nav>
  );
}
