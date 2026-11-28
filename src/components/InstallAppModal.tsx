import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Download,
  MoreVertical,
  PlusSquare,
  Share,
  Smartphone,
  Sparkles,
  WifiOff,
  X,
  Zap,
} from 'lucide-react';
import { I18N } from '../i18n';
import { AppLanguage } from '../types';

interface InstallAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  canNativeInstall: boolean;
  isIOS: boolean;
  onPromptNativeInstall: () => Promise<boolean>;
  onInstalledSuccess?: () => void;
  lang: AppLanguage;
}

export const InstallAppModal: React.FC<InstallAppModalProps> = ({
  isOpen,
  onClose,
  canNativeInstall,
  isIOS,
  onPromptNativeInstall,
  onInstalledSuccess,
  lang,
}) => {
  const t = I18N[lang];
  const [platformTab, setPlatformTab] = useState<'android' | 'ios'>(() =>
    isIOS ? 'ios' : 'android'
  );
  const [prompting, setPrompting] = useState(false);

  useEffect(() => {
    setPlatformTab(isIOS ? 'ios' : 'android');
  }, [isIOS, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleNativeInstall = async () => {
    setPrompting(true);
    try {
      const accepted = await onPromptNativeInstall();
      if (accepted) {
        onInstalledSuccess?.();
        onClose();
      }
    } finally {
      setPrompting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="install-gerd-hub-title"
      className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm pt-safe sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-lg rounded-t-[26px] sm:rounded-[24px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 shadow-2xl overflow-hidden max-h-dvh-modal flex flex-col gerd-page-enter"
      >
        {/* Mobile Sheet Grab Handle */}
        <div className="sm:hidden pt-2.5 pb-1 flex justify-center shrink-0">
          <span className="w-10 h-1 rounded-full bg-slate-300 dark:bg-white/20" />
        </div>

        {/* Header */}
        <div className="px-5 pt-3 sm:pt-5 pb-4 border-b border-slate-200/80 dark:border-white/10 flex items-start justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-[#0B0F19] border border-emerald-500/35 shadow-md flex items-center justify-center shrink-0">
              <svg className="w-7 h-7" viewBox="0 0 512 512" fill="none" aria-hidden="true">
                <path
                  d="M256 112C176.47 112 112 176.47 112 256C112 335.53 176.47 400 256 400C328.94 400 389.18 345.78 398.67 275.4H256V224H400V256"
                  stroke="#10B981"
                  strokeWidth="44"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="256" cy="256" r="24" fill="#34D399" />
              </svg>
            </div>
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                <Sparkles className="w-3 h-3 shrink-0" />
                <span>{t.installDrawerBadge}</span>
              </span>
              <h2
                id="install-gerd-hub-title"
                className="font-display font-bold text-lg text-slate-900 dark:text-slate-50 leading-snug truncate"
              >
                {t.installDrawerTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                {t.installDrawerSubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-100 dark:bg-white/[0.08] hover:bg-slate-200 dark:hover:bg-white/[0.14] text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0 active:scale-95 transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 space-y-4 overflow-y-auto">
          {/* Benefit Strip */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/10 p-2.5">
              <WifiOff className="w-4 h-4 text-emerald-500 mx-auto mb-1" />
              <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 leading-tight">
                {t.installFeatureOffline}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/10 p-2.5">
              <Zap className="w-4 h-4 text-amber-500 mx-auto mb-1" />
              <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 leading-tight">
                {t.installFeatureFast}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/10 p-2.5">
              <Smartphone className="w-4 h-4 text-sky-500 mx-auto mb-1" />
              <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 leading-tight">
                {t.installFeatureZeroStore}
              </p>
            </div>
          </div>

          {/* Native One-Tap Prompt when supported by Chromium/Android Chrome */}
          {canNativeInstall && (
            <button
              type="button"
              disabled={prompting}
              onClick={() => void handleNativeInstall()}
              className="w-full min-h-[48px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20 active:scale-95 transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{t.installNowBtn}</span>
            </button>
          )}

          {/* Browser Guide Tabs */}
          <div
            role="tablist"
            aria-label="Browser installation steps"
            className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/10"
          >
            <button
              type="button"
              role="tab"
              aria-selected={platformTab === 'android'}
              onClick={() => setPlatformTab('android')}
              className={`min-h-[44px] px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                platformTab === 'android'
                  ? 'bg-white dark:bg-[#121826] text-emerald-600 dark:text-emerald-400 shadow-sm border border-slate-200/70 dark:border-white/10'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {t.installTabAndroid}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={platformTab === 'ios'}
              onClick={() => setPlatformTab('ios')}
              className={`min-h-[44px] px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                platformTab === 'ios'
                  ? 'bg-white dark:bg-[#121826] text-emerald-600 dark:text-emerald-400 shadow-sm border border-slate-200/70 dark:border-white/10'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {t.installTabIos}
            </button>
          </div>

          {platformTab === 'android' ? (
            <div className="space-y-3">
              {/* Step 1: Visual Chrome Toolbar + 3 Dots */}
              <div className="rounded-2xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/10 p-3.5 space-y-2.5">
                <div className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-full bg-emerald-600 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <div className="min-w-0">
                    <p className="font-display font-semibold text-xs sm:text-sm text-slate-900 dark:text-slate-100">
                      {t.androidStep1Title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                      {t.androidStep1Desc}
                    </p>
                  </div>
                </div>
                {/* Visual Mini Chrome Top Bar Diagram */}
                <div className="rounded-xl bg-white dark:bg-[#121826] border border-slate-200/80 dark:border-white/10 px-3 py-2 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono text-slate-400 truncate">
                    https://gerdhub.app
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                      {t.installChromeMenuLabel}
                    </span>
                    <span className="w-7 h-7 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                      <MoreVertical className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </div>

              {/* Step 2: Visual Chrome Dropdown Option */}
              <div className="rounded-2xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/10 p-3.5 space-y-2.5">
                <div className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-full bg-emerald-600 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <div className="min-w-0">
                    <p className="font-display font-semibold text-xs sm:text-sm text-slate-900 dark:text-slate-100">
                      {t.androidStep2Title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                      {t.androidStep2Desc}
                    </p>
                  </div>
                </div>
                {/* Visual Chrome Menu Item Preview */}
                <div className="rounded-xl bg-white dark:bg-[#121826] border border-emerald-500/35 px-3 py-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-100">
                    <Download className="w-4 h-4 text-emerald-500" />
                    <span>{t.installChromeOptionLabel}</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-emerald-500 rtl:rotate-180" />
                </div>
              </div>

              {/* Step 3: Confirm & Launch */}
              <div className="rounded-2xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/10 p-3.5 flex items-start gap-3">
                <span className="w-7 h-7 rounded-full bg-emerald-600 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                  3
                </span>
                <div className="min-w-0">
                  <p className="font-display font-semibold text-xs sm:text-sm text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                    <span>{t.androidStep3Title}</span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                    {t.androidStep3Desc}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="rounded-2xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/10 p-3.5 flex items-start gap-3">
                <span className="w-7 h-7 rounded-full bg-emerald-600 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                  1
                </span>
                <div className="min-w-0">
                  <p className="font-display font-semibold text-xs sm:text-sm text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                    <span>{t.iosStep1Title}</span>
                    <Share className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                    {t.iosStep1Desc}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/10 p-3.5 flex items-start gap-3">
                <span className="w-7 h-7 rounded-full bg-emerald-600 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                  2
                </span>
                <div className="min-w-0">
                  <p className="font-display font-semibold text-xs sm:text-sm text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                    <span>{t.iosStep2Title}</span>
                    <PlusSquare className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                    {t.iosStep2Desc}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/10 p-3.5 flex items-start gap-3">
                <span className="w-7 h-7 rounded-full bg-emerald-600 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                  3
                </span>
                <div className="min-w-0">
                  <p className="font-display font-semibold text-xs sm:text-sm text-slate-900 dark:text-slate-100">
                    {t.iosStep3Title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                    {t.iosStep3Desc}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-slate-50/80 dark:bg-[#0B0F19]/80 border-t border-slate-200/80 dark:border-white/10 flex items-center justify-between gap-3 shrink-0 pb-safe">
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
            {t.installModalFooterNote}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold shrink-0 active:scale-95 transition-all cursor-pointer"
          >
            {t.gotIt}
          </button>
        </div>
      </div>
    </div>
  );
};
