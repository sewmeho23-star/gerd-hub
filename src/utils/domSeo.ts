import { SeoPayload } from '../types';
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
 * Ensures Google Search Console Rich Results compliance:
 * 1. Removes aggregateRating from Article / BlogPosting schemas (which causes
 *    "Review snippets: Invalid object type for field <parent_node>").
 * 2. Restricts Article schemas strictly to valid Google Rich Result properties:
 *    headline, description, image, datePublished, dateModified, author, publisher,
 *    mainEntityOfPage, inLanguage.
 * 3. Keeps aggregateRating strictly on SoftwareApplication (Apps) and Book schemas.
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

  upsertJsonLd(seo.jsonLd);
}
