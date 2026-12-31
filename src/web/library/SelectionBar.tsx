import { useSyncExternalStore } from 'react';
import { Button } from '../components/Button';
import { selection } from '../selection';
import { exitMultiEdit, selectAllShown } from './details';

/** How many models are chosen. */
export function useChosenCount(): number {
  return useSyncExternalStore(
    (listener) => selection.subscribe(listener),
    () => selection.size
  );
}

/**
 * Select on narrow screens (phones, tablets, small windows), where the panel for what is chosen
 * covers the models: the panel stays away while models are chosen, and this bar at the bottom has
 * the count, Select all, Edit (opens the panel) and Done.
 */
export function SelectionBar({ onEdit }: { onEdit: () => void }) {
  const chosen = useChosenCount();
  return (
    <div className="jp-selection-bar" id="jp-selection-bar" role="region" aria-label="Chosen models">
      <span className="jp-selection-bar__count" role="status">
        {chosen ? `${chosen.toLocaleString()} chosen` : 'Tap models to choose'}
      </span>
      <Button size="sm" variant="ghost" id="jp-selection-all" onClick={() => void selectAllShown()}>
        Select all
      </Button>
      <Button size="sm" variant="primary" id="jp-selection-edit" disabled={!chosen} onClick={onEdit}>
        Edit
      </Button>
      <Button size="sm" id="jp-selection-done" onClick={exitMultiEdit}>
        Done
      </Button>
    </div>
  );
}
