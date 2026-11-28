import type { AppItem, AppLanguage, BookItem, NewsItem } from '../types';

export function pickLangText(
  lang: AppLanguage,
  enText: string,
  amText?: string,
  arText?: string
): string {
  if (lang === 'am' && amText?.trim()) return amText;
  if (lang === 'ar' && arText?.trim()) return arText;
  return enText;
}

export function getLocalizedNews(item: NewsItem, lang: AppLanguage) {
  return {
    title: lang === 'ar' && item.title_ar?.trim() ? item.title_ar : item.title,
    excerpt: lang === 'ar' && item.excerpt_ar?.trim() ? item.excerpt_ar : item.excerpt,
    content: lang === 'ar' && item.content_ar?.trim() ? item.content_ar : item.content,
    category: lang === 'ar' && item.category_ar?.trim() ? item.category_ar : item.category,
  };
}

export function getLocalizedApp(item: AppItem, lang: AppLanguage) {
  return {
    title: lang === 'ar' && item.title_ar?.trim() ? item.title_ar : item.title,
    description:
      lang === 'ar' && item.description_ar?.trim() ? item.description_ar : item.description,
    category: lang === 'ar' && item.category_ar?.trim() ? item.category_ar : item.category,
  };
}

export function getLocalizedBook(item: BookItem, lang: AppLanguage) {
  return {
    title: lang === 'ar' && item.title_ar?.trim() ? item.title_ar : item.title,
    author: lang === 'ar' && item.author_ar?.trim() ? item.author_ar : item.author,
    description:
      lang === 'ar' && item.description_ar?.trim() ? item.description_ar : item.description,
    category:
      lang === 'ar' && item.category_ar?.trim()
        ? item.category_ar
        : item.category || 'Education',
  };
}
