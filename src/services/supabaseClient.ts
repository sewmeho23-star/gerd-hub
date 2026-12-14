import { createClient, SupabaseClient, User } from '@supabase/supabase-js';
import { DEMO_APPS, DEMO_BOOKS, DEMO_MEDIA, DEMO_NEWS } from '../demoData';
import {
  AdConfig,
  AppItem,
  BookItem,
  MediaItem,
  NewsItem,
  ReferralLeaderboardEntry,
  ReferralVisit,
  TemplateItem,
} from '../types';
import {
  safeClone,
  safeFinite,
  sanitizePlainText,
  sanitizeRichText,
  sanitizeUrl,
} from '../utils/sanitize';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const CACHE_KEYS = {
  news: 'gerd_hub_news_v2',
  apps: 'gerd_hub_apps_v2',
  books: 'gerd_hub_books_v2',
  media: 'gerd_hub_media_v2',
  referrals: 'gerd_hub_referral_visits_v2',
  referralConversions: 'gerd_hub_ref_conversions_v1',
  adConfigs: 'gerd_hub_ad_configs_v2',
  catalogSnapshot: 'gerd_hub_catalog_snapshot_v2',
  adminSession: 'gerd_hub_admin_session_v2',
  templates: 'gerd_hub_templates_v2',
};

const ACTIVE_SESSION_REF_KEY = 'gerd_hub_active_ref_code_v1';

export const DEFAULT_AD_CONFIGS: AdConfig[] = [
  {
    id: 'ad-top-banner',
    slot: 'top_banner',
    enabled: true,
    image_url: '',
    target_url: '',
    snippet_html: '',
    alt_text: 'Top Banner Placement',
    updated_at: '2026-11-22T00:00:00Z',
  },
  {
    id: 'ad-feed-banner',
    slot: 'feed_banner',
    enabled: true,
    image_url: '',
    target_url: '',
    snippet_html: '',
    alt_text: 'In-Feed Sponsored Banner',
    updated_at: '2026-11-22T00:00:00Z',
  },
  {
    id: 'ad-sticky-bottom',
    slot: 'sticky_bottom',
    enabled: false,
    image_url: '',
    target_url: '',
    snippet_html: '',
    alt_text: 'Sticky Bottom Banner',
    updated_at: '2026-11-22T00:00:00Z',
  },
];

const DEMO_REFERRAL_VISITS: ReferralVisit[] = [
  {
    id: 'ref-seed-1',
    ref_code: 'ADMIN-GERD',
    landing_path: '/app/pulse-field-kit?ref=ADMIN-GERD',
    user_agent: 'Android Mobile · Chrome',
    created_at: '2026-11-22T16:45:00Z',
  },
  {
    id: 'ref-seed-2',
    ref_code: 'ADMIN-GERD',
    landing_path: '/book/distributed-systems-handbook?ref=ADMIN-GERD',
    user_agent: 'Android Mobile · Chrome',
    created_at: '2026-11-22T18:10:00Z',
  },
  {
    id: 'ref-seed-3',
    ref_code: 'ADMIN-GERD',
    landing_path: '/post/zero-trust-android-security-architecture?ref=ADMIN-GERD',
    user_agent: 'iOS Mobile · Safari',
    created_at: '2026-11-22T19:20:00Z',
  },
  {
    id: 'ref-seed-4',
    ref_code: 'TG-CHANNEL',
    landing_path: '/app/kinetix-offline-notes?ref=TG-CHANNEL',
    user_agent: 'Android Mobile · Telegram WebView',
    created_at: '2026-11-22T20:05:00Z',
  },
  {
    id: 'ref-seed-5',
    ref_code: 'TG-CHANNEL',
    landing_path: '/?ref=TG-CHANNEL',
    user_agent: 'Android Mobile · Chrome',
    created_at: '2026-11-22T21:15:00Z',
  },
  {
    id: 'ref-seed-6',
    ref_code: 'WA-STUDY',
    landing_path: '/book/distributed-systems-handbook?ref=WA-STUDY',
    user_agent: 'Android Mobile · Chrome',
    created_at: '2026-11-22T22:00:00Z',
  },
  {
    id: 'ref-seed-7',
    ref_code: 'EDU-2026',
    landing_path: '/?ref=EDU-2026',
    user_agent: 'Desktop · Firefox',
    created_at: '2026-11-23T06:10:00Z',
  },
];

const DEFAULT_SEED_CONVERSIONS: Record<string, number> = {
  'ADMIN-GERD': 2,
  'TG-CHANNEL': 1,
  'WA-STUDY': 1,
  'EDU-2026': 0,
};

export const isDemoMode =
  !SUPABASE_URL ||
  !SUPABASE_ANON_KEY ||
  SUPABASE_URL === 'YOUR_SUPABASE_URL' ||
  SUPABASE_ANON_KEY === 'YOUR_SUPABASE_ANON_KEY' ||
  !SUPABASE_URL.startsWith('http');

export const supabase: SupabaseClient | null = isDemoMode
  ? null
  : createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export interface HubCatalog {
  news: NewsItem[];
  apps: AppItem[];
  books: BookItem[];
  media: MediaItem[];
}

function readLocalList<T>(key: string, fallback: T[]): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return safeClone(fallback);
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : safeClone(fallback);
  } catch {
    return safeClone(fallback);
  }
}

