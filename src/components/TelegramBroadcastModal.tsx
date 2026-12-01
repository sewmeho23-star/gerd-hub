import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Send,
  X,
} from 'lucide-react';
import { AppLanguage } from '../types';
import { pickLangText } from '../utils/localize';
import { PromoResourceInput } from '../utils/promoPost';
import { formatTelegramBroadcast } from '../utils/telegramBroadcast';

interface TelegramBroadcastModalProps {
  isOpen: boolean;
  onClose: () => void;
  resource: PromoResourceInput | null;
  refCode: string;
  lang?: AppLanguage;
  onToast: (message: string, variant?: 'info' | 'success' | 'warning' | 'error') => void;
}

export const TelegramBroadcastModal: React.FC<TelegramBroadcastModalProps> = ({
  isOpen,
  onClose,
  resource,
  refCode,
  lang = 'en',
  onToast,
}) => {
  const [langMode, setLangMode] = useState<'bilingual' | 'en' | 'am'>('bilingual');
  const [includeTags, setIncludeTags] = useState(true);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  if (!isOpen || !resource) return null;

  const { text, shareUrl, thumbnail } = formatTelegramBroadcast(
    resource,
    window.location.origin,
    refCode,
    { languageMode: langMode, includeHashtags: includeTags }
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onToast(
        pickLangText(
          lang,
          'Telegram post copied to clipboard! Ready to paste into your channel.',
          'የቴሌግራም ፖስት ተቀድቷል! በቻናልዎ ላይ ፔስት ያድርጉት።',
          'تم نسخ منشور تيليجرام إلى الحافظة! جاهز للصق في قناتك.',
          'Barreeffamni Telegram garagalchameera! Chaanala keessanitti maxxansaa.',
          'ጽሑፍ ቴሌግራም ተቐዲሑ! ኣብ ቻናልኩም ለጥፍዎ።'
        ),
        'success'
      );
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      onToast(text, 'info');
    }
  };

  const resourceTitle =
    resource.kind === 'news'
      ? resource.item.title
      : resource.kind === 'app'
        ? resource.item.title
        : resource.item.title;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="telegram-broadcast-title"
      className="fixed inset-0 z-[95] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 pt-safe pb-safe"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl max-h-dvh-modal overflow-hidden rounded-[24px] bg-white dark:bg-[#121826] border border-[#229ED9]/40 shadow-2xl flex flex-col gerd-page-enter"
      >
        {/* Header */}
        <header className="px-5 py-4 bg-[#229ED9]/10 border-b border-[#229ED9]/25 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-[#229ED9] text-white flex items-center justify-center shrink-0 shadow-sm">
              <Send className="w-5 h-5 ms-0.5" />
            </span>
            <div className="min-w-0">
              <h2
                id="telegram-broadcast-title"
                className="font-display font-bold text-base text-slate-900 dark:text-slate-50 truncate"
              >
                {pickLangText(
                  lang,
                  'Telegram Channel Broadcast Generator',
                  'የቴሌግራም ቻናል ፖስት ማዘጋጃ',
                  'منشئ منشورات قناة تيليجرام',
                  'Qopheessaa Beeksisa Chaanala Telegram',
                  'መዳለዊ ጽሑፍ ቻናል ቴሌግራም'
                )}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                Tracked Referral Code: <strong className="font-mono">{refCode}</strong>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="min-h-[40px] min-w-[40px] rounded-xl hover:bg-slate-200/60 dark:hover:bg-white/[0.08] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Resource Title & Language Selector */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#229ED9]">
                {resource.kind}
              </span>
              <p className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100 truncate">
                {resourceTitle}
              </p>
            </div>

            {/* Language Mode Selector */}
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 shrink-0 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setLangMode('bilingual')}
                className={`min-h-[32px] px-2.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  langMode === 'bilingual'
                    ? 'bg-[#229ED9] text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Bilingual (EN + አማ)
              </button>
              <button
                type="button"
                onClick={() => setLangMode('am')}
                className={`min-h-[32px] px-2.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  langMode === 'am'
                    ? 'bg-[#229ED9] text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                አማርኛ
              </button>
              <button
                type="button"
                onClick={() => setLangMode('en')}
                className={`min-h-[32px] px-2.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  langMode === 'en'
                    ? 'bg-[#229ED9] text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                English
              </button>
            </div>
          </div>

          {/* Telegram Preview Box */}
          <div className="rounded-2xl bg-[#0E1621] border border-slate-700/60 p-4 text-slate-100 text-xs sm:text-sm font-sans space-y-2 select-all relative group">
            {thumbnail && (
              <div className="w-full h-32 rounded-xl overflow-hidden bg-black/40 mb-3 border border-white/10">
                <img
                  src={thumbnail}
                  alt={resourceTitle}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <pre className="whitespace-pre-wrap font-sans leading-relaxed text-slate-200">
              {text}
            </pre>
          </div>

          {/* Quick Options */}
          <div className="flex items-center justify-between text-xs text-slate-500">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={includeTags}
                onChange={(e) => setIncludeTags(e.target.checked)}
                className="rounded text-[#229ED9] focus:ring-[#229ED9]"
              />
              <span>Include Telegram Channel Hashtags (#GerdHub)</span>
            </label>
          </div>
        </div>

        {/* Footer Actions */}
        <footer className="px-5 py-4 bg-slate-50 dark:bg-[#0B0F19] border-t border-slate-200/80 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <p className="text-xs text-slate-500 hidden sm:block">
            Includes direct referral attribution for {refCode}
          </p>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={handleCopy}
              className="flex-1 sm:flex-none min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#121826] hover:bg-slate-100 dark:hover:bg-white/[0.06] text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors active:scale-95"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-500" />
                  <span>Copied! ✓</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy Broadcast</span>
                </>
              )}
            </button>

            <a
              href={shareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 sm:flex-none min-h-[44px] px-5 rounded-xl bg-[#229ED9] hover:bg-[#1C8CC4] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition-colors whitespace-nowrap active:scale-95"
            >
              <Send className="w-4 h-4" />
              <span>Open in Telegram</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-80" />
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
};
