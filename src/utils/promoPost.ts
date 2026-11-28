import type { AppItem, BookItem, NewsItem } from '../types.ts';
import { getAppPath, getBookPath, getPostPath } from './seo.ts';

export type PromoResourceInput =
  | { kind: 'news'; item: NewsItem }
  | { kind: 'app'; item: AppItem }
  | { kind: 'book'; item: BookItem };

function trimSummary(raw: string, maxLen = 140): string {
  const clean = (raw || '').replace(/\s+/g, ' ').trim();
  if (!clean) return 'Free curated resource available now on Gerd Hub.';
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
}

export function buildTrackedResourceUrl(
  resource: PromoResourceInput,
  baseUrl: string,
  refCode: string
): string {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const cleanCode = (refCode || 'ADMIN-GERD').trim().toUpperCase();

  let path = '/';
  if (resource.kind === 'news') {
    path = getPostPath(resource.item);
  } else if (resource.kind === 'app') {
    path = getAppPath(resource.item);
  } else {
    path = getBookPath(resource.item);
  }

  return `${cleanBase}${path}?ref=${encodeURIComponent(cleanCode)}`;
}

export function generatePromoPost(
  resource: PromoResourceInput,
  baseUrl: string,
  refCode: string
): string {
  const trackedUrl = buildTrackedResourceUrl(resource, baseUrl, refCode);

  if (resource.kind === 'app') {
    const app = resource.item;
    const summary = trimSummary(app.description, 130);
    const sizeText =
      typeof app.size_mb === 'number' && Number.isFinite(app.size_mb)
        ? `${app.size_mb.toFixed(1)} MB`
        : 'Lightweight';
    return [
      `📱 *${app.title}* (v${app.version || '1.0.0'} · ${sizeText})`,
      `${summary}`,
      ``,
      `✅ Verified Android APK · Free on Gerd Hub`,
      `⬇️ Download now: ${trackedUrl}`,
    ].join('\n');
  }

  if (resource.kind === 'book') {
    const book = resource.item;
    const summary = trimSummary(book.description, 130);
    const pagesText =
      typeof book.page_count === 'number' && book.page_count > 0
        ? `${book.page_count} pages`
        : 'PDF Handbook';
    return [
      `📖 *${book.title}* — by ${book.author || 'Gerd Hub'}`,
      `${summary}`,
      ``,
      `📄 ${pagesText} · Instant Mobile PDF Reader`,
      `👉 Read free PDF: ${trackedUrl}`,
    ].join('\n');
  }

  const article = resource.item;
  const summary = trimSummary(article.excerpt || article.content, 135);
  return [
    `✨ *${article.title}*`,
    `🏷️ ${article.category || 'Education Blog'}`,
    ``,
    `${summary}`,
    ``,
    `📚 Read full guide & save offline: ${trackedUrl}`,
  ].join('\n');
}
