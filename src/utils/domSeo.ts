import { AppItem, SeoPayload } from '../types';
import { formatJsonLdGraph, TARGETED_HREFLANG_CODES } from './seo';

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function upsertHreflang(lang: string, href: string): void {
  let link = document.head.querySelector(
    `link[rel="alternate"][hreflang="${lang}"]`
  ) as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'alternate');
    link.setAttribute('hreflang', lang);
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

const GOOGLE_VALID_ARTICLE_KEYS = new Set([
  '@context',
  '@type',
  '@id',
  'headline',
  'description',
  'image',
  'datePublished',
  'dateModified',
  'author',
  'publisher',
  'mainEntityOfPage',
  'inLanguage',
]);

/**
 * Builds a rich, Google-compliant SoftwareApplication JSON-LD schema with technical metadata:
 * package_name, min_android, sha256_hash, virustotal_url, and old_versions.
 */
export function buildSoftwareApplicationJsonLd(
  app: AppItem,
  canonicalUrl?: string
): Record<string, unknown> {
  const versionLabel = (app.version || '').trim() || '1.0.0';
  const sizeMb =
    typeof app.size_mb === 'number' && Number.isFinite(app.size_mb) ? app.size_mb : 10;

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: app.title,
    headline: app.title,
    description: app.description,
    applicationCategory: app.category || 'UtilitiesApplication',
    operatingSystem: app.min_android ? `Android ${app.min_android}` : 'Android',
    softwareVersion: versionLabel,
    ...(app.min_android ? { softwareRequirements: app.min_android } : {}),
    fileSize: `${sizeMb} MB`,
    isAccessibleForFree: true,
    image: app.icon_url || app.thumbnail_url,
    url: canonicalUrl,
    ...(app.package_name
      ? { identifier: app.package_name, bundleId: app.package_name }
      : {}),
    ...(app.sha256_hash
      ? { sha256: app.sha256_hash, checksum: app.sha256_hash }
      : {}),
    ...(app.virustotal_url
      ? { securityScreening: app.virustotal_url, sameAs: [app.virustotal_url] }
      : {}),
    ...(app.apk_url ? { downloadUrl: app.apk_url } : {}),
    author: {
      '@type': 'Organization',
      name: app.developer || 'Gerd Hub',
    },
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    ...(Array.isArray(app.old_versions) && app.old_versions.length > 0
      ? {
          releaseHistory: app.old_versions.map((v) => ({
            '@type': 'SoftwareApplication',
            operatingSystem: 'Android',
            softwareVersion: v.version,
            ...(v.size_mb ? { fileSize: `${v.size_mb} MB` } : {}),
            ...(v.download_url ? { downloadUrl: v.download_url } : {}),
            ...(v.release_date ? { datePublished: v.release_date } : {}),
          })),
        }
      : {}),
  };

  return schema;
}

/**
 * Ensures Google Search Console Rich Results compliance:
 * 1. Removes aggregateRating from Article / BlogPosting schemas (which causes
 *    "Review snippets: Invalid object type for field <parent_node>").
 * 2. Restricts Article schemas strictly to valid Google Rich Result properties:
 *    headline, description, image, datePublished, dateModified, author, publisher,
 *    mainEntityOfPage, inLanguage.
 * 3. Formats SoftwareApplication schemas with technical properties (package_name,
 *    min_android, sha256_hash, virustotal_url, old_versions).
 * 4. Keeps aggregateRating strictly on SoftwareApplication (Apps) and Book schemas.
 */
