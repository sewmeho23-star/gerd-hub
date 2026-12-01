import type {
  AppItem,
  AppLanguage,
  BookItem,
  ConsultingPackage,
  NewsItem,
} from '../types';

/**
 * Smart Content Fallback Helper:
 * Returns `<field>_<lang>` when non-empty, otherwise falls back cleanly
 * to the primary English `<field>` or `<field>_am` so cards never render blank.
 */
export function getLocalizedField<T extends object>(
  item: T | null | undefined,
  field: string,
  lang: AppLanguage
): string {
  if (!item) return '';
  const record = item as Record<string, unknown>;

  const readString = (key: string): string => {
    const val = record[key];
    return typeof val === 'string' && val.trim() ? val : '';
  };

  if (lang !== 'en') {
    const localized = readString(`${field}_${lang}`);
    if (localized) return localized;
  }

  const base = readString(field);
  if (base) return base;

  const amFallback = readString(`${field}_am`);
  if (amFallback) return amFallback;

  return '';
}

/**
 * Smart Array Fallback Helper for multi-line lists such as Consulting Package benefits.
 */
export function getLocalizedArrayField<T extends object>(
  item: T | null | undefined,
  field: string,
  lang: AppLanguage
): string[] {
  if (!item) return [];
  const record = item as Record<string, unknown>;

  const readArray = (key: string): string[] => {
    const val = record[key];
    if (Array.isArray(val)) {
      return val.filter((v): v is string => typeof v === 'string' && v.trim().length > 0);
    }
    return [];
  };

  if (lang !== 'en') {
    const localized = readArray(`${field}_${lang}`);
    if (localized.length > 0) return localized;
  }

  const base = readArray(field);
  if (base.length > 0) return base;

  return readArray(`${field}_am`);
}

export function pickLangText(
  lang: AppLanguage,
  enText: string,
  amText?: string,
  arText?: string,
  omText?: string,
  tiText?: string
): string {
  if (lang === 'am' && amText?.trim()) return amText;
  if (lang === 'ar' && arText?.trim()) return arText;
  if (lang === 'om' && omText?.trim()) return omText;
  if (lang === 'ti' && tiText?.trim()) return tiText;
  return enText || amText || '';
}

export function getLocalizedNews(item: NewsItem, lang: AppLanguage) {
  return {
    title: getLocalizedField(item, 'title', lang),
    excerpt: getLocalizedField(item, 'excerpt', lang),
    content: getLocalizedField(item, 'content', lang),
    category: getLocalizedField(item, 'category', lang) || 'General',
  };
}

export function getLocalizedApp(item: AppItem, lang: AppLanguage) {
  return {
    title: getLocalizedField(item, 'title', lang),
    description: getLocalizedField(item, 'description', lang),
    category: getLocalizedField(item, 'category', lang) || 'Utilities',
  };
}

export function getLocalizedBook(item: BookItem, lang: AppLanguage) {
  return {
    title: getLocalizedField(item, 'title', lang),
    author: getLocalizedField(item, 'author', lang),
    description: getLocalizedField(item, 'description', lang),
    category: getLocalizedField(item, 'category', lang) || 'Education',
  };
}

export function getLocalizedConsultingPackage(pkg: ConsultingPackage, lang: AppLanguage) {
  return {
    title: getLocalizedField(pkg, 'title', lang),
    description: getLocalizedField(pkg, 'description', lang),
    duration: getLocalizedField(pkg, 'duration', lang),
    benefits: getLocalizedArrayField(pkg, 'benefits', lang),
  };
}
