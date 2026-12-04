// lib/services/permissions.ts
export type Role = "admin" | "midwife";

export type TableAction = "view" | "edit" | "delete";

const MATRIX: Record<Role, ReadonlySet<TableAction>> = {
  admin:   new Set(["view", "edit", "delete"]),
  midwife: new Set(["view"]),
};

/**
 * Fail-safe permission check.
 * - Known roles are looked up in the matrix.
 * - Unknown / null role falls back to view-only (never elevated, never throws).
 */
export function can(
  role: string | null | undefined,
  action: TableAction,
): boolean {
  const allowed =
    role === "admin" || role === "midwife" ? MATRIX[role] : null;

  if (allowed) return allowed.has(action);

  // Unknown/missing role → view-only. The target page re-checks auth.
  return action === "view";
}