import { BookItem, NewsItem } from '../types';

export interface ContinueReadingEntry {
  kind: 'book' | 'news';
  id: string;
  title: string;
  subtitle: string;
  thumbnailUrl: string;
  openedAt: string;
  currentPage?: number;
  totalPages?: number;
  progressPct: number;
  book?: BookItem;
  article?: NewsItem;
}

const CONTINUE_STORAGE_KEY = 'gerd_hub_continue_reading_v1';
const MAX_CONTINUE_ITEMS = 12;

export function getContinueReadingList(): ContinueReadingEntry[] {
  try {
    const raw = localStorage.getItem(CONTINUE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (entry): entry is ContinueReadingEntry =>
          Boolean(
            entry &&
              typeof entry === 'object' &&
              'id' in entry &&
              'kind' in entry &&
              ((entry as ContinueReadingEntry).kind === 'book' ||
                (entry as ContinueReadingEntry).kind === 'news')
          )
      )
      .slice(0, MAX_CONTINUE_ITEMS);
  } catch {
    return [];
  }
}

function saveContinueReadingList(items: ContinueReadingEntry[]): void {
  try {
    localStorage.setItem(
      CONTINUE_STORAGE_KEY,
      JSON.stringify(items.slice(0, MAX_CONTINUE_ITEMS))
    );
  } catch {
    // Ignore localStorage quota errors
  }
}

export function recordContinueArticle(
  article: NewsItem,
  progressPct?: number
): ContinueReadingEntry[] {
  const currentList = getContinueReadingList();
  const existing = currentList.find((e) => e.kind === 'news' && e.id === article.id);
  const nextPct =
    typeof progressPct === 'number'
      ? Math.max(existing?.progressPct ?? 0, Math.min(100, Math.round(progressPct)))
      : existing?.progressPct ?? 12;

  const entry: ContinueReadingEntry = {
    kind: 'news',
    id: article.id,
    title: article.title,
    subtitle: article.category || 'Education Blog',
    thumbnailUrl: article.thumbnail_url,
    openedAt: new Date().toISOString(),
    progressPct: Math.max(8, nextPct),
    article,
  };

  const next = [
    entry,
    ...currentList.filter((e) => !(e.kind === 'news' && e.id === article.id)),
  ].slice(0, MAX_CONTINUE_ITEMS);
  saveContinueReadingList(next);
  return next;
}

export function recordContinueBook(
  book: BookItem,
  currentPage = 1,
  totalPages?: number
): ContinueReadingEntry[] {
  const currentList = getContinueReadingList();
  const existing = currentList.find((e) => e.kind === 'book' && e.id === book.id);
  const safeTotal = Math.max(1, totalPages || book.page_count || existing?.totalPages || 1);
  const safePage = Math.max(1, Math.min(safeTotal, currentPage || existing?.currentPage || 1));
  const computedPct = Math.max(
    safePage > 1 ? Math.round((safePage / safeTotal) * 100) : Math.round((1 / safeTotal) * 100),
    existing?.progressPct ?? 0
  );

  const entry: ContinueReadingEntry = {
    kind: 'book',
    id: book.id,
    title: book.title,
    subtitle: book.author || 'Digital PDF',
    thumbnailUrl: book.cover_url,
    openedAt: new Date().toISOString(),
    currentPage: safePage,
    totalPages: safeTotal,
    progressPct: Math.min(100, computedPct),
    book,
  };

  const next = [
    entry,
    ...currentList.filter((e) => !(e.kind === 'book' && e.id === book.id)),
  ].slice(0, MAX_CONTINUE_ITEMS);
  saveContinueReadingList(next);
  return next;
}

export function getSavedBookProgress(bookId: string): ContinueReadingEntry | null {
  return getContinueReadingList().find((e) => e.kind === 'book' && e.id === bookId) || null;
}

export function removeContinueReadingItem(
  kind: 'book' | 'news',
  id: string
): ContinueReadingEntry[] {
  const next = getContinueReadingList().filter(
    (entry) => !(entry.kind === kind && entry.id === id)
  );
  saveContinueReadingList(next);
  return next;
}

export function clearContinueReading(): void {
  try {
    localStorage.removeItem(CONTINUE_STORAGE_KEY);
  } catch {
    // Ignore errors
  }
}
