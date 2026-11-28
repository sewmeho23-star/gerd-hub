import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Loader2, ShieldCheck, X } from 'lucide-react';
import { I18N } from '../i18n';
import { AdConfig, AppLanguage } from '../types';
import { AdCountdownSlot } from './AdSlots';

interface ResourceCountdownCardProps {
  resourceTitle: string;
  mode: 'download' | 'read';
  durationSeconds?: number;
  adConfig?: AdConfig;
  lang?: AppLanguage;
  onComplete: () => void;
  onCancel: () => void;
}

export const ResourceCountdownCard: React.FC<ResourceCountdownCardProps> = ({
  resourceTitle,
  mode,
  durationSeconds = 5,
  adConfig,
  lang = 'en',
  onComplete,
  onCancel,
}) => {
  const t = I18N[lang];
  const safeDurationSec =
    Number.isFinite(durationSeconds) && durationSeconds > 0 ? durationSeconds : 5;
  const [msRemaining, setMsRemaining] = useState(safeDurationSec * 1000);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    completedRef.current = false;
    const totalMs = safeDurationSec * 1000;
    const startedAt = Date.now();
    setMsRemaining(totalMs);

    const interval = window.setInterval(() => {
      const elapsed = Date.now() - startedAt;
      const nextRemaining = Math.max(0, totalMs - elapsed);
      setMsRemaining(nextRemaining);

      if (nextRemaining <= 0 && !completedRef.current) {
        completedRef.current = true;
        window.clearInterval(interval);
        onCompleteRef.current();
      }
    }, 80);

    return () => {
      window.clearInterval(interval);
    };
  }, [safeDurationSec, resourceTitle]);

  const totalMs = safeDurationSec * 1000;
  const progressPct = Math.min(100, Math.max(0, ((totalMs - msRemaining) / totalMs) * 100));
  const secondsLeft = Math.ceil(msRemaining / 1000);

  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-[20px] bg-white dark:bg-[#121826] border border-emerald-500/35 shadow-lg shadow-emerald-950/10 p-5 sm:p-6 space-y-4 gerd-page-enter"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            {secondsLeft > 0 ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <CheckCircle2 className="w-5 h-5" />
            )}
          </div>
          <div className="min-w-0">
            <h3 className="font-display font-bold text-sm sm:text-base text-slate-900 dark:text-slate-50 truncate">
              {t.preparingResourceTitle}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
              {secondsLeft > 0
                ? t.preparingResourceSubtitle
                : mode === 'download'
                  ? t.downloadStartingNow
                  : t.openingReaderNow}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="font-mono text-xs sm:text-sm font-bold text-emerald-600 dark:text-emerald-400 tabular-nums whitespace-nowrap">
            {secondsLeft}s
          </span>
          <button
            type="button"
            onClick={onCancel}
            aria-label={t.cancelPrepBtn}
            className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-100 dark:bg-white/[0.08] hover:bg-slate-200 dark:hover:bg-white/[0.14] text-slate-600 dark:text-slate-300 flex items-center justify-center active:scale-95 transition-all duration-150 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Smooth Resource Prep Progress Bar */}
      <div className="space-y-1.5">
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progressPct)}
          className="w-full h-2 rounded-full bg-slate-100 dark:bg-[#0B0F19] overflow-hidden"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-[width] duration-75 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
          <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span className="font-sans font-medium truncate max-w-[180px] sm:max-w-xs">
              {resourceTitle}
            </span>
          </span>
          <span>
            {secondsLeft} {t.secondsLeftSuffix}
          </span>
        </div>
      </div>

      {/* Integrated Responsive Monetization Slot */}
      <AdCountdownSlot config={adConfig} lang={lang} />

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-[44px] px-4 rounded-xl border border-slate-200/85 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/[0.06] text-xs font-semibold text-slate-600 dark:text-slate-300 active:scale-95 transition-all duration-150 cursor-pointer"
        >
          {t.cancelPrepBtn}
        </button>
      </div>
    </div>
  );
};
