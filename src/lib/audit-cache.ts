// In-memory result cache for the public audit APIs (per server instance).
// Repeat audits of the same URL within the TTL return the stored result
// instead of re-fetching and re-analysing the target site, which saves
// Fluid Active CPU on the Hobby plan. Throttles in each route still apply
// before the cache is consulted, and only successful results are stored.

const TTL_MS = 60 * 60 * 1000; // 1 hour
const MAX_ENTRIES = 200;

type Entry = { at: number; value: unknown };
const store = new Map<string, Entry>();

export function auditCacheGet<T>(key: string): T | null {
  const hit = store.get(key);
  if (!hit) return null;
  if (Date.now() - hit.at > TTL_MS) {
    store.delete(key);
    return null;
  }
  return hit.value as T;
}

export function auditCacheSet(key: string, value: unknown): void {
  if (store.size >= MAX_ENTRIES) {
    // Drop the oldest entry so memory stays bounded.
    const oldest = store.keys().next().value;
    if (oldest !== undefined) store.delete(oldest);
  }
  store.set(key, { at: Date.now(), value });
}
