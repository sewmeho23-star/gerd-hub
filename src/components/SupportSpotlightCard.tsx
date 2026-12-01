import React from 'react';
import { Heart, Sparkles, ArrowRight, ShieldCheck, Award } from 'lucide-react';
import { I18N } from '../i18n';
import { pickLangText } from '../utils/localize';
import { AppLanguage, SupportSettings } from '../types';

interface SupportSpotlightCardProps {
  lang: AppLanguage;
  settings: SupportSettings;
  onOpenSupport: (presetAmount?: number, presetCurrency?: 'ETB' | 'USD') => void;
}

const PRESET_OPTIONS_ETB = [50, 100, 250, 500];
const PRESET_OPTIONS_USD = [5, 10, 25];

export const SupportSpotlightCard: React.FC<SupportSpotlightCardProps> = ({
  lang,
  settings,
  onOpenSupport,
}) => {
  const t = I18N[lang];
  const percent = Math.min(100, Math.max(0, settings.monthly_goal_percent || 69));

  return (
    <section
      aria-label={t.supportSpotlightTitle}
      className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-amber-500/10 via-emerald-500/5 to-transparent dark:from-amber-500/15 dark:via-emerald-500/10 dark:to-[#121826] border border-amber-500/30 dark:border-amber-400/20 p-5 sm:p-7 shadow-sm transition-all"
    >
      {/* Decorative subtle ambient circle */}
      <div
        className="pointer-events-none absolute -right-16 -top-16 w-52 h-52 rounded-full bg-amber-400/10 dark:bg-amber-400/15 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        {/* Left Side: Mission & Story */}
        <div className="space-y-3.5 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs font-semibold">
              <Heart className="w-3.5 h-3.5 fill-current text-rose-500" />
              <span>{t.headerSupportBtn}</span>
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>
                {pickLangText(
                  lang,
                  '100% Non-Profit Community Driven',
                  '100% ለትርፍ ያልተቋቋመ የማህበረሰብ አገልግሎት',
                  'مبادرة مجتمعية غير ربحية 100%',
                  '100% Tajaajila Hawaasaa Bu’aa Hin Argamsiifne',
                  '100% ንረብሓ ዘይኮነ ኣገልግሎት ማሕበረሰብ'
                )}
              </span>
            </span>
          </div>

          <div className="space-y-1.5">
            <h2 className="font-display font-bold text-xl sm:text-2xl tracking-tight text-slate-900 dark:text-slate-50 [text-wrap:balance]">
              {t.supportSpotlightTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t.supportSpotlightSubtitle}
            </p>
          </div>

          {/* Monthly Funding Progress Bar */}
          <div className="space-y-2 pt-1 max-w-xl">
            <div className="flex items-center justify-between gap-3 text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>{t.supportMonthlyGoalLabel}</span>
              </span>
              <span className="font-mono font-bold text-amber-700 dark:text-amber-400 tabular-nums">
                {percent}% {t.supportFundedLabel}
              </span>
            </div>

            {/* Progress track */}
            <div
              role="progressbar"
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-2.5 w-full rounded-full bg-slate-200/80 dark:bg-white/10 overflow-hidden"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r rtl:bg-gradient-to-l from-amber-500 to-emerald-500 transition-all duration-700 ease-out"
                style={{ width: `${percent}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-mono">
              <span>
                {settings.monthly_goal_current_etb.toLocaleString()} ETB{' '}
                {pickLangText(lang, 'raised', 'ተሰብስቧል', 'تم جمعه', 'walitti qabame', 'ተኣኪቡ')}
              </span>
              <span>
                {pickLangText(lang, 'Target:', 'ግብ፦', 'الهدف:', 'Kaayyoo:', 'ዕላማ:')}{' '}
                {settings.monthly_goal_target_etb.toLocaleString()} ETB /{' '}
                {pickLangText(lang, 'month', 'በወር', 'شهرياً', 'ji’atti', 'ኣብ ወርሒ')}
              </span>
            </div>
          </div>
        </div>

        {/* Right Side: Preset Amount Buttons & CTA */}
        <div className="flex flex-col gap-3.5 shrink-0 md:min-w-[280px]">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
              {t.supportSelectAmountLabel}
            </label>
            {/* ETB Chips */}
            <div className="grid grid-cols-4 gap-1.5">
              {PRESET_OPTIONS_ETB.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => onOpenSupport(amt, 'ETB')}
                  className="min-h-[44px] px-2 py-1 rounded-xl bg-white dark:bg-[#121826] hover:bg-amber-500/10 dark:hover:bg-amber-500/15 border border-slate-200/85 dark:border-white/10 hover:border-amber-500/50 text-xs font-mono font-bold text-slate-800 dark:text-slate-100 transition-all cursor-pointer text-center"
                >
                  {amt} <span className="text-[10px] font-normal text-slate-500">ETB</span>
                </button>
              ))}
            </div>

            {/* USD Chips */}
            <div className="grid grid-cols-3 gap-1.5 pt-1">
              {PRESET_OPTIONS_USD.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => onOpenSupport(amt, 'USD')}
                  className="min-h-[44px] px-2 py-1 rounded-xl bg-white dark:bg-[#121826] hover:bg-emerald-500/10 dark:hover:bg-emerald-500/15 border border-slate-200/85 dark:border-white/10 hover:border-emerald-500/50 text-xs font-mono font-bold text-slate-800 dark:text-slate-100 transition-all cursor-pointer text-center"
                >
                  ${amt} <span className="text-[10px] font-normal text-slate-500">USD</span>
                </button>
              ))}
            </div>
          </div>

          {/* Primary Action Button */}
          <button
            type="button"
            onClick={() => onOpenSupport()}
            className="w-full min-h-[48px] px-5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-amber-500/20 active:scale-[0.98] transition-all cursor-pointer"
          >
            <Heart className="w-4 h-4 fill-slate-950 shrink-0" />
            <span>{t.supportDonateNowBtn}</span>
            <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
          </button>

          {/* Wall of Fame quick peek link */}
          <button
            type="button"
            onClick={() => onOpenSupport()}
            className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 transition-colors cursor-pointer py-1"
          >
            <Award className="w-3.5 h-3.5 text-amber-500" />
            <span>{t.supportWallTitle}</span>
          </button>
        </div>
      </div>
    </section>
  );
};
