import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Download,
  Eye,
  Image as ImageIcon,
  Layers,
  Loader2,
  Palette,
  RefreshCw,
  Scissors,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  BgRemovalResult,
  BgRemoverErrorCode,
  BgRemoverProgress,
  classifyBgRemoverError,
  drawFileToCanvas,
  isBgRemoverModelReady,
  loadImageElementFromFile,
  removeBackgroundClientSide,
} from '../services/backgroundRemover';
import { AppLanguage } from '../types';

type BackgroundMode = 'transparent' | 'solid' | 'image';
type PreviewViewMode = 'after' | 'before';

interface SolidPreset {
  id: string;
  color: string;
  labelKey: 'presetWhite' | 'presetPassportBlue' | 'presetPassportRed' | 'presetDarkSlate';
}

const SOLID_PRESETS: SolidPreset[] = [
  { id: 'white', color: '#FFFFFF', labelKey: 'presetWhite' },
  { id: 'passport-blue', color: '#1D63B8', labelKey: 'presetPassportBlue' },
  { id: 'passport-red', color: '#C81E2B', labelKey: 'presetPassportRed' },
  { id: 'dark-slate', color: '#1E293B', labelKey: 'presetDarkSlate' },
];

const MODEL_CACHE_FLAG_KEY = 'gerd_bg_model_cached_v1';

interface StudioStrings {
  studioTitle: string;
  back: string;
  changePhoto: string;
  uploadTitle: string;
  uploadSubtitle: string;
  uploadBtn: string;
  dataSaverNote: string;
  invalidFileToast: string;
  fileTooLargeToast: string;
  removeBgBtn: string;
  downloadingModelPrefix: string;
  cachedReadyNote: string;
  processingPhoto: string;
  beforeLabel: string;
  afterLabel: string;
  bgSectionTitle: string;
  transparentBtn: string;
  solidPresetsLabel: string;
  presetWhite: string;
  presetPassportBlue: string;
  presetPassportRed: string;
  presetDarkSlate: string;
  customColorLabel: string;
  customImageLabel: string;
  uploadBgBtn: string;
  replaceBgBtn: string;
  clearBgBtn: string;
  downloadHdBtn: string;
  downloadingHdBtn: string;
  downloadedToast: string;
  removalCompleteToast: string;
  retryBtn: string;
  errorOom: string;
  errorNetwork: string;
  errorUnsupported: string;
  errorUnknown: string;
  readyToCutHint: string;
}

