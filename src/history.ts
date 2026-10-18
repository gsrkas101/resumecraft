import { useSyncExternalStore } from 'react';
import { useResume } from './store';
import type { ResumeData, ThemeSettings } from './types';

/**
 * In-memory undo/redo for the active resume's content and design. Every store
 * change to `data` or `theme` is recorded; switching resumes starts a fresh history.
 */

interface Snapshot {
  data: ResumeData;
  theme: ThemeSettings;
}

const LIMIT = 100;
/**
 * Consecutive changes from the same text field or slider (a burst of typing, a drag)
 * closer together than this undo as one step. Button clicks are always their own step.
 */
const COALESCE_MS = 700;

let past: Snapshot[] = [];
let future: Snapshot[] = [];
let lastChange = 0;
let lastField: Element | null = null;
let applying = false;
let version = 0;
const listeners = new Set<() => void>();

function emit() {
  version++;
  listeners.forEach((l) => l());
}

useResume.subscribe((s, prev) => {
  if (s.activeId !== prev.activeId) {
    past = [];
    future = [];
    lastField = null;
    emit();
    return;
  }
  if (applying || (s.data === prev.data && s.theme === prev.theme)) return;
  const now = Date.now();
  const focused = document.activeElement;
  const field =
    focused instanceof HTMLInputElement || focused instanceof HTMLTextAreaElement ? focused : null;
  const continues =
    past.length > 0 && field !== null && field === lastField && now - lastChange <= COALESCE_MS;
  if (!continues) {
    past.push({ data: prev.data, theme: prev.theme });
    if (past.length > LIMIT) past.shift();
  }
  lastChange = now;
  lastField = field;
  future = [];
  emit();
});

function apply(snap: Snapshot) {
  applying = true;
  try {
    useResume.setState({ data: snap.data, theme: snap.theme });
  } finally {
    applying = false;
  }
  // The next edit always starts a new step rather than merging into the restored one.
  lastField = null;
  emit();
}

export function undo(): void {
  const snap = past.pop();
  if (!snap) return;
  const { data, theme } = useResume.getState();
  future.push({ data, theme });
  apply(snap);
}

export function redo(): void {
  const snap = future.pop();
  if (!snap) return;
  const { data, theme } = useResume.getState();
  past.push({ data, theme });
  apply(snap);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useHistory(): { canUndo: boolean; canRedo: boolean } {
  useSyncExternalStore(subscribe, () => version);
  return { canUndo: past.length > 0, canRedo: future.length > 0 };
}
