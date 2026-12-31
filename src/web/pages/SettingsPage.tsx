import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronRight, HelpCircle, SearchX } from 'lucide-react';
import { cx } from '../components/Button';
import { PageHeader } from '../components/PageHeader';
import { EmptyState } from '../components/Panel';
import { SearchBox } from '../components/SearchBox';
import { HELP, SETTINGS_MOVED, itemsFor, settingsFor, type SettingsGroup, type SettingsItem } from '../shell/nav';
import { navigate } from '../shell/routes';
import { Tabs } from '../components/Tabs';
import { useCurrentUser } from '../session';
import { EmbeddedDialog } from '../settings/EmbeddedDialog';
import { StorageCard } from '../shell/Storage';

/** One row: icon, name, what it does; the whole row opens it. */
export function SettingsRow({ item }: { item: SettingsItem }) {
  const Icon = item.icon;
  return (
    <li>
      <button type="button" className={cx('jp-settings-row', item.danger && 'is-danger')} onClick={item.run}>
        <span className="jp-settings-row__icon">
          <Icon size={18} aria-hidden="true" />
        </span>
        <span className="jp-settings-row__text">
          <span className="jp-settings-row__label">{item.label}</span>
          <span className="jp-settings-row__description">{item.description}</span>
        </span>
        <ChevronRight size={16} aria-hidden="true" className="jp-settings-row__chevron" />
      </button>
    </li>
  );
}

/** A settings form inside the page (its name and what it does are the group's heading, or its tab's). */
function EmbeddedSetting({ item }: { item: SettingsItem }) {
  if (!item.embed) return null;
  return (
    <section className="jp-settings-form" id={`setting-${item.id}`} aria-label={item.label}>
      <EmbeddedDialog dialogId={item.embed.dialog} opener={item.embed.open} />
    </section>
  );
}

/**
 * Which tab an address opens (#/settings/<group>, or #/settings/<form or item> inside one) and,
 * in a tab with several forms, which form: { group, form }.
 */
export function settingsView(groups: SettingsGroup[], section: string): { group: string; form: string | null } {
  const byGroup = groups.find((group) => group.id === section);
  const holder =
    byGroup ||
    groups.find((group) => group.items.some((item) => item.id === section)) ||
    groups.find((group) => group.id === SETTINGS_MOVED[section]) ||
    groups[0];
  if (!holder) return { group: '', form: null };
  const forms = holder.items.filter((item) => item.embed);
  const named = forms.find((item) => item.id === section);
  return { group: holder.id, form: named ? named.id : forms[0]?.id || null };
}

/** The settings that match what is typed, by name, what they do, their group, and other words for them. */
export function findSettings(groups: SettingsGroup[], text: string): { group: SettingsGroup; item: SettingsItem }[] {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return groups.flatMap((group) =>
    group.items
      .filter((item) => {
        const about = `${item.label} ${item.description} ${item.keywords ?? ''} ${group.label}`.toLowerCase();
        return words.every((word) => about.includes(word));
      })
      .map((item) => ({ group, item }))
  );
}

/**
 * Settings (spec §47) in tabs: one group at a time (General, Appearance, Library, …), chosen on
 * the left (across the top on narrow screens). A group with several settings forms (Integrations:
 * Thingiverse, MakerWorld, MCP Server) shows one form at a time, with tabs for the others; its
 * tools and actions are rows under it. The forms are the dialogs, opened in place
 * (settings/EmbeddedDialog.tsx). #/settings/<group> opens a tab, #/settings/<form> that form.
 * The groups are listed under headings (You, Library, Printing, Server) with a search above them;
 * Library Storage is in the Library group; Help is the last tab.
 */
