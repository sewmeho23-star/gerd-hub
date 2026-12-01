import type { AppLanguage } from '../types';

export function formatPublishedDate(isoString?: string, lang: AppLanguage = 'en'): string {
  if (!isoString) return 'Nov 20, 2026';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Nov 20, 2026';
  try {
    const locale =
      lang === 'am'
        ? 'am-ET'
        : lang === 'ar'
          ? 'ar-SA'
          : lang === 'om'
            ? 'om-ET'
            : lang === 'ti'
              ? 'ti-ET'
              : 'en-US';
    return date.toLocaleDateString(locale, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

export function formatCompactCount(num: unknown): string {
  const n = typeof num === 'number' ? num : Number(num);
  if (!Number.isFinite(n) || n < 0) return '0';
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(Math.floor(n));
}

export function formatSizeMb(val: unknown): string {
  if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
    return `${val.toFixed(1)} MB`;
  }
  if (typeof val === 'string') {
    const parsed = parseFloat(val.replace(/[^0-9.]/g, ''));
    if (Number.isFinite(parsed) && parsed > 0) {
      return `${parsed.toFixed(1)} MB`;
    }
  }
  return '— MB';
}

export function formatPageCount(val: unknown): number {
  const n = typeof val === 'number' ? val : Number(val);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

export function parseYouTubeEmbedUrl(url: string): string | null {
  if (typeof url !== 'string' || !url.trim()) return null;
  try {
    const parsed = new URL(url.trim(), window.location.origin);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    const host = parsed.hostname.toLowerCase();
    if (host === 'youtu.be' || host.endsWith('.youtu.be')) {
      const id = parsed.pathname.replace('/', '').replace(/[^a-zA-Z0-9_-]/g, '').trim();
      return id ? `https://www.youtube-nocookie.com/embed/${id}?rel=0` : null;
    }
    if (host === 'youtube.com' || host.endsWith('.youtube.com') || host === 'youtube-nocookie.com' || host.endsWith('.youtube-nocookie.com')) {
      const v = parsed.searchParams.get('v')?.replace(/[^a-zA-Z0-9_-]/g, '');
      if (v) return `https://www.youtube-nocookie.com/embed/${v}?rel=0`;
      if (parsed.pathname.startsWith('/embed/')) {
        const embedId = parsed.pathname.replace('/embed/', '').split('/')[0].replace(/[^a-zA-Z0-9_-]/g, '');
        return embedId ? `https://www.youtube-nocookie.com/embed/${embedId}?rel=0` : null;
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function calculateLocalStorageBytes(): number {
  let totalBytes = 0;
  try {
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (key) {
        const val = localStorage.getItem(key) || '';
        totalBytes += (key.length + val.length) * 2;
      }
    }
  } catch {
    return 0;
  }
  return totalBytes;
}

export function formatBytes(bytes: number): string {
  const safeBytes = Number.isFinite(bytes) && bytes >= 0 ? bytes : 0;
  if (safeBytes < 1024) return `${Math.floor(safeBytes)} B`;
  if (safeBytes < 1024 * 1024) return `${(safeBytes / 1024).toFixed(1)} KB`;
  return `${(safeBytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

