import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  FileText,
  HardDrive,
  Smartphone,
  Trash2,
  WifiOff,
  X,
} from 'lucide-react';
import { I18N } from '../i18n';
import {
  clearAllOfflineLibrary,
  listAllOfflineSaved,
  OfflineItemKind,
  OfflineSavedItem,
  removeOfflineItem,
} from '../services/offlineLibrary';
import { AppItem, AppLanguage, BookItem, NewsItem } from '../types';
import { formatBytes } from '../utils/formatters';
import { pickLangText } from '../utils/localize';
import { MediaThumbnail } from './MediaThumbnail';

interface OfflineLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: AppLanguage;
  onOpenNews?: (item: NewsItem) => void;
  onOpenBook?: (item: BookItem) => void;
  onOpenApp?: (item: AppItem) => void;
  onToast: (message: string, variant?: 'info' | 'success' | 'warning' | 'error') => void;
}

export const OfflineLibraryModal: React.FC<OfflineLibraryModalProps> = ({
  isOpen,
  onClose,
  lang,
  onOpenNews,
  onOpenBook,
  onOpenApp,
  onToast,
}) => {
  const t = I18N[lang];
  const [items, setItems] = useState<OfflineSavedItem[]>([]);
  const [filter, setFilter] = useState<'all' | OfflineItemKind>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isOpen) return;
    let mounted = true;
    setLoading(true);
    listAllOfflineSaved()
      .then((all) => {
        if (mounted) {
          setItems(all);
        }
      })
      .catch(() => {
        if (mounted) {
          setItems([]);
        }
      })
      .finally(() => {
        if (mounted) {
          setLoading(false);
        }
      });
    return () => {
      mounted = false;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filteredItems = items.filter((it) => (filter === 'all' ? true : it.kind === filter));

  const totalBytes = items.reduce((acc, it) => acc + (it.sizeBytes || 0), 0);

  const handleRemove = async (it: OfflineSavedItem) => {
    try {
      await removeOfflineItem(it.kind, it.itemId);
      setItems((prev) => prev.filter((p) => p.id !== it.id));
      onToast(
        pickLangText(
          lang,
          'Removed from offline storage',
          'ከመሳሪያው ላይ ተሰርዟል',
          'تمت الإزالة من التخزين دون اتصال',
          'Kuusaa intarneeta malee keessaa haqameera',
          'ካብ መኽዘን ብዘይ ኢንተርነት ተሰሪዙ'
        ),
        'info'
      );
    } catch {
      onToast(
        pickLangText(
          lang,
          'Failed to remove offline item',
          'ከመሳሪያው ላይ ማጥፋት አልተቻለም',
          'تعذر حذف العنصر المحفوظ',
          'Qabiyyee intarneeta malee haquun hin milkoofne',
          'ካብ መኽዘን ብዘይ ኢንተርነት ምስራዝ ኣይተኻእለን'
        ),
        'error'
      );
    }
  };

  const handleClearAll = async () => {
    try {
      await clearAllOfflineLibrary();
      setItems([]);
      onToast(
        pickLangText(
          lang,
          'Cleared all offline items',
          'ሁሉም ያለ ኢንተርኔት የተቀመጡ ይዘቶች ተሰርዘዋል',
          'تم مسح جميع العناصر المحفوظة دون اتصال',
          'Qabiyyeewwan intarneeta malee hundi haqamaniiru',
          'ኩሎም ብዘይ ኢንተርነት ዝተዓቀቡ ተሰሪዞም'
        ),
        'info'
      );
    } catch {
      onToast(
        pickLangText(
          lang,
          'Failed to clear offline library',
          'የተቀመጡ ይዘቶችን ማጽዳት አልተቻለም',
          'تعذر مسح المكتبة دون اتصال',
          'Mana kitaabaa intarneeta malee qulqulleessuun hin milkoofne',
          'ቤተ-መጻሕፍቲ ብዘይ ኢንተርነት ምጽራይ ኣይተኻእለን'
        ),
        'error'
      );
    }
  };

  const handleOpen = (it: OfflineSavedItem) => {
    onClose();
    if (it.kind === 'news' && onOpenNews) {
      onOpenNews(it.data as NewsItem);
    } else if (it.kind === 'book' && onOpenBook) {
      onOpenBook(it.data as BookItem);
    } else if (it.kind === 'app' && onOpenApp) {
      onOpenApp(it.data as AppItem);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="offline-library-title"
      className="fixed inset-0 z-[85] flex flex-col bg-[#F6F7F9] dark:bg-[#0B0F19] text-slate-900 dark:text-slate-100 pt-safe pb-safe"
    >
      {/* Sticky Header */}
      <header className="h-16 px-4 sm:px-6 bg-white/90 dark:bg-[#121826]/90 backdrop-blur-xl border-b border-slate-200/85 dark:border-white/10 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="min-h-[44px] min-w-[44px] rounded-xl hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-5 h-5 rtl:rotate-180" />
          </button>
          <div className="min-w-0">
            <h1
              id="offline-library-title"
              className="font-display font-bold text-base sm:text-lg flex items-center gap-2 truncate"
            >
              <WifiOff className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>
                {pickLangText(
                  lang,
                  'Offline Saved Library',
                  'ያለ ኢንተርኔት የተቀመጡ',
                  'المكتبة المحفوظة دون اتصال',
                  'Mana Kitaabaa Intarneeta Malee',
                  'ቤተ-መጻሕፍቲ ብዘይ ኢንተርነት'
                )}
              </span>
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {items.length}{' '}
              {pickLangText(
                lang,
                'saved items',
                'የተቀመጡ ይዘቶች',
                'عناصر محفوظة',
                'qabiyyeewwan olkaawwaman',
                'ዝተዓቀቡ ትሕዝቶታት'
              )}{' '}
              · {formatBytes(totalBytes)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {items.length > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              className="min-h-[40px] px-3 rounded-xl border border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {pickLangText(lang, 'Clear All', 'ሁሉንም አጽዳ', 'مسح الكل', 'Hunda Qulqulleessi', 'ኩሉ ኣጽሪ')}
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="min-h-[44px] min-w-[44px] rounded-xl hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5">
        <div className="max-w-3xl mx-auto space-y-5 gerd-page-enter">
          {/* Info Card */}
          <div className="rounded-[20px] bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-transparent dark:from-emerald-500/15 dark:to-[#121826] border border-emerald-500/30 p-4 sm:p-5 flex items-start gap-3.5">
            <span className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
              <HardDrive className="w-5 h-5" />
            </span>
            <div className="space-y-1">
              <h2 className="font-display font-bold text-sm sm:text-base text-slate-900 dark:text-slate-50">
                {pickLangText(
                  lang,
                  '100% Offline Accessible on Your Device',
                  '100% ያለ ዳታ እና ኢንተርኔት ይሰራል',
                  'متاح 100% دون إنترنت على جهازك',
                  '100% Meeshaa Keessan Irratti Intarneeta Malee Hojjeta',
                  '100% ኣብ መሳርሒኹም ብዘይ ኢንተርነት ይሰርሕ'
                )}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {pickLangText(
                  lang,
                  'All resources saved here are securely cached on your device. You can read, view, and learn anytime without using your mobile data or Wi-Fi.',
                  'እዚህ የተቀመጡ ጽሁፎች፣ መጽሐፍት እና አፖች በመሳሪያዎ IndexedDB ውስጥ ተቀምጠዋል። የኢንተርኔት ግንኙነት ባይኖርም እንኳን በማንኛውም ሰዓት ማንበብ ይችላሉ።',
                  'يتم حفظ جميع المحتويات هنا بأمان على جهازك، ويمكنك قراءتها وتصفحها في أي وقت دون استهلاك بيانات الهاتف أو الواي فاي.',
                  'Qabiyyeewwan asitti olkaawwaman hundi meeshaa keessan irratti nageenyaan kuufamaniiru. Daataa mobaayilaa ykn Wi-Fi malee yeroo barbaaddan dubbisuu dandeessu.',
                  'ኣብዚ ዝተዓቀቡ ኩሎም ትሕዝቶታት ኣብ መሳርሒኹም ብውሑስ መንገዲ ተዓቂቦም ኣለዉ። ብዘይ ዳታ ሞባይል ወይ ዋይ-ፋይ ኣብ ዝደለኹምዎ እዋን ከተንብቡ ትኽእሉ።'
                )}
              </p>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar p-1 rounded-xl bg-slate-200/70 dark:bg-white/[0.06] border border-slate-300/60 dark:border-white/10">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                filter === 'all'
                  ? 'bg-white dark:bg-[#121826] text-slate-900 dark:text-slate-50 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {pickLangText(lang, 'All', 'ሁሉም', 'الكل', 'Hunda', 'ኩሉ')} ({items.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('news')}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                filter === 'news'
                  ? 'bg-white dark:bg-[#121826] text-slate-900 dark:text-slate-50 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-emerald-500" />
              <span>{pickLangText(lang, 'Articles', 'ጽሁፎች', 'المقالات', 'Barreeffamoota', 'ጽሑፋት')}</span>
            </button>
            <button
              type="button"
              onClick={() => setFilter('book')}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                filter === 'book'
                  ? 'bg-white dark:bg-[#121826] text-slate-900 dark:text-slate-50 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
              <span>{pickLangText(lang, 'Books', 'መጽሐፍት', 'الكتب', 'Kitaabota', 'መጻሕፍቲ')}</span>
            </button>
            <button
              type="button"
              onClick={() => setFilter('app')}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                filter === 'app'
                  ? 'bg-white dark:bg-[#121826] text-slate-900 dark:text-slate-50 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5 text-teal-500" />
              <span>{pickLangText(lang, 'Apps', 'አፖች', 'التطبيقات', 'Appiiwwan', 'ኣፕሊኬሽናት')}</span>
            </button>
          </div>

          {/* List of Saved Items */}
          {loading ? (
            <div className="py-12 text-center text-xs text-slate-500">
              {pickLangText(
                lang,
                'Loading offline library...',
                'በመጫን ላይ...',
                'جارٍ تحميل المكتبة...',
                'Mana kitaabaa intarneeta malee fe’aa jira...',
                'ቤተ-መጻሕፍቲ ብዘይ ኢንተርነት ይጽዕን ኣሎ...'
              )}
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="rounded-[22px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-8 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-white/[0.06] text-slate-400 flex items-center justify-center mx-auto">
                <WifiOff className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-slate-100">
                {pickLangText(
                  lang,
                  'No offline items saved yet',
                  'ምንም የተቀመጠ ይዘት የለም',
                  'لا توجد عناصر محفوظة دون اتصال بعد',
                  'Ammatti wanti intarneeta malee olkaa’ame hin jiru',
                  'ክሳብ ሕጂ ብዘይ ኢንተርነት ዝተዓቀበ የለን'
                )}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
                {pickLangText(
                  lang,
                  'When browsing articles, books, or apps, tap the "Save for Offline" bookmark icon to keep them locally on your device.',
                  'ጽሁፎችን፣ መጽሐፍትን ወይም አፖችን በዝርዝሩ ውስጥ ሲመለከቱ "ያለ ኢንተርኔት አስቀምጥ" የሚለውን ምልክት በመጫን ከመስመር ውጭ ለማንበብ ያስቀምጡ።',
                  'أثناء تصفح المقالات أو الكتب أو التطبيقات، اضغط على زر "الحفظ دون اتصال" للاحتفاظ بها محلياً على جهازك.',
                  'Yeroo barreeffamoota, kitaabota ykn appiiwwan ilaaltan, meeshaa keessan irratti olkaa’uuf mallattoo "Intarneeta Malee Olkaa’i" jedhu cuqaasaa.',
                  'ጽሑፋት፣ መጻሕፍቲ ወይ ኣፕታት ክትርእዩ ከለኹም ኣብ መሳርሒኹም ንምዕቃብ ምልክት "ብዘይ ኢንተርነት ዓቅብ" ጠውቑ።'
                )}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  className="rounded-[20px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
                >
                  <button
                    type="button"
                    onClick={() => handleOpen(item)}
                    className="flex items-start gap-3.5 min-w-0 flex-1 text-start cursor-pointer group"
                  >
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/10 shrink-0">
                      <MediaThumbnail
                        src={item.thumbnailUrl}
                        alt={item.title}
                        kind={item.kind}
                        className="w-full h-full object-cover"
                        forceLoad
                        width={128}
                        height={128}
                      />
                    </div>
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-[11px] font-semibold">
                        <span className="uppercase text-emerald-600 dark:text-emerald-400">
                          {item.kind}
                        </span>
                        <span className="text-slate-400">·</span>
                        <span className="text-slate-500 dark:text-slate-400 truncate">
                          {item.category}
                        </span>
                        <span className="text-slate-400">·</span>
                        <span className="font-mono text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 shrink-0" />
                          <span>
                            {pickLangText(
                              lang,
                              'Ready Offline',
                              'ዝግጁ ነው',
                              'جاهز دون اتصال',
                              'Intarneeta Malee Qophaa’e',
                              'ብዘይ ኢንተርነት ድሉው'
                            )}
                          </span>
                        </span>
                      </div>
                      <h4 className="font-display font-bold text-sm sm:text-base text-slate-900 dark:text-slate-50 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 line-clamp-1 transition-colors">
                        {item.title}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                        {item.summary}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={() => handleOpen(item)}
                      className="min-h-[40px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <span>{pickLangText(lang, 'Open', 'ክፈት', 'فتح', 'Bani', 'ክፈት')}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemove(item)}
                      title={pickLangText(lang, 'Remove from device', 'አስወግድ', 'إزالة من الجهاز', 'Meeshaa irraa haqi', 'ካብ መሳርሒ ኣውጽእ')}
                      aria-label={pickLangText(lang, 'Remove item', 'አስወግድ', 'إزالة العنصر', 'Qabiyyee haqi', 'ትሕዝቶ ኣውጽእ')}
                      className="min-h-[40px] min-w-[40px] rounded-xl border border-slate-200/85 dark:border-white/10 hover:bg-rose-500/10 hover:border-rose-500/30 text-slate-400 hover:text-rose-600 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
