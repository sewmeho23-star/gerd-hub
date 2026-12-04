import React, { useState } from 'react';
import { ArrowLeft, Bookmark, BookOpen, CheckCircle2, Eye, Flame, Share2, Sparkles, Star, QrCode } from 'lucide-react';
import { QrCodeShareModal } from './QrCodeShareModal';
import { I18N } from '../i18n';
import { isItemSavedOffline, toggleItemOffline } from '../services/offlineLibrary';
import { CommunityCommentsSection } from './CommunityCommentsSection';
import { getSavedBookProgress } from '../services/continueReading';
import { getItemRatingSummary } from '../services/ratings';
import { recordReferralConversion } from '../services/supabaseClient';
import { AdConfig, AppItem, AppLanguage, BookItem, NewsItem } from '../types';
import { formatCompactCount, formatPageCount, formatPublishedDate } from '../utils/formatters';
import { getLocalizedBook, pickLangText } from '../utils/localize';
import { findRelatedResources, generateBookFaqs, getBookPath, getBookTags } from '../utils/seo';
import { getBookTrustBadge, getEstimatedViewCount } from '../utils/socialProof';
import { MediaThumbnail } from './MediaThumbnail';
import { ResourceCountdownCard } from './ResourceCountdownCard';
import {
  FaqAccordionSection,
  RelatedResourcesSection,
  SeoTagChips,
  SocialShareBar,
  StarRatingWidget,
} from './RetentionBlocks';

interface BookDetailModalProps {
  book: BookItem;
  allNews?: NewsItem[];
  allApps?: AppItem[];
  allBooks?: BookItem[];
  countdownAdConfig?: AdConfig;
  onClose: () => void;
  onStartReading: (book: BookItem, startPage?: number) => void;
  onOpenNews?: (item: NewsItem) => void;
  onOpenApp?: (item: AppItem) => void;
  onOpenBook?: (item: BookItem) => void;
  onSelectTag?: (tag: string) => void;
  onRatingUpdated?: () => void;
  onToast: (message: string, variant?: 'info' | 'success' | 'warning' | 'error') => void;
  lang?: AppLanguage;
  strictMode?: boolean;
  allowComments?: boolean;
}

