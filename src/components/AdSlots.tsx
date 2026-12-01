import React, { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { I18N } from '../i18n';
import { AdConfig, AppLanguage } from '../types';
import { isAndroidWebView } from '../utils/adCompliance';
import { sanitizeUrl } from '../utils/sanitize';

declare global {
  interface Window {
    AndroidBridge?: {
      showInterstitialAd?: (context?: string) => void;
    };
    GerdAdNetwork?: {
      showInterstitial?: (done: () => void) => void;
    };
    triggerInterstitialAd: (callback: () => void) => void;
  }
}

/**
 * Isolates arbitrary third-party ad network HTML/scripts inside a sandboxed iframe
 * WITHOUT allow-same-origin so third-party scripts cannot access Gerd Hub DOM, cookies, or localStorage.
 * Automatically suppressed in Android WebView to prevent AdSense policy violations with native AdMob ads.
 */
const AdSnippetBox: React.FC<{ html: string; className?: string }> = ({
  html,
  className = '',
}) => {
  // If running inside Android APK / WebView, suppress third-party web ad scripts
  // so they never conflict or violate Google policy alongside native Google AdMob ads.
  if (isAndroidWebView()) {
    return null;
  }

  const srcDoc = useMemo(() => {
    const cleanHtml = html.trim();
    return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<base target="_blank" />
<style>
  html, body { margin: 0; padding: 0; width: 100%; height: 100%; background: transparent; display: flex; align-items: center; justify-content: center; overflow: hidden; font-family: system-ui, -apple-system, sans-serif; }
  img, iframe { max-width: 100%; height: auto; border: 0; }
</style>
</head>
<body>${cleanHtml}</body>
</html>`;
  }, [html]);

  return (
    <div className={className}>
      <iframe
        title="Advertisement"
        sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
        referrerPolicy="no-referrer"
        srcDoc={srcDoc}
        loading="lazy"
        className="w-full h-full min-h-[54px] border-0 bg-transparent"
      />
    </div>
  );
};

const AdContainerLabel: React.FC<{ label?: string }> = ({ label = 'Advertisement' }) => (
  <div className="w-full mb-1.5 flex items-center justify-between select-none">
    <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
      <span className="w-1 h-1 rounded-full bg-emerald-500/70 inline-block" />
      {label}
    </span>
  </div>
);

const ImageBannerInner: React.FC<{
  config: AdConfig;
  heightClass: string;
  sponsoredText: string;
}> = ({ config, heightClass, sponsoredText }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const safeHref = sanitizeUrl(config.target_url);
  const safeImg = sanitizeUrl(config.image_url, { allowDataImage: true });

  useEffect(() => {
    setImgFailed(false);
  }, [config.image_url]);

  const content = (
    <div
      className={`relative w-full overflow-hidden rounded-xl border border-slate-200/85 dark:border-white/10 bg-white dark:bg-[#121826] ${heightClass}`}
    >
      {safeImg && !imgFailed ? (
        <img
          src={safeImg}
          alt={config.alt_text || sponsoredText}
          width={728}
          height={90}
          loading="lazy"
          decoding="async"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full px-4 flex items-center justify-center bg-slate-100 dark:bg-[#0B0F19] text-xs font-medium text-slate-500 dark:text-slate-400">
          {config.alt_text || sponsoredText}
        </div>
      )}
      <span className="absolute top-1.5 left-2 px-1.5 py-0.5 rounded bg-black/60 text-[10px] font-mono uppercase tracking-wider text-white">
        {sponsoredText}
      </span>
    </div>
  );

  if (safeHref) {
    return (
      <a
        href={safeHref}
        target="_blank"
        rel="noopener noreferrer"
        className="block w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-xl"
      >
        {content}
      </a>
    );
  }
  return content;
};

export const AdTopBanner: React.FC<{ config?: AdConfig; lang?: AppLanguage }> = ({
  config,
  lang = 'en',
}) => {
  if (config && !config.enabled) return null;
  const inWebView = isAndroidWebView();
  if (inWebView && config?.snippet_html?.trim()) {
    return null;
  }

  const adLabel = I18N[lang]?.advertisementLabel || 'Advertisement';

  if (config?.snippet_html?.trim()) {
    return (
      <div id="ad-top-banner" className="my-6 flex flex-col items-center justify-center">
        <div className="w-full max-w-[320px] md:max-w-[728px]">
          <AdContainerLabel label={adLabel} />
          <AdSnippetBox
            html={config.snippet_html}
            className="w-full min-h-[50px] flex items-center justify-center overflow-hidden rounded-xl"
          />
        </div>
      </div>
    );
  }

  if (config?.image_url?.trim()) {
    return (
      <div id="ad-top-banner" className="my-6 flex flex-col items-center justify-center">
        <div className="w-full max-w-[320px] md:max-w-[728px]">
          <AdContainerLabel label={adLabel} />
          <ImageBannerInner
            config={config}
            heightClass="h-[54px] md:h-[90px]"
            sponsoredText={adLabel}
          />
        </div>
      </div>
    );
  }

  return (
    <div id="ad-top-banner" className="my-6 flex flex-col items-center justify-center">
      <div className="w-full max-w-[320px] md:max-w-[728px]">
        <AdContainerLabel label={adLabel} />
        <div className="w-full h-[50px] md:h-[90px] rounded-xl bg-white/80 dark:bg-[#121826]/80 border border-dashed border-slate-300 dark:border-white/15 px-4 flex items-center justify-between gap-3">
          <div className="min-w-0 flex items-center gap-2.5">
            <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400 dark:text-slate-500 shrink-0">
              Ad
            </span>
            <span className="text-xs md:text-sm text-slate-600 dark:text-slate-300 truncate">
              Responsive Banner Placement · 320×50 Mobile / 728×90 Desktop
            </span>
          </div>
          <span className="hidden sm:inline font-mono text-xs text-emerald-600 dark:text-emerald-400 shrink-0">
            #ad-top-banner
          </span>
        </div>
      </div>
    </div>
  );
};

export const AdFeedBanner: React.FC<{ config?: AdConfig; lang?: AppLanguage }> = ({
  config,
  lang = 'en',
}) => {
  if (config && !config.enabled) return null;
  const inWebView = isAndroidWebView();
  if (inWebView && config?.snippet_html?.trim()) {
    return null;
  }

  const adLabel = I18N[lang]?.advertisementLabel || 'Advertisement';

  if (config?.snippet_html?.trim()) {
    return (
      <div id="ad-feed-banner" className="my-6">
        <AdContainerLabel label={adLabel} />
        <AdSnippetBox
          html={config.snippet_html}
          className="w-full rounded-2xl overflow-hidden flex items-center justify-center"
        />
      </div>
    );
  }

  if (config?.image_url?.trim()) {
    return (
      <div id="ad-feed-banner" className="my-6">
        <AdContainerLabel label={adLabel} />
        <ImageBannerInner
          config={config}
          heightClass="h-28 sm:h-36"
          sponsoredText={adLabel}
        />
      </div>
    );
  }

  return (
    <div id="ad-feed-banner" className="my-6">
      <AdContainerLabel label={adLabel} />
      <div className="rounded-[20px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
            {adLabel} · Native Feed Placement
          </p>
          <p className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100 truncate">
            Gerd Hub Publisher Cloud — Fast Edge Delivery for Mobile Tools & Docs
          </p>
        </div>
        <span className="font-mono text-xs text-slate-400 dark:text-slate-500 shrink-0">
          #ad-feed-banner
        </span>
      </div>
    </div>
  );
};

export const AdNativeFeedCard: React.FC<{
  config?: AdConfig;
  lang?: AppLanguage;
  slotIndex?: number;
  className?: string;
}> = ({ config, lang = 'en', slotIndex = 0, className = '' }) => {
  if (config && !config.enabled) return null;
  const inWebView = isAndroidWebView();
  if (inWebView && config?.snippet_html?.trim()) {
    return null;
  }

  const adLabel = I18N[lang]?.advertisementLabel || 'Advertisement';
  const domId = slotIndex === 0 ? 'ad-native-feed' : `ad-native-feed-${slotIndex}`;

  if (config?.snippet_html?.trim()) {
    return (
      <div className={`my-6 ${className}`}>
        <div
          id={domId}
          data-native-feed-ad="true"
          className="rounded-[20px] bg-white/95 dark:bg-[#121826]/95 border border-slate-200/85 dark:border-white/10 p-3.5 sm:p-4"
        >
          <AdContainerLabel label={adLabel} />
          <AdSnippetBox
            html={config.snippet_html}
            className="w-full rounded-xl overflow-hidden flex items-center justify-center"
          />
        </div>
      </div>
    );
  }

  if (config?.image_url?.trim()) {
    return (
      <div id={domId} data-native-feed-ad="true" className={`my-6 ${className}`}>
        <AdContainerLabel label={adLabel} />
        <ImageBannerInner
          config={config}
          heightClass="h-28 sm:h-36"
          sponsoredText={adLabel}
        />
      </div>
    );
  }

  return (
    <aside
      id={domId}
      data-native-feed-ad="true"
      aria-label={adLabel}
      className={`my-6 rounded-[20px] bg-gradient-to-br from-white via-slate-50/70 to-emerald-500/[0.04] dark:from-[#121826] dark:via-[#121826] dark:to-emerald-500/[0.07] border border-slate-200/85 dark:border-white/10 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm ${className}`}
    >
      <div className="min-w-0 space-y-1">
        <div className="flex items-center gap-2 text-[11px] text-slate-400 dark:text-slate-500">
          <span className="font-semibold text-emerald-600/90 dark:text-emerald-400/90">
            {adLabel}
          </span>
          <span aria-hidden="true">·</span>
          <span>Partner Spotlight</span>
        </div>
        <p className="font-display font-semibold text-sm sm:text-base text-slate-900 dark:text-slate-100 truncate">
          Fast Cloud Sync &amp; Study Accelerators for Mobile Creators
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
          Curated productivity tools, lightweight APK utilities, and ad-supported free PDF access.
        </p>
      </div>
      <span className="inline-flex items-center justify-center min-h-[36px] px-3.5 rounded-xl bg-slate-100 dark:bg-white/[0.06] border border-slate-200/80 dark:border-white/10 font-mono text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
        #ad-native-feed
      </span>
    </aside>
  );
};

export const AdCountdownSlot: React.FC<{
  config?: AdConfig;
  lang?: AppLanguage;
}> = ({ config, lang = 'en' }) => {
  const inWebView = isAndroidWebView();
  if (inWebView && config?.snippet_html?.trim()) {
    return null;
  }

  const adLabel = I18N[lang]?.advertisementLabel || 'Advertisement';

  if (config?.enabled && config.snippet_html?.trim()) {
    return (
      <div
        id="ad-countdown-slot"
        className="my-6 w-full rounded-2xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 p-3"
      >
        <AdContainerLabel label={adLabel} />
        <AdSnippetBox
          html={config.snippet_html}
          className="w-full min-h-[120px] flex items-center justify-center overflow-hidden rounded-xl"
        />
      </div>
    );
  }

  if (config?.enabled && config.image_url?.trim()) {
    return (
      <div id="ad-countdown-slot" className="my-6 w-full">
        <AdContainerLabel label={adLabel} />
        <ImageBannerInner
          config={config}
          heightClass="h-32 sm:h-40"
          sponsoredText={adLabel}
        />
      </div>
    );
  }

  return (
    <div
      id="ad-countdown-slot"
      aria-label={adLabel}
      className="my-6 w-full rounded-2xl bg-slate-50 dark:bg-[#0B0F19] border border-dashed border-slate-300 dark:border-white/15 p-4 sm:p-5 flex flex-col items-center justify-center text-center gap-1.5 min-h-[120px]"
    >
      <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
        {adLabel}
      </span>
      <p className="font-display font-semibold text-sm text-slate-800 dark:text-slate-200">
        Responsive Partner Display Unit
      </p>
      <p className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
        #ad-countdown-slot · 300×250 / Fluid Mobile
      </p>
    </div>
  );
};

export const AdStickyBottomBanner: React.FC<{
  config?: AdConfig;
  lang?: AppLanguage;
  dismissed: boolean;
  onDismiss: () => void;
  strictMode?: boolean;
}> = ({ config, lang = 'en', dismissed, onDismiss, strictMode = true }) => {
  // When strict policy mode is enabled or running inside Android WebView,
  // suppress floating sticky bottom banner overlays to prevent accidental mobile touches.
  if (
    strictMode ||
    isAndroidWebView() ||
    dismissed ||
    !config ||
    !config.enabled ||
    (!config.image_url?.trim() && !config.snippet_html?.trim())
  ) {
    return null;
  }

  const t = I18N[lang];
  const adLabel = t.advertisementLabel || 'Advertisement';

  return (
    <div
      id="ad-sticky-banner"
      className="fixed bottom-[calc(4rem+env(safe-area-inset-bottom,0px))] left-0 right-0 z-30 px-3 py-1.5 bg-white/90 dark:bg-[#0B0F19]/90 backdrop-blur-xl border-t border-slate-200/80 dark:border-white/10"
    >
      <div className="max-w-3xl mx-auto relative flex items-center justify-center gap-2">
        {config.snippet_html?.trim() ? (
          <AdSnippetBox
            html={config.snippet_html}
            className="flex-1 min-w-0 max-h-[56px] overflow-hidden flex items-center justify-center"
          />
        ) : (
          <div className="flex-1 min-w-0">
            <ImageBannerInner
              config={config}
              heightClass="h-[52px]"
              sponsoredText={adLabel}
            />
          </div>
        )}

        <button
          type="button"
          onClick={onDismiss}
          aria-label={t.dismissAd}
          className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-100 dark:bg-white/[0.08] hover:bg-slate-200 dark:hover:bg-white/[0.14] text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

interface InterstitialState {
  callback: () => void;
}

export const InterstitialAdController: React.FC<{ strictMode?: boolean }> = ({
  strictMode = true,
}) => {
  const [pending, setPending] = useState<InterstitialState | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(2);

  useEffect(() => {
    let lastShownAt = 0;

    window.triggerInterstitialAd = (callback: () => void) => {
      // If Strict Mode is active (default), disable intrusive countdown popups / web interstitials
      // as required by Google AdSense policies. If AndroidBridge is present, trigger native AdMob.
      if (strictMode) {
        if (window.AndroidBridge?.showInterstitialAd) {
          try {
            window.AndroidBridge.showInterstitialAd('gerd_hub');
          } catch {
            // Ignore bridge errors
          }
        }
        callback();
        return;
      }

      const now = Date.now();
      if (now - lastShownAt < 30000) {
        callback();
        return;
      }
      lastShownAt = now;

      if (window.AndroidBridge?.showInterstitialAd) {
        try {
          window.AndroidBridge.showInterstitialAd('gerd_hub');
        } catch {
          // Safe fallback
        }
        callback();
        return;
      }

      if (window.GerdAdNetwork?.showInterstitial) {
        window.GerdAdNetwork.showInterstitial(callback);
        return;
      }

      setSecondsLeft(2);
      setPending({ callback });
    };
  }, [strictMode]);

  useEffect(() => {
    if (!pending) return;
    if (secondsLeft <= 0) return;
    const timer = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [pending, secondsLeft]);

  if (!pending || strictMode) return null;

  const handleContinue = () => {
    const fn = pending.callback;
    setPending(null);
    fn();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Sponsored Interstitial"
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
    >
      <div className="w-full max-w-md rounded-[20px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-6 shadow-2xl">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-4">
          <span className="font-mono uppercase tracking-wider">Advertisement</span>
          <span className="font-mono font-medium text-emerald-600 dark:text-emerald-400">
            {secondsLeft > 0 ? `${secondsLeft}s` : 'Ready'}
          </span>
        </div>
        <div className="rounded-xl bg-slate-100 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 p-5 mb-5">
          <p className="font-display font-semibold text-base text-slate-900 dark:text-slate-100 mb-1.5">
            Gerd Hub Partner Spotlight
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Preparing your requested content cleanly with verified edge routing.
          </p>
        </div>
        <button
          type="button"
          disabled={secondsLeft > 0}
          onClick={handleContinue}
          className={`w-full min-h-[44px] rounded-xl text-sm font-semibold transition-colors ${
            secondsLeft > 0
              ? 'bg-slate-200 dark:bg-white/10 text-slate-500 dark:text-slate-400 cursor-not-allowed'
              : 'bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer'
          }`}
        >
          {secondsLeft > 0 ? `Please wait (${secondsLeft}s)...` : 'Continue'}
        </button>
      </div>
    </div>
  );
};
