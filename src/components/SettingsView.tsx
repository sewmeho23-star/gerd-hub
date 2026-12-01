import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  Briefcase,
  ChevronRight,
  Download,
  FileQuestion,
  FileText,
  Globe,
  HardDrive,
  Heart,
  History,
  Info,
  Moon,
  ShieldCheck,
  Sun,
  Trash2,
  Type,
  WifiOff,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { I18N } from '../i18n';
import { useDataSaver } from '../services/dataSaver';
import { getOfflineSavedCount } from '../services/offlineLibrary';
import { BookmarkedArticle } from '../services/bookmarks';
import { clearAllOfflineArticles } from '../services/offlineArticles';
import { HistoryArticleEntry, MAX_RECENT_HISTORY } from '../services/readingHistory';
import { clearAppLocalCache } from '../services/supabaseClient';
import { AppLanguage, FontSizePreference, NewsItem } from '../types';
import {
  calculateLocalStorageBytes,
  formatBytes,
  formatPublishedDate,
} from '../utils/formatters';
import { getLocalizedNews, pickLangText } from '../utils/localize';
import { MediaThumbnail } from './MediaThumbnail';
import { LegalRoutePath } from './LegalPages';

interface SettingsViewProps {
  isDark: boolean;
  onToggleTheme: () => void;
  fontSize: FontSizePreference;
  onChangeFontSize: (size: FontSizePreference) => void;
  lang: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  bookmarks: BookmarkedArticle[];
  onOpenBookmarkedArticle: (article: NewsItem) => void;
  onRemoveBookmark: (articleId: string) => void;
  readingHistory: HistoryArticleEntry[];
  onOpenHistoryArticle: (article: NewsItem) => void;
  onRemoveHistoryItem: (articleId: string) => void;
  onClearHistory: () => void;
  onCacheCleared: () => void;
  onNavigatePath: (path: LegalRoutePath) => void;
  onOpenConsulting?: () => void;
  onOpenSupport?: () => void;
  onOpenInstallModal?: () => void;
  onOpenOfflineLibrary?: () => void;
  onOpenResourceRequest?: () => void;
  onToast: (message: string, variant?: 'info' | 'success' | 'warning' | 'error') => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  isDark,
  onToggleTheme,
  fontSize,
  onChangeFontSize,
  lang,
  onChangeLanguage,
  bookmarks,
  onOpenBookmarkedArticle,
  onRemoveBookmark,
  readingHistory,
  onOpenHistoryArticle,
  onRemoveHistoryItem,
  onClearHistory,
  onCacheCleared,
  onNavigatePath,
  onOpenConsulting,
  onOpenSupport,
  onOpenInstallModal,
  onOpenOfflineLibrary,
  onOpenResourceRequest,
  onToast,
}) => {
  const t = I18N[lang];
  const { canNativeInstall, isInstalled, isIOS, promptInstall } = usePWAInstall();
  const [dataSaverEnabled, setDataSaverEnabled] = useDataSaver();
  const [offlineCount, setOfflineCount] = useState(0);
  const [storageBytes, setStorageBytes] = useState(() => calculateLocalStorageBytes());
  const [showInstallGuide, setShowInstallGuide] = useState(false);

  useEffect(() => {
    let mounted = true;
    const syncCount = () => {
      getOfflineSavedCount().then((count) => {
        if (mounted) {
          setOfflineCount(count);
        }
      });
    };
    syncCount();
    window.addEventListener('gerdhub:offline-library-changed', syncCount);
    return () => {
      mounted = false;
      window.removeEventListener('gerdhub:offline-library-changed', syncCount);
    };
  }, []);

  const handleLegalLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    path: LegalRoutePath
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigatePath(path);
  };

  useEffect(() => {
    setStorageBytes(calculateLocalStorageBytes());
  }, [bookmarks, readingHistory]);

  const handleClearCache = async () => {
    clearAppLocalCache();
    await clearAllOfflineArticles();
    if ('caches' in window) {
      try {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      } catch {
        // Ignore cache storage error
      }
    }
    setStorageBytes(calculateLocalStorageBytes());
    onCacheCleared();
    onToast(t.cacheClearedToast, 'success');
  };

  const handleInstallClick = async () => {
    if (onOpenInstallModal) {
      onOpenInstallModal();
      return;
    }
    if (canNativeInstall) {
      const accepted = await promptInstall();
      if (accepted) {
        onToast('Gerd Hub installed', 'success');
      }
      return;
    }
    setShowInstallGuide(true);
  };

  const fontOptions: { id: FontSizePreference; label: string }[] = [
    { id: FontSizePreference.Small, label: t.fontSmall },
    { id: FontSizePreference.Medium, label: t.fontMedium },
    { id: FontSizePreference.Large, label: t.fontLarge },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-8">
      <div>
        <h1 className="font-display font-bold text-xl sm:text-2xl tracking-tight text-slate-900 dark:text-slate-50">
          {t.settingsTitle}
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          {t.settingsSubtitle}
        </p>
      </div>

      {/* Premium Consulting Quick Access */}
      {onOpenConsulting && (
        <section className="rounded-[20px] bg-white dark:bg-[#121826] border border-emerald-500/35 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-start gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Briefcase className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2 className="font-display font-bold text-sm sm:text-base text-slate-900 dark:text-slate-50">
                {t.consultingTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                {t.consultingSpotlightDesc}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenConsulting}
            className="min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            <span>{t.consultingBookSessionBtn}</span>
            <ChevronRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
          </button>
        </section>
      )}

      {/* Support & Donate Quick Access */}
      {onOpenSupport && (
        <section className="rounded-[20px] bg-gradient-to-br from-amber-500/10 via-emerald-500/5 to-transparent dark:from-amber-500/15 dark:via-emerald-500/10 dark:to-[#121826] border border-amber-500/35 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-start gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Heart className="w-5 h-5 fill-current text-rose-500" />
            </span>
            <div className="min-w-0">
              <h2 className="font-display font-bold text-sm sm:text-base text-slate-900 dark:text-slate-50">
                {t.supportSpotlightTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                {t.supportSpotlightSubtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenSupport}
            className="min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap shadow-sm"
          >
            <span>{t.supportDonateNowBtn}</span>
            <ChevronRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
          </button>
        </section>
      )}

      {/* Request Resource Quick Access */}
      {onOpenResourceRequest && (
        <section className="rounded-[20px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-start gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <FileQuestion className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2 className="font-display font-bold text-sm sm:text-base text-slate-900 dark:text-slate-50">
                {t.requestResourceTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                {pickLangText(
                  lang,
                  "Can't find a textbook, APK, or manual? Ask our curators to upload it.",
                  'የሚፈልጉትን አፕ፣ ፒዲኤፍ መጽሐፍ ወይም የትምህርት መረጃ ይጠይቁን፤ አዘጋጅተን በነጻ እንጭነዋለን።',
                  'لم تجد كتابًا أو تطبيق APK أو دليلًا؟ اطلب من فريقنا رفعه مجانًا.',
                  'Kitaaba barnootaa, APK ykn qajeelfama hin argannee? Bilisaan akka fe’amu gaafadhaa.',
                  'መጽሓፍ ትምህርቲ፣ APK ወይ መምርሒ ስኢንኩምዶ? ብነጻ ክንጽዕኖ ሕተቱና።'
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenResourceRequest}
            className="min-h-[44px] px-4 rounded-xl border border-slate-200/85 dark:border-white/15 hover:bg-slate-100 dark:hover:bg-white/[0.06] text-slate-900 dark:text-slate-100 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            <span>{t.requestResourceBtn}</span>
            <ChevronRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
          </button>
        </section>
      )}

      {/* My Reading List Section */}
      <section className="rounded-[20px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 divide-y divide-slate-200/80 dark:divide-white/10">
        <div className="px-5 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Bookmark className="w-4 h-4 text-emerald-500 shrink-0" />
            <div className="min-w-0">
              <h2 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100 truncate">
                {t.myReadingListTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {t.readingListSubtitle}
              </p>
            </div>
          </div>
          <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
            {bookmarks.length} {t.postsUnit}
          </span>
        </div>

        {bookmarks.length === 0 ? (
          <div className="px-5 py-5 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            {t.readingListEmpty}
          </div>
        ) : (
          <div className="divide-y divide-slate-200/80 dark:divide-white/10">
            {bookmarks.map(({ article }) => {
              const loc = getLocalizedNews(article, lang);
              return (
              <div
                key={article.id}
                className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => onOpenBookmarkedArticle(article)}
                  className="min-w-0 flex-1 flex items-center gap-3 text-start group cursor-pointer rounded-xl py-1 pe-2 hover:bg-slate-50 dark:hover:bg-white/[0.05] transition-colors"
                >
                  <div className="w-14 h-11 rounded-xl overflow-hidden bg-slate-100 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 shrink-0">
                    <MediaThumbnail src={article.thumbnail_url} alt={loc.title} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 truncate transition-colors">
                      {loc.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      <span className="font-medium text-emerald-600 dark:text-emerald-400">
                        {loc.category}
                      </span>{' '}
                      · {formatPublishedDate(article.created_at, lang)}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 rtl:rotate-180" />
                </button>

                <button
                  type="button"
                  onClick={() => onRemoveBookmark(article.id)}
                  aria-label={t.removeFromReadingList}
                  title={t.removeFromReadingList}
                  className="min-h-[44px] min-w-[44px] rounded-xl text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Recent History Section */}
      <section className="rounded-[20px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 divide-y divide-slate-200/80 dark:divide-white/10">
        <div className="px-5 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <History className="w-4 h-4 text-emerald-500 shrink-0" />
            <div className="min-w-0">
              <h2 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100 truncate">
                {t.recentHistoryTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {t.recentHistorySubtitle}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {readingHistory.length} / {MAX_RECENT_HISTORY}
            </span>
            {readingHistory.length > 0 && (
              <button
                type="button"
                onClick={onClearHistory}
                className="min-h-[44px] px-3 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
              >
                {t.clearHistoryBtn}
              </button>
            )}
          </div>
        </div>

        {readingHistory.length === 0 ? (
          <div className="px-5 py-5 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            {t.recentHistoryEmpty}
          </div>
        ) : (
          <div className="divide-y divide-slate-200/80 dark:divide-white/10">
            {readingHistory.map(({ article, viewedAt }) => {
              const loc = getLocalizedNews(article, lang);
              return (
              <div
                key={`${article.id}-${viewedAt}`}
                className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => onOpenHistoryArticle(article)}
                  className="min-w-0 flex-1 flex items-center gap-3 text-start group cursor-pointer rounded-xl py-1 pe-2 hover:bg-slate-50 dark:hover:bg-white/[0.05] transition-colors"
                >
                  <div className="w-14 h-11 rounded-xl overflow-hidden bg-slate-100 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 shrink-0">
                    <MediaThumbnail src={article.thumbnail_url} alt={loc.title} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 truncate transition-colors">
                      {loc.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      <span className="font-medium text-emerald-600 dark:text-emerald-400">
                        {loc.category}
                      </span>{' '}
                      · {formatPublishedDate(viewedAt, lang)}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 rtl:rotate-180" />
                </button>

                <button
                  type="button"
                  onClick={() => onRemoveHistoryItem(article.id)}
                  aria-label={t.removeFromHistory}
                  title={t.removeFromHistory}
                  className="min-h-[44px] min-w-[44px] rounded-xl text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              );
            })}
          </div>
        )}
      </section>

      {/* General Section */}
      <section className="rounded-[20px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 divide-y divide-slate-200/80 dark:divide-white/10">
        <div className="px-5 py-3.5">
          <h2 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100">
            {t.generalSection}
          </h2>
        </div>

        {/* Data Saver Mode Switch */}
        <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
              <WifiOff className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <span>{t.dataSaverTitle}</span>
                {dataSaverEnabled && (
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                    {pickLangText(lang, 'Active', 'ንቁ', 'مفعّل', 'Hojirra', 'ንጡፍ')}
                  </span>
                )}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {dataSaverEnabled ? t.dataSaverActive : t.dataSaverDisabled}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setDataSaverEnabled(!dataSaverEnabled);
              onToast(
                !dataSaverEnabled
                  ? pickLangText(
                      lang,
                      'Data Saver enabled (~85% mobile data saved)',
                      'ዳታ ቆጣቢ ሞድ በርቷል (~85% ዳታ ይቆጥባል)',
                      'تم تفعيل وضع توفير البيانات (توفير ~85% من البيانات)',
                      'Haalli qusannaa daataa banameera (daataa ~85% qusata)',
                      'ዳታ ቆጣቢ ሞድ ተኸፊቱ (~85% ዳታ የድሕን)'
                    )
                  : pickLangText(
                      lang,
                      'Data Saver disabled',
                      'ዳታ ቆጣቢ ሞድ ጠፍቷል',
                      'تم إيقاف وضع توفير البيانات',
                      'Haalli qusannaa daataa cufameera',
                      'ዳታ ቆጣቢ ሞድ ተዓጽዩ'
                    ),
                'success'
              );
            }}
            className={`min-h-[44px] px-4 rounded-xl text-xs font-semibold transition-all cursor-pointer shrink-0 whitespace-nowrap self-start sm:self-auto ${
              dataSaverEnabled
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-white/[0.08] text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-white/[0.14]'
            }`}
          >
            {dataSaverEnabled
              ? pickLangText(lang, 'Active ✓', 'ንቁ ✓', 'مفعّل ✓', 'Hojirra ✓', 'ንጡፍ ✓')
              : pickLangText(lang, 'Turn On', 'አብራ', 'تشغيل', 'Bani', 'ክፈት')}
          </button>
        </div>

        {/* Theme Switch */}
        <div className="px-5 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0">
              {isDark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                {t.appearanceTheme}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isDark ? t.darkModeActive : t.lightModeActive}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            className="min-h-[44px] px-4 rounded-xl bg-slate-100 dark:bg-white/[0.08] hover:bg-slate-200 dark:hover:bg-white/[0.14] text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            {isDark ? t.switchToLight : t.switchToDark}
          </button>
        </div>

        {/* Font Size Preference */}
        <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0">
              <Type className="w-4 h-4" />
            </span>
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                {t.fontSizePref}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.fontSizeDesc}
              </p>
            </div>
          </div>
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 self-start sm:self-auto">
            {fontOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeFontSize(opt.id)}
                className={`min-h-[44px] px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  fontSize === opt.id
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* App Language Switcher */}
        <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0">
              <Globe className="w-4 h-4" />
            </span>
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                {t.appLanguage}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.appLanguageDesc}
              </p>
            </div>
          </div>
          <div
            role="group"
            aria-label={t.appLanguage}
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 self-start sm:self-auto"
          >
            <button
              type="button"
              onClick={() => onChangeLanguage('en')}
              className={`min-h-[44px] px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                lang === 'en'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              EN · English
            </button>
            <button
              type="button"
              onClick={() => onChangeLanguage('am')}
              className={`min-h-[44px] px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                lang === 'am'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              አማ · አማርኛ
            </button>
            <button
              type="button"
              onClick={() => onChangeLanguage('ar')}
              className={`min-h-[44px] px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                lang === 'ar'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              عربي · العربية
            </button>
            <button
              type="button"
              onClick={() => onChangeLanguage('om')}
              className={`min-h-[44px] px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                lang === 'om'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              OM · Afaan Oromoo
            </button>
            <button
              type="button"
              onClick={() => onChangeLanguage('ti')}
              className={`min-h-[44px] px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                lang === 'ti'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              TI · ትግርኛ
            </button>
          </div>
        </div>
      </section>

      {/* Storage & Cache Section */}
      <section className="rounded-[20px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 divide-y divide-slate-200/80 dark:divide-white/10">
        <div className="px-5 py-3.5">
          <h2 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100">
            {t.storageCacheSection}
          </h2>
        </div>

        {/* Offline Saved Library Direct Access */}
        {onOpenOfflineLibrary && (
          <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                <HardDrive className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {t.offlineLibraryTitle}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {offlineCount}{' '}
                  {pickLangText(
                    lang,
                    'resources ready without internet',
                    'ያለ ኢንተርኔት የሚነበቡ ይዘቶች',
                    'موارد جاهزة للقراءة بدون إنترنت',
                    'qabeenyaalee intarneeta malee qophaa’an',
                    'ብዘይ ኢንተርነት ዝንበቡ ትሕዝቶታት'
                  )}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenOfflineLibrary}
              className="min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap self-start sm:self-auto"
            >
              <span>
                {pickLangText(lang, 'Open Library', 'ክፈት', 'فتح المكتبة', 'Mana Kitaabaa Bani', 'ቤተ-መጻሕፍቲ ክፈት')}
              </span>
              <ChevronRight className="w-4 h-4 rtl:rotate-180" />
            </button>
          </div>
        )}

        <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0">
              <HardDrive className="w-4 h-4" />
            </span>
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                {t.localCacheTitle}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.currentUsage}:{' '}
                <span className="font-mono font-medium text-slate-700 dark:text-slate-200">
                  {formatBytes(storageBytes)}
                </span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClearCache}
            className="min-h-[44px] px-4 rounded-xl border border-rose-500/35 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            <Trash2 className="w-4 h-4" />
            <span>{t.clearAppCache}</span>
          </button>
        </div>
      </section>

      {/* Legal, About & Support Links Section */}
      <section className="rounded-[20px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 divide-y divide-slate-200/80 dark:divide-white/10">
        <div className="px-5 py-3.5">
          <h2 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100">
            {t.legalSectionTitle}
          </h2>
        </div>

        <a
          href="/privacy-policy"
          onClick={(e) => handleLegalLinkClick(e, '/privacy-policy')}
          className="px-5 py-4 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-colors group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                {t.privacyPolicyNav}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {t.privacyPolicyDesc}
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-500 shrink-0 transition-colors rtl:rotate-180" />
        </a>

        <a
          href="/terms-of-service"
          onClick={(e) => handleLegalLinkClick(e, '/terms-of-service')}
          className="px-5 py-4 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-colors group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
              <FileText className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                {t.termsOfServiceNav}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {t.termsOfServiceDesc}
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-500 shrink-0 transition-colors rtl:rotate-180" />
        </a>

        <a
          href="/about"
          onClick={(e) => handleLegalLinkClick(e, '/about')}
          className="px-5 py-4 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-colors group rounded-b-[20px]"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
              <Info className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                {t.aboutContactNav}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {t.aboutContactDesc}
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-500 shrink-0 transition-colors rtl:rotate-180" />
        </a>
      </section>

      {/* About Gerd Hub & App Install Section */}
      <section className="rounded-[20px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 divide-y divide-slate-200/80 dark:divide-white/10">
        <div className="px-5 py-3.5">
          <h2 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100">
            {t.aboutSection}
          </h2>
        </div>

        <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
              <Info className="w-4 h-4" />
            </span>
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Gerd Hub <span className="font-mono text-xs text-slate-500">v2.0.0</span>
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.aboutDevInfo}
              </p>
            </div>
          </div>

          {!isInstalled ? (
            <button
              type="button"
              onClick={handleInstallClick}
              className="min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>{t.installApp}</span>
            </button>
          ) : (
            <span className="font-mono text-xs text-emerald-600 dark:text-emerald-400">
              {t.installedStandalone}
            </span>
          )}
        </div>
      </section>

      {/* PWA Install Instructions Modal */}
      {showInstallGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.installModalTitle}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 pt-safe pb-safe"
          onClick={() => setShowInstallGuide(false)}
        >
          <div
            className="w-full max-w-sm max-h-dvh-modal overflow-y-auto rounded-[20px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display font-bold text-lg text-slate-900 dark:text-slate-100 mb-2">
              {t.installModalTitle}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
              {isIOS ? t.installGuideIos : t.installGuideOther}
            </p>
            <button
              type="button"
              onClick={() => setShowInstallGuide(false)}
              className="w-full min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold cursor-pointer"
            >
              {t.gotIt}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
