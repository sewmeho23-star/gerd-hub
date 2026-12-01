import React, { useEffect, useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Download, Copy, Check, X, QrCode } from 'lucide-react';
import { AppLanguage } from '../types';
import { pickLangText } from '../utils/localize';

interface QrCodeShareModalProps {
  title: string;
  url: string;
  subtitle?: string;
  isOpen: boolean;
  onClose: () => void;
  onToast: (msg: string, variant?: 'success' | 'info' | 'error') => void;
  lang?: AppLanguage;
}

export const QrCodeShareModal: React.FC<QrCodeShareModalProps> = ({
  title,
  url,
  subtitle,
  isOpen,
  onClose,
  onToast,
  lang = 'en',
}) => {
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  if (!isOpen) return null;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      onToast(
        pickLangText(
          lang,
          'Link copied to clipboard!',
          'ሊንኩ ተገልብጧል!',
          'تم نسخ الرابط إلى الحافظة!',
          'Liinkiin garagalchameera!',
          'ሊንክ ተቐዲሑ!'
        ),
        'success'
      );
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2500);
    } catch {
      onToast(
        pickLangText(
          lang,
          'Failed to copy link',
          'ሊንኩን መቅዳት አልተቻለም',
          'تعذر نسخ الرابط',
          'Liinkii garagalchuun hin milkoofne',
          'ሊንክ ምቕዳሕ ኣይተኻእለን'
        ),
        'error'
      );
    }
  };

  const handleDownloadQr = () => {
    try {
      const canvasEl = canvasRef.current?.querySelector('canvas');
      if (!canvasEl) {
        throw new Error('QR canvas not found');
      }
      const dataUrl = canvasEl.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = dataUrl;
      const safeSlug = title.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40);
      link.download = `gerdhub_qr_${safeSlug}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      onToast(
        pickLangText(
          lang,
          'QR code image downloaded successfully!',
          'የQR ኮድ ምስል በተሳካ ሁኔታ ወርዷል!',
          'تم تنزيل صورة رمز QR بنجاح!',
          'Suuraan QR koodii milkaa’inaan buufameera!',
          'ስእሊ QR ኮድ ብዓወት ወሪዱ!'
        ),
        'success'
      );
    } catch {
      onToast(
        pickLangText(
          lang,
          'Failed to download QR code',
          'የQR ኮድ ማውረድ አልተሳካም',
          'فشل تنزيل رمز QR',
          'QR koodii buusuun hin milkoofne',
          'QR ኮድ ምውራድ ኣይተኻእለን'
        ),
        'error'
      );
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-sm rounded-[24px] bg-white dark:bg-[#121826] border border-slate-200/80 dark:border-white/10 shadow-2xl p-6 space-y-5 text-slate-900 dark:text-slate-100 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3
                id="qr-modal-title"
                className="font-display font-bold text-sm sm:text-base leading-tight"
              >
                {pickLangText(
                  lang,
                  'Share via QR Code',
                  'በQR ኮድ ያጋሩ',
                  'المشاركة عبر رمز QR',
                  'QR Koodiin Qoodi',
                  'ብQR ኮድ ኣካፍል'
                )}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {pickLangText(
                  lang,
                  'Scan or download for instant sharing',
                  'ለማስቀመጥ ወይም ለመቃኘት',
                  'امسح الرمز أو نزّله للمشاركة الفورية',
                  'Battalumatti qooduuf iskaan godhaa ykn buufadhaa',
                  'ንቕልጡፍ ምክፋል ስካን ግበሩ ወይ ኣውርዱ'
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={pickLangText(lang, 'Close', 'ዝጋ', 'إغلاق', 'Cufi', 'ዕጾ')}
            className="min-h-[40px] min-w-[40px] rounded-xl hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center cursor-pointer text-slate-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Title & Subtitle */}
        <div className="space-y-1 text-center bg-slate-50 dark:bg-[#0B0F19] p-3 rounded-2xl border border-slate-200/70 dark:border-white/5">
          <h4 className="font-display font-semibold text-xs sm:text-sm line-clamp-1 text-slate-800 dark:text-slate-200">
            {title}
          </h4>
          {subtitle && (
            <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
              {subtitle}
            </p>
          )}
        </div>

        {/* QR Code Canvas Container */}
        <div className="flex flex-col items-center justify-center py-2">
          <div
            ref={canvasRef}
            className="p-4 bg-white rounded-2xl shadow-md border border-slate-200 dark:border-white/10 inline-block"
          >
            <QRCodeCanvas
              value={url}
              size={200}
              level="H"
              includeMargin={true}
              bgColor="#FFFFFF"
              fgColor="#0B0F19"
            />
          </div>
          <span className="text-[11px] text-slate-400 mt-2 font-mono break-all text-center px-4 line-clamp-1">
            {url}
          </span>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            onClick={handleCopyLink}
            className="min-h-[44px] px-4 rounded-xl bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/[0.1] font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
            <span>
              {copied
                ? pickLangText(lang, 'Copied!', 'ተገልብጧል', 'تم النسخ!', 'Garagalchame!', 'ተቐዲሑ!')
                : pickLangText(lang, 'Copy Link', 'ሊንክ ቅዳ', 'نسخ الرابط', 'Liinkii Garagalchi', 'ሊንክ ቅዳሕ')}
            </span>
          </button>

          <button
            type="button"
            onClick={handleDownloadQr}
            className="min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-lg shadow-emerald-600/25"
          >
            <Download className="w-4 h-4" />
            <span>
              {pickLangText(lang, 'Download QR', 'QR አውርድ', 'تنزيل QR', 'QR Buufadhu', 'QR ኣውርድ')}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