const STUDIO_COPY: Record<AppLanguage, StudioStrings> = {
  en: {
    studioTitle: 'AI Background Studio',
    back: 'Back',
    changePhoto: 'New Photo',
    uploadTitle: 'Drop a photo here or tap to choose',
    uploadSubtitle: 'Supports JPG, PNG, and WebP. Photos stay 100% private on your device.',
    uploadBtn: 'Choose Photo',
    dataSaverNote:
      'Data Saver: The lightweight AI model (~6 MB) only downloads when you click Remove Background and caches locally for offline reuse.',
    invalidFileToast: 'Please choose a valid JPG, PNG, or WebP image.',
    fileTooLargeToast: 'Image is too large (max 25 MB).',
    removeBgBtn: 'Remove Background',
    downloadingModelPrefix: 'Downloading AI Model...',
    cachedReadyNote: 'AI model cached locally for instant offline reuse.',
    processingPhoto: 'Removing background on your device...',
    beforeLabel: 'Before',
    afterLabel: 'After',
    bgSectionTitle: 'Replace Background',
    transparentBtn: 'Transparent PNG',
    solidPresetsLabel: 'Passport & Solid Colors',
    presetWhite: 'Pure White',
    presetPassportBlue: 'Passport Blue',
    presetPassportRed: 'Passport Red',
    presetDarkSlate: 'Dark Slate',
    customColorLabel: 'Custom Color',
    customImageLabel: 'Custom Background Photo',
    uploadBgBtn: 'Upload Scenery / Office Photo',
    replaceBgBtn: 'Change Background Photo',
    clearBgBtn: 'Remove',
    downloadHdBtn: 'Download HD Image',
    downloadingHdBtn: 'Preparing PNG...',
    downloadedToast: 'HD PNG image downloaded!',
    removalCompleteToast: 'Background removed! Pick a preset or download transparent PNG.',
    retryBtn: 'Try Again',
    errorOom:
      'Your device ran low on memory for this image. Try closing other browser tabs or uploading a slightly smaller photo.',
    errorNetwork:
      'Unable to download the AI model. Please check your internet connection and tap Try Again.',
    errorUnsupported:
      'This browser could not initialize WebAssembly AI processing. Please update your browser or try Chrome/Safari.',
    errorUnknown: 'Something went wrong while removing the background. Please try again.',
    readyToCutHint: 'Tap "Remove Background" below to isolate the subject cleanly.',
  },
  am: {
    studioTitle: 'የፎቶ ባግራውንድ ስቱዲዮ (AI)',
    back: 'ተመለስ',
    changePhoto: 'አዲስ ፎቶ',
    uploadTitle: 'ፎቶውን እዚህ ይጎትቱ ወይም ይምረጡ',
    uploadSubtitle: 'JPG፣ PNG እና WebP ይደግፋል። ፎቶዎ በስልክዎ ላይ ብቻ ይሰራል።',
    uploadBtn: 'ፎቶ ይምረጡ',
    dataSaverNote:
      'ዳታ ቆጣቢ፦ ቀላሉ የAI ሞዴል (~6 MB) የሚወርደው "ባግራውንድ አጥፋ" ሲነኩ ብቻ ሲሆን ከዚያ በኋላ ያለ ኢንተርኔት ይሰራል።',
    invalidFileToast: 'እባክዎ ትክክለኛ JPG፣ PNG ወይም WebP ፎቶ ይምረጡ።',
    fileTooLargeToast: 'የፎቶው መጠን ከ25 MB በላይ ነው።',
    removeBgBtn: 'ባግራውንድ አጥፋ',
    downloadingModelPrefix: 'የAI ሞዴል በመውረድ ላይ...',
    cachedReadyNote: 'የAI ሞዴሉ ለፈጣን እና ያለ ኢንተርኔት አገልግሎት ተቀምጧል።',
    processingPhoto: 'ባግራውንዱ በመጥፋት ላይ ነው...',
    beforeLabel: 'በፊት',
    afterLabel: 'በኋላ',
    bgSectionTitle: 'ባግራውንድ ይቀይሩ',
    transparentBtn: 'ግልጽ PNG',
    solidPresetsLabel: 'የፓስፖርት እና ቀለም ምርጫዎች',
    presetWhite: 'ነጭ (Pure White)',
    presetPassportBlue: 'የፓስፖርት ሰማያዊ',
    presetPassportRed: 'ቀይ (Passport Red)',
    presetDarkSlate: 'ጥቁር ሰሌዳ',
    customColorLabel: 'የፈለጉት ቀለም',
    customImageLabel: 'የራስዎን ባግራውንድ ፎቶ ያስገቡ',
    uploadBgBtn: 'የቢሮ ወይም የተፈጥሮ ፎቶ ይጫኑ',
    replaceBgBtn: 'ባግራውንድ ፎቶ ቀይር',
    clearBgBtn: 'አጥፋ',
    downloadHdBtn: 'HD ምስል አውርድ',
    downloadingHdBtn: 'PNG በማዘጋጀት ላይ...',
    downloadedToast: 'የHD PNG ምስል በተሳካ ሁኔታ ወርዷል!',
    removalCompleteToast: 'ባግራውንዱ ጠፍቷል! ቀለም ይምረጡ ወይም በPNG ያውርዱ።',
    retryBtn: 'እንደገና ሞክር',
    errorOom:
      'የመሣሪያዎ ማህደረ ትውስታ (RAM) አልበቃም። ሌሎች ትሮችን ይዝጉ ወይም አነስተኛ ፎቶ ይሞክሩ።',
    errorNetwork: 'የAI ሞዴሉን ማውረድ አልተቻለም። እባክዎ ኢንተርኔትዎን አረጋግጠው እንደገና ይሞክሩ።',
    errorUnsupported:
      'አሳሽዎ የWebAssembly AI ማስኬጃን አልደገፈም። እባክዎ Chrome ወይም የዘመነ አሳሽ ይጠቀሙ።',
    errorUnknown: 'ባግራውንዱን በማጥፋት ላይ ሳለ ስህተት ተከስቷል። እባክዎ እንደገና ይሞክሩ።',
    readyToCutHint: 'ዋናውን ምስል ለመለየት ከታች "ባግራውንድ አጥፋ" የሚለውን ይንኩ።',
  },
  ar: {
    studioTitle: 'استوديو إزالة وتغيير الخلفية بالذكاء الاصطناعي',
    back: 'رجوع',
    changePhoto: 'صورة جديدة',
    uploadTitle: 'اسحب صورة إلى هنا أو اضغط للاختيار',
    uploadSubtitle: 'يدعم JPG وPNG وWebP. تتم معالجة صورك محلياً بخصوصية تامة.',
    uploadBtn: 'اختيار صورة',
    dataSaverNote:
      'توفير البيانات: يتم تنزيل نموذج الذكاء الاصطناعي الخفيف (~6 ميجابايت) فقط عند الضغط على "إزالة الخلفية" ويُحفظ محلياً للاستخدام دون إنترنت.',
    invalidFileToast: 'يرجى اختيار صورة بصيغة JPG أو PNG أو WebP صالحة.',
    fileTooLargeToast: 'حجم الصورة كبير جداً (الحد الأقصى 25 ميجابايت).',
    removeBgBtn: 'إزالة الخلفية',
    downloadingModelPrefix: 'جارٍ تنزيل نموذج الذكاء الاصطناعي...',
    cachedReadyNote: 'النموذج محفوظ محلياً للاستخدام الفوري دون إنترنت.',
    processingPhoto: 'جارٍ إزالة الخلفية على جهازك...',
    beforeLabel: 'قبل',
    afterLabel: 'بعد',
    bgSectionTitle: 'تغيير الخلفية',
    transparentBtn: 'خلفية شفافة PNG',
    solidPresetsLabel: 'ألوان جاهزة وصور جواز السفر',
    presetWhite: 'أبيض نقي',
    presetPassportBlue: 'أزرق جواز السفر',
    presetPassportRed: 'أحمر جواز السفر',
    presetDarkSlate: 'رمادي داكن',
    customColorLabel: 'لون مخصص',
    customImageLabel: 'خلفية من صورة مخصصة',
    uploadBgBtn: 'رفع صورة خلفية (مكتب / طبيعة)',
    replaceBgBtn: 'تغيير صورة الخلفية',
    clearBgBtn: 'إزالة',
    downloadHdBtn: 'تنزيل الصورة بدقة HD',
    downloadingHdBtn: 'جارٍ تجهيز PNG...',
    downloadedToast: 'تم تنزيل صورة PNG عالية الدقة!',
    removalCompleteToast: 'تمت إزالة الخلفية بنجاح! اختر خلفية أو قم بالتنزيل.',
    retryBtn: 'إعادة المحاولة',
    errorOom:
      'ذاكرة الجهاز غير كافية لهذه الصورة. أغلق علامات التبويب الأخرى أو جرّب صورة أصغر حجماً.',
    errorNetwork: 'تعذر تنزيل نموذج الذكاء الاصطناعي. يرجى التحقق من الاتصال والمحاولة مجدداً.',
    errorUnsupported:
      'تعذر تشغيل معالجة WebAssembly على هذا المتصفح. يرجى تحديث المتصفح أو استخدام Chrome/Safari.',
    errorUnknown: 'حدث خطأ أثناء إزالة الخلفية. يرجى المحاولة مرة أخرى.',
    readyToCutHint: 'اضغط على "إزالة الخلفية" لعزل العنصر بدقة.',
  },
  om: {
    studioTitle: 'Istuudiyoo Duubbee Suuraa AI',
    back: 'Deebi’i',
    changePhoto: 'Suuraa Haaraa',
    uploadTitle: 'Suuraa asitti harkisaa ykn filachuuf tuqaa',
    uploadSubtitle: 'JPG, PNG fi WebP ni deeggara. Suuraan keessan meeshaa keessan irratti qofa hojjetama.',
    uploadBtn: 'Suuraa Filadhu',
    dataSaverNote:
      'Daataa Qusachuu: Moodeelli AI salphaan (~6 MB) yeroo "Duubbee Haqi" cuqaastan qofa bu’a, itti aanee interneetii malee ni hojjeta.',
    invalidFileToast: 'Maaloo suuraa JPG, PNG ykn WebP sirrii ta’e filadhaa.',
    fileTooLargeToast: 'Suuraan baay’ee guddaadha (guddaan 25 MB).',
    removeBgBtn: 'Duubbee Haqi',
    downloadingModelPrefix: 'Moodeela AI Buusaa Jira...',
    cachedReadyNote: 'Moodeelli AI itti fayyadama interneetii maleetiif kuufameera.',
    processingPhoto: 'Meeshaa keessan irratti duubbee haqaa jira...',
    beforeLabel: 'Dura',
    afterLabel: 'Booda',
    bgSectionTitle: 'Duubbee Jijjiiri',
    transparentBtn: 'PNG Qulqulluu',
    solidPresetsLabel: 'Halluu Paaspoortii fi Cimaa',
    presetWhite: 'Adii Qulqulluu',
    presetPassportBlue: 'Cuquliisa Paaspoortii',
    presetPassportRed: 'Diimaa Paaspoortii',
    presetDarkSlate: 'Gurraacha Daalachaa',
    customColorLabel: 'Halluu Filannoo',
    customImageLabel: 'Suuraa Duubbee Dhuunfaa',
    uploadBgBtn: 'Suuraa Bakkichaa / Biiroo Olkaa’i',
    replaceBgBtn: 'Suuraa Duubbee Jijjiiri',
    clearBgBtn: 'Haqi',
    downloadHdBtn: 'Suuraa HD Buufadhu',
    downloadingHdBtn: 'PNG Qopheessaa Jira...',
    downloadedToast: 'Suuraan PNG HD buufameera!',
    removalCompleteToast: 'Duubbeen haqameera! Halluu filadhaa ykn PNG qulqulluu buufadhaa.',
    retryBtn: 'Irra Deebi’ii Yaali',
    errorOom:
      'Kuusaan RAM meeshaa keessanii suuraa kanaaf hin geenye. Fuulota biroo cufaa ykn suuraa xiqqaa yaalaa.',
    errorNetwork: 'Moodeela AI buusuun hin danda’amne. Interneetii keessan mirkaneessaa irra deebi’aa yaalaa.',
    errorUnsupported:
      'Biraawuzerri kun WebAssembly AI hin deeggaru. Maaloo Chrome ykn biraawuzera haaromfame fayyadamaa.',
    errorUnknown: 'Yeroo duubbee haqamu dogoggorri uumameera. Maaloo irra deebi’aa yaalaa.',
    readyToCutHint: 'Qaama ijoo addaan baasuuf gadii "Duubbee Haqi" cuqaasaa.',
  },
  ti: {
    studioTitle: 'ስቱድዮ ድሕረ-ባይታ AI',
    back: 'ተመለስ',
    changePhoto: 'ሓድሽ ስእሊ',
    uploadTitle: 'ስእሊ ኣብዚ ጎትቱ ወይ ንምምራጽ ጠውቑ',
    uploadSubtitle: 'JPG፡ PNGን WebPን ይድግፍ። ስእልኹም ኣብ መሳርሒኹም ጥራይ ይስራሕ።',
    uploadBtn: 'ስእሊ ምረጽ',
    dataSaverNote:
      'ቁጠባ ዳታ፦ እቲ ቀሊል AI ሞዴል (~6 MB) "ድሕረ-ባይታ ኣጥፍእ" ምስ ጠወቕኩም ጥራይ ይወርድ እሞ ብድሕሪኡ ብዘይ ኢንተርነት ይዓዪ።',
    invalidFileToast: 'በጃኹም ቅኑዕ JPG፡ PNG ወይ WebP ስእሊ ምረጹ።',
    fileTooLargeToast: 'ዓቐን ስእሊ ካብ 25 MB ንላዕሊ እዩ።',
    removeBgBtn: 'ድሕረ-ባይታ ኣጥፍእ',
    downloadingModelPrefix: 'AI ሞዴል የውርድ ኣሎ...',
    cachedReadyNote: 'AI ሞዴል ብዘይ ኢንተርነት ንቕልጡፍ ኣገልግሎት ተዓቂቡ ኣሎ።',
    processingPhoto: 'ኣብ መሳርሒኹም ድሕረ-ባይታ የጥፍእ ኣሎ...',
    beforeLabel: 'ቅድሚ',
    afterLabel: 'ድሕሪ',
    bgSectionTitle: 'ድሕረ-ባይታ ቀይር',
    transparentBtn: 'ግልጺ PNG',
    solidPresetsLabel: 'ሕብርታት ፓስፖርትን ድልዱል ሕብርታትን',
    presetWhite: 'ጻዕዳ (Pure White)',
    presetPassportBlue: 'ሰማያዊ ፓስፖርት',
    presetPassportRed: 'ቀይሕ ፓስፖርት',
    presetDarkSlate: 'ጸሊም ግራጫ',
    customColorLabel: 'ናይ ባዕልኻ ሕብሪ',
    customImageLabel: 'ናይ ባዕልኻ ድሕረ-ባይታ ስእሊ',
    uploadBgBtn: 'ስእሊ ተፈጥሮ ወይ ቤት-ጽሕፈት ጽዓን',
    replaceBgBtn: 'ድሕረ-ባይታ ስእሊ ቀይር',
    clearBgBtn: 'ኣጥፍእ',
    downloadHdBtn: 'HD ስእሊ ኣውርድ',
    downloadingHdBtn: 'PNG የዳሉ ኣሎ...',
    downloadedToast: 'HD PNG ስእሊ ብዓወት ወሪዱ ኣሎ!',
    removalCompleteToast: 'ድሕረ-ባይታ ጠፊኡ! ሕብሪ ምረጹ ወይ ግልጺ PNG ኣውርዱ።',
    retryBtn: 'ከም ብሓድሽ ፈትን',
    errorOom:
      'መዘከሪ (RAM) መሳርሒኹም ንዚ ስእሊ ኣይኣከለን። ካልኦት ታባት ዕጸዉ ወይ ንእሽቶ ስእሊ ፈትኑ።',
    errorNetwork: 'AI ሞዴል ምውራድ ኣይተኻእለን። ኢንተርነትኩም ኣረጋጊጽኩም ከም ብሓድሽ ፈትኑ።',
    errorUnsupported:
      'እዚ መርበብ መተሓላለፊ WebAssembly AI ኣይድግፍን። በጃኹም ዝተሓደሰ Chrome ወይ Safari ተጠቐሙ።',
    errorUnknown: 'ድሕረ-ባይታ እንተጠፍእ ጸገም ተፈጢሩ። በጃኹም ከም ብሓድሽ ፈትኑ።',
    readyToCutHint: 'ነቲ ቀንዲ ስእሊ ንምፍላይ ኣብ ታሕቲ "ድሕረ-ባይታ ኣጥፍእ" ጠውቑ።',
  },
};

