import React from 'react';
import { BookOpen, Clock, Newspaper, Play, X } from 'lucide-react';
import { I18N } from '../i18n';
import { ContinueReadingEntry } from '../services/continueReading';
import { AppLanguage } from '../types';
import { formatPublishedDate } from '../utils/formatters';
import { MediaThumbnail } from './MediaThumbnail';

interface ContinueReadingShelfProps {
  entries: ContinueReadingEntry[];
  lang?: AppLanguage;
  onResumeEntry: (entry: ContinueReadingEntry) => void;
  onRemoveEntry: (kind: 'book' | 'news', id: string) => void;
}

export const ContinueReadingShelf: React.FC<ContinueReadingShelfProps> = ({
  entries,
  lang = 'en',
  onResumeEntry,
  onRemoveEntry,
}) => {
  if (entries.length === 0) return null;
  const t = I18N[lang];

  return (
    <section aria-label={t.continueReadingTitle} className="space-y-3">
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <h2 className="font-display font-bold text-lg sm:text-xl tracking-tight text-slate-900 dark:text-slate-50 flex items-center gap-2">
            <Clock className="w-5 h-5 text-emerald-500 shrink-0" />
            <span>{t.continueReadingTitle}</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            {t.continueReadingSubtitle}
          </p>
        </div>
      </div>

      <div className="flex gap-3.5 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
        {entries.map((entry) => {
          const isBook = entry.kind === 'book';
          const safePct = Number.isFinite(Number(entry.progressPct))
            ? Math.min(100, Math.max(0, Math.round(Number(entry.progressPct))))
            : 0;
          const safeCurrPage = Math.max(1, Number(entry.currentPage) || 1);
          const safeTotalPages = Math.max(safeCurrPage, Number(entry.totalPages) || 1);
          const progressText = isBook
            ? `${t.pageProgressLabel} ${safeCurrPage}/${safeTotalPages}`
            : `${safePct}% ${t.percentReadLabel}`;

          return (
            <div
              key={`${entry.kind}-${entry.id}`}
              className="group relative w-[272px] sm:w-[300px] shrink-0 rounded-[20px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 hover:border-emerald-500/50 dark:hover:border-emerald-400/40 shadow-sm hover:shadow-md p-3.5 transition-all duration-200 active:scale-95 cursor-pointer flex items-center gap-3"
              onClick={() => onResumeEntry(entry)}
            >
              <div className="w-16 h-20 rounded-xl bg-slate-100 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/10 overflow-hidden shrink-0">
                <MediaThumbnail
                  src={entry.thumbnailUrl}
                  alt={entry.title}
                  kind={isBook ? 'book' : 'news'}
                  className="w-full h-full object-cover"
                  width={128}
                  height={160}
                />
              </div>

              <div className="min-w-0 flex-1 space-y-1.5 pe-7">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                  {isBook ? (
                    <BookOpen className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <Newspaper className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span className="truncate">
                    {isBook ? t.typeBookBadge : t.typeArticleBadge}
                  </span>
                </div>

                <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 line-clamp-1 transition-colors">
                  {entry.title}
                </h3>

                {/* Progress Bar */}
                <div className="space-y-1">
                  <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-[#0B0F19] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-500"
                      style={{ width: `${Math.max(8, Math.min(100, safePct))}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    <span>{progressText}</span>
                    <span className="inline-flex items-center gap-0.5 font-sans font-semibold text-emerald-600 dark:text-emerald-400">
                      <Play className="w-2.5 h-2.5 fill-current" />
                      <span>{t.resumeBtn}</span>
                    </span>
                  </div>
                </div>

                <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate">
                  {entry.subtitle} · {formatPublishedDate(entry.openedAt, lang)}
                </p>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveEntry(entry.kind, entry.id);
                }}
                aria-label={t.removeFromHistory}
                className="absolute top-0.5 end-0.5 min-w-[44px] min-h-[44px] rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.08] flex items-center justify-center active:scale-95 transition-all cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
};
