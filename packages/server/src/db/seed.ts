import type { Database } from "bun:sqlite";

/** Stable id of the single built-in system user. */
export const SYSTEM_USER_ID = "system";

/** Insert the system user if it is not already present (idempotent). */
export function seedSystemUser(db: Database): void {
  db.run(
    `INSERT INTO users (id, name, role, created_at)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(id) DO NOTHING`,
    [SYSTEM_USER_ID, "System", "system", new Date().toISOString()],
  );
}
