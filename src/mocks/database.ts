import { createDatabase, type Database } from "@/mocks/seed";

// Raise the number when the shape of the data changes.
const KEY = "murmur-mock-db-4";

let current: Database | null = null;

/** Kept for the browser session, so changes survive a page reload. */
export function db(): Database {
  if (current) return current;
  try {
    const saved = sessionStorage.getItem(KEY);
    current = saved ? (JSON.parse(saved) as Database) : createDatabase();
  } catch {
    current = createDatabase();
  }
  return current;
}

export function save(): void {
  if (!current) return;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    // Storage is full or blocked. The data still lives until the next reload.
  }
}

export function resetDatabase(): void {
  current = null;
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // Nothing was stored.
  }
}