interface BackgroundRemoverModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: AppLanguage;
  onToast: (message: string, variant?: 'info' | 'success' | 'warning' | 'error') => void;
}

export const BackgroundRemoverModal: React.FC<BackgroundRemoverModalProps> = ({
  isOpen,
  onClose,
  lang,
  onToast,
}) => {
  const s = STUDIO_COPY[lang];
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bgFileInputRef = useRef<HTMLInputElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);

  const [sourceCanvas, setSourceCanvas] = useState<HTMLCanvasElement | null>(null);
  const [sourceName, setSourceName] = useState<string>('');
  const [result, setResult] = useState<BgRemovalResult | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [isWorking, setIsWorking] = useState(false);
  const [progress, setProgress] = useState<BgRemoverProgress | null>(null);
  const [errorCode, setErrorCode] = useState<BgRemoverErrorCode | null>(null);
  const [wasCachedBefore, setWasCachedBefore] = useState<boolean>(() => {
    try {
      return isBgRemoverModelReady() || localStorage.getItem(MODEL_CACHE_FLAG_KEY) === '1';
    } catch {
      return isBgRemoverModelReady();
    }
  });

  const [viewMode, setViewMode] = useState<PreviewViewMode>('after');
  const [bgMode, setBgMode] = useState<BackgroundMode>('transparent');
  const [solidColor, setSolidColor] = useState<string>('#FFFFFF');
  const [customBgImage, setCustomBgImage] = useState<HTMLImageElement | null>(null);
  const [customBgName, setCustomBgName] = useState<string>('');
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isWorking) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isWorking, onClose]);

  const validateImageFile = useCallback(
    (file: File): boolean => {
      const validMime = ['image/jpeg', 'image/png', 'image/webp'].includes(file.type);
      const validExt = /\.(jpe?g|png|webp)$/i.test(file.name);
      if (!validMime && !validExt) {
        onToast(s.invalidFileToast, 'warning');
        return false;
      }
      if (file.size > 25 * 1024 * 1024) {
        onToast(s.fileTooLargeToast, 'warning');
        return false;
      }
      return true;
    },
    [onToast, s.fileTooLargeToast, s.invalidFileToast]
  );

  const handleSelectPhotoFile = useCallback(
    async (file: File) => {
      if (!validateImageFile(file)) return;
      try {
        const img = await loadImageElementFromFile(file);
        const canvas = drawFileToCanvas(img);
        setSourceCanvas(canvas);
        setSourceName(file.name);
        setResult(null);
        setErrorCode(null);
        setProgress(null);
        setViewMode('after');
      } catch {
        onToast(s.invalidFileToast, 'error');
      }
    },
    [onToast, s.invalidFileToast, validateImageFile]
  );

  const handleSelectCustomBgFile = useCallback(
    async (file: File) => {
      if (!validateImageFile(file)) return;
      try {
        const img = await loadImageElementFromFile(file);
        setCustomBgImage(img);
        setCustomBgName(file.name);
        setBgMode('image');
        setViewMode('after');
      } catch {
        onToast(s.invalidFileToast, 'error');
      }
    },
    [onToast, s.invalidFileToast, validateImageFile]
  );

  const handleRunRemoval = async () => {
    if (!sourceCanvas || isWorking) return;
    setIsWorking(true);
    setErrorCode(null);
    setProgress({
      stage: wasCachedBefore ? 'processing' : 'downloading',
      percent: wasCachedBefore ? 100 : 4,
      cached: wasCachedBefore,
    });

    try {
      const removalResult = await removeBackgroundClientSide(sourceCanvas, (nextProg) => {
        setProgress(nextProg);
      });
      setResult(removalResult);
      setViewMode('after');
      setWasCachedBefore(true);
      try {
        localStorage.setItem(MODEL_CACHE_FLAG_KEY, '1');
      } catch {
        // Ignore storage quota errors
      }
      onToast(s.removalCompleteToast, 'success');
    } catch (err) {
      setErrorCode(classifyBgRemoverError(err));
    } finally {
      setIsWorking(false);
    }
  };

  const renderCompositeToCanvas = useCallback(
    (targetCanvas: HTMLCanvasElement) => {
      if (!sourceCanvas) return;
      const activeCutout = result?.cutoutCanvas;
      const w = result?.width || sourceCanvas.width;
      const h = result?.height || sourceCanvas.height;

      targetCanvas.width = w;
      targetCanvas.height = h;
      const ctx = targetCanvas.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, w, h);

      if (!activeCutout || viewMode === 'before') {
        ctx.drawImage(result?.originalCanvas || sourceCanvas, 0, 0, w, h);
        return;
      }

      if (bgMode === 'solid') {
        ctx.fillStyle = solidColor;
        ctx.fillRect(0, 0, w, h);
      } else if (bgMode === 'image' && customBgImage) {
        // Draw custom scenery/office background with object-cover scaling
        const bgW = customBgImage.naturalWidth || customBgImage.width || w;
        const bgH = customBgImage.naturalHeight || customBgImage.height || h;
        const scale = Math.max(w / bgW, h / bgH);
        const drawW = bgW * scale;
        const drawH = bgH * scale;
        const offsetX = (w - drawW) / 2;
        const offsetY = (h - drawH) / 2;
        ctx.drawImage(customBgImage, offsetX, offsetY, drawW, drawH);
      }

      ctx.drawImage(activeCutout, 0, 0, w, h);
    },
    [bgMode, customBgImage, result, solidColor, sourceCanvas, viewMode]
  );

  useEffect(() => {
    if (!isOpen || !previewCanvasRef.current) return;
    renderCompositeToCanvas(previewCanvasRef.current);
  }, [isOpen, renderCompositeToCanvas]);

  const executePngDownload = useCallback(() => {
    if (!result) return;
    setIsDownloading(true);
    try {
      const exportCanvas = document.createElement('canvas');
      exportCanvas.width = result.width;
      exportCanvas.height = result.height;
      const ctx = exportCanvas.getContext('2d');
      if (!ctx) {
        onToast(s.errorUnknown, 'error');
        setIsDownloading(false);
        return;
      }

      if (bgMode === 'solid') {
        ctx.fillStyle = solidColor;
        ctx.fillRect(0, 0, result.width, result.height);
      } else if (bgMode === 'image' && customBgImage) {
        const bgW = customBgImage.naturalWidth || customBgImage.width || result.width;
        const bgH = customBgImage.naturalHeight || customBgImage.height || result.height;
        const scale = Math.max(result.width / bgW, result.height / bgH);
        const drawW = bgW * scale;
        const drawH = bgH * scale;
        ctx.drawImage(
          customBgImage,
          (result.width - drawW) / 2,
          (result.height - drawH) / 2,
          drawW,
          drawH
        );
      }
      ctx.drawImage(result.cutoutCanvas, 0, 0, result.width, result.height);

      const base = (sourceName || 'photo')
        .replace(/\.[^.]+$/, '')
        .toLowerCase()
        .replace(/[^a-z0-9-_]+/g, '-')
        .replace(/^-|-$/g, '') || 'gerd-hub-photo';
      const filename = `${base}-gerd-studio.png`;

      const triggerAnchor = (href: string, revokeAfter: boolean) => {
        const link = document.createElement('a');
        link.href = href;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        if (revokeAfter) {
          window.setTimeout(() => URL.revokeObjectURL(href), 4000);
        }
        onToast(s.downloadedToast, 'success');
        setIsDownloading(false);
      };

      if (typeof exportCanvas.toBlob === 'function') {
        exportCanvas.toBlob(
          (blob) => {
            if (blob) {
              triggerAnchor(URL.createObjectURL(blob), true);
            } else {
              triggerAnchor(exportCanvas.toDataURL('image/png'), false);
            }
          },
          'image/png',
          1.0
        );
      } else {
        triggerAnchor(exportCanvas.toDataURL('image/png'), false);
      }
    } catch {
      onToast(s.errorUnknown, 'error');
      setIsDownloading(false);
    }
  }, [bgMode, customBgImage, onToast, result, s.downloadedToast, s.errorUnknown, solidColor, sourceName]);

  const handleDownloadClick = () => {
    if (!result || isDownloading) return;
    if (typeof window.triggerInterstitialAd === 'function') {
      window.triggerInterstitialAd(() => {
        executePngDownload();
      });
    } else {
      executePngDownload();
    }
  };

  const handleResetPhoto = () => {
    if (isWorking) return;
    setSourceCanvas(null);
    setSourceName('');
    setResult(null);
    setErrorCode(null);
    setProgress(null);
    setBgMode('transparent');
    setViewMode('after');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  if (!isOpen) return null;

  const errorText =
    errorCode === 'oom'
      ? s.errorOom
      : errorCode === 'network'
        ? s.errorNetwork
        : errorCode === 'unsupported'
          ? s.errorUnsupported
          : s.errorUnknown;

  const showCheckerboard = Boolean(result) && viewMode === 'after' && bgMode === 'transparent';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={s.studioTitle}
      className="fixed inset-0 z-[80] flex flex-col bg-[#F6F7F9] dark:bg-[#0B0F19] text-slate-900 dark:text-slate-100 pt-safe pb-safe"
    >
      {/* Studio Top Bar */}
      <header className="h-14 sm:h-16 px-3 sm:px-6 bg-white/90 dark:bg-[#121826]/90 backdrop-blur-xl border-b border-slate-200/80 dark:border-white/10 flex items-center justify-between gap-3 shrink-0">
        <button
          type="button"
          onClick={onClose}
          disabled={isWorking}
          className="min-h-[44px] px-2.5 flex items-center gap-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/[0.06] text-sm font-medium active:scale-95 transition-all duration-150 cursor-pointer disabled:opacity-50 whitespace-nowrap"
        >
          <ArrowLeft className="w-5 h-5 rtl:rotate-180 shrink-0" />
          <span>{s.back}</span>
        </button>

        <h1 className="font-display font-bold text-sm sm:text-base text-slate-900 dark:text-slate-50 truncate flex items-center gap-2">
          <Scissors className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span className="truncate">{s.studioTitle}</span>
        </h1>

        {sourceCanvas ? (
          <button
            type="button"
            onClick={handleResetPhoto}
            disabled={isWorking}
            className="min-h-[44px] px-3 rounded-xl border border-slate-200/85 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/[0.06] text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5 shrink-0" />
            <span>{s.changePhoto}</span>
          </button>
        ) : (
          <div className="w-16 shrink-0" aria-hidden="true" />
        )}
      </header>

      {/* Main Scrollable Studio Body */}
      <div className="flex-1 overflow-y-auto px-3 sm:px-6 py-5 sm:py-6">
        <div className="max-w-5xl mx-auto">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleSelectPhotoFile(file);
            }}
          />
          <input
            ref={bgFileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleSelectCustomBgFile(file);
            }}
          />

          {!sourceCanvas ? (
            <div className="max-w-2xl mx-auto space-y-4">
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) void handleSelectPhotoFile(file);
                }}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className={`rounded-[24px] border-2 border-dashed p-8 sm:p-12 text-center cursor-pointer transition-all duration-150 ${
                  isDragging
                    ? 'border-emerald-500 bg-emerald-500/10'
                    : 'border-slate-300 dark:border-white/15 bg-white dark:bg-[#121826] hover:border-emerald-500/60'
                }`}
              >
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-emerald-500/12 border border-emerald-500/25 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                  <Upload className="w-7 h-7" />
                </div>
                <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-50 mb-2 [text-wrap:balance]">
                  {s.uploadTitle}
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-6 leading-relaxed">
                  {s.uploadSubtitle}
                </p>
                <span className="inline-flex min-h-[48px] px-6 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold items-center justify-center gap-2 shadow-sm">
                  <ImageIcon className="w-4 h-4 shrink-0" />
                  <span>{s.uploadBtn}</span>
                </span>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 text-center leading-relaxed px-2">
                {wasCachedBefore ? s.cachedReadyNote : s.dataSaverNote}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left: Interactive Canvas Preview */}
              <div className="lg:col-span-7 rounded-[22px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-4 sm:p-5 space-y-4 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    {sourceCanvas.width} × {sourceCanvas.height} px
                    {result ? ` · ${(result.processingMs / 1000).toFixed(1)}s` : ''}
                  </div>

                  {result && (
                    <div
                      role="group"
                      aria-label="Preview toggle"
                      className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/10"
                    >
                      <button
                        type="button"
                        onClick={() => setViewMode('before')}
                        className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          viewMode === 'before'
                            ? 'bg-white dark:bg-[#1C2438] text-slate-900 dark:text-white shadow-sm'
                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {s.beforeLabel}
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode('after')}
                        className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
                          viewMode === 'after'
                            ? 'bg-emerald-600 text-white shadow-sm'
                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        <Eye className="w-3.5 h-3.5 shrink-0" />
                        <span>{s.afterLabel}</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Canvas Frame */}
                <div
                  className="relative rounded-2xl overflow-hidden border border-slate-200/80 dark:border-white/10 flex items-center justify-center min-h-[260px] sm:min-h-[340px] bg-slate-100 dark:bg-[#0B0F19]"
                  style={
                    showCheckerboard
                      ? {
                          backgroundImage:
                            'linear-gradient(45deg, rgba(148,163,184,0.22) 25%, transparent 25%), linear-gradient(-45deg, rgba(148,163,184,0.22) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(148,163,184,0.22) 75%), linear-gradient(-45deg, transparent 75%, rgba(148,163,184,0.22) 75%)',
                          backgroundSize: '20px 20px',
                          backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
                        }
                      : undefined
                  }
                >
                  <canvas
                    ref={previewCanvasRef}
                    className="max-w-full max-h-[52vh] sm:max-h-[60vh] w-auto h-auto object-contain block"
                  />

                  {isWorking && progress && (
                    <div className="absolute inset-0 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-5">
                      <div className="w-full max-w-sm rounded-2xl bg-[#121826] border border-white/15 p-5 space-y-3 text-white shadow-xl">
                        <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-semibold">
                          <span className="flex items-center gap-2 min-w-0">
                            <Loader2 className="w-4 h-4 animate-spin text-emerald-400 shrink-0" />
                            <span className="truncate">
                              {progress.stage === 'downloading'
                                ? `${s.downloadingModelPrefix} ${progress.percent}%`
                                : s.processingPhoto}
                            </span>
                          </span>
                          <span className="font-mono text-emerald-400 tabular-nums shrink-0">
                            {progress.percent}%
                          </span>
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-emerald-500 transition-all duration-200"
                            style={{ width: `${Math.max(4, progress.percent)}%` }}
                          />
                        </div>
                        <p className="text-[11px] text-slate-300 leading-relaxed">
                          {s.cachedReadyNote}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Right: Studio Controls */}
              <div className="lg:col-span-5 space-y-4">
                {errorCode && (
                  <div
                    role="alert"
                    className="rounded-2xl bg-rose-500/10 border border-rose-500/35 p-4 space-y-3"
                  >
                    <div className="flex items-start gap-2.5 text-rose-700 dark:text-rose-300 text-xs sm:text-sm leading-relaxed">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{errorText}</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleRunRemoval}
                      disabled={isWorking}
                      className="min-h-[44px] px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                    >
                      {s.retryBtn}
                    </button>
                  </div>
                )}

                {!result ? (
                  <div className="rounded-[22px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 space-y-4 shadow-sm">
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {s.readyToCutHint}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {wasCachedBefore ? s.cachedReadyNote : s.dataSaverNote}
                    </p>
                    <button
                      type="button"
                      onClick={handleRunRemoval}
                      disabled={isWorking}
                      className="w-full min-h-[48px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition-all cursor-pointer"
                    >
                      {isWorking ? (
                        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                      ) : (
                        <Scissors className="w-4 h-4 shrink-0" />
                      )}
                      <span>
                        {isWorking && progress
                          ? progress.stage === 'downloading'
                            ? `${s.downloadingModelPrefix} ${progress.percent}%`
                            : s.processingPhoto
                          : s.removeBgBtn}
                      </span>
                    </button>
                  </div>
                ) : (
                  <div className="rounded-[22px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 space-y-5 shadow-sm">
                    <div className="space-y-3">
                      <h2 className="font-display font-bold text-base text-slate-900 dark:text-slate-50 flex items-center gap-2">
                        <Layers className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span>{s.bgSectionTitle}</span>
                      </h2>

                      {/* Transparent PNG Option */}
                      <button
                        type="button"
                        onClick={() => {
                          setBgMode('transparent');
                          setViewMode('after');
                        }}
                        className={`w-full min-h-[44px] px-3.5 rounded-xl border flex items-center justify-between gap-3 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                          bgMode === 'transparent'
                            ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                            : 'border-slate-200/85 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/[0.04] text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <span
                            className="w-6 h-6 rounded-md border border-slate-300 dark:border-white/20 shrink-0"
                            style={{
                              backgroundImage:
                                'linear-gradient(45deg, rgba(148,163,184,0.45) 25%, transparent 25%), linear-gradient(-45deg, rgba(148,163,184,0.45) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(148,163,184,0.45) 75%), linear-gradient(-45deg, transparent 75%, rgba(148,163,184,0.45) 75%)',
                              backgroundSize: '10px 10px',
                              backgroundPosition: '0 0, 0 5px, 5px -5px, -5px 0px',
                            }}
                          />
                          <span>{s.transparentBtn}</span>
                        </span>
                        {bgMode === 'transparent' && <Check className="w-4 h-4 shrink-0" />}
                      </button>
                    </div>

                    {/* Passport & Solid Color Presets + Custom Color Picker */}
                    <div className="space-y-2.5 pt-2 border-t border-slate-200/80 dark:border-white/10">
                      <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {s.solidPresetsLabel}
                      </span>

                      <div className="grid grid-cols-2 gap-2">
                        {SOLID_PRESETS.map((preset) => {
                          const active =
                            bgMode === 'solid' &&
                            solidColor.toUpperCase() === preset.color.toUpperCase();
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => {
                                setSolidColor(preset.color);
                                setBgMode('solid');
                                setViewMode('after');
                              }}
                              className={`min-h-[44px] px-3 rounded-xl border flex items-center gap-2.5 text-xs font-semibold transition-all cursor-pointer ${
                                active
                                  ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                                  : 'border-slate-200/85 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/[0.04] text-slate-700 dark:text-slate-200'
                              }`}
                            >
                              <span
                                className="w-5 h-5 rounded-md border border-slate-300 dark:border-white/25 shrink-0"
                                style={{ backgroundColor: preset.color }}
                              />
                              <span className="truncate">{s[preset.labelKey]}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Custom Color Picker Row */}
                      <label className="min-h-[44px] px-3.5 rounded-xl border border-slate-200/85 dark:border-white/10 bg-slate-50/70 dark:bg-[#0B0F19]/60 flex items-center justify-between gap-3 cursor-pointer">
                        <span className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200">
                          <Palette className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          <span>{s.customColorLabel}</span>
                        </span>
                        <span className="flex items-center gap-2">
                          <span className="font-mono text-xs text-slate-500 dark:text-slate-400 uppercase tabular-nums">
                            {solidColor}
                          </span>
                          <input
                            type="color"
                            value={solidColor}
                            onChange={(e) => {
                              setSolidColor(e.target.value);
                              setBgMode('solid');
                              setViewMode('after');
                            }}
                            aria-label={s.customColorLabel}
                            className="w-8 h-8 rounded-lg border-0 bg-transparent cursor-pointer p-0"
                          />
                        </span>
                      </label>
                    </div>

                    {/* Custom Background Photo Upload */}
                    <div className="space-y-2.5 pt-2 border-t border-slate-200/80 dark:border-white/10">
                      <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {s.customImageLabel}
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => bgFileInputRef.current?.click()}
                          className={`flex-1 min-h-[44px] px-3.5 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                            bgMode === 'image' && customBgImage
                              ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                              : 'border-slate-200/85 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/[0.04] text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          <Upload className="w-4 h-4 shrink-0" />
                          <span className="truncate">
                            {customBgImage ? customBgName || s.replaceBgBtn : s.uploadBgBtn}
                          </span>
                        </button>

                        {customBgImage && (
                          <button
                            type="button"
                            onClick={() => {
                              setCustomBgImage(null);
                              setCustomBgName('');
                              if (bgMode === 'image') {
                                setBgMode('transparent');
                              }
                              if (bgFileInputRef.current) {
                                bgFileInputRef.current.value = '';
                              }
                            }}
                            aria-label={s.clearBgBtn}
                            className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-200/85 dark:border-white/10 hover:bg-rose-500/10 text-slate-500 hover:text-rose-500 flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Prominent Monetized HD Download CTA */}
                    <div className="pt-2 border-t border-slate-200/80 dark:border-white/10">
                      <button
                        type="button"
                        onClick={handleDownloadClick}
                        disabled={isDownloading}
                        className="w-full min-h-[48px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-sm shadow-emerald-950/20 active:scale-[0.98] transition-all cursor-pointer"
                      >
                        {isDownloading ? (
                          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                        ) : (
                          <Download className="w-4 h-4 shrink-0" />
                        )}
                        <span>{isDownloading ? s.downloadingHdBtn : s.downloadHdBtn}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
