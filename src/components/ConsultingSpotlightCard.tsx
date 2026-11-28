import React, { useMemo } from 'react';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { I18N } from '../i18n';
import { AppLanguage, ConsultingPackage, ConsultingSettings } from '../types';

interface ConsultingSpotlightCardProps {
  lang: AppLanguage;
  packages: ConsultingPackage[];
  settings: ConsultingSettings;
  onOpenConsulting: (preselectPackageId?: string) => void;
}

export const ConsultingSpotlightCard: React.FC<ConsultingSpotlightCardProps> = ({
  lang,
  packages,
  settings,
  onOpenConsulting,
}) => {
  const t = I18N[lang];

  const lowestPricing = useMemo(() => {
    const active = packages.filter((p) => p.active !== false);
    if (active.length === 0) {
      return { etb: 1200, usd: 12 };
    }
    return active.reduce(
      (min, p) => (p.price_etb < min.etb ? { etb: p.price_etb, usd: p.price_usd } : min),
      { etb: active[0].price_etb, usd: active[0].price_usd }
    );
  }, [packages]);

  return (
    <section
      aria-label={t.consultingTitle}
      className="relative rounded-[20px] bg-white dark:bg-[#121826] border border-emerald-500/30 dark:border-emerald-400/25 shadow-lg shadow-slate-900/5 dark:shadow-black/35 overflow-hidden transition-all duration-200 hover:border-emerald-500/55"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(16,185,129,0.12),transparent_60%)] dark:bg-[radial-gradient(ellipse_at_top_right,rgba(16,185,129,0.16),transparent_60%)]"
      />

      <div className="relative p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2.5 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
              <Briefcase className="w-3.5 h-3.5 shrink-0" />
              <span>{t.consultingShortTitle}</span>
            </span>
            <span className="text-slate-300 dark:text-white/20" aria-hidden="true">
              ·
            </span>
            <span
              className={`inline-flex items-center gap-1 ${
                settings.is_open
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-amber-600 dark:text-amber-400'
              }`}
            >
              {settings.is_open ? (
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Clock className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>
                {settings.is_open ? t.consultingStatusOpen : t.consultingStatusClosed}
              </span>
            </span>
          </div>

          <h2 className="font-display font-bold text-lg sm:text-xl tracking-tight text-slate-900 dark:text-slate-50 [text-wrap:balance]">
            {t.consultingTitle}
          </h2>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {t.consultingSpotlightDesc}
          </p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-0.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span>{t.consultingTrustGuidance}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span>{t.consultingTrustVerified}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span>{t.consultingTrustResponse}</span>
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-between gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-200/80 dark:border-white/10 shrink-0">
          <div className="lg:text-end">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {t.consultingStartingFrom}
            </p>
            <p className="font-mono font-bold text-base sm:text-lg text-slate-900 dark:text-slate-50 tabular-nums">
              {lowestPricing.etb.toLocaleString()} ETB{' '}
              <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                / ${lowestPricing.usd} USD
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenConsulting()}
            className="min-h-[44px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition-all duration-150 cursor-pointer whitespace-nowrap"
          >
            <span>
              {settings.is_open ? t.consultingBookSessionBtn : t.consultingExploreCta}
            </span>
            <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
          </button>
        </div>
      </div>
    </section>
  );
};
