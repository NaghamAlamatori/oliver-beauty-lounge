import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { runMigrations } from "@/lib/db/schema";
import { seedInitialSalonDataIfEmpty } from "@/lib/db/seed";

const globalForDb = globalThis as unknown as {
  __oliverDb?: DatabaseSync;
  __oliverDbPath?: string;
};

export function resolveDatabasePath(): string {
  const configured = process.env.SQLITE_DB_PATH?.trim();
  if (configured) {
    return path.isAbsolute(configured)
      ? configured
      : path.resolve(/*turbopackIgnore: true*/ process.cwd(), configured);
  }
  return path.join(process.cwd(), "data", "oliver-beauty-lounge.db");
}

function initializeDatabase(dbPath: string): DatabaseSync {
  if (dbPath !== ":memory:") {
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  const db = new DatabaseSync(dbPath);
  db.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 5000;
    PRAGMA synchronous = NORMAL;
  `);

  runMigrations(db);
  if (process.env.OLIVER_SKIP_AUTO_SEED !== "1") {
    seedInitialSalonDataIfEmpty(db);
  }
  return db;
}

export function getDb(): DatabaseSync {
  if (typeof window !== "undefined") {
    throw new Error("لا يمكن الوصول إلى قاعدة البيانات من المتصفح مباشرة.");
  }

  const targetPath = resolveDatabasePath();

  if (globalForDb.__oliverDb && globalForDb.__oliverDbPath === targetPath) {
    return globalForDb.__oliverDb;
  }

  if (globalForDb.__oliverDb) {
    try {
      globalForDb.__oliverDb.close();
    } catch {
      // Ignore close errors when switching test DB path
    }
  }

  const db = initializeDatabase(targetPath);
  globalForDb.__oliverDb = db;
  globalForDb.__oliverDbPath = targetPath;
  return db;
}

export function resetDbForTesting(): void {
  if (globalForDb.__oliverDb) {
    try {
      globalForDb.__oliverDb.close();
    } catch {
      // Ignore
    }
    globalForDb.__oliverDb = undefined;
    globalForDb.__oliverDbPath = undefined;
  }
}

export function withTransaction<T>(fn: (db: DatabaseSync) => T): T {
  const db = getDb();
  db.exec("BEGIN IMMEDIATE;");
  try {
    const result = fn(db);
    db.exec("COMMIT;");
    return result;
  } catch (error) {
    try {
      db.exec("ROLLBACK;");
    } catch {
      // Ignore rollback failure if already rolled back
    }
    throw error;
  }
}

/**
 * Node's built-in SQLite returns null-prototype objects.
 * Convert to plain objects so Next.js Server/Client serialization works cleanly.
 */
export function toPlainRow<T extends Record<string, unknown>>(
  row: unknown
): T | null {
  if (!row || typeof row !== "object") return null;
  return { ...(row as T) };
}

export function toPlainRows<T extends Record<string, unknown>>(
  rows: unknown[]
): T[] {
  return rows.map((row) => ({ ...(row as T) }));
}

export function isDatabaseReady(): boolean {
  try {
    const db = getDb();
    const row = db
      .prepare("SELECT 1 AS ok FROM salon_settings WHERE id = 1")
      .get() as { ok?: number } | undefined;
    return row?.ok === 1;
  } catch {
    return false;
  }
}
