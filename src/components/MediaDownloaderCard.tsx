import React, { useState } from 'react';
import {
  Download,
  ExternalLink,
  Film,
  Link2,
  Loader2,
  PlayCircle,
  Sparkles,
  X,
} from 'lucide-react';
import { I18N } from '../i18n';
import { AppLanguage, ResolvedMedia } from '../types';
import { parseYouTubeEmbedUrl } from '../utils/formatters';
import { sanitizePlainText, sanitizeUrl } from '../utils/sanitize';
import { MediaThumbnail } from './MediaThumbnail';

const MEDIA_API_URL = (import.meta.env.VITE_MEDIA_API_URL || '').trim();

function extractYouTubeId(urlStr: string): string | null {
  try {
    const parsed = new URL(urlStr, window.location.origin);
    if (parsed.hostname.includes('youtu.be')) {
      const id = parsed.pathname.replace(/^\//, '').split('/')[0];
      return id || null;
    }
    if (parsed.hostname.includes('youtube.com')) {
      const v = parsed.searchParams.get('v');
      if (v) return v;
      if (parsed.pathname.startsWith('/shorts/')) {
        return parsed.pathname.split('/')[2] || null;
      }
      if (parsed.pathname.startsWith('/embed/')) {
        return parsed.pathname.split('/')[2] || null;
      }
    }
  } catch {
    return null;
  }
  return null;
}

function detectPlatformName(hostname: string): string {
  const host = hostname.toLowerCase();
  if (host.includes('youtube.com') || host.includes('youtu.be')) return 'YouTube';
  if (host.includes('tiktok.com')) return 'TikTok';
  if (host.includes('instagram.com')) return 'Instagram';
  if (host.includes('facebook.com') || host.includes('fb.watch')) return 'Facebook';
  if (host.includes('x.com') || host.includes('twitter.com')) return 'X / Twitter';
  if (host.includes('vimeo.com')) return 'Vimeo';
  if (host.includes('t.me')) return 'Telegram';
  return hostname.replace(/^www\./, '') || 'Direct Media';
}

function resolveClientFallback(rawUrl: string): ResolvedMedia {
  const parsed = new URL(rawUrl, window.location.origin);
  const path = parsed.pathname.toLowerCase();
  const platform = detectPlatformName(parsed.hostname);
  const filename =
    parsed.pathname.split('/').filter(Boolean).pop() || `${platform} Media`;

  if (/\.(mp4|webm|mov|m4v|ogv)$/.test(path)) {
    return {
      originalUrl: rawUrl,
      title: filename,
      platform,
      mediaType: 'video',
      previewUrl: parsed.href,
      downloadUrl: parsed.href,
      thumbnailUrl: '/assets/media-demo-poster.svg',
      usedFallback: true,
    };
  }

  if (/\.(mp3|wav|ogg|m4a|aac)$/.test(path)) {
    return {
      originalUrl: rawUrl,
      title: filename,
      platform,
      mediaType: 'audio',
      previewUrl: parsed.href,
      downloadUrl: parsed.href,
      usedFallback: true,
    };
  }

  if (/\.(png|jpe?g|webp|gif|svg)$/.test(path)) {
    return {
      originalUrl: rawUrl,
      title: filename,
      platform,
      mediaType: 'image',
      previewUrl: parsed.href,
      downloadUrl: parsed.href,
      thumbnailUrl: parsed.href,
      usedFallback: true,
    };
  }

  const ytEmbed = parseYouTubeEmbedUrl(parsed.href);
  const ytId = extractYouTubeId(parsed.href);
  if (ytEmbed || ytId) {
    const thumb = ytId
      ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`
      : '/assets/media-demo-poster.svg';
    return {
      originalUrl: rawUrl,
      title: `${platform} Video`,
      platform,
      mediaType: 'embed',
      previewUrl: parsed.href,
      embedUrl: ytEmbed || `https://www.youtube-nocookie.com/embed/${ytId}?rel=0`,
      thumbnailUrl: thumb,
      usedFallback: true,
    };
  }

  return {
    originalUrl: rawUrl,
    title: `${platform} Public Link`,
    platform,
    mediaType: 'link',
    previewUrl: parsed.href,
    thumbnailUrl: '/assets/media-demo-poster.svg',
    usedFallback: true,
  };
}

interface MediaDownloaderCardProps {
  lang: AppLanguage;
  onToast: (message: string, variant?: 'info' | 'success' | 'warning' | 'error') => void;
}

