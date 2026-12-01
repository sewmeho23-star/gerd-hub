import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  FileQuestion,
  FileText,
  Loader2,
  Send,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import { I18N } from '../i18n';
import {
  fetchResourceRequests,
  ResourceRequestItem,
  submitResourceRequest,
} from '../services/resourceRequestService';
import { AppLanguage } from '../types';
import { formatPublishedDate } from '../utils/formatters';
import { pickLangText } from '../utils/localize';

interface ResourceRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: AppLanguage;
  onToast: (message: string, variant?: 'info' | 'success' | 'warning' | 'error') => void;
}

export const ResourceRequestModal: React.FC<ResourceRequestModalProps> = ({
  isOpen,
  onClose,
  lang,
  onToast,
}) => {
  const t = I18N[lang];
  const [requests, setRequests] = useState<ResourceRequestItem[]>([]);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [category, setCategory] = useState<'app' | 'book' | 'article' | 'other'>('app');
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [requesterName, setRequesterName] = useState('');
  const [requesterContact, setRequesterContact] = useState('');
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let mounted = true;
    setSubmittedSuccess(false);
    fetchResourceRequests().then((items) => {
      if (mounted) {
        setRequests(items);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setSubmitting(true);
    try {
      const created = await submitResourceRequest({
        title: title.trim(),
        category,
        details: details.trim(),
        requester_name: requesterName.trim() || 'Community Member',
        requester_contact: requesterContact.trim() || undefined,
      });

      setRequests((prev) => [created, ...prev]);
      setTitle('');
      setDetails('');
      setSubmittedSuccess(true);
      onToast(
        pickLangText(
          lang,
          'Resource request submitted! Our team will review and upload it soon.',
          'ጥያቄዎ ደርሶናል! በቅርቡ ገምግመን እንጭነዋለን።',
          'تم إرسال طلبك! سيقوم فريقنا بمراجعته ورفعه قريباً.',
          'Gaaffiin keessan ergameera! Gareen keenya ilaalee dhiheenyatti ni fe’a.',
          'ሕቶኹም ተላኢኹ! ጉጅለና ገምጊሙ ኣብ ቀረባ እዋን ክጽዕኖ እዩ።'
        ),
        'success'
      );
    } catch {
      onToast(
        pickLangText(
          lang,
          'Failed to submit request',
          'ጥያቄውን መላክ አልተቻለም',
          'تعذر إرسال الطلب',
          'Gaaffii erguun hin milkoofne',
          'ሕቶ ምልኣኽ ኣይተኻእለን'
        ),
        'error'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="request-resource-title"
      className="fixed inset-0 z-[85] flex flex-col bg-[#F6F7F9] dark:bg-[#0B0F19] text-slate-900 dark:text-slate-100 pt-safe pb-safe"
    >
      {/* Header */}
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
              id="request-resource-title"
              className="font-display font-bold text-base sm:text-lg flex items-center gap-2 truncate"
            >
              <FileQuestion className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>
                {pickLangText(
                  lang,
                  'Request an App or Book',
                  'አፕ ወይም መጽሐፍ ይጠይቁ',
                  'اطلب تطبيقاً أو كتاباً',
                  'Appii ykn Kitaaba Gaafadhu',
                  'ኣፕ ወይ መጽሓፍ ሕተቱ'
                )}
              </span>
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {pickLangText(
                lang,
                'Suggest resources for Gerd Hub',
                'የሚፈልጉትን የትምህርት ይዘት እኛ እንጭነዋለን',
                'اقترح مصادر تعليمية لإضافتها إلى Gerd Hub',
                'Qabeenyaalee barnootaa Gerd Hub-f yaada dhiyeessaa',
                'ንGerd Hub ትምህርታዊ ትሕዝቶታት ሓሳብ ኣቕርቡ'
              )}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label={t.close}
          className="min-h-[44px] min-w-[44px] rounded-xl hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </header>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
        <div className="max-w-2xl mx-auto space-y-6 gerd-page-enter">
          {/* Hero Banner */}
          <div className="rounded-[22px] bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-transparent dark:from-emerald-500/15 dark:to-[#121826] border border-emerald-500/30 p-5 sm:p-6 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <Sparkles className="w-4 h-4 text-emerald-500" />
              <span>
                {pickLangText(
                  lang,
                  'Free Community Curation',
                  'ነጻ የማህበረሰብ አገልግሎት',
                  'خدمة مجتمعية مجانية',
                  'Tajaajila Hawaasaa Bilisaa',
                  'ነጻ ኣገልግሎት ማሕበረሰብ'
                )}
              </span>
            </div>
            <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-50">
              {pickLangText(
                lang,
                "Can't find a book, syllabus, or Android app?",
                'የሚፈልጉት መጽሐፍ ወይም አፕ በGerd Hub ላይ የለም?',
                'ألا تجد كتاباً أو منهجاً دراسياً أو تطبيق أندرويد؟',
                'Kitaaba, silabasii ykn appii Android hin argannee?',
                'መጽሓፍ፣ ስርዓተ-ትምህርቲ ወይ ናይ ኣንድሮይድ ኣፕ ስኢንኩምዶ?'
              )}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {pickLangText(
                lang,
                'Submit the title and details below. Our team verifies safety, curates the material, and uploads it free for everyone on Gerd Hub.',
                'ስሙን እና ዝርዝሩን ከዚህ በታች ያስገቡ። የእኛ አዘጋጆች ፋይሉን አረጋግጠው በነጻ ለሁሉም ሰው ተደራሽ እንዲሆን በHub ላይ ይጭኑታል።',
                'أدخل العنوان والتفاصيل أدناه. يتحقق فريقنا من أمان الملف ويوفره مجاناً للجميع على Gerd Hub.',
                'Mata duree fi ibsa gadiitti galchaa. Gareen keenya nageenya isaa mirkaneessee hundaaf bilisaan Gerd Hub irratti fe’a.',
                'ኣርእስትን ዝርዝርን ኣብ ታሕቲ ኣእትዉ። ጉጅለና ድሕንነቱ ኣረጋጊጹ ንኹሉ ሰብ ብነጻ ኣብ Gerd Hub ይጽዕኖ።'
              )}
            </p>
          </div>

          {/* Submission Form */}
          <div className="rounded-[22px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 sm:p-7 space-y-5 shadow-sm">
            {submittedSuccess ? (
              <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
                <h3 className="font-display font-bold text-base text-slate-900 dark:text-slate-50">
                  {pickLangText(
                    lang,
                    'Request Submitted Successfully!',
                    'ጥያቄዎ በተሳካ ሁኔታ ተልኳል!',
                    'تم إرسال الطلب بنجاح!',
                    'Gaaffiin Milkaa’inaan Ergameera!',
                    'ሕቶ ብዓወት ተላኢኹ!'
                  )}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                  {pickLangText(
                    lang,
                    'Your request is recorded. Once verified and uploaded, it will be announced on our Telegram channel.',
                    'ጥያቄዎ በማህበረሰብ ዝርዝር ውስጥ ተመዝግቧል። አዘጋጆቻችን ይዘቱን አዘጋጅተው ሲጭኑት በማስታወቂያ ቻናላችን ይለጠፋል።',
                    'تم تسجيل طلبك. بمجرد التحقق من المحتوى ورفعه، سيتم الإعلان عنه في قناتنا على تيليجرام.',
                    'Gaaffiin keessan galmaa’eera. Erga mirkanaa’ee fe’amee booda chaanala Telegram keenya irratti beeksifama.',
                    'ሕቶኹም ተመዝጊቡ ኣሎ። ምስ ተረጋገጸን ምስ ተጻዕነን ኣብ ቻናል ቴሌግራምና ክግለጽ እዩ።'
                  )}
                </p>
                <button
                  type="button"
                  onClick={() => setSubmittedSuccess(false)}
                  className="min-h-[40px] px-4 rounded-xl bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                >
                  {pickLangText(
                    lang,
                    'Submit Another Request',
                    'ሌላ አፕ ወይም መጽሐፍ ይጠይቁ',
                    'إرسال طلب آخر',
                    'Gaaffii Biraa Ergi',
                    'ካልእ ሕቶ ስደድ'
                  )}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Category Selection */}
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                    {pickLangText(
                      lang,
                      'What kind of resource are you requesting?',
                      'የይዘቱ ዓይነት',
                      'ما نوع المحتوى الذي تطلبه؟',
                      'Qabeenya gosa akkamii gaafachaa jirtu?',
                      'እንታይ ዓይነት ትሕዝቶ ትሓቱ ኣለኹም?'
                    )}
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setCategory('app')}
                      className={`min-h-[44px] p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        category === 'app'
                          ? 'bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-emerald-300 shadow-xs'
                          : 'border-slate-200/85 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/[0.05] text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <Smartphone className="w-4 h-4 text-emerald-500" />
                      <span>
                        {pickLangText(
                          lang,
                          'Android App',
                          'አንድሮይድ አፕ',
                          'تطبيق أندرويد',
                          'Appii Android',
                          'ኣፕ ኣንድሮይድ'
                        )}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCategory('book')}
                      className={`min-h-[44px] p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        category === 'book'
                          ? 'bg-indigo-500/15 border-indigo-500 text-indigo-700 dark:text-indigo-300 shadow-xs'
                          : 'border-slate-200/85 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/[0.05] text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <BookOpen className="w-4 h-4 text-indigo-500" />
                      <span>
                        {pickLangText(lang, 'Book / PDF', 'መጽሐፍ / PDF', 'كتاب / PDF', 'Kitaaba / PDF', 'መጽሓፍ / PDF')}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCategory('article')}
                      className={`min-h-[44px] p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        category === 'article'
                          ? 'bg-teal-500/15 border-teal-500 text-teal-700 dark:text-teal-300 shadow-xs'
                          : 'border-slate-200/85 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/[0.05] text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <FileText className="w-4 h-4 text-teal-500" />
                      <span>
                        {pickLangText(
                          lang,
                          'Study Guide',
                          'የትምህርት መረጃ',
                          'دليل دراسي',
                          'Qajeelfama Barnootaa',
                          'መምርሒ መጽናዕቲ'
                        )}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Resource Title */}
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {pickLangText(
                      lang,
                      'Resource Name / Title',
                      'የአፑ ወይም የመጽሐፉ ስም',
                      'اسم أو عنوان المحتوى',
                      'Maqaa / Mata Duree Qabeenyaa',
                      'ስም / ኣርእስቲ ትሕዝቶ'
                    )}{' '}
                    *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={
                      category === 'app'
                        ? pickLangText(
                            lang,
                            'e.g. Offline Amharic Dictionary, VLC Player',
                            'ምሳሌ፦ Amharic Keyboard ወይም Offline Dictionary',
                            'مثال: قاموس عربي أوفلاين، مشغل VLC',
                            'Fakkeenya: Galmee Jechootaa Afaan Oromoo, VLC',
                            'ንኣብነት፡ መዝገበ ቃላት ብዘይ ኢንተርነት፣ VLC Player'
                          )
                        : pickLangText(
                            lang,
                            'e.g. Grade 12 Biology Textbook, Afan Oromo Grammar',
                            'ምሳሌ፦ የ11ኛ ክፍል ፊዚክስ መጽሐፍ',
                            'مثال: كتاب الفيزياء للصف الثاني عشر',
                            'Fakkeenya: Kitaaba Baayoloojii Kutaa 12ffaa',
                            'ንኣብነት፡ መጽሓፍ ባዮሎጂ 12 ክፍሊ'
                          )
                    }
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                {/* Details / Description */}
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {pickLangText(
                      lang,
                      'Specific Details / Edition / Language',
                      'ተጨማሪ መግለጫ (እትም፣ ቋንቋ ወይም ዓላማ)',
                      'تفاصيل إضافية (النسخة، اللغة أو الغرض)',
                      'Ibsa Dabalataa (Maxxansa, Afaan ykn Kaayyoo)',
                      'ተወሳኺ ዝርዝር (ሕታም፣ ቋንቋ ወይ ዕላማ)'
                    )}
                  </label>
                  <textarea
                    rows={2}
                    maxLength={600}
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder={pickLangText(
                      lang,
                      'Explain which edition, syllabus year, or features you are looking for...',
                      'የተለየ እትም፣ ክፍል ወይም ለምን እንደሚፈልጉት ያብራሩ...',
                      'اذكر الطبعة أو المنهج أو المزايا التي تبحث عنها...',
                      'Maxxansa, kutaa barnootaa ykn amaloota barbaaddan ibsaa...',
                      'ዝደለኹምዎ ሕታም፣ ክፍሊ ወይ ባህርያት ግለጹ...'
                    )}
                    className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                {/* Requester Info */}
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      {pickLangText(lang, 'Your Name', 'ስምዎ', 'اسمك', 'Maqaa Keessan', 'ስምኩም')}
                    </label>
                    <input
                      type="text"
                      maxLength={60}
                      value={requesterName}
                      onChange={(e) => setRequesterName(e.target.value)}
                      placeholder={pickLangText(lang, 'e.g. Dawit', 'ምሳሌ፦ ዳዊት', 'مثال: داود', 'Fakkeenya: Caalaa', 'ንኣብነት፡ ዳዊት')}
                      className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      {pickLangText(
                        lang,
                        'Telegram / Phone (Optional)',
                        'ቴሌግራም ወይም ስልክ (አማራጭ)',
                        'تيليجرام أو رقم الهاتف (اختياري)',
                        'Telegram / Bilbila (Dirqama miti)',
                        'ቴሌግራም ወይ ስልኪ (ኣማራጺ)'
                      )}
                    </label>
                    <input
                      type="text"
                      maxLength={80}
                      value={requesterContact}
                      onChange={(e) => setRequesterContact(e.target.value)}
                      placeholder="@username or +251 9..."
                      className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={submitting || !title.trim()}
                    className="w-full sm:w-auto min-h-[44px] px-7 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm disabled:opacity-50"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>
                          {pickLangText(
                            lang,
                            'Submitting...',
                            'በመላክ ላይ...',
                            'جارٍ الإرسال...',
                            'Ergamaa jira...',
                            'ይልኣኽ ኣሎ...'
                          )}
                        </span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>
                          {pickLangText(
                            lang,
                            'Submit Request',
                            'ጥያቄውን ላክ',
                            'إرسال الطلب',
                            'Gaaffii Ergi',
                            'ሕቶ ስደድ'
                          )}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Recent Community Requests Board */}
          <div className="space-y-3">
            <h3 className="font-display font-bold text-sm sm:text-base text-slate-900 dark:text-slate-100 flex items-center justify-between">
              <span>
                {pickLangText(
                  lang,
                  'Community Requests Board',
                  'የቅርብ ጊዜ የማህበረሰብ ጥያቄዎች',
                  'لوحة طلبات المجتمع',
                  'Gabatee Gaaffilee Hawaasaa',
                  'ሰሌዳ ሕቶታት ማሕበረሰብ'
                )}
              </span>
              <span className="font-mono text-xs font-normal text-slate-500">
                {requests.length} {pickLangText(lang, 'requests', 'ጥያቄዎች', 'طلبات', 'gaaffilee', 'ሕቶታት')}
              </span>
            </h3>

            <div className="space-y-2.5">
              {requests.slice(0, 8).map((req) => (
                <div
                  key={req.id}
                  className="rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/[0.08] text-slate-600 dark:text-slate-300">
                        {req.category}
                      </span>
                      <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {req.title}
                      </span>
                    </div>
                    {req.details && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                        {req.details}
                      </p>
                    )}
                    <p className="text-[11px] text-slate-400">
                      Requested by {req.requester_name} · {formatPublishedDate(req.created_at, lang)}
                    </p>
                  </div>

                  <span
                    className={`font-mono text-[11px] font-bold px-2.5 py-1 rounded-lg self-start sm:self-auto shrink-0 whitespace-nowrap ${
                      req.status === 'Fulfilled'
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                        : req.status === 'In Progress'
                          ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                          : 'bg-slate-100 dark:bg-white/[0.08] text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {req.status === 'Fulfilled' ? 'Fulfilled ✓' : req.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