export const BookDetailModal: React.FC<BookDetailModalProps> = ({
  book,
  allNews = [],
  allApps = [],
  allBooks = [],
  countdownAdConfig,
  onClose,
  onStartReading,
  onOpenNews,
  onOpenApp,
  onOpenBook,
  onSelectTag,
  onRatingUpdated,
  onToast,
  lang = 'en',
  strictMode = true,
  allowComments = true,
}) => {
  const t = I18N[lang];
  const locBook = getLocalizedBook(book, lang);
  const [preparingRead, setPreparingRead] = useState(false);
  const [savedOffline, setSavedOffline] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);

  React.useEffect(() => {
    let mounted = true;
    isItemSavedOffline('book', book.id).then((saved) => {
      if (mounted) {
        setSavedOffline(saved);
      }
    });
    return () => {
      mounted = false;
    };
  }, [book.id]);

  const handleToggleOffline = async () => {
    const isNowSaved = await toggleItemOffline('book', book);
    setSavedOffline(isNowSaved);
    onToast(
      isNowSaved
        ? pickLangText(
            lang,
            'Book saved to offline library',
            'መጽሐፉ ከመስመር ውጭ ተቀምጧል',
            'تم حفظ الكتاب للقراءة بدون إنترنت',
            'Kitaabni kuusaa interneetii malee keessa kuufameera',
            'እቲ መጽሓፍ ብዘይ ኢንተርነት ተዓቂቡ ኣሎ'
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
  const [ratingSummary, setRatingSummary] = useState(() =>
    getItemRatingSummary('book', book.id)
  );
  const savedProgress = getSavedBookProgress(book.id);
  const resumePage = savedProgress?.currentPage && savedProgress.currentPage > 1
    ? savedProgress.currentPage
    : 1;

  const badge = getBookTrustBadge(book);
  const readsCount = getEstimatedViewCount('book', book.id, book.reads_count);
  const shareUrl = `${window.location.origin}${getBookPath(book)}`;
  const bookTags = getBookTags(book);
  const relatedResources = findRelatedResources(
    'book',
    book.id,
    { news: allNews, apps: allApps, books: allBooks },
    4
  );

  const handleShare = async () => {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: locBook.title, text: locBook.description, url: shareUrl });
        return;
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      onToast(t.linkCopied, 'success');
    } catch {
      onToast(`${t.shareReadyPrefix} ${locBook.title}`, 'info');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${locBook.title || 'Book'} details`}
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
          <div className="flex flex-col sm:flex-row sm:items-start gap-5">
            <div className="w-32 sm:w-36 aspect-[3/4] rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 overflow-hidden shadow-md shrink-0">
              <MediaThumbnail
                src={book.cover_url}
                alt={locBook.title}
                kind="book"
                className="w-full h-full object-cover"
                width={300}
                height={400}
              />
            </div>
            <div className="min-w-0 flex-1 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="text-emerald-600 dark:text-emerald-400">
                  {locBook.category || 'Educational PDF'}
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

              <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-slate-900 dark:text-slate-50 leading-tight text-balance">
                {locBook.title}
              </h1>

              <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                {locBook.author}
              </p>

              <div className="pt-1 flex flex-wrap items-center gap-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-mono tabular-nums">
                <span className="inline-flex items-center gap-1 text-amber-500 font-bold">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span>{ratingSummary.average.toFixed(1)}</span>
                  <span className="text-slate-400 font-normal">({ratingSummary.count})</span>
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5 text-slate-400" />
                  <span>
                    {formatCompactCount(readsCount)} {t.readsLabel}
                  </span>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {formatPageCount(book.page_count)} {t.pagesLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-sans">{formatPublishedDate(book.created_at, lang)}</span>
              </div>
            </div>
          </div>

          {/* Primary Read Now Button OR 5-Second Resource Prep Countdown Card */}
          {preparingRead ? (
            <ResourceCountdownCard
              resourceTitle={locBook.title}
              mode="read"
              durationSeconds={5}
              adConfig={countdownAdConfig}
              lang={lang}
              onComplete={() => {
                setPreparingRead(false);
                recordReferralConversion('read');
                onStartReading(book, resumePage);
              }}
              onCancel={() => setPreparingRead(false)}
            />
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  if (strictMode) {
                    recordReferralConversion('read');
                    onStartReading(book, resumePage);
                  } else {
                    setPreparingRead(true);
                  }
                }}
                className="w-full sm:w-auto sm:min-w-[240px] min-h-[48px] px-6 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-sm active:scale-95 transition-all duration-150 cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>
                  {resumePage > 1
                    ? `${t.readNowBtn} (${t.pageProgressLabel} ${resumePage})`
                    : t.readNowBtn}
                </span>
              </button>
            </div>
          )}

          <div className="rounded-[20px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 sm:p-6 space-y-5">
            <div>
              <h2 className="font-display font-semibold text-base text-slate-900 dark:text-slate-100 mb-2.5">
                {t.aboutThisBook}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {locBook.description}
              </p>
            </div>

            {onSelectTag && (
              <div className="pt-4 border-t border-slate-200/80 dark:border-white/10">
                <SeoTagChips tags={bookTags} lang={lang} onSelectTag={onSelectTag} />
              </div>
            )}
          </div>

          {allowComments && (
            <StarRatingWidget
              kind="book"
              itemId={book.id}
              itemTitle={locBook.title}
              lang={lang}
              onRated={(next) => {
                setRatingSummary(next);
                onRatingUpdated?.();
              }}
              onToast={onToast}
            />
          )}

          <SocialShareBar
            title={locBook.title}
            summary={locBook.description}
            url={shareUrl}
            lang={lang}
            onOpenQr={() => setShowQrModal(true)}
            onToast={onToast}
          />

          <FaqAccordionSection
            faqs={generateBookFaqs(book, lang)}
            lang={lang}
          />

          {relatedResources.length > 0 && (
            <RelatedResourcesSection
              resources={relatedResources}
              lang={lang}
              onSelectNews={(item) => onOpenNews?.(item)}
              onSelectApp={(item) => onOpenApp?.(item)}
              onSelectBook={(item) => {
                setPreparingRead(false);
                onOpenBook?.(item);
              }}
            />
          )}

          {/* Community Discussion & Q&A */}
          <CommunityCommentsSection
            resourceId={book.id}
            resourceTitle={locBook.title}
            resourceType="book"
            lang={lang}
            allowComments={allowComments}
            onToast={onToast}
          />
        </div>
      </div>

      <QrCodeShareModal
        isOpen={showQrModal}
        onClose={() => setShowQrModal(false)}
        title={locBook.title}
        url={shareUrl}
        subtitle={locBook.category}
        onToast={onToast}
        lang={lang}
      />
    </div>
  );
};
