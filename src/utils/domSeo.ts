import { SeoPayload } from '../types';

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

function upsertJsonLd(schemas: Array<Record<string, unknown>>): void {
  let script = document.getElementById('gerd-seo-jsonld') as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = 'gerd-seo-jsonld';
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(schemas).replace(/</g, '\\u003c');
}

const SEO_HREFLANG_LANGUAGES = ['en', 'am', 'ar', 'om', 'ti'] as const;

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

  for (const langCode of SEO_HREFLANG_LANGUAGES) {
    upsertHreflang(langCode, seo.canonicalUrl);
  }
  upsertHreflang('x-default', seo.canonicalUrl);

  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', seo.title);
  upsertMeta('name', 'twitter:description', seo.description);
  upsertMeta('name', 'twitter:image', seo.ogImage);

  upsertJsonLd(seo.jsonLd);
}
