export type SessionWorkspaceKeyAction =
  | "undo"
  | "redo"
  | "previous-row"
  | "next-row"
  | "approve"
  | null;

export interface SessionWorkspaceKeyInput {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
  editableTarget: boolean;
  workspaceFocused: boolean;
  hasRows: boolean;
  hasFocusedRow: boolean;
}

/** Resolve a keyboard event to a workspace action without touching the DOM. */
export function resolveSessionWorkspaceKeyAction(input: SessionWorkspaceKeyInput): SessionWorkspaceKeyAction {
  if (input.editableTarget) return null;

  const modifier = input.ctrlKey || input.metaKey;
  const key = input.key.toLowerCase();
  if (modifier && key === "z") return input.shiftKey ? "redo" : "undo";
  if (modifier && key === "y") return "redo";

  if (!input.workspaceFocused || !input.hasRows) return null;
  if (input.key === "ArrowDown") return "next-row";
  if (input.key === "ArrowUp") return "previous-row";
  if (input.key === "Enter" && input.hasFocusedRow) return "approve";
  return null;
}
