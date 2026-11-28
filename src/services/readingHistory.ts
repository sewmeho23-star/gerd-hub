import { NewsItem } from '../types';

export interface HistoryArticleEntry {
  article: NewsItem;
  viewedAt: string;
}

const HISTORY_STORAGE_KEY = 'gerd_hub_reading_history_v1';
export const MAX_RECENT_HISTORY = 10;

export function getReadingHistory(): HistoryArticleEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (entry): entry is HistoryArticleEntry =>
          Boolean(
            entry &&
              typeof entry === 'object' &&
              'article' in entry &&
              (entry as HistoryArticleEntry).article?.id
          )
      )
      .slice(0, MAX_RECENT_HISTORY);
  } catch {
    return [];
  }
}

function saveReadingHistory(items: HistoryArticleEntry[]): void {
  try {
    localStorage.setItem(
      HISTORY_STORAGE_KEY,
      JSON.stringify(items.slice(0, MAX_RECENT_HISTORY))
    );
  } catch {
    // Ignore localStorage quota errors
  }
}

export function recordArticleView(article: NewsItem): HistoryArticleEntry[] {
  const current = getReadingHistory().filter(
    (entry) => entry.article.id !== article.id
  );
  const next: HistoryArticleEntry[] = [
    { article, viewedAt: new Date().toISOString() },
    ...current,
  ].slice(0, MAX_RECENT_HISTORY);
  saveReadingHistory(next);
  return next;
}

export function removeHistoryItem(articleId: string): HistoryArticleEntry[] {
  const next = getReadingHistory().filter(
    (entry) => entry.article.id !== articleId
  );
  saveReadingHistory(next);
  return next;
}

export function clearReadingHistory(): void {
  try {
    localStorage.removeItem(HISTORY_STORAGE_KEY);
  } catch {
    // Ignore localStorage removal errors
  }
}
