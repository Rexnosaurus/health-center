export type Role = "admin" | "midwife" | "bhw";

export type TableAction = "view" | "edit" | "delete";

const MATRIX: Record<Role, ReadonlySet<TableAction>> = {
  admin:   new Set(["view", "edit", "delete"]),
  midwife: new Set(["view"]),
  bhw: new Set (["view"])
};

export function can(
  role: string | null | undefined,
  action: TableAction,
): boolean {
  const allowed =
    role === "admin" || role === "midwife" || role === "bhw" ? MATRIX[role] : null;

  if (allowed) return allowed.has(action);

  // Unknown/missing role → view-only. The target page re-checks auth.
  return action === "view";
}