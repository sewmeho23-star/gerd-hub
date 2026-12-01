import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { AppLanguage } from '../types';

interface LanguageOption {
  code: AppLanguage;
  shortLabel: string;
  nativeLabel: string;
}

export const LANGUAGE_OPTIONS: readonly LanguageOption[] = [
  { code: 'en', shortLabel: 'EN', nativeLabel: 'English' },
  { code: 'am', shortLabel: 'አማ', nativeLabel: 'አማርኛ' },
  { code: 'ar', shortLabel: 'عربي', nativeLabel: 'العربية' },
  { code: 'om', shortLabel: 'OM', nativeLabel: 'Afaan Oromoo' },
  { code: 'ti', shortLabel: 'TI', nativeLabel: 'ትግርኛ' },
] as const;

interface LanguageDropdownProps {
  lang: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  ariaLabel: string;
}

export const LanguageDropdown: React.FC<LanguageDropdownProps> = ({
  lang,
  onChangeLanguage,
  ariaLabel,
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const activeOption =
    LANGUAGE_OPTIONS.find((opt) => opt.code === lang) || LANGUAGE_OPTIONS[0];

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      if (
        containerRef.current &&
        e.target instanceof Node &&
        !containerRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown, { passive: true });
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        className="min-h-[40px] sm:min-h-[44px] px-2 sm:px-2.5 rounded-xl bg-slate-100/90 dark:bg-[#121826]/90 border border-slate-200/85 dark:border-white/10 hover:bg-slate-200/80 dark:hover:bg-white/[0.08] text-slate-800 dark:text-slate-100 text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1 sm:gap-1.5 active:scale-95 transition-all duration-150 cursor-pointer whitespace-nowrap"
      >
        <Globe className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
        <span>{activeOption.shortLabel}</span>
        <ChevronDown
          className={`w-3 h-3 text-slate-500 dark:text-slate-400 transition-transform duration-150 shrink-0 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={ariaLabel}
          className="absolute end-0 mt-1.5 w-48 z-50 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/90 dark:border-white/10 shadow-xl py-1"
        >
          {LANGUAGE_OPTIONS.map((option) => {
            const isSelected = option.code === lang;
            return (
              <button
                key={option.code}
                type="button"
                role="option"
                aria-selected={isSelected}
                dir={option.code === 'ar' ? 'rtl' : 'ltr'}
                onClick={() => {
                  onChangeLanguage(option.code);
                  setOpen(false);
                }}
                className={`w-full min-h-[42px] px-3 py-2 flex items-center justify-between gap-2 text-start text-xs transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 font-semibold'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06]'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span className="font-mono text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/[0.08] text-slate-600 dark:text-slate-300 shrink-0">
                    {option.shortLabel}
                  </span>
                  <span className="truncate">{option.nativeLabel}</span>
                </span>
                {isSelected && (
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
