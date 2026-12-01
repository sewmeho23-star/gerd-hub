import React from 'react';
import { RefreshCw, RotateCcw, ShieldAlert } from 'lucide-react';
import { clearAppLocalCache } from '../services/supabaseClient';
import { AppLanguage } from '../types';
import { pickLangText } from '../utils/localize';

interface ErrorBoundaryState {
  hasError: boolean;
  isResetting: boolean;
}

function getSafeLang(): AppLanguage {
  try {
    const saved = localStorage.getItem('gerd_lang');
    if (saved === 'am' || saved === 'ar' || saved === 'om' || saved === 'ti') return saved;
    return 'en';
  } catch {
    return 'en';
  }
}

function isDarkPreferred(): boolean {
  try {
    const theme = localStorage.getItem('gerd_theme');
    if (theme === 'light') return false;
    if (theme === 'dark') return true;
    return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  } catch {
    return true;
  }
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, isResetting: false };
  }

  static getDerivedStateFromError(): Partial<ErrorBoundaryState> {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    // Log silently for local diagnostics without rendering stack traces in UI
    if (typeof console !== 'undefined' && console.error) {
      console.error('Gerd Hub ErrorBoundary caught runtime error:', error.message, info.componentStack);
    }
  }

  handleReload = (): void => {
    window.location.reload();
  };

  handleResetAndReload = (): void => {
    this.setState({ isResetting: true });
    try {
      clearAppLocalCache();
    } catch {
      // Ignore storage errors
    }
    window.location.href = '/';
  };

  render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const lang = getSafeLang();
    const dark = isDarkPreferred();

    return (
      <div
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
        lang={lang}
        className={`min-h-dvh-safe w-full flex items-center justify-center p-5 ${
          dark ? 'bg-[#0B0F19] text-slate-100' : 'bg-[#F8FAFC] text-slate-900'
        }`}
      >
        <div
          className={`w-full max-w-md rounded-2xl border p-6 sm:p-8 text-center shadow-2xl ${
            dark
              ? 'bg-[#121826] border-white/10 shadow-black/50'
              : 'bg-white border-slate-200 shadow-slate-200/70'
          }`}
        >
          <div className="mx-auto mb-5 w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500">
            <ShieldAlert size={28} />
          </div>

          <h1 className="font-heading text-xl sm:text-2xl font-bold tracking-tight mb-2">
            {pickLangText(
              lang,
              'Something went wrong',
              'ችግር ተከስቷል',
              'حدث خطأ ما',
              'Rakkoon uumameera',
              'ጸገም ኣጋጢሙ'
            )}
          </h1>

          <p
            className={`text-sm leading-relaxed mb-6 ${
              dark ? 'text-slate-400' : 'text-slate-600'
            }`}
          >
            {pickLangText(
              lang,
              'Gerd Hub hit an unexpected interruption. Your saved bookmarks and settings are safe — please reload to continue.',
              'Gerd Hub ያልተጠበቀ ስህተት አጋጥሞታል። የእርስዎ ውሂብ ደህንነቱ የተጠበቀ ነው — እባክዎ መተግበሪያውን እንደገና ይጫኑት።',
              'واجه Gerd Hub عطلاً غير متوقع. بياناتك وإشاراتك المرجعية المحفوظة بأمان — يرجى إعادة تحميل الصفحة للمتابعة.',
              'Gerd Hub addaan citinsa hin eegamne mudate. Qabiyyeen olkaawwattanii fi qindaa’inni keessan nageenya qaba — itti fufuuf irra deebi’aa fe’aa.',
              'Gerd Hub ዘይተጸበናዮ ምቁራጽ ኣጋጢምዎ። ዝዓቀብኩምዎ ትሕዝቶን ቅጥዕታትን ውሑስ እዩ — ንምቕጻል በጃኹም እንደገና ጽዕንዎ።'
            )}
          </p>

          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={this.handleReload}
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-[0.98] text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 transition"
            >
              <RefreshCw size={17} />
              <span>
                {pickLangText(
                  lang,
                  'Reload Gerd Hub',
                  'Gerd Hubን እንደገና ጫን',
                  'إعادة تحميل Gerd Hub',
                  'Gerd Hub Irra Deebi’ii Fe’i',
                  'Gerd Hub እንደገና ጽዓን'
                )}
              </span>
            </button>

            <button
              type="button"
              onClick={this.handleResetAndReload}
              disabled={this.state.isResetting}
              className={`w-full min-h-[44px] px-4 py-2.5 rounded-xl border text-xs font-medium flex items-center justify-center gap-2 transition ${
                dark
                  ? 'border-white/10 text-slate-300 hover:bg-white/5'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <RotateCcw size={15} />
              <span>
                {pickLangText(
                  lang,
                  'Clear Cache & Reload',
                  'መሸጎጫውን አጽዳና እንደገና ጫን',
                  'مسح الذاكرة المؤقتة وإعادة التحميل',
                  'Kuusaa Qulqulleessiitii Irra Deebi’ii Fe’i',
                  'ካሽ ኣጽሪኻ እንደገና ጽዓን'
                )}
              </span>
            </button>
          </div>
        </div>
      </div>
    );
  }
}