export const MediaDownloaderCard: React.FC<MediaDownloaderCardProps> = ({
  lang,
  onToast,
}) => {
  const t = I18N[lang];
  const [urlInput, setUrlInput] = useState('');
  const [resolving, setResolving] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [resolved, setResolved] = useState<ResolvedMedia | null>(null);
  const [playerError, setPlayerError] = useState(false);

  const resolveUrl = async (targetRaw: string) => {
    const trimmed = targetRaw.trim();
    if (!trimmed) {
      onToast(t.invalidMediaUrl, 'warning');
      return;
    }

    let parsed: URL;
    try {
      parsed = new URL(trimmed, window.location.origin);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        onToast(t.invalidMediaUrl, 'warning');
        return;
      }
    } catch {
      onToast(t.invalidMediaUrl, 'warning');
      return;
    }

    setResolving(true);
    try {
      if (MEDIA_API_URL) {
        const controller = new AbortController();
        const timer = window.setTimeout(() => controller.abort(), 8000);
        try {
          const response = await fetch(MEDIA_API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url: parsed.href }),
            signal: controller.signal,
          });
          window.clearTimeout(timer);
          if (response.ok) {
            const payload = (await response.json()) as Record<string, unknown>;
            const dlUrl = sanitizeUrl(
              String(payload.downloadUrl || payload.download_url || payload.url || '')
            );
            const thumb = sanitizeUrl(
              String(payload.thumbnailUrl || payload.thumbnail_url || payload.thumbnail || '')
            );
            const apiTitle = sanitizePlainText(
              String(payload.title || `${detectPlatformName(parsed.hostname)} Media`),
              160
            );
            const rawType = String(payload.mediaType || payload.type || 'video');
            const mediaType: ResolvedMedia['mediaType'] =
              rawType === 'audio' || rawType === 'image' || rawType === 'embed'
                ? rawType
                : dlUrl
                  ? 'video'
                  : 'link';

            if (dlUrl || thumb) {
              setPlayerError(false);
              setResolved({
                originalUrl: parsed.href,
                title: apiTitle || 'Resolved Media',
                platform: sanitizePlainText(
                  String(payload.platform || detectPlatformName(parsed.hostname)),
                  60
                ),
                mediaType,
                previewUrl: dlUrl || parsed.href,
                downloadUrl: dlUrl || undefined,
                thumbnailUrl: thumb || '/assets/media-demo-poster.svg',
                duration: payload.duration ? sanitizePlainText(String(payload.duration), 32) : undefined,
                usedFallback: false,
              });
              onToast(t.mediaResolvedToast, 'success');
              return;
            }
          }
        } catch {
          window.clearTimeout(timer);
          // Smooth fallback to client-side media resolution
        }
      }

      const fallbackResult = resolveClientFallback(
        trimmed.startsWith('/') ? trimmed : parsed.href
      );
      setPlayerError(false);
      setResolved(fallbackResult);
      onToast(t.mediaResolvedToast, 'success');
    } finally {
      setResolving(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void resolveUrl(urlInput);
  };

  const handleSaveMedia = async () => {
    if (!resolved) return;
    const rawTarget = resolved.downloadUrl || resolved.thumbnailUrl;
    const target = sanitizeUrl(rawTarget, { allowBlob: true });
    if (!target) {
      onToast(t.invalidMediaUrl, 'warning');
      return;
    }

    setDownloading(true);
    const safeBase = resolved.title
      .toLowerCase()
      .replace(/[^a-z0-9._-]+/g, '-')
      .replace(/^-|-$/g, '') || 'gerd-media';
    const extMatch = target.split('?')[0]?.match(/\.(mp4|webm|mp3|wav|png|jpg|jpeg|svg)$/i);
    const ext = extMatch ? extMatch[0] : resolved.mediaType === 'image' ? '.jpg' : '.mp4';
    const filename = safeBase.endsWith(ext) ? safeBase : `${safeBase}${ext}`;

    try {
      const res = await fetch(target);
      if (!res.ok) throw new Error('Direct download fallback');
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 4000);
      onToast(t.mediaSavedToast, 'success');
    } catch {
      const link = document.createElement('a');
      link.href = target;
      link.download = filename;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      link.remove();
      onToast(t.mediaSavedToast, 'info');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="h-full p-[1px] rounded-[20px] bg-gradient-to-br from-emerald-500/40 via-slate-200/80 to-teal-500/30 dark:from-emerald-500/45 dark:via-white/10 dark:to-sky-500/30 shadow-lg shadow-slate-900/5 dark:shadow-black/40">
      <section
        aria-label={t.mediaSaverTitle}
        className="h-full rounded-[19px] bg-white/95 dark:bg-[#121826]/95 backdrop-blur-xl p-4 sm:p-5 flex flex-col justify-between gap-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-start gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
              <Film className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2 className="font-display font-bold text-base sm:text-lg tracking-tight text-slate-900 dark:text-slate-50">
                {t.mediaSaverTitle}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                {t.mediaSaverSubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              const sample = '/assets/demo-telemetry.mp4';
              setUrlInput(sample);
              void resolveUrl(sample);
            }}
            className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-white/[0.04] hover:bg-slate-100 dark:hover:bg-white/[0.08] text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1.5 self-start sm:self-auto shrink-0 active:scale-[0.98] transition-all duration-200 cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
            <span>{t.trySampleBtn}</span>
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col sm:flex-row gap-2 rounded-2xl bg-slate-50/90 dark:bg-[#0B0F19]/90 border border-slate-200/90 dark:border-white/10 focus-within:border-emerald-500/70 focus-within:ring-2 focus-within:ring-emerald-500/20 p-1.5 transition-all duration-200"
        >
          <div className="relative flex-1 min-w-0 flex items-center">
            <Link2 className="pointer-events-none absolute start-3 w-4 h-4 text-slate-400 dark:text-slate-500" />
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder={t.mediaSaverPlaceholder}
              aria-label={t.mediaSaverTitle}
              className="w-full h-11 ps-9 pe-11 rounded-xl text-sm bg-transparent text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none"
            />
            {urlInput && (
              <button
                type="button"
                onClick={() => {
                  setUrlInput('');
                  setResolved(null);
                  setPlayerError(false);
                }}
                aria-label={t.close}
                className="absolute end-0.5 min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="submit"
            disabled={resolving}
            className="min-h-[44px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2 shrink-0 shadow-sm shadow-emerald-950/20 active:scale-[0.98] transition-all duration-200 cursor-pointer whitespace-nowrap"
          >
            {resolving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{t.resolvingBtn}</span>
              </>
            ) : (
              <>
                <PlayCircle className="w-4 h-4" />
                <span>{t.resolveBtn}</span>
              </>
            )}
          </button>
        </form>

        {resolved && (
          <div className="rounded-2xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/10 overflow-hidden">
          <div className="grid md:grid-cols-5 gap-4 p-4 items-center">
            <div className="md:col-span-3 rounded-xl overflow-hidden bg-black aspect-video flex items-center justify-center">
              {resolved.mediaType === 'video' && sanitizeUrl(resolved.previewUrl, { allowBlob: true }) && !playerError ? (
                <video
                  key={resolved.previewUrl}
                  src={sanitizeUrl(resolved.previewUrl, { allowBlob: true })}
                  poster={sanitizeUrl(resolved.thumbnailUrl, { allowDataImage: true })}
                  controls
                  playsInline
                  onError={() => setPlayerError(true)}
                  className="w-full h-full object-contain bg-black"
                />
              ) : resolved.mediaType === 'audio' && sanitizeUrl(resolved.previewUrl, { allowBlob: true }) && !playerError ? (
                <div className="w-full p-4 flex flex-col items-center justify-center gap-3 bg-[#121826]">
                  <span className="text-xs font-mono text-emerald-400">
                    {resolved.platform} Audio
                  </span>
                  <audio
                    src={sanitizeUrl(resolved.previewUrl, { allowBlob: true })}
                    controls
                    onError={() => setPlayerError(true)}
                    className="w-full"
                  />
                </div>
              ) : resolved.mediaType === 'embed' && sanitizeUrl(resolved.embedUrl) ? (
                <iframe
                  src={sanitizeUrl(resolved.embedUrl)}
                  title={resolved.title}
                  className="w-full h-full"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <MediaThumbnail
                  src={sanitizeUrl(resolved.thumbnailUrl, { allowDataImage: true }) || '/assets/media-demo-poster.svg'}
                  alt={resolved.title}
                  kind="media"
                  className="w-full h-full object-cover"
                />
              )}
            </div>

            <div className="md:col-span-2 flex flex-col justify-between gap-3 min-w-0">
              <div className="space-y-1.5">
                <p className="font-mono text-xs text-emerald-600 dark:text-emerald-400">
                  {resolved.platform}
                  {resolved.duration ? ` · ${resolved.duration}` : ''}
                </p>
                <h3 className="font-display font-semibold text-base text-slate-900 dark:text-slate-100 truncate">
                  {resolved.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {resolved.usedFallback ? t.mediaFallbackNote : t.mediaApiLiveNote}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {(resolved.downloadUrl || resolved.thumbnailUrl) && (
                  <button
                    type="button"
                    onClick={handleSaveMedia}
                    disabled={downloading}
                    className="min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    {downloading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Download className="w-4 h-4" />
                    )}
                    <span>{downloading ? t.savingMediaBtn : t.saveMediaBtn}</span>
                  </button>
                )}

                {sanitizeUrl(resolved.originalUrl) && (
                  <a
                    href={sanitizeUrl(resolved.originalUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] px-3.5 rounded-xl border border-slate-200/85 dark:border-white/10 hover:bg-slate-200/70 dark:hover:bg-white/[0.06] text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>{t.openSourceBtn}</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      </section>
    </div>
  );
};
