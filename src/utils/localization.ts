import { AppItem, AppLanguage, BookItem, ConsultingPackage, NewsItem } from '../types';
import { getLocalizedArrayField, getLocalizedField } from './localize';

export function getLocalizedNewsTitle(item: NewsItem, lang: AppLanguage): string {
  return getLocalizedField(item, 'title', lang);
}

export function getLocalizedNewsExcerpt(item: NewsItem, lang: AppLanguage): string {
  return getLocalizedField(item, 'excerpt', lang);
}

export function getLocalizedNewsContent(item: NewsItem, lang: AppLanguage): string {
  return getLocalizedField(item, 'content', lang);
}

export function getLocalizedAppTitle(item: AppItem, lang: AppLanguage): string {
  return getLocalizedField(item, 'title', lang);
}

export function getLocalizedAppDescription(item: AppItem, lang: AppLanguage): string {
  return getLocalizedField(item, 'description', lang);
}

export function getLocalizedBookTitle(item: BookItem, lang: AppLanguage): string {
  return getLocalizedField(item, 'title', lang);
}

export function getLocalizedBookDescription(item: BookItem, lang: AppLanguage): string {
  return getLocalizedField(item, 'description', lang);
}

export function getLocalizedConsultingPkgTitle(pkg: ConsultingPackage, lang: AppLanguage): string {
  return getLocalizedField(pkg, 'title', lang);
}

export function getLocalizedConsultingPkgDesc(pkg: ConsultingPackage, lang: AppLanguage): string {
  return getLocalizedField(pkg, 'description', lang);
}

export function getLocalizedConsultingPkgDuration(pkg: ConsultingPackage, lang: AppLanguage): string {
  return getLocalizedField(pkg, 'duration', lang);
}

export function getLocalizedConsultingPkgBenefits(pkg: ConsultingPackage, lang: AppLanguage): string[] {
  return getLocalizedArrayField(pkg, 'benefits', lang);
}
