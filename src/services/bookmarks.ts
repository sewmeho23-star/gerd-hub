import { NewsItem } from '../types';

export interface BookmarkedArticle {
  article: NewsItem;
  bookmarkedAt: string;
}

const BOOKMARKS_STORAGE_KEY = 'gerd_hub_bookmarks_v1';

export function getBookmarkedArticles(): BookmarkedArticle[] {
  try {
    const raw = localStorage.getItem(BOOKMARKS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is BookmarkedArticle =>
        Boolean(
          entry &&
            typeof entry === 'object' &&
            'article' in entry &&
            (entry as BookmarkedArticle).article?.id
        )
    );
  } catch {
    return [];
  }
}

function saveBookmarkedArticles(items: BookmarkedArticle[]): void {
  try {
    localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore localStorage quota errors
  }
}

export function toggleArticleBookmark(article: NewsItem): {
  bookmarked: boolean;
  items: BookmarkedArticle[];
} {
  const current = getBookmarkedArticles();
  const exists = current.some((entry) => entry.article.id === article.id);

  if (exists) {
    const next = current.filter((entry) => entry.article.id !== article.id);
    saveBookmarkedArticles(next);
    return { bookmarked: false, items: next };
  }

  const next: BookmarkedArticle[] = [
    { article, bookmarkedAt: new Date().toISOString() },
    ...current,
  ];
  saveBookmarkedArticles(next);
  return { bookmarked: true, items: next };
}

export function removeArticleBookmark(articleId: string): BookmarkedArticle[] {
  const current = getBookmarkedArticles();
  const next = current.filter((entry) => entry.article.id !== articleId);
  saveBookmarkedArticles(next);
  return next;
}
