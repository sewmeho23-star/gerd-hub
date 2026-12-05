import React from 'react';
import {
  Bookmark,
  CheckCircle2,
  Download,
  Eye,
  Flame,
  Headphones,
  Pause,
  Play,
  Sparkles,
  Star,
} from 'lucide-react';
import { I18N } from '../i18n';
import { getItemRatingSummary } from '../services/ratings';
import { AppItem, AppLanguage, BookItem, MediaItem, NewsItem } from '../types';
import {
  formatCompactCount,
  formatPageCount,
  formatPublishedDate,
  formatSizeMb,
} from '../utils/formatters';
import { getLocalizedApp, getLocalizedBook, getLocalizedNews } from '../utils/localize';
import {
  getAppTrustBadge,
  getBookTrustBadge,
  getEstimatedViewCount,
  getNewsTrustBadge,
  TrustBadgeKind,
} from '../utils/socialProof';
import { MediaThumbnail } from './MediaThumbnail';
import { getAppPath, getBookPath, getPostPath } from '../utils/seo';

const TrustBadgeInline: React.FC<{
  kind: TrustBadgeKind;
  lang: AppLanguage;
}> = ({ kind, lang }) => {
  const t = I18N[lang];
  if (kind === 'trending') {
    return (
      <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-amber-600 dark:text-amber-400 whitespace-nowrap shrink-0">
        <Flame className="w-3 h-3 shrink-0" />
        <span>{t.badgeTrending}</span>
      </span>
    );
  }
  if (kind === 'new') {
    return (
      <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-sky-600 dark:text-sky-400 whitespace-nowrap shrink-0">
        <Sparkles className="w-3 h-3 shrink-0" />
        <span>{t.badgeNew}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 whitespace-nowrap shrink-0">
      <CheckCircle2 className="w-3 h-3 shrink-0" />
      <span>{t.badgeVerified}</span>
    </span>
  );
};

export const NewsCard: React.FC<{
  item: NewsItem;
  onSelect: (item: NewsItem) => void;
  lang?: AppLanguage;
  isOfflineSaved?: boolean;
  isBookmarked?: boolean;
  onToggleBookmark?: (item: NewsItem) => void;
}> = ({
  item,
  onSelect,
  lang = 'en',
  isOfflineSaved = false,
  isBookmarked = false,
  onToggleBookmark,
}) => {
  const t = I18N[lang];
  const loc = getLocalizedNews(item, lang);
  const rating = getItemRatingSummary('news', item.id);
  const views = getEstimatedViewCount('news', item.id);
  const badge = getNewsTrustBadge(item);

  return (
    <article
      onClick={() => onSelect(item)}
      className="group rounded-[20px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 hover:border-emerald-500/50 dark:hover:border-emerald-400/40 shadow-sm hover:shadow-lg hover:shadow-slate-900/5 dark:hover:shadow-black/40 overflow-hidden transition-all duration-150 ease-out active:scale-95 cursor-pointer flex flex-col"
    >
      <div className="relative aspect-video bg-slate-100 dark:bg-[#0B0F19] overflow-hidden">
        <div className="w-full h-full transition-transform duration-200 ease-out group-hover:scale-[1.03]">
          <MediaThumbnail
            src={item.thumbnail_url}
            alt={loc.title}
            kind="news"
            className="w-full h-full object-cover"
            width={640}
            height={360}
          />
        </div>
        {onToggleBookmark && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleBookmark(item);
            }}
            aria-label={isBookmarked ? t.removeFromReadingList : t.bookmarkBtn}
            aria-pressed={isBookmarked}
            title={isBookmarked ? t.bookmarkedBtn : t.bookmarkBtn}
            className={`absolute top-2 end-2 min-w-[44px] min-h-[44px] rounded-xl backdrop-blur-md flex items-center justify-center transition-all duration-150 active:scale-95 cursor-pointer shadow-sm border ${
              isBookmarked
                ? 'bg-emerald-600/95 border-emerald-400/40 text-white hover:bg-emerald-500'
                : 'bg-[#0B0F19]/60 border-white/15 text-white hover:bg-[#0B0F19]/80'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
          </button>
        )}
      </div>
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1.5">
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              {loc.category || 'General'}
            </span>
            <span aria-hidden="true">·</span>
            <time dateTime={item.created_at}>{formatPublishedDate(item.created_at, lang)}</time>
            {isOfflineSaved && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{t.offlineReadyLabel}</span>
                </span>
              </>
            )}
          </div>
          <h3 className="font-display font-semibold text-base text-slate-900 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 line-clamp-2 leading-snug transition-colors duration-200">
            <a
              href={getPostPath(item)}
              onClick={(e) => {
                e.preventDefault();
                onSelect(item);
              }}
              className="hover:underline focus:outline-none focus-visible:underline text-inherit"
            >
              {loc.title || 'Untitled'}
            </a>
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 line-clamp-2 mt-1.5 leading-relaxed">
            {loc.excerpt || ''}
          </p>
        </div>

        <div className="pt-2.5 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between gap-2 text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-0.5 text-amber-500 font-semibold">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              <span>{Number.isFinite(rating.average) ? rating.average.toFixed(1) : '5.0'}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 truncate">
              <Eye className="w-3 h-3 shrink-0" />
              <span>
                {formatCompactCount(views)} {t.viewsLabel}
              </span>
            </span>
          </div>
          <TrustBadgeInline kind={badge} lang={lang} />
        </div>
      </div>
    </article>
  );
};

export const AppCard: React.FC<{
  item: AppItem;
  onSelect: (item: AppItem) => void;
  lang?: AppLanguage;
}> = ({ item, onSelect, lang = 'en' }) => {
  const loc = getLocalizedApp(item, lang);
  const rating = getItemRatingSummary('app', item.id);
  const downloads = getEstimatedViewCount('app', item.id, item.downloads);
  const badge = getAppTrustBadge(item);

  return (
    <article
      onClick={() => onSelect(item)}
      className="group rounded-[20px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 hover:border-emerald-500/50 dark:hover:border-emerald-400/40 shadow-sm hover:shadow-lg hover:shadow-slate-900/5 dark:hover:shadow-black/40 p-4 flex items-start gap-3.5 transition-all duration-150 ease-out active:scale-95 cursor-pointer"
    >
      <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/10 overflow-hidden shrink-0 transition-transform duration-200 ease-out group-hover:scale-[1.03]">
        <MediaThumbnail
          src={item.thumbnail_url || item.icon_url}
          alt={loc.title}
          kind="app"
          className="w-full h-full object-cover"
          width={128}
          height={128}
        />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display font-semibold text-base text-slate-900 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 truncate transition-colors duration-200">
            <a
              href={getAppPath(item)}
              onClick={(e) => {
                e.preventDefault();
                onSelect(item);
              }}
              className="hover:underline focus:outline-none focus-visible:underline text-inherit"
            >
              {loc.title || 'Untitled'}
            </a>
          </h3>
          <TrustBadgeInline kind={badge} lang={lang} />
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
          {item.developer || 'Gerd Labs'} · {formatPublishedDate(item.created_at, lang)}
        </p>
        <div className="mt-2.5 flex items-center gap-2 font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums truncate">
          <span className="inline-flex items-center gap-0.5 text-amber-500 font-semibold">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            <span>{Number.isFinite(rating.average) ? rating.average.toFixed(1) : '5.0'}</span>
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <Download className="w-3 h-3 text-emerald-500 shrink-0" />
            <span>{formatCompactCount(downloads)}</span>
          </span>
          <span aria-hidden="true">·</span>
          <span>v{item.version || '1.0.0'}</span>
          <span aria-hidden="true">·</span>
          <span>{formatSizeMb(item.size_mb)}</span>
        </div>
      </div>
    </article>
  );
};

export const BookCard: React.FC<{
  item: BookItem;
  onSelect: (item: BookItem) => void;
  lang?: AppLanguage;
}> = ({ item, onSelect, lang = 'en' }) => {
  const t = I18N[lang];
  const loc = getLocalizedBook(item, lang);
  const rating = getItemRatingSummary('book', item.id);
  const reads = getEstimatedViewCount('book', item.id, item.reads_count);
  const badge = getBookTrustBadge(item);

  return (
    <article
      onClick={() => onSelect(item)}
      className="group rounded-[20px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 hover:border-emerald-500/50 dark:hover:border-emerald-400/40 shadow-sm hover:shadow-lg hover:shadow-slate-900/5 dark:hover:shadow-black/40 overflow-hidden transition-all duration-150 ease-out active:scale-95 cursor-pointer flex flex-col"
    >
      <div className="aspect-[3/4] bg-slate-100 dark:bg-[#0B0F19] overflow-hidden">
        <div className="w-full h-full transition-transform duration-200 ease-out group-hover:scale-[1.03]">
          <MediaThumbnail
            src={item.cover_url}
            alt={loc.title}
            kind="book"
            className="w-full h-full object-cover"
            width={450}
            height={600}
          />
        </div>
      </div>
      <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
              {loc.category || 'PDF'}
            </span>
            <TrustBadgeInline kind={badge} lang={lang} />
          </div>
          <h3 className="font-display font-semibold text-base text-slate-900 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 line-clamp-2 leading-snug transition-colors duration-200">
            <a
              href={getBookPath(item)}
              onClick={(e) => {
                e.preventDefault();
                onSelect(item);
              }}
              className="hover:underline focus:outline-none focus-visible:underline text-inherit"
            >
              {loc.title || 'Untitled'}
            </a>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">
            {loc.author || 'Gerd Hub'} · {formatPageCount(item.page_count)} {t.pagesLabel}
          </p>
        </div>
        <div className="pt-2 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
          <span className="inline-flex items-center gap-2">
            <span className="inline-flex items-center gap-0.5 text-amber-500 font-semibold">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              <span>{Number.isFinite(rating.average) ? rating.average.toFixed(1) : '5.0'}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Eye className="w-3 h-3 shrink-0" />
              <span>{formatCompactCount(reads)}</span>
            </span>
          </span>
          <a
            href={getBookPath(item)}
            onClick={(e) => {
              e.preventDefault();
              onSelect(item);
            }}
            className="font-sans font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
          >
            {t.readNowBtn}
          </a>
        </div>
      </div>
    </article>
  );
};

export const MediaCard: React.FC<{
  item: MediaItem;
  onSelect: (item: MediaItem) => void;
  lang?: AppLanguage;
  isActiveAudio?: boolean;
  isPlayingAudio?: boolean;
}> = ({
  item,
  onSelect,
  lang = 'en',
  isActiveAudio = false,
  isPlayingAudio = false,
}) => {
  const t = I18N[lang];
  const typeLabel =
    item.type === 'audio'
      ? t.audioLabel
      : item.type === 'video'
        ? t.videoLabel
        : t.photoLabel;

  return (
    <article
      onClick={() => onSelect(item)}
      className={`group rounded-[20px] bg-white dark:bg-[#121826] border overflow-hidden shadow-sm hover:shadow-lg hover:shadow-slate-900/5 dark:hover:shadow-black/40 transition-all duration-200 ease-out active:scale-[0.98] cursor-pointer flex flex-col ${
        isActiveAudio
          ? 'border-emerald-500 ring-1 ring-emerald-500/35'
          : 'border-slate-200/85 dark:border-white/10 hover:border-emerald-500/50 dark:hover:border-emerald-400/40'
      }`}
    >
      <div className="relative aspect-video bg-slate-100 dark:bg-[#0B0F19] overflow-hidden">
        <div className="w-full h-full transition-transform duration-200 ease-out group-hover:scale-[1.03]">
          <MediaThumbnail
            src={item.thumbnail_url || item.poster_url || item.file_url}
            alt={item.title}
            kind="media"
            className="w-full h-full object-cover"
            width={640}
            height={360}
          />
        </div>
        {item.type === 'video' && (
          <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
            <span className="w-11 h-11 rounded-full bg-emerald-600/95 backdrop-blur-md text-white flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-105">
              <Play className="w-4 h-4 fill-current ml-0.5" />
            </span>
          </div>
        )}
        {item.type === 'audio' && (
          <>
            <span className="absolute top-2.5 start-2.5 w-7 h-7 rounded-lg bg-[#0B0F19]/65 border border-white/15 backdrop-blur-md text-emerald-400 flex items-center justify-center">
              <Headphones className="w-3.5 h-3.5" />
            </span>
            <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
              <span
                className={`w-11 h-11 rounded-full text-white flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-105 ${
                  isActiveAudio && isPlayingAudio ? 'bg-emerald-500' : 'bg-emerald-600/95'
                }`}
              >
                {isActiveAudio && isPlayingAudio ? (
                  <Pause className="w-4 h-4 fill-current" />
                ) : (
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                )}
              </span>
            </div>
          </>
        )}
      </div>
      <div className="p-4">
        <h3
          className={`font-display font-semibold text-base truncate transition-colors duration-200 ${
            isActiveAudio
              ? 'text-emerald-600 dark:text-emerald-400'
              : 'text-slate-900 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400'
          }`}
        >
          {item.title}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">
          {isActiveAudio ? (
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              {isPlayingAudio ? t.playingNow : t.pausedLabel}
            </span>
          ) : (
            typeLabel
          )}{' '}
          · {item.type === 'audio' ? item.resolution_or_duration : formatPublishedDate(item.created_at, lang)}
        </p>
      </div>
    </article>
  );
};
