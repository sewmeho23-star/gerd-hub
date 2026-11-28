import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  ExternalLink,
  Link2,
  RefreshCw,
  Send,
  Share2,
  Unlink,
  AlertCircle,
} from 'lucide-react';
import { I18N } from '../i18n';
import {
  getWebShareIntentUrl,
} from '../services/socialApi';
import {
  AppLanguage,
  NewsItem,
  SocialPlatformId,
  SocialPlatformStatus,
  SocialShareRecord,
} from '../types';
import { formatPublishedDate } from '../utils/formatters';
import { sanitizeUrl } from '../utils/sanitize';
import { MediaThumbnail } from './MediaThumbnail';

interface SocialShareTabProps {
  lang: AppLanguage;
  news: NewsItem[];
  callbackUrl: string;
  platforms: SocialPlatformStatus[];
  loadingStatus: boolean;
  shareLogs: SocialShareRecord[];
  onRefreshStatus: () => Promise<void>;
  onConnectPlatform: (platform: SocialPlatformId) => Promise<void>;
  onDisconnectPlatform: (platform: SocialPlatformId) => Promise<void>;
  onShareArticle: (
    article: NewsItem,
    selectedPlatforms: SocialPlatformId[],
    customNote?: string
  ) => Promise<void>;
  onToast: (message: string, variant?: 'info' | 'success' | 'warning' | 'error') => void;
}

const PLATFORM_ACCENT: Record<SocialPlatformId, string> = {
  x: 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900',
  linkedin: 'bg-[#0A66C2] text-white',
  facebook: 'bg-[#1877F2] text-white',
};

const PLATFORM_SHORT: Record<SocialPlatformId, string> = {
  x: 'X',
  linkedin: 'in',
  facebook: 'f',
};