function writeLocalList<T>(key: string, data: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export interface CachedCatalogPayload extends HubCatalog {
  updatedAt?: number;
}

export function writeCatalogSnapshot(catalog: HubCatalog): void {
  const payload: CachedCatalogPayload = {
    updatedAt: Date.now(),
    news: catalog.news,
    apps: catalog.apps,
    books: catalog.books,
    media: catalog.media,
  };
  writeLocalList(CACHE_KEYS.news, catalog.news);
  writeLocalList(CACHE_KEYS.apps, catalog.apps);
  writeLocalList(CACHE_KEYS.books, catalog.books);
  writeLocalList(CACHE_KEYS.media, catalog.media);
  try {
    localStorage.setItem(CACHE_KEYS.catalogSnapshot, JSON.stringify(payload));
  } catch {
    // Fallback: store compact essential subset if media list pushes near quota
    try {
      const compact: CachedCatalogPayload = {
        updatedAt: Date.now(),
        news: catalog.news.slice(0, 30),
        apps: catalog.apps.slice(0, 30),
        books: catalog.books.slice(0, 30),
        media: catalog.media.slice(0, 12),
      };
      localStorage.setItem(CACHE_KEYS.catalogSnapshot, JSON.stringify(compact));
    } catch {
      // Ignore storage quota errors
    }
  }
}

export function getCachedCatalogSnapshot(): CachedCatalogPayload | null {
  try {
    const raw = localStorage.getItem(CACHE_KEYS.catalogSnapshot);
    if (raw) {
      const parsed = JSON.parse(raw) as CachedCatalogPayload;
      if (
        Array.isArray(parsed.news) &&
        Array.isArray(parsed.apps) &&
        Array.isArray(parsed.books)
      ) {
        return {
          news: parsed.news,
          apps: parsed.apps,
          books: parsed.books,
          media: Array.isArray(parsed.media) ? parsed.media : [],
          updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : undefined,
        };
      }
    }

    // Reconstruct from individual collection caches if snapshot key missing
    const rawNews = localStorage.getItem(CACHE_KEYS.news);
    const rawApps = localStorage.getItem(CACHE_KEYS.apps);
    const rawBooks = localStorage.getItem(CACHE_KEYS.books);
    const rawMedia = localStorage.getItem(CACHE_KEYS.media);
    if (rawNews && rawApps && rawBooks) {
      return {
        news: JSON.parse(rawNews) as NewsItem[],
        apps: JSON.parse(rawApps) as AppItem[],
        books: JSON.parse(rawBooks) as BookItem[],
        media: rawMedia ? (JSON.parse(rawMedia) as MediaItem[]) : [],
      };
    }
  } catch {
    return null;
  }
  return null;
}

export async function dbQuery<T>(
  operation: () => Promise<T>,
  fallback: T,
  onNetworkError?: (message: string) => void,
  timeoutMs = 8000
): Promise<T> {
  let timer: number | undefined;
  try {
    const timeoutPromise = new Promise<never>((_, reject) => {
      timer = window.setTimeout(() => {
        reject(new Error('Request timed out.'));
      }, timeoutMs);
    });
    const result = await Promise.race([operation(), timeoutPromise]);
    if (timer !== undefined) window.clearTimeout(timer);
    return result;
  } catch (err) {
    if (timer !== undefined) window.clearTimeout(timer);
    const msg = err instanceof Error ? err.message : 'Network failure';
    onNetworkError?.(`Connection fallback active: ${msg}`);
    return fallback;
  }
}

export async function fetchHubCatalog(
  onNetworkError?: (message: string) => void
): Promise<HubCatalog> {
  let localMedia = readLocalList<MediaItem>(CACHE_KEYS.media, DEMO_MEDIA);
  try {
    if (
      !localStorage.getItem('gerd_hub_audio_seeded_v1') &&
      !localMedia.some((m) => m.type === 'audio')
    ) {
      const audioSeeds = DEMO_MEDIA.filter((m) => m.type === 'audio');
      localMedia = [...localMedia, ...audioSeeds];
      writeLocalList(CACHE_KEYS.media, localMedia);
      localStorage.setItem('gerd_hub_audio_seeded_v1', '1');
    }
  } catch {
    // Ignore storage errors
  }

  const localFallback: HubCatalog = {
    news: readLocalList<NewsItem>(CACHE_KEYS.news, DEMO_NEWS),
    apps: readLocalList<AppItem>(CACHE_KEYS.apps, DEMO_APPS),
    books: readLocalList<BookItem>(CACHE_KEYS.books, DEMO_BOOKS),
    media: localMedia,
  };

  if (isDemoMode || !supabase) {
    writeCatalogSnapshot(localFallback);
    return localFallback;
  }

  const client = supabase;
  return dbQuery(
    async () => {
      const [newsRes, appsRes, booksRes, mediaRes] = await Promise.all([
        client.from('news').select('*').order('created_at', { ascending: false }),
        client.from('apps').select('*').order('created_at', { ascending: false }),
        client.from('books').select('*').order('created_at', { ascending: false }),
        client.from('media').select('*').order('created_at', { ascending: false }),
      ]);

      if (newsRes.error || appsRes.error || booksRes.error || mediaRes.error) {
        throw new Error(
          newsRes.error?.message ||
            appsRes.error?.message ||
            booksRes.error?.message ||
            mediaRes.error?.message ||
            'Failed to load catalog'
        );
      }

      const catalog: HubCatalog = {
        news: (newsRes.data as NewsItem[]) || [],
        apps: (appsRes.data as AppItem[]) || [],
        books: (booksRes.data as BookItem[]) || [],
        media: (mediaRes.data as MediaItem[]) || [],
      };
      writeCatalogSnapshot(catalog);
      return catalog;
    },
    localFallback,
    onNetworkError
  );
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function verifyAdminAccess(user: User): Promise<boolean> {
  if (!supabase || !user?.id || !UUID_RE.test(user.id)) return false;
  const client = supabase;
  return dbQuery(
    async () => {
      const { data, error } = await client
        .from('admin_users')
        .select('id, user_id')
        .or(`id.eq.${user.id},user_id.eq.${user.id}`)
        .limit(1);
      if (error) throw new Error(error.message);
      return Array.isArray(data) && data.length > 0;
    },
    false
  );
}

export async function signInAdmin(
  email: string,
  password: string
): Promise<{ ok: boolean; error?: string; email?: string }> {
  if (isDemoMode || !supabase) {
    if (email.trim() && password.trim()) {
      localStorage.setItem(CACHE_KEYS.adminSession, email.trim());
      return { ok: true, email: email.trim() };
    }
    return { ok: false, error: 'Enter any email and password for Demo Mode access.' };
  }

  const client = supabase;
  return dbQuery(
    async () => {
      const { data, error } = await client.auth.signInWithPassword({ email, password });
      if (error || !data.user) {
        return { ok: false, error: error?.message || 'Invalid login credentials.' };
      }
      const isAdmin = await verifyAdminAccess(data.user);
      if (!isAdmin) {
        await client.auth.signOut();
        return {
          ok: false,
          error: 'User authenticated, but not listed in public.admin_users.',
        };
      }
      return { ok: true, email: data.user.email || email };
    },
    { ok: false, error: 'Network error contacting authentication server.' }
  );
}

export async function getAdminSession(): Promise<{
  active: boolean;
  authorized: boolean;
  email?: string;
}> {
  if (isDemoMode || !supabase) {
    const email = localStorage.getItem(CACHE_KEYS.adminSession);
    return email && email.trim()
      ? { active: true, authorized: true, email: email.trim() }
      : { active: false, authorized: false };
  }

  const client = supabase;
  return dbQuery(
    async () => {
      const { data, error } = await client.auth.getUser();
      if (error || !data.user) return { active: false, authorized: false };
      const isAdmin = await verifyAdminAccess(data.user);
      if (!isAdmin) {
        await client.auth.signOut().catch(() => {});
        return { active: false, authorized: false };
      }
      return { active: true, authorized: true, email: data.user.email };
    },
    { active: false, authorized: false }
  );
}

export async function signOutAdmin(): Promise<void> {
  if (isDemoMode || !supabase) {
    localStorage.removeItem(CACHE_KEYS.adminSession);
    return;
  }
  const client = supabase;
  await dbQuery(async () => {
    await client.auth.signOut();
  }, undefined);
}

/**
 * Enforces active authenticated session AND public.admin_users membership before
 * performing any admin write, upload, or delete mutation.
 */
export async function requireAuthorizedAdmin(): Promise<void> {
  if (isDemoMode || !supabase) {
    const demoEmail = localStorage.getItem(CACHE_KEYS.adminSession);
    if (!demoEmail || !demoEmail.trim()) {
      throw new Error('Unauthorized: Active admin session required.');
    }
    return;
  }

  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    throw new Error('Unauthorized: Authentication session expired. Please sign in again.');
  }
  const isAdmin = await verifyAdminAccess(data.user);
  if (!isAdmin) {
    await supabase.auth.signOut();
    throw new Error('Forbidden: Account is not authorized in public.admin_users.');
  }
}

const ASSET_UPLOAD_RULES: Record<
  'media-assets' | 'apk-files' | 'pdf-books',
  { maxBytes: number; mimes: Set<string>; exts: Set<string>; label: string }
> = {
  'media-assets': {
    maxBytes: 25 * 1024 * 1024,
    mimes: new Set([
      'image/png',
      'image/jpeg',
      'image/jpg',
      'image/webp',
      'image/gif',
      'video/mp4',
      'video/webm',
      'audio/mpeg',
      'audio/mp3',
      'audio/wav',
      'audio/ogg',
      'audio/mp4',
    ]),
    exts: new Set(['png', 'jpg', 'jpeg', 'webp', 'gif', 'mp4', 'webm', 'mp3', 'wav', 'ogg', 'm4a']),
    label: 'media (PNG, JPG, WebP, GIF, MP4, WebM, MP3, WAV, OGG)',
  },
  'apk-files': {
    maxBytes: 150 * 1024 * 1024,
    mimes: new Set(['application/vnd.android.package-archive', 'application/octet-stream']),
    exts: new Set(['apk']),
    label: 'Android APK (.apk)',
  },
  'pdf-books': {
    maxBytes: 100 * 1024 * 1024,
    mimes: new Set(['application/pdf']),
    exts: new Set(['pdf']),
    label: 'PDF document (.pdf)',
  },
};

export async function uploadAssetFile(
  bucket: 'media-assets' | 'apk-files' | 'pdf-books',
  file: File
): Promise<string> {
  await requireAuthorizedAdmin();

  const rules = ASSET_UPLOAD_RULES[bucket];
  if (!file || !rules) {
    throw new Error('Invalid file or target upload bucket.');
  }
  if (file.size > rules.maxBytes) {
    throw new Error(`File exceeds the ${Math.round(rules.maxBytes / (1024 * 1024))} MB upload limit.`);
  }
  const mime = (file.type || '').toLowerCase();
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  if (!rules.exts.has(ext) && !(mime && rules.mimes.has(mime))) {
    throw new Error(`Unsupported file type. Allowed: ${rules.label}.`);
  }
  // Reject active web payloads regardless of reported MIME
  if (['svg', 'html', 'htm', 'js', 'mjs', 'xhtml', 'xml'].includes(ext) || mime.includes('svg') || mime.includes('html')) {
    throw new Error('Executable or HTML/SVG markup uploads are not permitted.');
  }

  if (isDemoMode || !supabase) {
    return new Promise((resolve, reject) => {
      if (file.size > 4 * 1024 * 1024) {
        resolve(URL.createObjectURL(file));
        return;
      }
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Failed to read local file'));
      reader.readAsDataURL(file);
    });
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const filePath = `${Date.now()}-${safeName}`;
  const { error } = await supabase.storage.from(bucket).upload(filePath, file, {
    cacheControl: '3600',
    upsert: false,
    contentType: file.type || undefined,
  });
  if (error) throw new Error(error.message);

  const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
  return data.publicUrl;
}

export async function saveNewsPost(
  item: Omit<NewsItem, 'created_at'> & { created_at?: string }
): Promise<NewsItem> {
  await requireAuthorizedAdmin();

  const record: NewsItem = {
    ...item,
    title: sanitizePlainText(item.title, 200) || 'Untitled Article',
    category: sanitizePlainText(item.category, 60) || 'Tech',
    excerpt: sanitizePlainText(item.excerpt, 600),
    content: sanitizeRichText(item.content, 40000),
    thumbnail_url: sanitizeUrl(item.thumbnail_url, { allowDataImage: true }),
    tags: Array.isArray(item.tags)
      ? item.tags.map((t) => sanitizePlainText(t, 40)).filter(Boolean)
      : [],
    media_gallery: Array.isArray(item.media_gallery)
      ? item.media_gallery
          .map((slide) => ({
            ...slide,
            url: sanitizeUrl(slide.url, { allowDataImage: true }),
            caption: sanitizePlainText(slide.caption || '', 200),
          }))
          .filter((slide) => Boolean(slide.url))
      : [],
    created_at: item.created_at || new Date().toISOString(),
  };

  const titleAm = item.title_am ? sanitizePlainText(item.title_am, 200) : '';
  const excerptAm = item.excerpt_am ? sanitizePlainText(item.excerpt_am, 600) : '';
  const contentAm = item.content_am ? sanitizeRichText(item.content_am, 40000) : '';
  const categoryAm = item.category_am ? sanitizePlainText(item.category_am, 60) : '';
  if (titleAm) record.title_am = titleAm;
  else delete record.title_am;
  if (excerptAm) record.excerpt_am = excerptAm;
  else delete record.excerpt_am;
  if (contentAm) record.content_am = contentAm;
  else delete record.content_am;
  if (categoryAm) record.category_am = categoryAm;
  else delete record.category_am;

  const titleAr = item.title_ar ? sanitizePlainText(item.title_ar, 200) : '';
  const excerptAr = item.excerpt_ar ? sanitizePlainText(item.excerpt_ar, 600) : '';
  const contentAr = item.content_ar ? sanitizeRichText(item.content_ar, 40000) : '';
  const categoryAr = item.category_ar ? sanitizePlainText(item.category_ar, 60) : '';
  if (titleAr) record.title_ar = titleAr;
  else delete record.title_ar;
  if (excerptAr) record.excerpt_ar = excerptAr;
  else delete record.excerpt_ar;
  if (contentAr) record.content_ar = contentAr;
  else delete record.content_ar;
  if (categoryAr) record.category_ar = categoryAr;
  else delete record.category_ar;

  const titleOm = item.title_om ? sanitizePlainText(item.title_om, 200) : '';
  const excerptOm = item.excerpt_om ? sanitizePlainText(item.excerpt_om, 600) : '';
  const contentOm = item.content_om ? sanitizeRichText(item.content_om, 40000) : '';
  const categoryOm = item.category_om ? sanitizePlainText(item.category_om, 60) : '';
  if (titleOm) record.title_om = titleOm;
  else delete record.title_om;
  if (excerptOm) record.excerpt_om = excerptOm;
  else delete record.excerpt_om;
  if (contentOm) record.content_om = contentOm;
  else delete record.content_om;
  if (categoryOm) record.category_om = categoryOm;
  else delete record.category_om;

  const titleTi = item.title_ti ? sanitizePlainText(item.title_ti, 200) : '';
  const excerptTi = item.excerpt_ti ? sanitizePlainText(item.excerpt_ti, 600) : '';
  const contentTi = item.content_ti ? sanitizeRichText(item.content_ti, 40000) : '';
  const categoryTi = item.category_ti ? sanitizePlainText(item.category_ti, 60) : '';
  if (titleTi) record.title_ti = titleTi;
  else delete record.title_ti;
  if (excerptTi) record.excerpt_ti = excerptTi;
  else delete record.excerpt_ti;
  if (contentTi) record.content_ti = contentTi;
  else delete record.content_ti;
  if (categoryTi) record.category_ti = categoryTi;
  else delete record.category_ti;

  if (isDemoMode || !supabase) {
    const list = readLocalList<NewsItem>(CACHE_KEYS.news, DEMO_NEWS);
    const exists = list.some((n) => n.id === record.id);
    const next = exists ? list.map((n) => (n.id === record.id ? record : n)) : [record, ...list];
    writeLocalList(CACHE_KEYS.news, next);
    return record;
  }

  const { data, error } = await supabase.from('news').upsert(record).select().single();
  if (error) throw new Error(error.message);
  return data as NewsItem;
}

export async function saveAppPost(
  item: Omit<AppItem, 'created_at'> & { created_at?: string }
): Promise<AppItem> {
  await requireAuthorizedAdmin();

  const record: AppItem = {
    ...item,
    title: sanitizePlainText(item.title, 160) || 'Untitled App',
    developer: sanitizePlainText(item.developer, 120) || 'Gerd Labs',
    version: sanitizePlainText(item.version, 40) || '1.0.0',
    category: sanitizePlainText(item.category, 60) || 'Productivity',
    size_mb: Math.max(0.1, safeFinite(item.size_mb, 10)),
    downloads: Math.max(0, Math.floor(safeFinite(item.downloads, 0))),
    description: sanitizeRichText(item.description, 20000),
    icon_url: sanitizeUrl(item.icon_url, { allowDataImage: true }),
    apk_url: sanitizeUrl(item.apk_url, { allowBlob: isDemoMode }),
    screenshots: Array.isArray(item.screenshots)
      ? item.screenshots
          .map((u) => sanitizeUrl(u, { allowDataImage: true }))
          .filter(Boolean)
      : [],
    tags: Array.isArray(item.tags)
      ? item.tags.map((t) => sanitizePlainText(t, 40)).filter(Boolean)
      : [],
    created_at: item.created_at || new Date().toISOString(),
  };

  const appTitleAm = item.title_am ? sanitizePlainText(item.title_am, 160) : '';
  const appDescAm = item.description_am ? sanitizeRichText(item.description_am, 20000) : '';
  const appCatAm = item.category_am ? sanitizePlainText(item.category_am, 60) : '';
  if (appTitleAm) record.title_am = appTitleAm;
  else delete record.title_am;
  if (appDescAm) record.description_am = appDescAm;
  else delete record.description_am;
  if (appCatAm) record.category_am = appCatAm;
  else delete record.category_am;

  const appTitleAr = item.title_ar ? sanitizePlainText(item.title_ar, 160) : '';
  const appDescAr = item.description_ar ? sanitizeRichText(item.description_ar, 20000) : '';
  const appCatAr = item.category_ar ? sanitizePlainText(item.category_ar, 60) : '';
  if (appTitleAr) record.title_ar = appTitleAr;
  else delete record.title_ar;
  if (appDescAr) record.description_ar = appDescAr;
  else delete record.description_ar;
  if (appCatAr) record.category_ar = appCatAr;
  else delete record.category_ar;

  const appTitleOm = item.title_om ? sanitizePlainText(item.title_om, 160) : '';
  const appDescOm = item.description_om ? sanitizeRichText(item.description_om, 20000) : '';
  const appCatOm = item.category_om ? sanitizePlainText(item.category_om, 60) : '';
  if (appTitleOm) record.title_om = appTitleOm;
  else delete record.title_om;
  if (appDescOm) record.description_om = appDescOm;
  else delete record.description_om;
  if (appCatOm) record.category_om = appCatOm;
  else delete record.category_om;

  const appTitleTi = item.title_ti ? sanitizePlainText(item.title_ti, 160) : '';
  const appDescTi = item.description_ti ? sanitizeRichText(item.description_ti, 20000) : '';
  const appCatTi = item.category_ti ? sanitizePlainText(item.category_ti, 60) : '';
  if (appTitleTi) record.title_ti = appTitleTi;
  else delete record.title_ti;
  if (appDescTi) record.description_ti = appDescTi;
  else delete record.description_ti;
  if (appCatTi) record.category_ti = appCatTi;
  else delete record.category_ti;

  if (isDemoMode || !supabase) {
    const list = readLocalList<AppItem>(CACHE_KEYS.apps, DEMO_APPS);
    const exists = list.some((a) => a.id === record.id);
    const next = exists ? list.map((a) => (a.id === record.id ? record : a)) : [record, ...list];
    writeLocalList(CACHE_KEYS.apps, next);
    return record;
  }

  const { data, error } = await supabase.from('apps').upsert(record).select().single();
  if (error) throw new Error(error.message);
  return data as AppItem;
}

export async function saveBookPost(
  item: Omit<BookItem, 'created_at'> & { created_at?: string }
): Promise<BookItem> {
  await requireAuthorizedAdmin();

  const record: BookItem = {
    ...item,
    title: sanitizePlainText(item.title, 200) || 'Untitled Book',
    author: sanitizePlainText(item.author, 120) || 'Gerd Hub',
    category: sanitizePlainText(item.category || '', 60) || 'Education',
    page_count: Math.max(1, Math.floor(safeFinite(item.page_count, 1))),
    reads_count: Math.max(0, Math.floor(safeFinite(item.reads_count, 0))),
    description: sanitizeRichText(item.description, 20000),
    cover_url: sanitizeUrl(item.cover_url, { allowDataImage: true }),
    pdf_url: sanitizeUrl(item.pdf_url, { allowBlob: isDemoMode }),
    tags: Array.isArray(item.tags)
      ? item.tags.map((t) => sanitizePlainText(t, 40)).filter(Boolean)
      : [],
    created_at: item.created_at || new Date().toISOString(),
  };

  const bookTitleAm = item.title_am ? sanitizePlainText(item.title_am, 200) : '';
  const bookAuthorAm = item.author_am ? sanitizePlainText(item.author_am, 120) : '';
  const bookDescAm = item.description_am ? sanitizeRichText(item.description_am, 20000) : '';
  const bookCatAm = item.category_am ? sanitizePlainText(item.category_am, 60) : '';
  if (bookTitleAm) record.title_am = bookTitleAm;
  else delete record.title_am;
  if (bookAuthorAm) record.author_am = bookAuthorAm;
  else delete record.author_am;
  if (bookDescAm) record.description_am = bookDescAm;
  else delete record.description_am;
  if (bookCatAm) record.category_am = bookCatAm;
  else delete record.category_am;

  const bookTitleAr = item.title_ar ? sanitizePlainText(item.title_ar, 200) : '';
  const bookAuthorAr = item.author_ar ? sanitizePlainText(item.author_ar, 120) : '';
  const bookDescAr = item.description_ar ? sanitizeRichText(item.description_ar, 20000) : '';
  const bookCatAr = item.category_ar ? sanitizePlainText(item.category_ar, 60) : '';
  if (bookTitleAr) record.title_ar = bookTitleAr;
  else delete record.title_ar;
  if (bookAuthorAr) record.author_ar = bookAuthorAr;
  else delete record.author_ar;
  if (bookDescAr) record.description_ar = bookDescAr;
  else delete record.description_ar;
  if (bookCatAr) record.category_ar = bookCatAr;
  else delete record.category_ar;

  const bookTitleOm = item.title_om ? sanitizePlainText(item.title_om, 200) : '';
  const bookAuthorOm = item.author_om ? sanitizePlainText(item.author_om, 120) : '';
  const bookDescOm = item.description_om ? sanitizeRichText(item.description_om, 20000) : '';
  const bookCatOm = item.category_om ? sanitizePlainText(item.category_om, 60) : '';
  if (bookTitleOm) record.title_om = bookTitleOm;
  else delete record.title_om;
  if (bookAuthorOm) record.author_om = bookAuthorOm;
  else delete record.author_om;
  if (bookDescOm) record.description_om = bookDescOm;
  else delete record.description_om;
  if (bookCatOm) record.category_om = bookCatOm;
  else delete record.category_om;

  const bookTitleTi = item.title_ti ? sanitizePlainText(item.title_ti, 200) : '';
  const bookAuthorTi = item.author_ti ? sanitizePlainText(item.author_ti, 120) : '';
  const bookDescTi = item.description_ti ? sanitizeRichText(item.description_ti, 20000) : '';
  const bookCatTi = item.category_ti ? sanitizePlainText(item.category_ti, 60) : '';
  if (bookTitleTi) record.title_ti = bookTitleTi;
  else delete record.title_ti;
  if (bookAuthorTi) record.author_ti = bookAuthorTi;
  else delete record.author_ti;
  if (bookDescTi) record.description_ti = bookDescTi;
  else delete record.description_ti;
  if (bookCatTi) record.category_ti = bookCatTi;
  else delete record.category_ti;

  if (isDemoMode || !supabase) {
    const list = readLocalList<BookItem>(CACHE_KEYS.books, DEMO_BOOKS);
    const exists = list.some((b) => b.id === record.id);
    const next = exists ? list.map((b) => (b.id === record.id ? record : b)) : [record, ...list];
    writeLocalList(CACHE_KEYS.books, next);
    return record;
  }

  const { data, error } = await supabase.from('books').upsert(record).select().single();
  if (error) throw new Error(error.message);
  return data as BookItem;
}

export async function saveMediaPost(
  item: Omit<MediaItem, 'created_at'> & { created_at?: string }
): Promise<MediaItem> {
  await requireAuthorizedAdmin();

  const record: MediaItem = {
    ...item,
    title: sanitizePlainText(item.title, 200) || 'Untitled Media',
    file_url: sanitizeUrl(item.file_url, { allowDataImage: true, allowBlob: isDemoMode }),
    thumbnail_url: sanitizeUrl(item.thumbnail_url, { allowDataImage: true }),
    poster_url: item.poster_url
      ? sanitizeUrl(item.poster_url, { allowDataImage: true })
      : undefined,
    caption: sanitizeRichText(item.caption || '', 5000),
    resolution_or_duration: sanitizePlainText(item.resolution_or_duration || '', 60),
    views_count: Math.max(0, Math.floor(safeFinite(item.views_count, 0))),
    created_at: item.created_at || new Date().toISOString(),
  };

  if (isDemoMode || !supabase) {
    const list = readLocalList<MediaItem>(CACHE_KEYS.media, DEMO_MEDIA);
    const exists = list.some((m) => m.id === record.id);
    const next = exists ? list.map((m) => (m.id === record.id ? record : m)) : [record, ...list];
    writeLocalList(CACHE_KEYS.media, next);
    return record;
  }

  const { data, error } = await supabase.from('media').upsert(record).select().single();
  if (error) throw new Error(error.message);
  return data as MediaItem;
}

export async function deleteHubRecord(
  table: 'news' | 'apps' | 'books' | 'media',
  id: string
): Promise<void> {
  await requireAuthorizedAdmin();

  if (isDemoMode || !supabase) {
    if (table === 'news') {
      writeLocalList(
        CACHE_KEYS.news,
        readLocalList<NewsItem>(CACHE_KEYS.news, DEMO_NEWS).filter((i) => i.id !== id)
      );
    } else if (table === 'apps') {
      writeLocalList(
        CACHE_KEYS.apps,
        readLocalList<AppItem>(CACHE_KEYS.apps, DEMO_APPS).filter((i) => i.id !== id)
      );
    } else if (table === 'books') {
      writeLocalList(
        CACHE_KEYS.books,
        readLocalList<BookItem>(CACHE_KEYS.books, DEMO_BOOKS).filter((i) => i.id !== id)
      );
    } else {
      writeLocalList(
        CACHE_KEYS.media,
        readLocalList<MediaItem>(CACHE_KEYS.media, DEMO_MEDIA).filter((i) => i.id !== id)
      );
    }
    return;
  }

  const { error } = await supabase.from(table).delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function incrementAppDownload(appId: string, currentCount: number): Promise<number> {
  const nextCount = currentCount + 1;
  if (isDemoMode || !supabase) {
    const list = readLocalList<AppItem>(CACHE_KEYS.apps, DEMO_APPS);
    writeLocalList(
      CACHE_KEYS.apps,
      list.map((a) => (a.id === appId ? { ...a, downloads: nextCount } : a))
    );
    return nextCount;
  }
  const client = supabase;
  return dbQuery(
    async () => {
      const { error } = await client.from('apps').update({ downloads: nextCount }).eq('id', appId);
      if (error) throw new Error(error.message);
      return nextCount;
    },
    currentCount
  );
}

export function getAdminReferralCode(email: string): string {
  const localPart = (email.split('@')[0] || 'admin')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 8);
  let hash = 0;
  for (let i = 0; i < email.length; i += 1) {
    hash = (hash * 31 + email.charCodeAt(i)) % 9973;
  }
  const suffix = String(hash).padStart(4, '0');
  return localPart === 'ADMIN' ? 'ADMIN-GERD' : `${localPart || 'GERD'}-${suffix}`;
}

export function setActiveSessionReferral(refCode: string): void {
  const cleanCode = refCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 32);
  if (!cleanCode) return;
  try {
    sessionStorage.setItem(ACTIVE_SESSION_REF_KEY, cleanCode);
  } catch {
    // Ignore storage errors
  }
}

export function getActiveSessionReferral(): string | null {
  try {
    return sessionStorage.getItem(ACTIVE_SESSION_REF_KEY);
  } catch {
    return null;
  }
}

export function getReferralConversionMap(): Record<string, number> {
  try {
    const raw = localStorage.getItem(CACHE_KEYS.referralConversions);
    if (!raw) {
      localStorage.setItem(
        CACHE_KEYS.referralConversions,
        JSON.stringify(DEFAULT_SEED_CONVERSIONS)
      );
      return { ...DEFAULT_SEED_CONVERSIONS };
    }
    const parsed = JSON.parse(raw) as Record<string, number>;
    return parsed && typeof parsed === 'object' ? parsed : { ...DEFAULT_SEED_CONVERSIONS };
  } catch {
    return { ...DEFAULT_SEED_CONVERSIONS };
  }
}

export function recordReferralConversion(
  _action: 'download' | 'read' | 'rate' | 'share'
): void {
  const activeCode = getActiveSessionReferral();
  if (!activeCode) return;

  try {
    const dedupKey = `gerd_ref_conv_${activeCode}_${_action}`;
    if (sessionStorage.getItem(dedupKey)) return;
    sessionStorage.setItem(dedupKey, '1');
  } catch {
    // Continue even if sessionStorage unavailable
  }

  const map = getReferralConversionMap();
  map[activeCode] = (map[activeCode] || 0) + 1;
  try {
    localStorage.setItem(CACHE_KEYS.referralConversions, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

export async function recordReferralVisit(refCode: string): Promise<void> {
  const cleanCode = refCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 32);
  if (!cleanCode) return;

  setActiveSessionReferral(cleanCode);

  const visit: ReferralVisit = {
    id: `ref-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    ref_code: cleanCode,
    landing_path: `${window.location.pathname}${window.location.search}`.slice(0, 200),
    user_agent: (navigator.userAgent || 'Unknown').slice(0, 140),
    created_at: new Date().toISOString(),
  };

  if (isDemoMode || !supabase) {
    const list = readLocalList<ReferralVisit>(CACHE_KEYS.referrals, DEMO_REFERRAL_VISITS);
    writeLocalList(CACHE_KEYS.referrals, [visit, ...list].slice(0, 200));
    return;
  }

  const client = supabase;
  await dbQuery(async () => {
    const { error } = await client.from('referral_visits').insert({
      ref_code: visit.ref_code,
      landing_path: visit.landing_path,
      user_agent: visit.user_agent,
      created_at: visit.created_at,
    });
    if (error) throw new Error(error.message);
  }, undefined);
}

export async function fetchReferralVisits(): Promise<ReferralVisit[]> {
  const fallback = readLocalList<ReferralVisit>(CACHE_KEYS.referrals, DEMO_REFERRAL_VISITS);
  if (isDemoMode || !supabase) {
    return fallback;
  }
  const client = supabase;
  return dbQuery(
    async () => {
      const { data, error } = await client
        .from('referral_visits')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200);
      if (error) throw new Error(error.message);
      const rows = (data as ReferralVisit[]) || [];
      writeLocalList(CACHE_KEYS.referrals, rows);
      return rows;
    },
    fallback
  );
}

export function buildReferralLeaderboard(
  visits: ReferralVisit[]
): ReferralLeaderboardEntry[] {
  const convMap = getReferralConversionMap();
  const grouped = new Map<
    string,
    {
      clicks: number;
      deepLinkHits: number;
      pathCounts: Map<string, number>;
      lastVisitAt: string;
    }
  >();

  for (const visit of visits) {
    const code = (visit.ref_code || 'UNKNOWN').toUpperCase();
    const existing = grouped.get(code) || {
      clicks: 0,
      deepLinkHits: 0,
      pathCounts: new Map<string, number>(),
      lastVisitAt: visit.created_at,
    };
    existing.clicks += 1;

    const cleanPath = (visit.landing_path || '/').split('?')[0] || '/';
    existing.pathCounts.set(cleanPath, (existing.pathCounts.get(cleanPath) || 0) + 1);
    if (
      cleanPath.startsWith('/app/') ||
      cleanPath.startsWith('/book/') ||
      cleanPath.startsWith('/post/')
    ) {
      existing.deepLinkHits += 1;
    }
    if (visit.created_at > existing.lastVisitAt) {
      existing.lastVisitAt = visit.created_at;
    }
    grouped.set(code, existing);
  }

  const entries: ReferralLeaderboardEntry[] = [];
  for (const [code, data] of grouped.entries()) {
    const recordedConv = convMap[code] ?? 0;
    const conversions = Math.min(
      data.clicks,
      Math.max(recordedConv, Math.floor(data.deepLinkHits * 0.5))
    );
    const conversionRate =
      data.clicks > 0 ? Number(((conversions / data.clicks) * 100).toFixed(1)) : 0;

    let topLandingPath = '/';
    let maxPathCount = -1;
    for (const [p, count] of data.pathCounts.entries()) {
      if (count > maxPathCount) {
        maxPathCount = count;
        topLandingPath = p;
      }
    }

    entries.push({
      code,
      clicks: data.clicks,
      conversions,
      conversionRate,
      topLandingPath,
      lastVisitAt: data.lastVisitAt,
    });
  }

  entries.sort((a, b) => {
    if (b.conversions !== a.conversions) return b.conversions - a.conversions;
    if (b.conversionRate !== a.conversionRate) return b.conversionRate - a.conversionRate;
    return b.clicks - a.clicks;
  });

  return entries;
}

function mergeWithDefaultAds(rows: AdConfig[]): AdConfig[] {
  const map = new Map<string, AdConfig>();
  for (const def of DEFAULT_AD_CONFIGS) {
    map.set(def.slot, def);
  }
  for (const row of rows) {
    if (row && row.slot) {
      map.set(row.slot, row);
    }
  }
  return [
    map.get('top_banner')!,
    map.get('feed_banner')!,
    map.get('sticky_bottom')!,
  ];
}

export function getCachedAdConfigs(): AdConfig[] {
  return mergeWithDefaultAds(
    readLocalList<AdConfig>(CACHE_KEYS.adConfigs, DEFAULT_AD_CONFIGS)
  );
}

export async function fetchAdConfigs(): Promise<AdConfig[]> {
  const fallback = getCachedAdConfigs();
  if (isDemoMode || !supabase) {
    return fallback;
  }
  const client = supabase;
  return dbQuery(
    async () => {
      const { data, error } = await client.from('ad_configs').select('*');
      if (error) throw new Error(error.message);
      const merged = mergeWithDefaultAds((data as AdConfig[]) || []);
      writeLocalList(CACHE_KEYS.adConfigs, merged);
      return merged;
    },
    fallback
  );
}

export async function saveAdConfig(
  config: Omit<AdConfig, 'updated_at'> & { updated_at?: string }
): Promise<AdConfig> {
  await requireAuthorizedAdmin();

  const record: AdConfig = {
    ...config,
    image_url: sanitizeUrl(config.image_url, { allowDataImage: true }),
    target_url: sanitizeUrl(config.target_url),
    alt_text: sanitizePlainText(config.alt_text, 160),
    updated_at: new Date().toISOString(),
  };

  const current = getCachedAdConfigs();
  const nextLocal = mergeWithDefaultAds(
    current.map((c) => (c.slot === record.slot ? record : c))
  );
  writeLocalList(CACHE_KEYS.adConfigs, nextLocal);

  if (isDemoMode || !supabase) {
    return record;
  }

  const { data, error } = await supabase
    .from('ad_configs')
    .upsert(record, { onConflict: 'slot' })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as AdConfig;
}

export function clearAppLocalCache(): void {
  try {
    const preserveTheme = localStorage.getItem('gerd_theme');
    const preserveFont = localStorage.getItem('gerd_font_size');
    const preserveLang = localStorage.getItem('gerd_lang');
    localStorage.clear();
    if (preserveTheme) localStorage.setItem('gerd_theme', preserveTheme);
    if (preserveFont) localStorage.setItem('gerd_font_size', preserveFont);
    if (preserveLang) localStorage.setItem('gerd_lang', preserveLang);
  } catch {
    // Ignore storage clear errors
  }
}

// ---------------------------------------------------------------------------
// Permanent Templates (JSON) Repository
// ---------------------------------------------------------------------------

export const DEFAULT_TEMPLATES: TemplateItem[] = [
  {
    id: 'tpl-rag-pdf-agent',
    title: 'Autonomous RAG PDF Knowledge Agent',
    slug: 'rag-pdf-agent-template',
    file_name: 'GerdHub-RAG-PDF-Agent-v1.json',
    size_kb: 24,
    description:
      'Complete autonomous n8n workflow for parsing multi-page PDF documents, generating vector embeddings, and executing conversational question-answering via OpenAI or Ollama.',
    json_content: JSON.stringify(
      {
        name: 'GerdHub - Autonomous RAG PDF Knowledge Agent',
        nodes: [
          {
            parameters: {},
            id: '1c7d24e1-7d12-4f36-9e11-8a9d63c5e001',
            name: 'When clicking ‘Test workflow’',
            type: 'n8n-nodes-base.manualTrigger',
            typeVersion: 1,
            position: [240, 300],
          },
          {
            parameters: { operation: 'download', fileId: { __rl: true, value: 'SAMPLE_PDF_DRIVE_ID', mode: 'id' } },
            id: '2e8f35a2-8e23-4a47-af22-9b0e74d6f002',
            name: 'Google Drive / Local PDF Source',
            type: 'n8n-nodes-base.googleDrive',
            typeVersion: 3,
            position: [460, 300],
          },
          {
            parameters: { dataType: 'binary', binaryPropertyName: 'data' },
            id: '3f9a46b3-9f34-4b58-b033-0c1f85e7a003',
            name: 'PDF Document Loader',
            type: '@n8n/n8n-nodes-langchain.documentDefaultDataLoader',
            typeVersion: 1,
            position: [700, 300],
          },
          {
            parameters: { chunkSize: 1000, chunkOverlap: 200, separators: ['\n\n', '\n', ' ', ''] },
            id: '4a0b57c4-a045-4c69-c144-1d2a96f8b004',
            name: 'Recursive Character Text Splitter',
            type: '@n8n/n8n-nodes-langchain.textSplitterRecursiveCharacterTextSplitter',
            typeVersion: 1,
            position: [920, 300],
          },
          {
            parameters: { model: 'text-embedding-3-small', options: {} },
            id: '5b1c68d5-b156-4d7a-d255-2e3b07a9c005',
            name: 'OpenAI / Ollama Embeddings',
            type: '@n8n/n8n-nodes-langchain.embeddingsOpenAi',
            typeVersion: 1.1,
            position: [1140, 480],
          },
          {
            parameters: { memory: 'inMemory' },
            id: '6c2d79e6-c267-4e8b-e366-3f4c18b0d006',
            name: 'In-Memory Vector Store',
            type: '@n8n/n8n-nodes-langchain.vectorStoreInMemory',
            typeVersion: 1,
            position: [1140, 300],
          },
          {
            parameters: { prompt: 'Answer user queries strictly based on the retrieved PDF document context.' },
            id: '7d3e80f7-d378-4f9c-f477-4a5d29c1e007',
            name: 'Question & Answer Chain',
            type: '@n8n/n8n-nodes-langchain.chainLlm',
            typeVersion: 1.4,
            position: [1380, 300],
          },
        ],
        connections: {
          'When clicking ‘Test workflow’': { main: [[{ node: 'Google Drive / Local PDF Source', type: 'main', index: 0 }]] },
          'Google Drive / Local PDF Source': { main: [[{ node: 'PDF Document Loader', type: 'main', index: 0 }]] },
          'PDF Document Loader': { main: [[{ node: 'Recursive Character Text Splitter', type: 'main', index: 0 }]] },
          'Recursive Character Text Splitter': { main: [[{ node: 'In-Memory Vector Store', type: 'main', index: 0 }]] },
          'OpenAI / Ollama Embeddings': { ai_embedding: [[{ node: 'In-Memory Vector Store', type: 'ai_embedding', index: 0 }]] },
          'In-Memory Vector Store': { main: [[{ node: 'Question & Answer Chain', type: 'main', index: 0 }]] },
        },
      },
      null,
      2
    ),
    created_at: '2026-12-08T00:00:00Z',
  },
  {
    id: 'tpl-telegram-ai-bot',
    title: 'Telegram AI Document Summarizer Bot',
    slug: 'telegram-ai-summarizer-bot',
    file_name: 'GerdHub-Telegram-AI-Summarizer-v1.json',
    size_kb: 18,
    description:
      'Production n8n Telegram webhook bot that listens for uploaded PDF and audio notes, extracts core concepts with Gemini/Claude, and replies with structured study bullet points.',
    json_content: JSON.stringify(
      {
        name: 'GerdHub - Telegram AI Document Summarizer Bot',
        nodes: [
          {
            parameters: { updates: ['message'] },
            id: 'tg-trigger-1',
            name: 'Telegram Trigger',
            type: 'n8n-nodes-base.telegramTrigger',
            typeVersion: 1,
            position: [240, 300],
          },
          {
            parameters: { operation: 'get' },
            id: 'tg-download-2',
            name: 'Download Document',
            type: 'n8n-nodes-base.telegram',
            typeVersion: 1.2,
            position: [460, 300],
          },
          {
            parameters: { prompt: 'Extract core concepts and bulleted key takeaways from the document.' },
            id: 'llm-summarize-3',
            name: 'AI Summarizer Engine',
            type: '@n8n/n8n-nodes-langchain.chainLlm',
            typeVersion: 1.4,
            position: [700, 300],
          },
          {
            parameters: { chatId: '={{ $json.chat.id }}', text: '={{ $json.output }}' },
            id: 'tg-reply-4',
            name: 'Send Telegram Summary',
            type: 'n8n-nodes-base.telegram',
            typeVersion: 1.2,
            position: [940, 300],
          },
        ],
        connections: {
          'Telegram Trigger': { main: [[{ node: 'Download Document', type: 'main', index: 0 }]] },
          'Download Document': { main: [[{ node: 'AI Summarizer Engine', type: 'main', index: 0 }]] },
          'AI Summarizer Engine': { main: [[{ node: 'Send Telegram Summary', type: 'main', index: 0 }]] },
        },
      },
      null,
      2
    ),
    created_at: '2026-12-10T00:00:00Z',
  },
];

function slugifyTemplate(text: string): string {
  return String(text ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'workflow-template';
}

export async function fetchTemplates(): Promise<TemplateItem[]> {
  const local = readLocalList<TemplateItem>(CACHE_KEYS.templates, DEFAULT_TEMPLATES);
  if (isDemoMode || !supabase) {
    return local;
  }
  const client = supabase;
  return dbQuery(
    async () => {
      const { data, error } = await client
        .from('templates')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) {
        console.warn('Supabase templates fetch failed, using local cache:', error.message);
        return local;
      }
      const list = (data as TemplateItem[]) || [];
      const merged = list.length > 0 ? list : local;
      writeLocalList(CACHE_KEYS.templates, merged);
      return merged;
    },
    local
  );
}

export async function fetchTemplateBySlug(slug: string): Promise<TemplateItem | null> {
  const cleanSlug = slugifyTemplate(slug);
  const localList = readLocalList<TemplateItem>(CACHE_KEYS.templates, DEFAULT_TEMPLATES);
  const localMatch = localList.find((t) => slugifyTemplate(t.slug) === cleanSlug);

  if (isDemoMode || !supabase) {
    return localMatch || null;
  }
  const client = supabase;
  return dbQuery(
    async () => {
      const { data, error } = await client
        .from('templates')
        .select('*')
        .eq('slug', cleanSlug)
        .maybeSingle();
      if (error) {
        console.warn('Supabase fetchTemplateBySlug failed, using local fallback:', error.message);
        return localMatch || null;
      }
      return (data as TemplateItem) || localMatch || null;
    },
    localMatch || null
  );
}

export async function saveTemplateItem(
  item: Omit<TemplateItem, 'id' | 'created_at'> & { id?: string; created_at?: string }
): Promise<TemplateItem> {
  await requireAuthorizedAdmin();

  const slug = item.slug ? slugifyTemplate(item.slug) : slugifyTemplate(item.title);
  const fileName = (item.file_name || `${slug}.json`).trim().replace(/[^a-zA-Z0-9._-]/g, '_');
  const record: TemplateItem = {
    id: item.id && UUID_RE.test(item.id) ? item.id : (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `tpl-${Date.now()}`),
    title: sanitizePlainText(item.title, 200) || 'Untitled AI Template',
    slug,
    file_name: fileName.endsWith('.json') ? fileName : `${fileName}.json`,
    size_kb: safeFinite(item.size_kb, 1),
    description: sanitizeRichText(item.description || '', 2000),
    json_content: typeof item.json_content === 'string' ? item.json_content : JSON.stringify(item.json_content, null, 2),
    created_at: item.created_at || new Date().toISOString(),
  };

  const list = readLocalList<TemplateItem>(CACHE_KEYS.templates, DEFAULT_TEMPLATES);
  const exists = list.some((t) => t.id === record.id || t.slug === record.slug);
  const next = exists
    ? list.map((t) => (t.id === record.id || t.slug === record.slug ? record : t))
    : [record, ...list];
  writeLocalList(CACHE_KEYS.templates, next);

  if (isDemoMode || !supabase) {
    return record;
  }

  const { data, error } = await supabase.from('templates').upsert(record).select().single();
  if (error) {
    console.warn('Supabase templates upsert error, saved locally:', error.message);
    return record;
  }
  return data as TemplateItem;
}

export async function deleteTemplateItem(id: string): Promise<void> {
  await requireAuthorizedAdmin();

  const list = readLocalList<TemplateItem>(CACHE_KEYS.templates, DEFAULT_TEMPLATES);
  const next = list.filter((t) => t.id !== id);
  writeLocalList(CACHE_KEYS.templates, next);

  if (isDemoMode || !supabase) {
    return;
  }

  const { error } = await supabase.from('templates').delete().eq('id', id);
  if (error) {
    console.warn('Supabase deleteTemplateItem error, deleted locally:', error.message);
  }
}

