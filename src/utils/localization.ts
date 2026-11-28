import { AppItem, AppLanguage, BookItem, ConsultingPackage, NewsItem } from '../types';

export function getLocalizedNewsTitle(item: NewsItem, lang: AppLanguage): string {
  if (lang === 'ar' && item.title_ar?.trim()) return item.title_ar;
  return item.title;
}

export function getLocalizedNewsExcerpt(item: NewsItem, lang: AppLanguage): string {
  if (lang === 'ar' && item.excerpt_ar?.trim()) return item.excerpt_ar;
  return item.excerpt;
}

export function getLocalizedNewsContent(item: NewsItem, lang: AppLanguage): string {
  if (lang === 'ar' && item.content_ar?.trim()) return item.content_ar;
  return item.content;
}

export function getLocalizedAppTitle(item: AppItem, lang: AppLanguage): string {
  if (lang === 'ar' && item.title_ar?.trim()) return item.title_ar;
  return item.title;
}

export function getLocalizedAppDescription(item: AppItem, lang: AppLanguage): string {
  if (lang === 'ar' && item.description_ar?.trim()) return item.description_ar;
  return item.description;
}

export function getLocalizedBookTitle(item: BookItem, lang: AppLanguage): string {
  if (lang === 'ar' && item.title_ar?.trim()) return item.title_ar;
  return item.title;
}

export function getLocalizedBookDescription(item: BookItem, lang: AppLanguage): string {
  if (lang === 'ar' && item.description_ar?.trim()) return item.description_ar;
  return item.description;
}

export function getLocalizedConsultingPkgTitle(pkg: ConsultingPackage, lang: AppLanguage): string {
  if (lang === 'ar' && pkg.title_ar?.trim()) return pkg.title_ar;
  if (lang === 'am' && pkg.title_am?.trim()) return pkg.title_am;
  return pkg.title;
}

export function getLocalizedConsultingPkgDesc(pkg: ConsultingPackage, lang: AppLanguage): string {
  if (lang === 'ar' && pkg.description_ar?.trim()) return pkg.description_ar;
  if (lang === 'am' && pkg.description_am?.trim()) return pkg.description_am;
  return pkg.description;
}

export function getLocalizedConsultingPkgDuration(pkg: ConsultingPackage, lang: AppLanguage): string {
  if (lang === 'ar' && pkg.duration_ar?.trim()) return pkg.duration_ar;
  if (lang === 'am' && pkg.duration_am?.trim()) return pkg.duration_am;
  return pkg.duration;
}

export function getLocalizedConsultingPkgBenefits(pkg: ConsultingPackage, lang: AppLanguage): string[] {
  if (lang === 'ar' && pkg.benefits_ar && pkg.benefits_ar.length > 0) return pkg.benefits_ar;
  if (lang === 'am' && pkg.benefits_am && pkg.benefits_am.length > 0) return pkg.benefits_am;
  return pkg.benefits;
}