export const SocialShareTab: React.FC<SocialShareTabProps> = ({
  lang,
  news,
  callbackUrl,
  platforms,
  loadingStatus,
  shareLogs,
  onRefreshStatus,
  onConnectPlatform,
  onDisconnectPlatform,
  onShareArticle,
  onToast,
}) => {
  const t = I18N[lang];
  const [articleQuery, setArticleQuery] = useState('');
  const [customNote, setCustomNote] = useState('');
  const [selectedTargets, setSelectedTargets] = useState<Record<SocialPlatformId, boolean>>({
    x: true,
    linkedin: true,
    facebook: true,
  });

  const connectedPlatforms = useMemo(
    () => platforms.filter((p) => p.connected).map((p) => p.platform),
    [platforms]
  );

  const activeTargets = useMemo(
    () => connectedPlatforms.filter((p) => selectedTargets[p]),
    [connectedPlatforms, selectedTargets]
  );

  const sortedNews = useMemo(() => {
    const q = articleQuery.trim().toLowerCase();
    return [...news]
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .filter(
        (item) =>
          !q ||
          item.title.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.excerpt.toLowerCase().includes(q)
      );
  }, [news, articleQuery]);

  const handleCopyCallback = async () => {
    try {
      await navigator.clipboard.writeText(callbackUrl);
      onToast(t.socialCallbackCopied, 'success');
    } catch {
      onToast(callbackUrl, 'info');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Callback Info */}
      <section className="rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-slate-100">
              {t.socialHeader}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              {t.socialSubheader}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void onRefreshStatus()}
            disabled={loadingStatus}
            className="min-h-[40px] px-3.5 rounded-xl border border-slate-200/85 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/[0.06] text-xs font-semibold flex items-center gap-2 self-start sm:self-auto cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingStatus ? 'animate-spin' : ''}`} />
            <span>{t.refreshAnalytics}</span>
          </button>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            {t.socialCallbackLabel}
          </label>
          <div className="flex items-center gap-2">
            <input
              readOnly
              value={callbackUrl}
              onClick={(e) => (e.target as HTMLInputElement).select()}
              className="flex-1 min-w-0 h-10 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs font-mono text-emerald-600 dark:text-emerald-400"
            />
            <button
              type="button"
              onClick={handleCopyCallback}
              className="h-10 px-3.5 rounded-xl border border-slate-200/85 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/[0.06] text-xs font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{t.socialCopyCallback}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Connected Social Accounts */}
      <section className="space-y-3">
        <h4 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100 px-1">
          {t.socialAccountsTitle}
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {platforms.map((item) => (
            <div
              key={item.platform}
              className="rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-display font-bold text-sm shrink-0 ${PLATFORM_ACCENT[item.platform]}`}
                    >
                      {PLATFORM_SHORT[item.platform]}
                    </span>
                    <div className="min-w-0">
                      <p className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100 truncate">
                        {item.label}
                      </p>
                      <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                        {item.connected && item.account
                          ? item.account.handle
                          : item.configured
                            ? t.socialNotConnectedBadge
                            : t.socialSetupRequiredBadge}
                      </p>
                    </div>
                  </div>
                  {item.connected ? (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold shrink-0">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>{t.socialConnectedBadge}</span>
                    </span>
                  ) : !item.configured ? (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[11px] font-medium shrink-0">
                      <AlertCircle className="w-3 h-3" />
                      <span>Env</span>
                    </span>
                  ) : null}
                </div>

                {!item.configured && (
                  <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 rounded-xl px-3 py-2 font-mono">
                    {t.socialEnvHintPrefix} {item.requiredEnvVars.join(', ')}
                  </p>
                )}

                {item.connected && item.account && (
                  <div className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 rounded-xl px-3 py-2 flex items-center justify-between gap-2">
                    <span className="truncate font-medium">{item.account.displayName}</span>
                    {sanitizeUrl(item.account.profileUrl) && (
                      <a
                        href={sanitizeUrl(item.account.profileUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-w-[36px] min-h-[36px] flex items-center justify-center text-emerald-600 dark:text-emerald-400 hover:underline shrink-0"
                        aria-label={item.label}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                )}
              </div>

              <div>
                {item.connected ? (
                  <button
                    type="button"
                    onClick={() => void onDisconnectPlatform(item.platform)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Unlink className="w-3.5 h-3.5" />
                    <span>{t.socialDisconnectBtn}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void onConnectPlatform(item.platform)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Link2 className="w-3.5 h-3.5" />
                    <span>{t.socialConnectBtn}</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* One-Click Share Education Blog Articles */}
      <section className="rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 className="font-display font-bold text-base text-slate-900 dark:text-slate-100">
              {t.socialOneClickTitle}
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t.socialOneClickSubtitle}
            </p>
          </div>
          <input
            type="search"
            value={articleQuery}
            onChange={(e) => setArticleQuery(e.target.value)}
            placeholder={t.filterPostsPlaceholder}
            className="w-full sm:w-56 h-10 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4 pt-1">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              {t.socialCustomNoteLabel}
            </label>
            <input
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              placeholder={t.socialCustomNotePlaceholder}
              className="w-full h-10 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs sm:text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              {t.socialTargetPlatformsLabel}
            </label>
            <div className="flex flex-wrap items-center gap-2 min-h-[40px]">
              {platforms.map((p) => {
                const checked = Boolean(selectedTargets[p.platform]);
                return (
                  <label
                    key={p.platform}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer select-none transition-colors ${
                      !p.connected
                        ? 'opacity-50 border-slate-200/85 dark:border-white/10 bg-slate-50 dark:bg-[#0B0F19]'
                        : checked
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                          : 'border-slate-200/85 dark:border-white/10 bg-slate-50 dark:bg-[#0B0F19]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      disabled={!p.connected}
                      checked={p.connected && checked}
                      onChange={(e) =>
                        setSelectedTargets((prev) => ({
                          ...prev,
                          [p.platform]: e.target.checked,
                        }))
                      }
                      className="w-3.5 h-3.5 accent-emerald-600 rounded"
                    />
                    <span>{p.label}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        {connectedPlatforms.length === 0 && (
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-200">
            {t.socialNoConnectedWarning}
          </div>
        )}

        <div className="divide-y divide-slate-200/80 dark:divide-white/10">
          {sortedNews.map((article, idx) => (
            <div
              key={article.id}
              className="py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 bg-slate-100 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/10">
                  <MediaThumbnail
                    src={article.thumbnail_url}
                    alt={article.title}
                    width={96}
                    height={96}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
                      {article.category}
                    </span>
                    {idx === 0 && (
                      <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-semibold">
                        {t.socialLatestBadge}
                      </span>
                    )}
                    <span className="text-[11px] text-slate-400 tabular-nums">
                      {formatPublishedDate(article.created_at, lang)}
                    </span>
                  </div>
                  <p className="font-medium text-sm text-slate-900 dark:text-slate-100 truncate mt-0.5">
                    {article.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {article.excerpt}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {activeTargets.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      void onShareArticle(article, activeTargets, customNote)
                    }
                    className="min-h-[44px] px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>
                      {t.socialShareNowBtn} ({activeTargets.length})
                    </span>
                  </button>
                )}

                {(['x', 'linkedin', 'facebook'] as SocialPlatformId[]).map((platform) => {
                  const intentHref = sanitizeUrl(getWebShareIntentUrl(platform, article));
                  return (
                    <a
                      key={platform}
                      href={intentHref || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`${t.socialWebIntentFallback} (${platform.toUpperCase()})`}
                      className="min-h-[44px] min-w-[44px] px-2.5 rounded-xl border border-slate-200/85 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/[0.06] text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                      <Send className="w-3 h-3 text-slate-400" />
                      <span>{PLATFORM_SHORT[platform]}</span>
                    </a>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recent API Dispatch History */}
      <section className="rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200/85 dark:border-white/10 flex items-center justify-between">
          <h4 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100">
            {t.socialRecentSharesTitle}
          </h4>
          <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {shareLogs.length}
          </span>
        </div>

        {shareLogs.length === 0 ? (
          <p className="p-6 text-sm text-slate-500 dark:text-slate-400 text-center">
            {t.socialNoSharesYet}
          </p>
        ) : (
          <div className="divide-y divide-slate-200/80 dark:divide-white/10">
            {shareLogs.map((log) => (
              <div
                key={log.id}
                className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="font-medium text-sm text-slate-900 dark:text-slate-100 truncate">
                    {log.articleTitle}
                  </p>
                  <p className="text-[11px] text-slate-400 tabular-nums">
                    {formatPublishedDate(log.sharedAt, lang)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {log.results.map((r) => {
                    const safePostUrl = sanitizeUrl(r.postUrl);
                    return (
                    <span
                      key={r.platform}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                        r.ok
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      <span>{r.platform.toUpperCase()}</span>
                      {r.ok && safePostUrl ? (
                        <a
                          href={safePostUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:underline inline-flex items-center gap-0.5"
                        >
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : !r.ok && r.error ? (
                        <span className="font-normal truncate max-w-[160px]" title={r.error}>
                          · {r.error}
                        </span>
                      ) : null}
                    </span>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