export function sanitizeJsonLdSchemasForGoogle(
  schemas: Array<Record<string, unknown>>
): Array<Record<string, unknown>> {
  const sanitizeItem = (item: Record<string, unknown>): Record<string, unknown> => {
    const rawType = item['@type'];
    const typeStr = typeof rawType === 'string' ? rawType : '';
    const isArticle =
      typeStr === 'Article' ||
      typeStr === 'NewsArticle' ||
      typeStr === 'BlogPosting';

    if (isArticle) {
      const cleanArticle: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(item)) {
        if (GOOGLE_VALID_ARTICLE_KEYS.has(key) && value !== undefined) {
          cleanArticle[key] = value;
        }
      }
      delete cleanArticle['aggregateRating'];
      return cleanArticle;
    }

    if (typeStr === 'SoftwareApplication') {
      const appSchema = { ...item };
      if (item.package_name && typeof item.package_name === 'string') {
        appSchema.identifier = item.package_name;
        appSchema.bundleId = item.package_name;
      }
      if (item.min_android && typeof item.min_android === 'string') {
        appSchema.softwareRequirements = item.min_android;
        if (!appSchema.operatingSystem || appSchema.operatingSystem === 'Android') {
          appSchema.operatingSystem = `Android ${item.min_android}`;
        }
      }
      if (item.sha256_hash && typeof item.sha256_hash === 'string') {
        appSchema.sha256 = item.sha256_hash;
        appSchema.checksum = item.sha256_hash;
      }
      if (item.virustotal_url && typeof item.virustotal_url === 'string') {
        appSchema.securityScreening = item.virustotal_url;
      }
      if (Array.isArray(item.old_versions) && item.old_versions.length > 0) {
        appSchema.releaseHistory = (item.old_versions as Array<Record<string, unknown>>).map((v) => ({
          '@type': 'SoftwareApplication',
          operatingSystem: 'Android',
          softwareVersion: v.version,
          ...(v.size_mb ? { fileSize: `${v.size_mb} MB` } : {}),
          ...(v.download_url ? { downloadUrl: v.download_url } : {}),
          ...(v.release_date ? { datePublished: v.release_date } : {}),
        }));
      }
      return appSchema;
    }

    const allowsRating =
      typeStr === 'SoftwareApplication' ||
      typeStr === 'Book' ||
      (Array.isArray(rawType) &&
        (rawType.includes('SoftwareApplication') || rawType.includes('Book')));

    if (!allowsRating && 'aggregateRating' in item) {
      const copy = { ...item };
      delete copy['aggregateRating'];
      return copy;
    }

    return item;
  };

  return schemas.map((s) => {
    if (!s) return s;
    if (Array.isArray(s['@graph'])) {
      return {
        ...s,
        '@graph': (s['@graph'] as Array<Record<string, unknown>>).map((sub) =>
          sub && typeof sub === 'object' ? sanitizeItem(sub as Record<string, unknown>) : sub
        ),
      };
    }
    return sanitizeItem(s);
  });
}

function upsertJsonLd(schemas: Array<Record<string, unknown>>): void {
  let script = document.getElementById('gerd-seo-jsonld') as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = 'gerd-seo-jsonld';
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  const sanitized = sanitizeJsonLdSchemasForGoogle(schemas);
  const graph = formatJsonLdGraph(sanitized);
  script.textContent = JSON.stringify(graph).replace(/</g, '\\u003c');
}

const OG_LOCALE_BY_LANG: Record<string, string> = {
  en: 'en_US',
  am: 'am_ET',
  ar: 'ar_AR',
  om: 'om_ET',
  ti: 'ti_ET',
};

function syncOgLocaleAlternates(activeLocale: string): void {
  const alternates = Object.values(OG_LOCALE_BY_LANG).filter((loc) => loc !== activeLocale);
  const existing = Array.from(
    document.head.querySelectorAll('meta[property="og:locale:alternate"]')
  ) as HTMLMetaElement[];

  existing.forEach((node, index) => {
    if (index < alternates.length) {
      node.setAttribute('content', alternates[index]);
    } else {
      node.remove();
    }
  });

  for (let i = existing.length; i < alternates.length; i += 1) {
    const meta = document.createElement('meta');
    meta.setAttribute('property', 'og:locale:alternate');
    meta.setAttribute('content', alternates[i]);
    document.head.appendChild(meta);
  }
}

