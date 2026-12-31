import { describe, expect, it } from 'vitest';
import { Settings, Sparkles } from 'lucide-react';
import type { SettingsGroup } from '../shell/nav';
import { findSettings, settingsView } from './SettingsPage';

const item = (id: string, embed = false) => ({
  id,
  label: id,
  description: '',
  icon: embed ? Settings : Sparkles,
  run: () => {},
  ...(embed ? { embed: { dialog: `${id}-dialog`, open: 'x' } } : {})
});
const groups: SettingsGroup[] = [
  { id: 'general', label: 'General', section: 'Library', description: '', icon: Settings, items: [item('performance', true)] },
  {
    id: 'integrations',
    label: 'Integrations',
    section: 'Library',
    description: '',
    icon: Settings,
    items: [item('thingiverse', true), item('makerworld', true), item('mcp', true)]
  },
  { id: 'advanced', label: 'Advanced', section: 'Library', description: '', icon: Settings, items: [item('report')] }
];

describe('the Settings tabs', () => {
  it('open the group the address names, and its first form', () => {
    expect(settingsView(groups, 'integrations')).toEqual({ group: 'integrations', form: 'thingiverse' });
    expect(settingsView(groups, '')).toEqual({ group: 'general', form: 'performance' });
    expect(settingsView(groups, 'nope')).toEqual({ group: 'general', form: 'performance' });
  });

  it('open the tab of a form or row the address names', () => {
    expect(settingsView(groups, 'makerworld')).toEqual({ group: 'integrations', form: 'makerworld' });
    expect(settingsView(groups, 'report')).toEqual({ group: 'advanced', form: null });
    expect(settingsView([], 'x')).toEqual({ group: '', form: null });
  });

  it('open the group an old address moved to, when there is one', () => {
    const now: SettingsGroup[] = [
      ...groups,
      { id: 'account', label: 'My Account', section: 'You', description: '', icon: Settings, items: [item('password')] }
    ];
    expect(settingsView(now, 'authentication')).toEqual({ group: 'account', form: null });
  });
});

describe('Find a setting', () => {
  const list: SettingsGroup[] = [
    {
      id: 'backup',
      label: 'Backup',
      section: 'Server',
      description: '',
      icon: Settings,
      items: [{ ...item('backup', true), description: 'Automatic backups.', keywords: 'restore export' }]
    },
    { id: 'printers', label: 'Filament & Printers', section: 'Printing', description: '', icon: Settings, items: [{ ...item('alerts'), label: 'Alerts' }] }
  ];
  const ids = (text: string) => findSettings(list, text).map((hit) => hit.item.id);

  it('looks in names, descriptions, groups and other words, needing every word', () => {
    expect(ids('restore')).toEqual(['backup']);
    expect(ids('AUTOMATIC backup')).toEqual(['backup']);
    expect(ids('printers')).toEqual(['alerts']);
    expect(ids('restore printers')).toEqual([]);
    expect(ids('  ')).toEqual([]);
  });
});
