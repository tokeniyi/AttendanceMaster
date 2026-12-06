import { describe, expect, it } from "vitest";
import { resolveSessionWorkspaceKeyAction as resolve } from "./sessionWorkspaceKeyboard";

const base = {
  key: "",
  ctrlKey: false,
  metaKey: false,
  shiftKey: false,
  editableTarget: false,
  workspaceFocused: true,
  hasRows: true,
  hasFocusedRow: true,
};

describe("SessionWorkspace keyboard actions", () => {
  it.each([
    [{ key: "z", ctrlKey: true }, "undo"],
    [{ key: "Z", metaKey: true }, "undo"],
    [{ key: "z", metaKey: true, shiftKey: true }, "redo"],
    [{ key: "y", ctrlKey: true }, "redo"],
  ])("maps history shortcuts correctly", (override, expected) => {
    expect(resolve({ ...base, ...override })).toBe(expected);
  });

  it("maps arrow keys to row navigation only when the workspace has focus and rows", () => {
    expect(resolve({ ...base, key: "ArrowDown" })).toBe("next-row");
    expect(resolve({ ...base, key: "ArrowUp" })).toBe("previous-row");
    expect(resolve({ ...base, key: "ArrowDown", workspaceFocused: false })).toBeNull();
    expect(resolve({ ...base, key: "ArrowDown", hasRows: false })).toBeNull();
  });

  it("approves only when a row is selected and Enter belongs to the workspace", () => {
    expect(resolve({ ...base, key: "Enter" })).toBe("approve");
    expect(resolve({ ...base, key: "Enter", hasFocusedRow: false })).toBeNull();
    expect(resolve({ ...base, key: "Enter", workspaceFocused: false })).toBeNull();
  });

  it("leaves all keyboard input to editable controls", () => {
    expect(resolve({ ...base, key: "ArrowDown", editableTarget: true })).toBeNull();
    expect(resolve({ ...base, key: "z", ctrlKey: true, editableTarget: true })).toBeNull();
  });
});
