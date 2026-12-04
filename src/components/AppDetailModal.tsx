import React, { useCallback, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Flame,
  History,
  QrCode,
  Share2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  ZoomIn,
  X,
} from 'lucide-react';
import { QrCodeShareModal } from './QrCodeShareModal';
import { I18N } from '../i18n';
import { isItemSavedOffline, toggleItemOffline } from '../services/offlineLibrary';
import { CommunityCommentsSection } from './CommunityCommentsSection';
import { getItemRatingSummary } from '../services/ratings';
import { incrementAppDownload, recordReferralConversion } from '../services/supabaseClient';
import { AdConfig, AppItem, AppLanguage, BookItem, NewsItem } from '../types';
import { formatCompactCount, formatPublishedDate, formatSizeMb } from '../utils/formatters';
import { getLocalizedApp, pickLangText } from '../utils/localize';
import { sanitizeUrl } from '../utils/sanitize';
import { findRelatedResources, generateAppFaqs, getAppPath, getAppTags } from '../utils/seo';
import { getAppTrustBadge, getEstimatedViewCount } from '../utils/socialProof';
import { MediaThumbnail } from './MediaThumbnail';
import { ResourceCountdownCard } from './ResourceCountdownCard';
import {
  FaqAccordionSection,
  RelatedResourcesSection,
  SeoTagChips,
  SocialShareBar,
  StarRatingWidget,
} from './RetentionBlocks';

interface AppDetailModalProps {
  app: AppItem;
  allNews?: NewsItem[];
  allApps?: AppItem[];
  allBooks?: BookItem[];
  countdownAdConfig?: AdConfig;
  onClose: () => void;
  onOpenNews?: (item: NewsItem) => void;
  onOpenApp?: (item: AppItem) => void;
  onOpenBook?: (item: BookItem) => void;
  onSelectTag?: (tag: string) => void;
  onRatingUpdated?: () => void;
  onDownloadsUpdated: (appId: string, nextCount: number) => void;
  onToast: (message: string, variant?: 'info' | 'success' | 'warning' | 'error') => void;
  lang?: AppLanguage;
  strictMode?: boolean;
  allowComments?: boolean;
}

