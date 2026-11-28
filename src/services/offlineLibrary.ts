/**
 * Unified Offline Reading & Resource Library
 * Uses localforage (IndexedDB + localStorage fallback) to save Articles, Books/PDFs, and Apps
 * so users can access, read, and browse them completely offline with zero mobile data.
 */

import localforage from 'localforage';
import { AppItem, BookItem, NewsItem } from '../types';

export type OfflineItemKind = 'news' | 'book' | 'app';

export interface OfflineSavedItem {
  id: string; // `${kind}:${item.id}`
  kind: OfflineItemKind;
  itemId: string;
  title: string;
  category: string;
  summary: string;
  thumbnailUrl: string;
  savedAt: string;
  sizeBytes: number;
  data: NewsItem | BookItem | AppItem;
}

const OFFLINE_EVENT = 'gerdhub:offline-library-changed';

const libraryStore = localforage.createInstance({
  name: 'gerd-hub-unified-offline',
  storeName: 'saved_resources',
  description: 'Saved Articles, Books, and Apps for 100% offline access',
  driver: [localforage.INDEXEDDB, localforage.LOCALSTORAGE],
});

function notifyChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OFFLINE_EVENT));
  }
}

export function makeOfflineId(kind: OfflineItemKind, itemId: string): string {
  return `${kind}:${itemId}`;
}

export async function isItemSavedOffline(
  kind: OfflineItemKind,
  itemId: string
): Promise<boolean> {
  try {
    const key = makeOfflineId(kind, itemId);
    const existing = await libraryStore.getItem<OfflineSavedItem>(key);
    return Boolean(existing);
  } catch {
    return false;
  }
}

export async function saveItemOffline(
  kind: OfflineItemKind,
  item: NewsItem | BookItem | AppItem
): Promise<OfflineSavedItem> {
  const key = makeOfflineId(kind, item.id);
  const jsonStr = JSON.stringify(item);
  const approximateBytes = new Blob([jsonStr]).size;

  let summary = '';
  let thumbnailUrl = '';
  let category = '';

  if (kind === 'news') {
    const n = item as NewsItem;
    summary = n.excerpt || n.content.slice(0, 140);
    thumbnailUrl = n.thumbnail_url || '';
    category = n.category || 'Article';
  } else if (kind === 'book') {
    const b = item as BookItem;
    summary = b.description.slice(0, 140);
    thumbnailUrl = b.cover_url || '';
    category = b.category || `${b.page_count} Pages`;
  } else {
    const a = item as AppItem;
    summary = a.description.slice(0, 140);
    thumbnailUrl = a.icon_url || a.thumbnail_url || '';
    category = a.category || `${a.size_mb} MB`;
  }

  const record: OfflineSavedItem = {
    id: key,
    kind,
    itemId: item.id,
    title: item.title,
    category,
    summary,
    thumbnailUrl,
    savedAt: new Date().toISOString(),
    sizeBytes: approximateBytes,
    data: item,
  };

  await libraryStore.setItem(key, record);
  notifyChange();
  return record;
}

export async function removeOfflineItem(
  kind: OfflineItemKind,
  itemId: string
): Promise<void> {
  const key = makeOfflineId(kind, itemId);
  await libraryStore.removeItem(key);
  notifyChange();
}

export async function toggleItemOffline(
  kind: OfflineItemKind,
  item: NewsItem | BookItem | AppItem
): Promise<boolean> {
  const saved = await isItemSavedOffline(kind, item.id);
  if (saved) {
    await removeOfflineItem(kind, item.id);
    return false;
  } else {
    await saveItemOffline(kind, item);
    return true;
  }
}

export async function listAllOfflineSaved(): Promise<OfflineSavedItem[]> {
  try {
    const keys = await libraryStore.keys();
    const records = await Promise.all(
      keys.map((k) => libraryStore.getItem<OfflineSavedItem>(k))
    );
    return records
      .filter((r): r is OfflineSavedItem => Boolean(r && r.data))
      .sort((a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime());
  } catch {
    return [];
  }
}

export async function getOfflineSavedCount(): Promise<number> {
  try {
    const keys = await libraryStore.keys();
    return keys.length;
  } catch {
    return 0;
  }
}

export async function clearAllOfflineLibrary(): Promise<void> {
  try {
    await libraryStore.clear();
    notifyChange();
  } catch {
    // Ignore clear error
  }
}