export function applyDocumentSeo(seo: SeoPayload): void {
  if (typeof document === 'undefined') return;
  document.title = seo.title;

  const htmlLang = document.documentElement.lang || 'en';
  const ogLocale = OG_LOCALE_BY_LANG[htmlLang] || 'en_US';

  upsertMeta('name', 'description', seo.description);
  upsertMeta('name', 'keywords', seo.keywords);
  upsertCanonical(seo.canonicalUrl);

  upsertMeta('property', 'og:site_name', 'Gerd Hub');
  upsertMeta('property', 'og:type', seo.ogType);
  upsertMeta('property', 'og:title', seo.title);
  upsertMeta('property', 'og:description', seo.description);
  upsertMeta('property', 'og:url', seo.canonicalUrl);
  upsertMeta('property', 'og:image', seo.ogImage);
  upsertMeta('property', 'og:locale', ogLocale);
  syncOgLocaleAlternates(ogLocale);

  for (const langCode of TARGETED_HREFLANG_CODES) {
    upsertHreflang(langCode, seo.canonicalUrl);
  }

  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', seo.title);
  upsertMeta('name', 'twitter:description', seo.description);
  upsertMeta('name', 'twitter:image', seo.ogImage);

  // SEO & AdSense Safety: Force noindex, nofollow on /download/... routes to prevent indexing of thin countdown pages
  const isDownloadRoute =
    typeof window !== 'undefined' && window.location.pathname.startsWith('/download');
  const robotsDirective =
    seo.robots ||
    (isDownloadRoute
      ? 'noindex, nofollow'
      : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
  upsertMeta('name', 'robots', robotsDirective);

  upsertJsonLd(seo.jsonLd);
}

/**
 * AdSense & SEO Safety: Dynamically injects <meta name="robots" content="noindex, nofollow" />
 * when /download/... is active so Google Search does not index countdown pages as thin content.
 */
export function applyDownloadRouteSeo(slug?: string): void {
  if (typeof document === 'undefined') return;
  const safeSlug = slug || 'rag-pdf-agent-template';
  const title = 'Download Free AI Workflow Template | Gerd Hub';
  const description =
    'Preparing your free verified n8n RAG PDF knowledge agent template. Download starts in 10 seconds.';
  const canonicalUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/download/${safeSlug}`
      : `https://gerd-hub.pages.dev/download/${safeSlug}`;

  document.title = title;
  upsertMeta('name', 'description', description);
  upsertMeta('name', 'robots', 'noindex, nofollow');
  upsertCanonical(canonicalUrl);
  upsertMeta('property', 'og:title', title);
  upsertMeta('property', 'og:description', description);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('name', 'twitter:title', title);
  upsertMeta('name', 'twitter:description', description);
}

/**
 * Convenience helper to dynamically update <title> and <meta name="description">
 * for active tool routes: /tools, /tools/ai-prompt-generator, /tools/study-timer, /tools/word-counter.
 */
export function applyToolRouteSeo(toolRoute: string, customTitle?: string, customDesc?: string): void {
  if (typeof document === 'undefined') return;

  const path = toolRoute.replace(/\/+$/, '') || '/tools';
  let title = customTitle;
  let description = customDesc;

  if (!title || !description) {
    if (path === '/tools/ai-prompt-generator') {
      title = 'AI Prompt Optimizer & Generator (ChatGPT, Claude, Gemini) | Gerd Hub';
      description =
        'Generate structured, zero-hallucination prompts for ChatGPT, Claude 3.7, and Google Gemini with custom personas, constraints, XML delimiters, and formatting standards.';
    } else if (path === '/tools/study-timer') {
      title = 'Smart Study & Exam Pomodoro Timer with Audio Chime | Gerd Hub';
      description =
        'Boost study retention with science-backed 25m/50m Pomodoro focus intervals, custom exam date countdowns, daily streak tracking, and gentle Web Audio completion chimes.';
    } else if (path === '/tools/word-counter') {
      title = 'Academic Word Counter & Citation Formatter (APA 7th, MLA 9th) | Gerd Hub';
      description =
        'Real-time academic word counter, character and paragraph statistics, reading time estimates, and instant copyable APA 7th & MLA 9th bibliography citation generator.';
    } else if (path === '/tools/text-summarizer' || path === '/tools/notes-summarizer') {
      title = 'Free Smart Notes Summarizer & Quiz Maker | Active Recall Tool - Gerd Hub';
      description =
        'Summarize lecture notes, research papers, and study material with 100% client-side privacy. Auto-extract top 5 takeaways, vocabulary, and active recall fill-in-the-blank quizzes.';
    } else if (path === '/tools/ai-background-remover') {
      title = 'Free AI Photo Background Remover (Client-Side WASM) | Gerd Hub';
      description =
        'Remove photo backgrounds 100% on your device with client-side WebAssembly AI. Transparent PNGs, white passport, and blue ID photo presets with zero server uploads.';
    } else {
      title = 'Free Online Tools Hub - AI Prompt Optimizer, Study Timer, Word Counter & Notes Summarizer | Gerd Hub';
      description =
        'Access 100% free, client-side web tools on Gerd Hub: AI Prompt Optimizer for ChatGPT and Claude, Pomodoro Study Timer with Web Audio chimes, Academic Word Counter, and Smart Notes Summarizer with interactive quiz generator.';
    }
  }

  document.title = title;
  upsertMeta('name', 'description', description);
  upsertMeta('property', 'og:title', title);
  upsertMeta('property', 'og:description', description);
  upsertMeta('name', 'twitter:title', title);
  upsertMeta('name', 'twitter:description', description);
  upsertCanonical(typeof window !== 'undefined' ? `${window.location.origin}${path}` : `https://gerd-hub.pages.dev${path}`);
}
