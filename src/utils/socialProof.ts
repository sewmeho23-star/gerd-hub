import { AppItem, BookItem, NewsItem } from '../types';

export type TrustBadgeKind = 'verified' | 'trending' | 'new';

function hashKey(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function isRecentItem(isoDate?: string): boolean {
  if (!isoDate) return false;
  const ts = new Date(isoDate).getTime();
  if (Number.isNaN(ts)) return false;
  // Compare against reference horizon (within 4 days) or recent future-dated demo items
  const ageDays = Math.abs(Date.now() - ts) / (1000 * 60 * 60 * 24);
  return ageDays <= 5;
}

export function getEstimatedViewCount(kind: 'news' | 'app' | 'book', id: string, rawCount?: number): number {
  const numeric = typeof rawCount === 'number' && Number.isFinite(rawCount) && rawCount > 0 ? Math.floor(rawCount) : 0;
  if (numeric > 0) return numeric;
  const h = hashKey(`${kind}:${id}`);
  if (kind === 'app') return 2400 + (h % 28000);
  if (kind === 'book') return 1100 + (h % 9500);
  return 1350 + (h % 8400);
}

export function getAppTrustBadge(item: AppItem): TrustBadgeKind {
  const downloads = getEstimatedViewCount('app', item.id, item.downloads);
  if (downloads >= 12000) return 'trending';
  if (isRecentItem(item.created_at)) return 'new';
  return 'verified';
}

export function getBookTrustBadge(item: BookItem): TrustBadgeKind {
  const reads = getEstimatedViewCount('book', item.id, item.reads_count);
  if (reads >= 4500) return 'trending';
  if (isRecentItem(item.created_at)) return 'new';
  return 'verified';
}

export function getNewsTrustBadge(item: NewsItem): TrustBadgeKind {
  const h = hashKey(`news-badge:${item.id}`);
  if (isRecentItem(item.created_at) && h % 2 === 0) return 'new';
  if (h % 3 === 0) return 'trending';
  return 'verified';
}
