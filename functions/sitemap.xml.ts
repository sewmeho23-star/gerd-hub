interface CloudflarePagesEnv {
  VITE_SUPABASE_URL?: string;
  VITE_SUPABASE_ANON_KEY?: string;
  SUPABASE_URL?: string;
  SUPABASE_ANON_KEY?: string;
}

interface CatalogEntry {
  id: string;
  title?: string;
  slug?: string;
  created_at?: string;
}

interface SitemapUrlItem {
  loc: string;
  lastmod: string;
  changefreq: string;
  priority: string;
}

const DEFAULT_BASE_URL = 'https://gerd-hub.pages.dev';

const FALLBACK_DEMO_NEWS = [
  'news-edge-runtime',
  'news-webview-bridge',
  'news-canvas-drm',
  'news-studio-design',
];

const FALLBACK_DEMO_APPS = [
  'app-pulse-monitor',
  'app-vault-pass',
  'app-cinematic-lut',
  'app-flow-audio',
  'app-astro-tracker',
  'app-hex-editor',
  'app-retro-synth',
  'app-wave-canvas',
];

const FALLBACK_DEMO_BOOKS = [
  'offline-first-pwa',
  'clean-code-typescript',
  'android-internals-guide',
  'zero-trust-cloud-architecture',
];

function slugify(text: string, fallback = 'item'): string {
  const ascii = String(text ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-')
    .slice(0, 76)
    .replace(/-+$/g, '');

  if (ascii.length >= 2) return ascii;
  const fb = String(fallback ?? 'item')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return fb || 'item';
}

function getSlug(item: CatalogEntry): string {
  if (item.slug && String(item.slug).trim()) {
    return slugify(item.slug, item.id || 'item');
  }
  return slugify(item.title || item.id || 'item', item.id || 'item');
}

function escapeXml(val: string): string {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toIsoDate(val?: unknown): string {
  if (typeof val === 'string' && val.length >= 10) {
    const sub = val.slice(0, 10);
    if (/^\d{4}-\d{2}-\d{2}$/.test(sub)) return sub;
  }
  return new Date().toISOString().split('T')[0];
}

async function fetchSupabaseCatalog(
  supabaseUrl: string,
  supabaseKey: string
): Promise<{ news: CatalogEntry[]; apps: CatalogEntry[]; books: CatalogEntry[] }> {
  const result = { news: [] as CatalogEntry[], apps: [] as CatalogEntry[], books: [] as CatalogEntry[] };
  if (!supabaseUrl || !supabaseKey || !/^https?:\/\//.test(supabaseUrl)) {
    return result;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);

  try {
    const headers = {
      apikey: supabaseKey,
      Authorization: `Bearer ${supabaseKey}`,
    };

    const [newsRes, appsRes, booksRes] = await Promise.all([
      fetch(`${supabaseUrl}/rest/v1/news?select=id,title,slug,created_at&order=created_at.desc`, {
        headers,
        signal: controller.signal,
      }).catch(() => null),
      fetch(`${supabaseUrl}/rest/v1/apps?select=id,title,slug,created_at&order=created_at.desc`, {
        headers,
        signal: controller.signal,
      }).catch(() => null),
      fetch(`${supabaseUrl}/rest/v1/books?select=id,title,slug,created_at&order=created_at.desc`, {
        headers,
        signal: controller.signal,
      }).catch(() => null),
    ]);

    if (newsRes && newsRes.ok) {
      result.news = (await newsRes.json()) as CatalogEntry[];
    }
    if (appsRes && appsRes.ok) {
      result.apps = (await appsRes.json()) as CatalogEntry[];
    }
    if (booksRes && booksRes.ok) {
      result.books = (await booksRes.json()) as CatalogEntry[];
    }
  } catch {
    // Fail silently and return whatever partial results were parsed
  } finally {
    clearTimeout(timer);
  }

  return result;
}

export async function onRequest(context: {
  request: Request;
  env: CloudflarePagesEnv;
}): Promise<Response> {
  try {
    const requestUrl = new URL(context.request.url);
    const host = requestUrl.hostname;
    const proto = requestUrl.protocol || 'https:';

    const baseUrl =
      host && host !== 'localhost' && host !== '127.0.0.1'
        ? `${proto}//${host}`
        : DEFAULT_BASE_URL;

    const env = context.env || {};
    const supabaseUrl = (
      env.VITE_SUPABASE_URL ||
      env.SUPABASE_URL ||
      (typeof process !== 'undefined' ? process.env?.VITE_SUPABASE_URL : '') ||
      ''
    ).trim().replace(/\/+$/, '');

    const supabaseKey = (
      env.VITE_SUPABASE_ANON_KEY ||
      env.SUPABASE_ANON_KEY ||
      (typeof process !== 'undefined' ? process.env?.VITE_SUPABASE_ANON_KEY : '') ||
      ''
    ).trim();

    const catalog = await fetchSupabaseCatalog(supabaseUrl, supabaseKey);
    const today = new Date().toISOString().split('T')[0];

    const entries: SitemapUrlItem[] = [
      { loc: `${baseUrl}/`, lastmod: today, changefreq: 'daily', priority: '1.0' },
      { loc: `${baseUrl}/tools`, lastmod: today, changefreq: 'weekly', priority: '0.9' },
      { loc: `${baseUrl}/tools/ai-prompt-generator`, lastmod: today, changefreq: 'weekly', priority: '0.9' },
      { loc: `${baseUrl}/tools/study-timer`, lastmod: today, changefreq: 'weekly', priority: '0.9' },
      { loc: `${baseUrl}/tools/word-counter`, lastmod: today, changefreq: 'weekly', priority: '0.9' },
      { loc: `${baseUrl}/tools/text-summarizer`, lastmod: today, changefreq: 'weekly', priority: '0.9' },
      { loc: `${baseUrl}/tools/ai-background-remover`, lastmod: today, changefreq: 'weekly', priority: '0.8' },
      { loc: `${baseUrl}/blog`, lastmod: today, changefreq: 'daily', priority: '0.9' },
      { loc: `${baseUrl}/apps`, lastmod: today, changefreq: 'daily', priority: '0.9' },
      { loc: `${baseUrl}/books`, lastmod: today, changefreq: 'daily', priority: '0.8' },
      { loc: `${baseUrl}/about`, lastmod: '2026-11-23', changefreq: 'monthly', priority: '0.5' },
      { loc: `${baseUrl}/privacy-policy`, lastmod: '2026-11-23', changefreq: 'monthly', priority: '0.5' },
      { loc: `${baseUrl}/terms-of-service`, lastmod: '2026-11-23', changefreq: 'monthly', priority: '0.5' },
    ];

    // Published Education Blog posts (from Supabase or fallback demo items)
    if (catalog.news.length > 0) {
      for (const n of catalog.news) {
        if (!n || !n.id) continue;
        const slug = getSlug(n);
        entries.push({
          loc: `${baseUrl}/post/${slug}`,
          lastmod: toIsoDate(n.created_at),
          changefreq: 'weekly',
          priority: '0.9',
        });
      }
    } else {
      for (const slug of FALLBACK_DEMO_NEWS) {
        entries.push({
          loc: `${baseUrl}/post/${slug}`,
          lastmod: today,
          changefreq: 'weekly',
          priority: '0.9',
        });
      }
    }

    // Published Apps (from Supabase or fallback demo items)
    if (catalog.apps.length > 0) {
      for (const a of catalog.apps) {
        if (!a || !a.id) continue;
        const slug = getSlug(a);
        entries.push({
          loc: `${baseUrl}/app/${slug}`,
          lastmod: toIsoDate(a.created_at),
          changefreq: 'weekly',
          priority: '0.9',
        });
      }
    } else {
      for (const slug of FALLBACK_DEMO_APPS) {
        entries.push({
          loc: `${baseUrl}/app/${slug}`,
          lastmod: today,
          changefreq: 'weekly',
          priority: '0.9',
        });
      }
    }

    // Published Books (from Supabase or fallback demo items)
    if (catalog.books.length > 0) {
      for (const b of catalog.books) {
        if (!b || !b.id) continue;
        const slug = getSlug(b);
        entries.push({
          loc: `${baseUrl}/book/${slug}`,
          lastmod: toIsoDate(b.created_at),
          changefreq: 'weekly',
          priority: '0.8',
        });
      }
    } else {
      for (const slug of FALLBACK_DEMO_BOOKS) {
        entries.push({
          loc: `${baseUrl}/book/${slug}`,
          lastmod: today,
          changefreq: 'weekly',
          priority: '0.8',
        });
      }
    }

    // Deduplicate entries by loc
    const seenLocs = new Set<string>();
    const uniqueEntries: SitemapUrlItem[] = [];
    for (const item of entries) {
      if (!seenLocs.has(item.loc)) {
        seenLocs.add(item.loc);
        uniqueEntries.push(item);
      }
    }

    const xmlUrls = uniqueEntries
      .map(
        (e) =>
          `  <url>\n    <loc>${escapeXml(e.loc)}</loc>\n    <lastmod>${escapeXml(e.lastmod)}</lastmod>\n    <changefreq>${escapeXml(e.changefreq)}</changefreq>\n    <priority>${escapeXml(e.priority)}</priority>\n  </url>`
      )
      .join('\n');

    const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${xmlUrls}\n</urlset>`.trim();

    return new Response(sitemapXml, {
      status: 200,
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
      },
    });
  } catch {
    // Ultra-safe fallback sitemap on unexpected runtime error
    const fallbackToday = new Date().toISOString().split('T')[0];
    const fallbackXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${DEFAULT_BASE_URL}/</loc>\n    <lastmod>${fallbackToday}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>1.0</priority>\n  </url>\n  <url>\n    <loc>${DEFAULT_BASE_URL}/tools</loc>\n    <lastmod>${fallbackToday}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.9</priority>\n  </url>\n  <url>\n    <loc>${DEFAULT_BASE_URL}/blog</loc>\n    <lastmod>${fallbackToday}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>0.9</priority>\n  </url>\n  <url>\n    <loc>${DEFAULT_BASE_URL}/apps</loc>\n    <lastmod>${fallbackToday}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>0.9</priority>\n  </url>\n  <url>\n    <loc>${DEFAULT_BASE_URL}/books</loc>\n    <lastmod>${fallbackToday}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>0.8</priority>\n  </url>\n</urlset>`.trim();

    return new Response(fallbackXml, {
      status: 200,
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
      },
    });
  }
}