export function SettingsPage({ section }: { section: string }) {
  const user = useCurrentUser();
  // Viewers and editors see only what their role can use (settings change the whole server).
  // Help is the last tab, for everyone (#/help opens it).
  const groups = useMemo(
    () => [
      ...settingsFor(user?.role),
      {
        id: 'help',
        label: 'Help',
        section: 'Help',
        description: 'Learn how JusttPrint works, or report a problem.',
        icon: HelpCircle,
        items: itemsFor(HELP, user?.role, 'viewer')
      }
    ],
    [user?.role]
  );
  const [search, setSearch] = useState('');
  const found = findSettings(groups, search);
  const view = settingsView(groups, section);
  const group = groups.find((g) => g.id === view.group);
  const forms = group ? group.items.filter((item) => item.embed) : [];
  const rows = group ? group.items.filter((item) => !item.embed) : [];
  const form = forms.find((item) => item.id === view.form) || null;

  // On narrow screens the tabs scroll sideways: keep the chosen one in view.
  useEffect(() => {
    const tab = document.getElementById(`settings-tab-${view.group}`);
    const strip = tab?.closest('.jp-settings-index');
    if (tab && strip && strip.scrollWidth > strip.clientWidth) {
      strip.scrollTo({ left: tab.offsetLeft - (strip.clientWidth - tab.offsetWidth) / 2, behavior: 'smooth' });
    }
  }, [view.group]);

  // A new tab or form starts at the top. A form named in the address is shown for a moment when
  // the page opens on it (a link such as Open MakerWorld Settings), not on every tab click.
  const arriving = useRef(true);
  useEffect(() => {
    const highlight = arriving.current;
    arriving.current = false;
    const timer = setTimeout(() => {
      const focused = document.activeElement as HTMLElement | null;
      if (focused && focused.closest('.jp-settings-panel')) focused.blur();
      document.querySelector('.jp-page')?.scrollTo({ top: 0 });
      const named = highlight && section && document.getElementById(`setting-${section}`);
      if (named && view.form === section && forms.length > 1) {
        named.classList.add('is-highlighted');
        setTimeout(() => named.classList.remove('is-highlighted'), 2500);
      }
    }, 120);
    return () => clearTimeout(timer);
  }, [section]);

  return (
    <div className="jp-page__inner jp-settings-page">
      <PageHeader
        title="Settings"
        description={
          user?.role === 'admin'
            ? 'Pick a group, or type what you want to change.'
            : `What your account (${user?.roleLabel ?? ''}) can change. An admin manages the rest.`
        }
      />
      <div className="jp-settings-layout">
        <div className="jp-settings-side">
          <SearchBox
            id="jp-settings-search"
            className="jp-settings-search"
            placeholder="Find a setting"
            label="Find a setting"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={(event) => event.key === 'Escape' && setSearch('')}
          />
          <nav className="jp-settings-index" aria-label="Settings">
            <ul role="tablist" aria-label="Settings groups" aria-orientation="vertical" id="jp-settings-tabs">
              {groups.map((g, index) => (
                <Fragment key={g.id}>
                  {g.section !== groups[index - 1]?.section && (
                    <li role="presentation" className="jp-settings-index__heading">
                      {g.section}
                    </li>
                  )}
                  <li role="presentation">
                    <button
                      type="button"
                      role="tab"
                      id={`settings-tab-${g.id}`}
                      aria-selected={g.id === view.group}
                      aria-controls={`settings-${g.id}`}
                      className={cx('jp-settings-index__link', g.id === view.group && 'is-active')}
                      onClick={() => {
                        setSearch('');
                        navigate('settings', g.id, { replace: true });
                      }}
                    >
                      <g.icon size={16} aria-hidden="true" />
                      <span>{g.label}</span>
                    </button>
                  </li>
                </Fragment>
              ))}
            </ul>
          </nav>
        </div>
        {search.trim() && (
          <section className="jp-card jp-settings-group jp-settings-panel jp-settings-found" aria-label="Settings found">
            {found.length ? (
              <ul className="jp-settings-list" id="jp-settings-found">
                {found.map(({ group: g, item }) => (
                  <SettingsRow
                    key={`${g.id}-${item.id}`}
                    item={{
                      ...item,
                      label: `${g.label} → ${item.label}`,
                      // A form opens in its group; anything else does what its row does.
                      run: () => {
                        if (!item.embed) return item.run();
                        setSearch('');
                        navigate('settings', item.id, { replace: true });
                      }
                    }}
                  />
                ))}
              </ul>
            ) : (
              <EmptyState icon={SearchX} title="No setting found">
                Try another word, such as folder, backup or password.
              </EmptyState>
            )}
          </section>
        )}
        {group && !search.trim() && (
          <section
            key={group.id}
            id={`settings-${group.id}`}
            role="tabpanel"
            aria-labelledby={`settings-tab-${group.id}`}
            className="jp-card jp-settings-group jp-settings-panel"
          >
            <header className="jp-settings-group__head">
              <h2 className="jp-settings-group__title">{group.label}</h2>
              <p className="jp-settings-group__description">{group.description}</p>
            </header>
            {group.id === 'library' && <StorageCard />}
            {forms.length > 1 && (
              <div className="jp-settings-subtabs">
                <Tabs<string>
                  label={`${group.label} settings`}
                  items={forms.map((item) => ({ id: item.id, label: item.label, icon: item.icon }))}
                  value={form?.id || ''}
                  onChange={(id) => navigate('settings', id, { replace: true })}
                />
              </div>
            )}
            {form && <p className="jp-settings-form__description">{form.description}</p>}
            {form && <EmbeddedSetting key={form.id} item={form} />}
            {rows.length > 0 && (
              <ul className="jp-settings-list">
                {rows.map((item) => (
                  <SettingsRow key={item.id} item={item} />
                ))}
              </ul>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
