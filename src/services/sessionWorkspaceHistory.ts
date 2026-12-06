export interface HistoryState<T> {
  entries: T[];
  index: number;
}

export function createHistory<T>(initial: T): HistoryState<T> {
  return { entries: [initial], index: 0 };
}

/** Append an edit and discard any redo branch after the current cursor. */
export function appendHistory<T>(state: HistoryState<T>, value: T): HistoryState<T> {
  const entries = state.entries.slice(0, state.index + 1);
  entries.push(value);
  return { entries, index: entries.length - 1 };
}

export function undoHistory<T>(state: HistoryState<T>): HistoryState<T> {
  return state.index > 0 ? { ...state, index: state.index - 1 } : state;
}

export function redoHistory<T>(state: HistoryState<T>): HistoryState<T> {
  return state.index < state.entries.length - 1 ? { ...state, index: state.index + 1 } : state;
}

/** The active table width must be recalculated whenever a snapshot is restored. */
export function maxColumns<T extends { columns?: readonly unknown[] | null }>(rows: readonly T[]): number {
  return rows.reduce((max, row) => Math.max(max, row.columns?.length ?? 1), 1);
}
