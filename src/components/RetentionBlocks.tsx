import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Download,
  Hash,
  HelpCircle,
  MessageCircle,
  Send,
  Smartphone,
  Star,
  X,
  QrCode,
} from 'lucide-react';
import { I18N } from '../i18n';
import { getItemRatingSummary, RateableKind, submitItemRating } from '../services/ratings';
import { recordReferralConversion } from '../services/supabaseClient';
import { AppItem, AppLanguage, BookItem, FaqEntry, NewsItem } from '../types';
import { getLocalizedApp, getLocalizedBook, getLocalizedNews } from '../utils/localize';
import { sanitizeUrl } from '../utils/sanitize';
import { RatingSummary, RelatedResource } from '../utils/seo';
import { MediaThumbnail } from './MediaThumbnail';

export const StarRatingWidget: React.FC<{
  kind: RateableKind;
  itemId: string;
  itemTitle: string;
  lang: AppLanguage;
  darkSurface?: boolean;
  onRated?: (summary: RatingSummary) => void;
  onToast?: (message: string, variant?: 'info' | 'success' | 'warning' | 'error') => void;
}> = ({
  kind,
  itemId,
  itemTitle,
  lang,
  darkSurface = false,
  onRated,
  onToast,
}) => {
  const t = I18N[lang];
  const [summary, setSummary] = useState<RatingSummary>(() =>
    getItemRatingSummary(kind, itemId)
  );
  const [hoveredStar, setHoveredStar] = useState<number | null>(null);

  useEffect(() => {
    setSummary(getItemRatingSummary(kind, itemId));
  }, [kind, itemId]);

  const handleVote = async (stars: number) => {
    const next = await submitItemRating(kind, itemId, stars);
    setSummary(next);
    recordReferralConversion('rate');
    onRated?.(next);
    onToast?.(`${t.ratingThanksToast}: ${stars}/5`, 'success');
  };

  const activeLevel = hoveredStar ?? summary.userRating ?? Math.round(summary.average);

  return (
    <div
      className={`rounded-[20px] border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
        darkSurface
          ? 'bg-[#121826] border-white/10 text-slate-100'
          : 'bg-white dark:bg-[#121826] border-slate-200/85 dark:border-white/10 text-slate-900 dark:text-slate-100'
      }`}
    >
      <div className="space-y-0.5">
        <p className="font-display font-semibold text-sm">{t.rateThisTitle}</p>
        <div
          className={`flex items-center gap-2 text-xs tabular-nums ${
            darkSurface ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <span className="font-mono font-bold text-amber-500">
            {(Number.isFinite(summary.average) ? summary.average : 5.0).toFixed(1)} / 5.0
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {summary.count} {t.ratingSummaryLabel}
          </span>
          {summary.userRating !== null && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-500 font-medium">
                Your vote: {summary.userRating}★
              </span>
            </>
          )}
        </div>
      </div>

      <div
        role="group"
        aria-label={`Rate ${itemTitle} from 1 to 5 stars`}
        className="flex items-center gap-1"
        onMouseLeave={() => setHoveredStar(null)}
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= activeLevel;
          return (
            <button
              key={star}
              type="button"
              onMouseEnter={() => setHoveredStar(star)}
              onClick={() => void handleVote(star)}
              aria-label={`Rate ${star} out of 5 stars`}
              aria-pressed={summary.userRating === star}
              className={`min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center transition-transform duration-150 active:scale-90 cursor-pointer ${
                darkSurface ? 'hover:bg-white/[0.06]' : 'hover:bg-slate-100 dark:hover:bg-white/[0.06]'
              }`}
            >
              <Star
                className={`w-5 h-5 transition-colors ${
                  filled
                    ? 'text-amber-400 fill-amber-400'
                    : darkSurface
                      ? 'text-slate-600'
                      : 'text-slate-300 dark:text-slate-600'
                }`}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
};

export const SeoTagChips: React.FC<{
  tags: string[];
  onSelectTag: (tag: string) => void;
  lang: AppLanguage;
  darkSurface?: boolean;
}> = ({ tags, onSelectTag, lang, darkSurface = false }) => {
  const t = I18N[lang];
  if (!tags || tags.length === 0) return null;

  return (
    <div className="space-y-2">
      <p
        className={`text-xs font-semibold ${
          darkSurface ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400'
        }`}
      >
        {t.tagsLabel}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        {tags.map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => onSelectTag(tag)}
            className={`min-h-[44px] px-3 rounded-xl border text-xs font-medium inline-flex items-center gap-1 transition-all duration-150 active:scale-95 cursor-pointer whitespace-nowrap ${
              darkSurface
                ? 'bg-white/[0.05] border-white/10 text-slate-200 hover:border-emerald-400/50 hover:text-emerald-300'
                : 'bg-white dark:bg-[#121826] border-slate-200/85 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-emerald-500/50 hover:text-emerald-600 dark:hover:text-emerald-400'
            }`}
          >
            <Hash className="w-3 h-3 text-emerald-500 shrink-0" />
            <span>{tag}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export const SocialShareBar: React.FC<{
  title: string;
  summary?: string;
  url: string;
  lang: AppLanguage;
  darkSurface?: boolean;
  onOpenQr?: () => void;
  onToast: (message: string, variant?: 'info' | 'success' | 'warning' | 'error') => void;
}> = ({ title, summary = '', url, lang, darkSurface = false, onOpenQr, onToast }) => {
  const t = I18N[lang];
  const [copied, setCopied] = useState(false);

  const safeUrl = sanitizeUrl(url) || (typeof window !== 'undefined' ? window.location.href : 'https://gerdhub.app/');
  const shareText = summary ? `${title} — ${summary}` : title;
  const telegramHref = `https://t.me/share/url?url=${encodeURIComponent(safeUrl)}&text=${encodeURIComponent(title)}`;
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${safeUrl}`)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(safeUrl);
      setCopied(true);
      onToast(t.articleCopiedToast, 'success');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onToast(safeUrl, 'info');
    }
  };

  return (
    <div
      className={`rounded-[20px] border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
        darkSurface
          ? 'bg-[#121826] border-white/10 text-slate-100'
          : 'bg-white dark:bg-[#121826] border-slate-200/85 dark:border-white/10 text-slate-900 dark:text-slate-100'
      }`}
    >
      <p className="font-display font-semibold text-sm">{t.shareOnLabel}</p>
      <div className="flex flex-wrap items-center gap-2">
        <a
          href={telegramHref}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] px-3.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
        >
          <Send className="w-3.5 h-3.5" />
          <span>{t.shareTelegram}</span>
        </a>
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          <span>{t.shareWhatsApp}</span>
        </a>
        {onOpenQr && (
          <button
            type="button"
            onClick={onOpenQr}
            className={`min-h-[44px] px-3.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              darkSurface
                ? 'border-white/15 bg-white/[0.06] hover:bg-white/[0.12] text-slate-100'
                : 'border-slate-200/85 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/[0.06] text-slate-700 dark:text-slate-200'
            }`}
          >
            <QrCode className="w-3.5 h-3.5 text-emerald-500" />
            <span>{t.shareQrCode}</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => void handleCopy()}
          className={`min-h-[44px] px-3.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
            darkSurface
              ? 'border-white/15 bg-white/[0.06] hover:bg-white/[0.12] text-slate-100'
              : 'border-slate-200/85 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/[0.06] text-slate-700 dark:text-slate-200'
          }`}
        >
          {copied ? (
            <Check className="w-3.5 h-3.5 text-emerald-500" />
          ) : (
            <Copy className="w-3.5 h-3.5" />
          )}
          <span>{t.copyLink}</span>
        </button>
      </div>
    </div>
  );
};

export const FaqAccordionSection: React.FC<{
  faqs: FaqEntry[];
  lang: AppLanguage;
  darkSurface?: boolean;
}> = ({ faqs, lang, darkSurface = false }) => {
  const t = I18N[lang];
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  if (!faqs || faqs.length === 0) return null;

  return (
    <section
      aria-label={t.faqTitle}
      className={`rounded-[20px] border p-4 sm:p-5 space-y-3 ${
        darkSurface
          ? 'bg-[#121826] border-white/10 text-slate-100'
          : 'bg-white dark:bg-[#121826] border-slate-200/85 dark:border-white/10 text-slate-900 dark:text-slate-100'
      }`}
    >
      <div className="flex items-start gap-2.5">
        <HelpCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
        <div className="min-w-0">
          <h2 className="font-display font-bold text-base sm:text-lg leading-snug">
            {t.faqTitle}
          </h2>
          <p
            className={`text-xs mt-0.5 ${
              darkSurface ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {t.faqSubtitle}
          </p>
        </div>
      </div>

      <div className="divide-y divide-slate-200/80 dark:divide-white/10 border-t border-slate-200/80 dark:border-white/10">
        {faqs.map((faq, idx) => {
          const isOpen = openIdx === idx;
          const panelId = `faq-panel-${idx}`;
          return (
            <div key={faq.question} className="py-1">
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                className="w-full min-h-[44px] py-2.5 text-start flex items-center justify-between gap-3 cursor-pointer active:scale-[0.99] transition-transform"
              >
                <span className="font-display font-semibold text-xs sm:text-sm leading-snug">
                  {faq.question}
                </span>
                <ChevronDown
                  className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-emerald-500' : 'text-slate-400'
                  }`}
                />
              </button>
              {isOpen && (
                <div
                  id={panelId}
                  className={`pb-3 pe-6 text-xs sm:text-sm leading-relaxed ${
                    darkSurface ? 'text-slate-300' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {faq.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};

export const RelatedResourcesSection: React.FC<{
  resources: RelatedResource[];
  lang: AppLanguage;
  darkSurface?: boolean;
  onSelectNews: (item: NewsItem) => void;
  onSelectApp: (item: AppItem) => void;
  onSelectBook: (item: BookItem) => void;
}> = ({
  resources,
  lang,
  darkSurface = false,
  onSelectNews,
  onSelectApp,
  onSelectBook,
}) => {
  const t = I18N[lang];
  if (!resources || resources.length === 0) return null;

  return (
    <section aria-label={t.relatedResourcesTitle} className="space-y-3">
      <div>
        <h2
          className={`font-display font-bold text-base sm:text-lg ${
            darkSurface ? 'text-slate-100' : 'text-slate-900 dark:text-slate-100'
          }`}
        >
          {t.relatedResourcesTitle}
        </h2>
        <p
          className={`text-xs ${
            darkSurface ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          {t.relatedResourcesSubtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {resources.map((res) => {
          const thumb =
            res.kind === 'news'
              ? res.item.thumbnail_url
              : res.kind === 'app'
                ? res.item.icon_url || res.item.thumbnail_url
                : res.item.cover_url;
          const kindLabel =
            res.kind === 'news'
              ? t.typeArticleBadge
              : res.kind === 'app'
                ? t.typeAppBadge
                : t.typeBookBadge;

          const locTitle =
            res.kind === 'news'
              ? getLocalizedNews(res.item, lang).title
              : res.kind === 'app'
                ? getLocalizedApp(res.item, lang).title
                : getLocalizedBook(res.item, lang).title;
          const locCategory =
            res.kind === 'news'
              ? getLocalizedNews(res.item, lang).category
              : res.kind === 'app'
                ? getLocalizedApp(res.item, lang).category
                : getLocalizedBook(res.item, lang).category;

          const handleClick = () => {
            if (res.kind === 'news') onSelectNews(res.item);
            else if (res.kind === 'app') onSelectApp(res.item);
            else onSelectBook(res.item);
          };

          return (
            <button
              key={`${res.kind}-${res.item.id}`}
              type="button"
              onClick={handleClick}
              className={`group text-start rounded-[18px] border p-3 flex items-center gap-3 transition-all duration-200 active:scale-[0.98] cursor-pointer ${
                darkSurface
                  ? 'bg-[#121826] border-white/10 hover:border-emerald-400/50 text-slate-100'
                  : 'bg-white dark:bg-[#121826] border-slate-200/85 dark:border-white/10 hover:border-emerald-500/50 text-slate-900 dark:text-slate-100'
              }`}
            >
              <div
                className={`w-16 h-16 rounded-xl overflow-hidden shrink-0 ${
                  darkSurface ? 'bg-[#0B0F19]' : 'bg-slate-100 dark:bg-[#0B0F19]'
                }`}
              >
                <MediaThumbnail
                  src={thumb}
                  alt={locTitle}
                  kind={res.kind}
                  className="w-full h-full object-cover"
                  width={128}
                  height={128}
                />
              </div>
              <div className="min-w-0 flex-1">
                <div
                  className={`flex items-center gap-1.5 text-[11px] truncate ${
                    darkSurface ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <span className="font-semibold text-emerald-500">{kindLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span className="truncate">{locCategory || res.category}</span>
                </div>
                <p className="font-display font-semibold text-sm line-clamp-2 leading-snug mt-0.5 group-hover:text-emerald-500 transition-colors">
                  <a
                    href={
                      res.kind === 'news'
                        ? `/post/${res.slug}`
                        : res.kind === 'app'
                          ? `/app/${res.slug}`
                          : `/book/${res.slug}`
                    }
                    onClick={(e) => {
                      e.preventDefault();
                      handleClick();
                    }}
                    className="hover:underline focus:outline-none focus-visible:underline text-inherit"
                  >
                    {locTitle}
                  </a>
                </p>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-500 shrink-0 rtl:-scale-x-100" />
            </button>
          );
        })}
      </div>
    </section>
  );
};

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const BANNER_DISMISSED_KEY = 'gerd_mobile_app_banner_dismissed_v1';

export const SmartMobileAppBanner: React.FC<{
  lang: AppLanguage;
  featuredApp?: AppItem | null;
  onOpenApp: (app: AppItem) => void;
  onNavigateApps: () => void;
  onOpenInstallModal?: () => void;
}> = ({ lang, featuredApp, onOpenApp, onNavigateApps, onOpenInstallModal }) => {
  const t = I18N[lang];
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      if (typeof window === 'undefined') return false;
      if (
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(display-mode: standalone)').matches
      ) {
        return true;
      }
      return localStorage.getItem(BANNER_DISMISSED_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  if (dismissed) return null;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(BANNER_DISMISSED_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  };

  const handleAction = async () => {
    if (onOpenInstallModal) {
      onOpenInstallModal();
      return;
    }
    if (installPrompt) {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        handleDismiss();
      }
      return;
    }
    if (featuredApp) {
      onOpenApp(featuredApp);
      return;
    }
    onNavigateApps();
  };

  return (
    <aside
      aria-label="Gerd Hub Android App recommendation"
      className="md:hidden mb-4 p-[1px] rounded-[18px] bg-gradient-to-r from-emerald-500/45 via-teal-500/25 to-emerald-400/45 shadow-sm"
    >
      <div className="rounded-[17px] bg-white/95 dark:bg-[#121826]/95 backdrop-blur-md px-3.5 py-3 flex items-center gap-3">
        <span className="w-10 h-10 rounded-xl bg-emerald-600/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
          <Smartphone className="w-5 h-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display font-semibold text-xs text-slate-900 dark:text-slate-100 leading-snug">
            {t.smartBannerHeadline}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
            {t.smartBannerSubtext}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void handleAction()}
          className="min-h-[44px] px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold inline-flex items-center gap-1 shrink-0 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{t.smartBannerCta}</span>
        </button>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label={t.dismissBannerLabel}
          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
};
