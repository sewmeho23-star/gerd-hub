import { safeClone } from './sanitize';

/**
 * Reads JSON state safely from browser localStorage with deep-cloned fallback.
 */
export function readLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return safeClone(fallback);
    }
    const parsed = JSON.parse(raw);
    return (parsed as T) ?? safeClone(fallback);
  } catch {
    return safeClone(fallback);
  }
}

/**
 * Writes JSON state safely to browser localStorage, ignoring storage quota errors.
 */
export function writeLocalJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}
