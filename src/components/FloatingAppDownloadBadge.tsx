import React, { useState } from 'react';
import { Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { AppLanguage } from '../types';
import { pickLangText } from '../utils/localize';

interface FloatingAppDownloadBadgeProps {
  lang: AppLanguage;
  onOpenInstallModal: () => void;
}

export const FloatingAppDownloadBadge: React.FC<FloatingAppDownloadBadgeProps> = ({
  lang,
  onOpenInstallModal,
}) => {
  const { isInstalled } = usePWAInstall();
  const [dismissed, setDismissed] = useState(false);

  // If already running in standalone PWA app mode or dismissed for session, don't show
  if (isInstalled || dismissed) return null;

  return (
    <div
      role="complementary"
      aria-label={pickLangText(
        lang,
        'Download Android App',
        'አፑን ያውርዱ',
        'تنزيل تطبيق أندرويد',
        'Appii Android Buufadhu',
        'ናይ ኣንድሮይድ ኣፕ ኣውርድ'
      )}
      className="fixed bottom-20 sm:bottom-6 end-3 sm:end-6 z-[60] flex items-center gerd-page-enter"
    >
      <div className="p-[1.5px] rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-600 shadow-xl shadow-emerald-950/20 hover:scale-[1.02] active:scale-[0.98] transition-all">
        <div className="flex items-center gap-1.5 ps-3.5 pe-1.5 py-1.5 rounded-full bg-white dark:bg-[#121826] text-slate-900 dark:text-slate-50">
          <button
            type="button"
            onClick={onOpenInstallModal}
            className="flex items-center gap-2 cursor-pointer text-start"
          >
            <span className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 animate-pulse">
              <Smartphone className="w-3.5 h-3.5" />
            </span>
            <div className="min-w-0 pe-1">
              <p className="font-display font-bold text-xs leading-none text-slate-900 dark:text-slate-50 flex items-center gap-1">
                <span>
                  {pickLangText(
                    lang,
                    'Download Android App',
                    'አፑን ያውርዱ',
                    'تنزيل تطبيق أندرويد',
                    'Appii Android Buufadhu',
                    'ናይ ኣንድሮይድ ኣፕ ኣውርድ'
                  )}
                </span>
                <span className="text-[9px] font-mono font-extrabold uppercase px-1 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                  APK
                </span>
              </p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-none mt-0.5">
                {pickLangText(
                  lang,
                  'Offline Ready · 100% Free',
                  'ያለ ዳታ ይሰራል · ነጻ',
                  'يعمل دون إنترنت · مجاني 100%',
                  'Intarneeta Malee · 100% Bilisa',
                  'ብዘይ ኢንተርነት · 100% ነጻ'
                )}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setDismissed(true);
            }}
            aria-label="Dismiss app badge"
            className="w-6 h-6 rounded-full hover:bg-slate-100 dark:hover:bg-white/[0.08] text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};
