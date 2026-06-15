import { Database } from "bun:sqlite";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { migrate } from "./schema.ts";
import { seedSystemUser } from "./seed.ts";

/** True for the in-memory db and Bun's anonymous/temp file forms. */
function isFilePath(path: string): boolean {
  return path !== ":memory:" && path !== "" && !path.startsWith(":");
}

/**
 * Open a sqlite database, enable foreign keys, run migrations and seed the
 * system user. Pass ":memory:" (the default) for an ephemeral in-memory db,
 * which is what the e2e tests use.
 */
export function openDb(path: string = ":memory:"): Database {
  // sqlite won't create missing parent directories, so do it ourselves.
  if (isFilePath(path)) mkdirSync(dirname(path), { recursive: true });
  const db = new Database(path, { create: true });
  // WAL improves concurrency for file-backed databases; harmless for :memory:.
  db.run("PRAGMA journal_mode = WAL");
  db.run("PRAGMA foreign_keys = ON");
  migrate(db);
  seedSystemUser(db);
  return db;
}

export type { Database };
