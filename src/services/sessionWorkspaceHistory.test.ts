import { describe, expect, it } from "vitest";
import {
  appendHistory,
  createHistory,
  maxColumns,
  redoHistory,
  undoHistory,
} from "./sessionWorkspaceHistory";

type Row = { columns: string[] };

describe("SessionWorkspace history", () => {
  it("starts with one snapshot and derives the initial column count", () => {
    const initial: Row[] = [{ columns: ["Name", "Present"] }];
    const history = createHistory(initial);

    expect(history).toEqual({ entries: [initial], index: 0 });
    expect(maxColumns(history.entries[history.index])).toBe(2);
  });

  it("undoes and redoes snapshots while keeping the cursor aligned", () => {
    const first: Row[] = [{ columns: ["Name"] }];
    const second: Row[] = [{ columns: ["Name", "Present"] }];
    let history = createHistory(first);
    history = appendHistory(history, second);

    history = undoHistory(history);
    expect(history.entries[history.index]).toBe(first);
    expect(maxColumns(history.entries[history.index])).toBe(1);

    history = redoHistory(history);
    expect(history.entries[history.index]).toBe(second);
    expect(maxColumns(history.entries[history.index])).toBe(2);
  });

  it("does not move beyond either history boundary", () => {
    const initial: Row[] = [{ columns: ["A"] }];
    const history = createHistory(initial);

    expect(undoHistory(history)).toBe(history);
    expect(redoHistory(history)).toBe(history);
  });

  it("drops redo snapshots when a new edit follows undo", () => {
    const first: Row[] = [{ columns: ["A"] }];
    const second: Row[] = [{ columns: ["A", "B"] }];
    const replacement: Row[] = [{ columns: ["A", "C", "D"] }];
    let history = appendHistory(createHistory(first), second);
    history = undoHistory(history);
    history = appendHistory(history, replacement);

    expect(history.entries).toEqual([first, replacement]);
    expect(history.index).toBe(1);
    expect(redoHistory(history)).toBe(history);
    expect(maxColumns(history.entries[history.index])).toBe(3);
  });

  it("keeps multiple consecutive cursor moves based on the latest state", () => {
    const snapshots = [[{ columns: ["1"] }], [{ columns: ["1", "2"] }], [{ columns: ["1", "2", "3"] }]];
    let history = createHistory(snapshots[0]);
    history = appendHistory(history, snapshots[1]);
    history = appendHistory(history, snapshots[2]);
    history = undoHistory(history);
    history = undoHistory(history);
    history = redoHistory(history);

    expect(history.index).toBe(1);
    expect(history.entries[history.index]).toBe(snapshots[1]);
    expect(maxColumns(history.entries[history.index])).toBe(2);
  });
});
