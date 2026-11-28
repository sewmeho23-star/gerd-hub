import localforage from 'localforage';
import { NewsItem } from '../types';

export interface OfflineArticleRecord {
  article: NewsItem;
  savedAt: string;
  imageKeys: string[];
  cachedImageCount: number;
  skippedImageCount: number;
  totalBytes: number;
}

const articleStore = localforage.createInstance({
  name: 'gerd-hub-offline',
  storeName: 'articles',
  description: 'Saved Education Blog articles for offline reading',
  driver: [localforage.INDEXEDDB, localforage.LOCALSTORAGE],
});

const imageStore = localforage.createInstance({
  name: 'gerd-hub-offline',
  storeName: 'article_images',
  description: 'Cached image blobs for offline Education Blog articles',
  driver: [localforage.INDEXEDDB, localforage.LOCALSTORAGE],
});

export function collectArticleImageUrls(article: NewsItem): string[] {
  const urls = new Set<string>();
  if (article.thumbnail_url?.trim()) {
    urls.add(article.thumbnail_url.trim());
  }
  if (Array.isArray(article.media_gallery)) {
    for (const slide of article.media_gallery) {
      if (slide.type === 'image' && slide.url?.trim()) {
        urls.add(slide.url.trim());
      } else if (slide.type === 'video' && slide.poster_url?.trim()) {
        urls.add(slide.poster_url.trim());
      }
    }
  }
  return Array.from(urls);
}

async function fetchImageAsBlob(url: string): Promise<Blob | null> {
  try {
    const isSpecialScheme = url.startsWith('data:') || url.startsWith('blob:');
    if (isSpecialScheme) {
      const res = await fetch(url);
      if (!res.ok) return null;
      return await res.blob();
    }

    const resolved = new URL(url, window.location.origin);
    const sameOrigin = resolved.origin === window.location.origin;
    const res = await fetch(resolved.href, sameOrigin ? undefined : { mode: 'cors' });
    if (!res.ok) return null;
    const blob = await res.blob();
    if (!blob || blob.size === 0) return null;
    return blob;
  } catch {
    return null;
  }
}

export async function saveArticleForOffline(
  article: NewsItem
): Promise<OfflineArticleRecord> {
  const imageUrls = collectArticleImageUrls(article);
  const cachedKeys: string[] = [];
  let skippedImageCount = 0;
  let imageBytes = 0;

  await Promise.all(
    imageUrls.map(async (url) => {
      const existing = await imageStore.getItem<Blob>(url);
      if (existing instanceof Blob) {
        cachedKeys.push(url);
        imageBytes += existing.size;
        return;
      }

      const blob = await fetchImageAsBlob(url);
      if (blob) {
        await imageStore.setItem(url, blob);
        cachedKeys.push(url);
        imageBytes += blob.size;
      } else {
        skippedImageCount += 1;
      }
    })
  );

  const articleBytes = new Blob([JSON.stringify(article)]).size;
  const record: OfflineArticleRecord = {
    article,
    savedAt: new Date().toISOString(),
    imageKeys: cachedKeys,
    cachedImageCount: cachedKeys.length,
    skippedImageCount,
    totalBytes: articleBytes + imageBytes,
  };

  await articleStore.setItem(article.id, record);
  return record;
}

export async function getOfflineArticle(
  articleId: string
): Promise<OfflineArticleRecord | null> {
  try {
    const record = await articleStore.getItem<OfflineArticleRecord>(articleId);
    return record || null;
  } catch {
    return null;
  }
}

export async function removeOfflineArticle(articleId: string): Promise<void> {
  const existing = await getOfflineArticle(articleId);
  await articleStore.removeItem(articleId);

  if (!existing?.imageKeys?.length) return;

  // Preserve any image URL still referenced by another saved article
  const remainingKeys = await articleStore.keys();
  const stillReferenced = new Set<string>();
  for (const key of remainingKeys) {
    const rec = await articleStore.getItem<OfflineArticleRecord>(key);
    rec?.imageKeys?.forEach((imgUrl) => stillReferenced.add(imgUrl));
  }

  await Promise.all(
    existing.imageKeys
      .filter((url) => !stillReferenced.has(url))
      .map((url) => imageStore.removeItem(url))
  );
}

export async function getOfflineImageObjectUrls(
  urls: string[]
): Promise<{ objectUrls: Record<string, string>; revokeAll: () => void }> {
  const objectUrls: Record<string, string> = {};
  const created: string[] = [];

  await Promise.all(
    urls.map(async (url) => {
      try {
        const blob = await imageStore.getItem<Blob>(url);
        if (blob instanceof Blob) {
          const objectUrl = URL.createObjectURL(blob);
          objectUrls[url] = objectUrl;
          created.push(objectUrl);
        }
      } catch {
        // Ignore individual blob read errors
      }
    })
  );

  return {
    objectUrls,
    revokeAll: () => {
      for (const objUrl of created) {
        try {
          URL.revokeObjectURL(objUrl);
        } catch {
          // Ignore revoke errors
        }
      }
    },
  };
}

export async function listOfflineArticleIds(): Promise<string[]> {
  try {
    return await articleStore.keys();
  } catch {
    return [];
  }
}

export async function listOfflineArticles(): Promise<OfflineArticleRecord[]> {
  try {
    const keys = await articleStore.keys();
    const records = await Promise.all(
      keys.map((key) => articleStore.getItem<OfflineArticleRecord>(key))
    );
    return records
      .filter((r): r is OfflineArticleRecord => Boolean(r?.article))
      .sort((a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime());
  } catch {
    return [];
  }
}

export async function clearAllOfflineArticles(): Promise<void> {
  try {
    await Promise.all([articleStore.clear(), imageStore.clear()]);
  } catch {
    // Ignore clear errors
  }
}