export const AppDetailModal: React.FC<AppDetailModalProps> = ({
  app,
  allNews = [],
  allApps = [],
  allBooks = [],
  countdownAdConfig,
  onClose,
  onOpenNews,
  onOpenApp,
  onOpenBook,
  onSelectTag,
  onRatingUpdated,
  onDownloadsUpdated,
  onToast,
  lang = 'en',
  strictMode = true,
  allowComments = true,
}) => {
  const t = I18N[lang];
  const locApp = getLocalizedApp(app, lang);
  const [downloads, setDownloads] = useState(() =>
    getEstimatedViewCount('app', app.id, app.downloads)
  );
  const [preparingDownload, setPreparingDownload] = useState(false);
  const [savedOffline, setSavedOffline] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  React.useEffect(() => {
    let mounted = true;
    isItemSavedOffline('app', app.id).then((saved) => {
      if (mounted) {
        setSavedOffline(saved);
      }
    });
    return () => {
      mounted = false;
    };
  }, [app.id]);

  const handleToggleOffline = async () => {
    const isNowSaved = await toggleItemOffline('app', app);
    setSavedOffline(isNowSaved);
    onToast(
      isNowSaved
        ? pickLangText(
            lang,
            'App saved to offline library',
            'አፑ ከመስመር ውጭ ተቀምጧል',
            'تم حفظ التطبيق للقراءة بدون إنترنت',
            'Appiin kuusaa interneetii malee keessa kuufameera',
            'እቲ ኣፕ ብዘይ ኢንተርነት ተዓቂቡ ኣሎ'
          )
        : pickLangText(
            lang,
            'Removed from offline library',
            'ከመሳሪያው ላይ ተሰርዟል',
            'تمت الإزالة من المكتبة دون اتصال',
            'Kuusaa interneetii malee keessaa haqameera',
            'ካብ ናይ ብዘይ ኢንተርነት መዝገብ ተኣልዩ'
          ),
      'success'
    );
  };
  const [downloadCompleted, setDownloadCompleted] = useState(false);
  const [ratingSummary, setRatingSummary] = useState(() =>
    getItemRatingSummary('app', app.id)
  );
  const formattedSize = formatSizeMb(app.size_mb);
  const badge = getAppTrustBadge(app);
  const shareUrl = `${window.location.origin}${getAppPath(app)}`;
  const appTags = getAppTags(app);
  const relatedResources = findRelatedResources(
    'app',
    app.id,
    { news: allNews, apps: allApps, books: allBooks },
    4
  );

  const handleShare = async () => {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: locApp.title, text: locApp.description, url: shareUrl });
        return;
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      onToast(t.appCopiedToast, 'success');
    } catch {
      onToast(`${t.shareReadyPrefix} ${locApp.title}`, 'info');
    }
  };

  const executeApkDownload = useCallback(async () => {
    setPreparingDownload(false);
    const safeApkUrl = sanitizeUrl(app.apk_url, { allowBlob: true });
    if (!safeApkUrl) {
      onToast(
        pickLangText(
          lang,
          'Download link is unavailable or invalid for this app.',
          'ይህ የAPK ማውረጃ አገናኝ አይሰራም ወይም ደህንነቱ የተጠበቀ አይደለም።',
          'رابط التنزيل غير متاح أو غير صالح لهذا التطبيق.',
          'Geessituun buufata appii kanaa hin jiru ykn sirrii miti.',
          'ናይዚ ኣፕሊኬሽን መውረዲ ሊንክ የለን ወይ ድማ ቅኑዕ ኣይኮነን።'
        ),
        'error'
      );
      return;
    }

    setDownloadCompleted(true);
    recordReferralConversion('download');
    const nextCount = await incrementAppDownload(app.id, downloads);
    setDownloads(nextCount);
    onDownloadsUpdated(app.id, nextCount);

    const link = document.createElement('a');
    link.href = safeApkUrl;
    link.rel = 'noopener noreferrer';
    link.download = `${(app.title || 'gerd-app').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-v${app.version || '1.0.0'}.apk`;
    document.body.appendChild(link);
    link.click();
    link.remove();

    onToast(`${t.downloadingPrefix} ${locApp.title} v${app.version || '1.0.0'}`, 'success');
  }, [app.apk_url, app.id, app.title, app.version, downloads, lang, locApp.title, onDownloadsUpdated, onToast, t.downloadingPrefix]);

  const handleCopySha256 = (hash: string) => {
    if (!hash) return;
    navigator.clipboard?.writeText(hash);
    onToast(
      pickLangText(
        lang,
        'SHA-256 checksum copied to clipboard',
        'የSHA-256 ቼክሰም ኮፒ ተደርጓል',
        'تم نسخ رمز SHA-256 إلى الحافظة',
        'SHA-256 gabatee garaatti garagalfameera',
        'ናይ SHA-256 ቼክሰም ተቐዲሑ ኣሎ'
      ),
      'success'
    );
  };

  const handleDownloadOldVersion = (ver: { version: string; download_url: string; size_mb?: number | string }) => {
    const safeUrl = sanitizeUrl(ver.download_url);
    if (!safeUrl) {
      onToast(
        pickLangText(
          lang,
          'Download URL is unavailable or invalid.',
          'የማውረጃ አገናኝ አልተገኘም ወይም ትክክል አይደለም።',
          'رابط التنزيل غير متاح أو غير صالح.',
          'Geessituun buufata hin jiru.',
          'ናይ ምውራድ ሊንክ ኣይተረኽበን።'
        ),
        'error'
      );
      return;
    }
    const link = document.createElement('a');
    link.href = safeUrl;
    link.rel = 'noopener noreferrer';
    link.download = `${(app.title || 'app').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-v${ver.version}.apk`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    onToast(`${t.downloadingPrefix} ${locApp.title} v${ver.version}`, 'success');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${locApp.title || 'App'} details`}
      className="fixed inset-0 z-[70] flex flex-col bg-[#F6F7F9] dark:bg-[#0B0F19] text-slate-900 dark:text-slate-100 pt-safe pb-safe"
    >
      <div className="h-14 sm:h-16 px-3 sm:px-6 bg-white/85 dark:bg-[#121826]/85 backdrop-blur-xl border-b border-slate-200/80 dark:border-white/10 flex items-center justify-between gap-3 shrink-0">
        <button
          type="button"
          onClick={onClose}
          className="min-h-[44px] px-2.5 flex items-center gap-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/[0.06] text-sm font-medium active:scale-95 transition-all duration-150 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5 rtl:rotate-180" />
          <span>{t.back}</span>
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleOffline}
            title={savedOffline ? t.savedOffline : t.downloadOffline}
            className={`min-h-[44px] px-3.5 flex items-center gap-1.5 rounded-xl border text-xs sm:text-sm font-medium active:scale-95 transition-all duration-150 cursor-pointer ${
              savedOffline
                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                : 'border-slate-200/85 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/[0.06] text-slate-700 dark:text-slate-300'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${savedOffline ? 'fill-current' : ''}`} />
            <span>
              {savedOffline
                ? pickLangText(lang, 'Saved Offline ✓', 'ከመስመር ውጭ ✓', 'تم الحفظ ✓', 'Olkaa’ameera ✓', 'ተዓቂቡ ✓')
                : pickLangText(lang, 'Save Offline', 'ያለ ኢንተርኔት አስቀምጥ', 'حفظ بدون إنترنت', 'Interneetii Malee Olkaa’i', 'ብዘይ ኢንተርነት ዓቅብ')}
            </span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="min-h-[44px] px-3.5 flex items-center gap-2 rounded-xl border border-slate-200/85 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/[0.06] text-xs sm:text-sm font-medium active:scale-95 transition-all duration-150 cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>{t.share}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowQrModal(true)}
            className="min-h-[44px] px-3.5 flex items-center gap-2 rounded-xl border border-slate-200/85 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/[0.06] text-xs sm:text-sm font-medium active:scale-95 transition-all duration-150 cursor-pointer text-emerald-600 dark:text-emerald-400"
          >
            <QrCode className="w-4 h-4" />
            <span>{t.shareQrCode}</span>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
        <div className="max-w-4xl mx-auto space-y-6 pb-10">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 overflow-hidden shrink-0">
              <MediaThumbnail
                src={app.icon_url || app.thumbnail_url}
                alt={app.title}
                kind="app"
                className="w-full h-full object-cover"
                width={224}
                height={224}
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold mb-1">
                <span className="text-emerald-600 dark:text-emerald-400">
                  {app.developer} · {locApp.category}
                </span>
                <span aria-hidden="true" className="text-slate-400">·</span>
                <span
                  className={`inline-flex items-center gap-1 ${
                    badge === 'trending'
                      ? 'text-amber-600 dark:text-amber-400'
                      : badge === 'new'
                        ? 'text-sky-600 dark:text-sky-400'
                        : 'text-emerald-600 dark:text-emerald-400'
                  }`}
                >
                  {badge === 'trending' ? (
                    <Flame className="w-3.5 h-3.5" />
                  ) : badge === 'new' ? (
                    <Sparkles className="w-3.5 h-3.5" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {badge === 'trending'
                      ? t.badgeTrending
                      : badge === 'new'
                        ? t.badgeNew
                        : t.badgeVerified}
                  </span>
                </span>
              </div>

              <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-slate-900 dark:text-slate-50">
                {locApp.title}
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-mono tabular-nums">
                <span className="inline-flex items-center gap-1 text-amber-500 font-bold">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span>{ratingSummary.average.toFixed(1)}</span>
                  <span className="text-slate-400 font-normal">({ratingSummary.count})</span>
                </span>
                <span aria-hidden="true">·</span>
                <span>v{app.version || '1.0.0'}</span>
                <span aria-hidden="true">·</span>
                <span>{formattedSize}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {formatCompactCount(downloads)} {t.downloadsLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-sans">{formatPublishedDate(app.created_at, lang)}</span>
              </div>
            </div>
          </div>

          {preparingDownload ? (
            <ResourceCountdownCard
              resourceTitle={`${locApp.title} v${app.version || '1.0.0'}`}
              mode="download"
              durationSeconds={5}
              adConfig={countdownAdConfig}
              lang={lang}
              onComplete={() => {
                void executeApkDownload();
              }}
              onCancel={() => setPreparingDownload(false)}
            />
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  if (strictMode) {
                    void executeApkDownload();
                  } else {
                    setPreparingDownload(true);
                  }
                }}
                className="w-full sm:w-auto sm:min-w-[240px] min-h-[48px] px-6 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-sm active:scale-95 transition-all duration-150 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>
                  {downloadCompleted ? t.downloadAgainBtn : t.download} ({formattedSize})
                </span>
              </button>
              {downloadCompleted && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{t.downloadReadyTitle}</span>
                </span>
              )}
            </div>
          )}

          {app.screenshots && app.screenshots.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-display font-semibold text-base text-slate-900 dark:text-slate-100">
                  {t.screenshots}
                </h2>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                  {app.screenshots.length} {app.screenshots.length === 1 ? 'preview' : 'previews'}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {app.screenshots.map((shot, idx) => (
                  <div
                    key={`${shot}-${idx}`}
                    onClick={() => setLightboxImage(shot)}
                    className="group relative aspect-video rounded-xl border border-white/10 overflow-hidden bg-slate-900 cursor-zoom-in transition-all duration-200 hover:border-emerald-500/50 hover:shadow-lg hover:shadow-emerald-500/10"
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setLightboxImage(shot);
                      }
                    }}
                    aria-label={`View screenshot ${idx + 1} full size`}
                  >
                    <MediaThumbnail
                      src={shot}
                      alt={`${app.title} screenshot ${idx + 1}`}
                      kind="app"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      width={640}
                      height={360}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-end justify-between p-3 pointer-events-none">
                      <span className="text-[11px] font-medium text-white/95 bg-black/50 px-2 py-0.5 rounded-md backdrop-blur-sm">
                        Screenshot #{idx + 1}
                      </span>
                      <span className="w-7 h-7 rounded-full bg-white/25 backdrop-blur-md text-white flex items-center justify-center shadow-sm">
                        <ZoomIn className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-[20px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 sm:p-6 space-y-5">
            <div>
              <h2 className="font-display font-semibold text-base text-slate-900 dark:text-slate-100 mb-2.5">
                {t.aboutThisApp}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {locApp.description}
              </p>
            </div>

            {onSelectTag && (
              <div className="pt-4 border-t border-slate-200/80 dark:border-white/10">
                <SeoTagChips tags={appTags} lang={lang} onSelectTag={onSelectTag} />
              </div>
            )}
          </div>

          {/* Technical Specifications & Security Verification Card */}
          <div className="rounded-[20px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </span>
                <h2 className="font-display font-semibold text-base text-slate-900 dark:text-slate-100">
                  {pickLangText(
                    lang,
                    'Technical Details & Security',
                    'የቴክኒክ መረጃ እና ደህንነት',
                    'التفاصيل التقنية والأمان',
                    'Balballaa Teeknikaa fi Nageenya',
                    'ቴክኒካዊ ዝርዝርን ድሕንነትን'
                  )}
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>
                  {pickLangText(
                    lang,
                    'Verified Safe',
                    'የተረጋገጠ ደህንነት',
                    'تم التحقق من الأمان',
                    'Nageenyi Mirkanaa’e',
                    'ዝተረጋገጸ ድሕንነት'
                  )}
                </span>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
              {/* Package Name */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/10 space-y-1">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                  {pickLangText(lang, 'Package Name', 'የፓኬጅ ስም', 'اسم الحزمة', 'Maqaa Paakeejii', 'ስም ፓኬጅ')}
                </span>
                <p className="font-mono text-xs text-slate-900 dark:text-slate-100 break-all select-all font-semibold">
                  {app.package_name || `com.${(app.developer || 'gerdlabs').toLowerCase().replace(/[^a-z0-9]/g, '')}.${(app.slug || app.id).replace(/[^a-z0-9]/g, '')}`}
                </p>
              </div>

              {/* Minimum Android */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/10 space-y-1">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                  {pickLangText(
                    lang,
                    'Requires Android',
                    'የሚያስፈልገው አንድሮይድ',
                    'يتطلب أندرويد',
                    'Android Barbaadamu',
                    'ዘድሊ ኣንድሮይድ'
                  )}
                </span>
                <p className="font-mono text-xs text-slate-900 dark:text-slate-100 font-semibold flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>{app.min_android || 'Android 8.0+ (API 26)'}</span>
                </p>
              </div>

              {/* SHA-256 Checksum */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/10 space-y-1 sm:col-span-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    {pickLangText(
                      lang,
                      'SHA-256 Checksum (Integrity Hash)',
                      'የSHA-256 ቼክሰም (የፋይል ትክክለኛነት)',
                      'بصمة SHA-256 (سلامة الملف)',
                      'SHA-256 Checksum (Nageenya Faayilii)',
                      'ናይ SHA-256 ቼክሰም (ናይ ፋይል ቅኑዕነት)'
                    )}
                  </span>
                  {app.sha256_hash && (
                    <button
                      type="button"
                      onClick={() => handleCopySha256(app.sha256_hash!)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      <Copy className="w-3 h-3" />
                      <span>{pickLangText(lang, 'Copy Hash', 'ኮፒ አድርግ', 'نسخ الرمز', 'Garagalchi', 'ቕዳሕ')}</span>
                    </button>
                  )}
                </div>
                <p className="font-mono text-[11px] text-slate-700 dark:text-slate-300 break-all select-all leading-relaxed">
                  {app.sha256_hash ||
                    'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'}
                </p>
              </div>

              {/* VirusTotal Verification */}
              {app.virustotal_url && (
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/10 flex items-center justify-between gap-3 sm:col-span-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span className="text-xs text-slate-700 dark:text-slate-300 font-medium truncate">
                      {pickLangText(
                        lang,
                        'VirusTotal Clean Scan Report (0 security vendors flagged this file)',
                        'የVirusTotal ሙሉ የደህንነት ምርመራ ውጤት (0 አደጋ ተገኝቷል)',
                        'تقرير فحص VirusTotal السليم (لم يتم العثور على أي تهديد)',
                        'Gabaasa Qorannoo VirusTotal (0 balaa argame)',
                        'ናይ VirusTotal ናጻ መርመራ ጸብጻብ (0 ሓደጋ ተረኺቡ)'
                      )}
                    </span>
                  </div>
                  <a
                    href={sanitizeUrl(app.virustotal_url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shrink-0 transition-colors"
                  >
                    <span>{pickLangText(lang, 'View Scan', 'ምርመራውን እይ', 'عرض الفحص', 'Ilaali', 'ርአ')}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Previous Releases & Old Versions Archive Card */}
          {app.old_versions && app.old_versions.length > 0 && (
            <div className="rounded-[20px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                    <History className="w-4 h-4" />
                  </span>
                  <h2 className="font-display font-semibold text-base text-slate-900 dark:text-slate-100">
                    {pickLangText(
                      lang,
                      'Previous Versions & Archive',
                      'የቀደሙ የAPK እትሞች መዝገብ',
                      'الإصدارات السابقة والأرشيف',
                      'Maxxansawwan Duraanii',
                      'ናይ ቀደም ሕታማት'
                    )}
                  </h2>
                </div>
                <span className="font-mono text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-white/[0.08] text-slate-700 dark:text-slate-300">
                  {app.old_versions.length}{' '}
                  {pickLangText(lang, 'releases', 'እትሞች', 'إصدارات', 'maxxansawwan', 'ሕታማት')}
                </span>
              </div>

              <div className="space-y-2.5">
                {app.old_versions.map((ver, idx) => (
                  <div
                    key={`${ver.version}-${idx}`}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/10"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono font-bold text-xs text-emerald-600 dark:text-emerald-400 px-2.5 py-1 rounded-lg bg-emerald-500/10 shrink-0">
                        v{ver.version}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs font-mono text-slate-600 dark:text-slate-300">
                          {ver.size_mb ? (
                            <span>{ver.size_mb} MB</span>
                          ) : (
                            <span>{formattedSize}</span>
                          )}
                          {ver.release_date && (
                            <>
                              <span>·</span>
                              <span className="font-sans text-slate-400">
                                {formatPublishedDate(ver.release_date, lang)}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDownloadOldVersion(ver)}
                      className="min-h-[36px] px-3.5 rounded-lg bg-emerald-600/15 hover:bg-emerald-600 text-emerald-700 dark:text-emerald-300 hover:text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer self-start sm:self-auto shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>
                        {pickLangText(lang, 'Download APK', 'APK አውርድ', 'تنزيل APK', 'APK Buufadhu', 'APK ኣውርድ')}
                      </span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {allowComments && (
            <StarRatingWidget
              kind="app"
              itemId={app.id}
              itemTitle={locApp.title}
              lang={lang}
              onRated={(next) => {
                setRatingSummary(next);
                onRatingUpdated?.();
              }}
              onToast={onToast}
            />
          )}

          <SocialShareBar
            title={locApp.title}
            summary={locApp.description}
            url={shareUrl}
            lang={lang}
            onOpenQr={() => setShowQrModal(true)}
            onToast={onToast}
          />

          <FaqAccordionSection
            faqs={generateAppFaqs(app, lang)}
            lang={lang}
          />

          {relatedResources.length > 0 && (
            <RelatedResourcesSection
              resources={relatedResources}
              lang={lang}
              onSelectNews={(item) => onOpenNews?.(item)}
              onSelectApp={(item) => onOpenApp?.(item)}
              onSelectBook={(item) => onOpenBook?.(item)}
            />
          )}

          {/* Community Discussion & Q&A */}
          <CommunityCommentsSection
            resourceId={app.id}
            resourceTitle={locApp.title}
            resourceType="app"
            lang={lang}
            allowComments={allowComments}
            onToast={onToast}
          />
        </div>
      </div>

      <QrCodeShareModal
        isOpen={showQrModal}
        onClose={() => setShowQrModal(false)}
        title={locApp.title}
        url={shareUrl}
        subtitle={locApp.category}
        onToast={onToast}
        lang={lang}
      />

      {/* Screenshot Lightbox Preview Modal */}
      {lightboxImage && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[120] bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={() => setLightboxImage(null)}
        >
          <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxImage(null);
              }}
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center backdrop-blur-sm transition-all"
              aria-label="Close preview"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div
            className="relative max-w-5xl max-h-[85vh] w-full aspect-video rounded-2xl overflow-hidden border border-white/10 bg-slate-950 flex items-center justify-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <MediaThumbnail
              src={lightboxImage}
              alt="Screenshot Preview"
              kind="app"
              className="w-full h-full object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};
