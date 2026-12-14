import type { AppItem, AppLanguage, BookItem, FaqEntry, NewsItem, SeoPayload } from '../types.ts';
import { getLocalizedField } from './localize.ts';

export const SEO_SUPPORTED_LANGUAGES = ['en', 'am', 'ar', 'om', 'ti'] as const;

export const TARGETED_HREFLANG_CODES = [
  'x-default',
  'en',
  'am-ET',
  'am',
  'om-ET',
  'om',
  'ti-ET',
  'ti',
  'ar',
] as const;

export const GLOCAL_CORE_KEYWORDS =
  'Free Verified Android APKs, Educational PDF Library, AI Background Remover, Online Tech Guides, Ethiopian Apps, Telebirr & CBE Guides, Amharic PDF Books, Free Software Ethiopia, ነጻ የአንድሮይድ አፖች, የትምህርት PDF መጽሐፍት, የቴክኖሎጂ መመሪያዎች, تطبيقات أندرويد مجانية, كتب PDF تعليمية, أدوات الذكاء الاصطناعي, Appiiwwan Android bilisaa, kitaabota PDF barnootaa, meeshaalee AI, ናጻ ናይ ኣንድሮይድ ኣፕሊኬሽናት, ናይ ትምህርቲ PDF መጻሕፍቲ, ናይ ቴክኖሎጂ መምርሒታት';

export const MULTILINGUAL_CORE_KEYWORDS = GLOCAL_CORE_KEYWORDS;

export const DEFAULT_SEO_TITLE =
  'Gerd Hub - Free Verified Android APKs, AI Photo Tools, PDF Books & Tech Guides';
export const DEFAULT_SEO_DESCRIPTION =
  'Download safe, SHA-256 verified official Android APKs (Telegram, CapCut, VLC), read free educational PDF books, remove photo backgrounds with AI, and explore step-by-step mobile tech guides.';
export const DEFAULT_SEO_KEYWORDS =
  `verified Android APKs, download safe APK, SHA-256 checksum, free educational PDF books, AI background remover, remove photo background free, Telegram APK, CapCut APK, VLC Android, tech tutorials, Ethiopian tech guides, digital library, Gerd Hub, Free Verified Android APKs, AI Photo Tools, PDF Books & Tech Guides, ${GLOCAL_CORE_KEYWORDS}`;

export const DEFAULT_SEO_TITLE_AR =
  'Gerd Hub - تطبيقات أندرويد مجانية وموثوقة، كتب PDF تعليمية، أدوات الذكاء الاصطناعي وأدلة تقنية';
export const DEFAULT_SEO_DESCRIPTION_AR =
  'منصة Gerd Hub: نزّل تطبيقات أندرويد مجانية وموثوقة، وكتيبات PDF تعليمية، وأدوات الذكاء الاصطناعي مع إزالة خلفيات الصور، وشروحات التقنية والخدمات الرقمية باللغات العربية والإنجليزية والأمهرية والأورومو والتغرينية.';
export const DEFAULT_SEO_KEYWORDS_AR =
  `Gerd Hub, تطبيقات أندرويد مجانية, ملفات APK موثوقة, كتب PDF تعليمية, إزالة خلفية الصور بالذكاء الاصطناعي, أدوات الذكاء الاصطناعي, أدلة تقنية, مكتبة رقمية, تطبيقات إثيوبيا, شروحات تيليبير, ${GLOCAL_CORE_KEYWORDS}`;


export interface RatingSummary {
  average: number;
  count: number;
  userRating: number | null;
}

export type RelatedResource =
  | { kind: 'news'; item: NewsItem; slug: string; category: string }
  | { kind: 'app'; item: AppItem; slug: string; category: string }
  | { kind: 'book'; item: BookItem; slug: string; category: string };

const STOPWORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'from',
  'that',
  'this',
  'into',
  'over',
  'your',
  'how',
  'why',
  'best',
  'new',
  'notes',
  'free',
  'using',
  'about',
  'guide',
  'modern',
  'field',
  'based',
  'zero',
  'real',
  'time',
  'pure',
]);

export function slugify(text: string, fallback = 'item'): string {
  const ascii = (text || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-')
    .slice(0, 76)
    .replace(/-+$/g, '');

  if (ascii.length >= 2) {
    return ascii;
  }

  const fb = (fallback || 'item')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return fb || 'item';
}

export function getNewsSlug(item: Pick<NewsItem, 'id' | 'title' | 'slug'>): string {
  if (item.slug && item.slug.trim()) {
    return slugify(item.slug, item.id);
  }
  return slugify(item.title, item.id);
}

export function getAppSlug(item: Pick<AppItem, 'id' | 'title' | 'slug'>): string {
  if (item.slug && item.slug.trim()) {
    return slugify(item.slug, item.id);
  }
  return slugify(item.title, item.id);
}

export function getBookSlug(item: Pick<BookItem, 'id' | 'title' | 'slug'>): string {
  if (item.slug && item.slug.trim()) {
    return slugify(item.slug, item.id);
  }
  return slugify(item.title, item.id);
}

export function getPostPath(item: Pick<NewsItem, 'id' | 'title' | 'slug'>): string {
  return `/post/${getNewsSlug(item)}`;
}

export function getAppPath(item: Pick<AppItem, 'id' | 'title' | 'slug'>): string {
  return `/app/${getAppSlug(item)}`;
}

export function getBookPath(item: Pick<BookItem, 'id' | 'title' | 'slug'>): string {
  return `/book/${getBookSlug(item)}`;
}

export function findNewsBySlugOrId(list: NewsItem[], slugOrId: string): NewsItem | null {
  if (!Array.isArray(list) || !slugOrId) return null;
  const target = decodeURIComponent(String(slugOrId)).trim().toLowerCase();
  if (!target) return null;
  return (
    list.find((n) => n && String(n.id ?? '').toLowerCase() === target) ||
    list.find((n) => n && getNewsSlug(n) === target) ||
    list.find((n) => n && getNewsSlug(n) === slugify(target)) ||
    null
  );
}

export function findAppBySlugOrId(list: AppItem[], slugOrId: string): AppItem | null {
  if (!Array.isArray(list) || !slugOrId) return null;
  const target = decodeURIComponent(String(slugOrId)).trim().toLowerCase();
  if (!target) return null;
  return (
    list.find((a) => a && String(a.id ?? '').toLowerCase() === target) ||
    list.find((a) => a && getAppSlug(a) === target) ||
    list.find((a) => a && getAppSlug(a) === slugify(target)) ||
    null
  );
}

export function findBookBySlugOrId(list: BookItem[], slugOrId: string): BookItem | null {
  if (!Array.isArray(list) || !slugOrId) return null;
  const target = decodeURIComponent(String(slugOrId)).trim().toLowerCase();
  if (!target) return null;
  return (
    list.find((b) => b && String(b.id ?? '').toLowerCase() === target) ||
    list.find((b) => b && getBookSlug(b) === target) ||
    list.find((b) => b && getBookSlug(b) === slugify(target)) ||
    null
  );
}

export function tagToSlug(tag: string): string {
  return slugify(String(tag ?? ''), 'tag');
}

function titleCaseTag(word: string): string {
  const trimmed = String(word ?? '').trim();
  if (!trimmed) return '';
  if (/^[A-Z0-9.+-]{2,6}$/.test(trimmed)) return trimmed;
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

export function extractItemTags(
  title: string,
  primaryCategory: string,
  description: string,
  explicitTags?: string[]
): string[] {
  const safeTitle = String(title ?? '');
  const safeCategory = String(primaryCategory ?? '');
  const safeDesc = String(description ?? '');
  const seenSlugs = new Set<string>();
  const tags: string[] = [];

  const pushTag = (raw: string) => {
    const cleaned = String(raw ?? '').trim().replace(/\s+/g, ' ');
    if (!cleaned || cleaned.length < 2) return;
    const key = tagToSlug(cleaned);
    if (!key || seenSlugs.has(key)) return;
    seenSlugs.add(key);
    tags.push(cleaned);
  };

  if (Array.isArray(explicitTags)) {
    for (const tag of explicitTags) {
      pushTag(tag);
    }
  }

  if (safeCategory) {
    pushTag(safeCategory);
  }

  const combined = `${safeTitle} ${safeDesc}`.toLowerCase();
  const domainKeywords: Array<[RegExp, string]> = [
    [/\bai\b|machine learning|llm|gemini/, 'AI Tools'],
    [/android|kotlin|webview/, 'Android'],
    [/offline/, 'Offline First'],
    [/pwa|service worker/, 'PWA'],
    [/security|zero[- ]trust|vault|keystore|drm|privacy/, 'Security'],
    [/pdf|ebook|handbook|manual/, 'Educational PDF'],
    [/edge|sync|telemetry|architecture/, 'Engineering'],
    [/mobile/, 'Mobile'],
    [/markdown|notes|productivity/, 'Productivity'],
    [/mesh|network|wi-fi/, 'Networking'],
    [/camera|raw|photography/, 'Photography'],
  ];

  for (const [pattern, label] of domainKeywords) {
    if (tags.length >= 6) break;
    if (pattern.test(combined)) {
      pushTag(label);
    }
  }

  if (tags.length < 4) {
    const words = safeTitle
      .replace(/[^a-zA-Z0-9\s-]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 4 && !STOPWORDS.has(w.toLowerCase()));
    for (const word of words) {
      if (tags.length >= 5) break;
      pushTag(titleCaseTag(word));
    }
  }

  return tags.slice(0, 6);
}

export function getNewsTags(item: NewsItem): string[] {
  if (!item) return [];
  return extractItemTags(item.title, item.category, item.excerpt, item.tags);
}

export function getAppTags(item: AppItem): string[] {
  if (!item) return [];
  return extractItemTags(item.title, item.category, item.description, item.tags);
}

export function getBookTags(item: BookItem): string[] {
  if (!item) return [];
  return extractItemTags(
    item.title,
    item.category || 'Educational PDF',
    item.description,
    item.tags
  );
}

export function itemMatchesTag(tags: string[], targetTagOrSlug: string): boolean {
  if (!targetTagOrSlug) return false;
  const targetSlug = tagToSlug(targetTagOrSlug);
  const targetLower = String(targetTagOrSlug ?? '').trim().toLowerCase();
  const safeTags = Array.isArray(tags) ? tags : [];
  return safeTags.some(
    (t) => tagToSlug(String(t ?? '')) === targetSlug || String(t ?? '').trim().toLowerCase() === targetLower
  );
}

export function getDefaultRating(kind: 'app' | 'book' | 'news', id: string): RatingSummary {
  let hash = 0;
  const seed = `${kind}:${id}`;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 10000;
  }
  const average = Number((4.5 + (hash % 5) * 0.1).toFixed(1));
  const count = 18 + (hash % 47);
  return { average, count, userRating: null };
}

export function findRelatedResources(
  currentKind: 'news' | 'app' | 'book',
  currentId: string,
  catalog: { news: NewsItem[]; apps: AppItem[]; books: BookItem[] },
  count = 4
): RelatedResource[] {
  let currentCategory = '';
  let currentTags: string[] = [];

  if (currentKind === 'news') {
    const item = catalog.news.find((n) => n.id === currentId);
    if (item) {
      currentCategory = item.category || '';
      currentTags = getNewsTags(item);
    }
  } else if (currentKind === 'app') {
    const item = catalog.apps.find((a) => a.id === currentId);
    if (item) {
      currentCategory = item.category || '';
      currentTags = getAppTags(item);
    }
  } else {
    const item = catalog.books.find((b) => b.id === currentId);
    if (item) {
      currentCategory = item.category || 'Educational PDF';
      currentTags = getBookTags(item);
    }
  }

  const currentTagSlugs = new Set(currentTags.map(tagToSlug));
  const currentCatSlug = tagToSlug(currentCategory);

  interface ScoredEntry {
    resource: RelatedResource;
    score: number;
  }

  const candidates: ScoredEntry[] = [];

  for (const n of catalog.news) {
    if (currentKind === 'news' && n.id === currentId) continue;
    const tags = getNewsTags(n);
    let score = currentKind === 'news' ? 5 : 1;
    if (currentCatSlug && tagToSlug(n.category) === currentCatSlug) score += 20;
    for (const tag of tags) {
      if (currentTagSlugs.has(tagToSlug(tag))) score += 6;
    }
    candidates.push({
      score,
      resource: { kind: 'news', item: n, slug: getNewsSlug(n), category: n.category },
    });
  }

  for (const a of catalog.apps) {
    if (currentKind === 'app' && a.id === currentId) continue;
    const tags = getAppTags(a);
    let score = currentKind === 'app' ? 5 : 1;
    if (currentCatSlug && tagToSlug(a.category) === currentCatSlug) score += 20;
    for (const tag of tags) {
      if (currentTagSlugs.has(tagToSlug(tag))) score += 6;
    }
    candidates.push({
      score,
      resource: { kind: 'app', item: a, slug: getAppSlug(a), category: a.category },
    });
  }

  for (const b of catalog.books) {
    if (currentKind === 'book' && b.id === currentId) continue;
    const tags = getBookTags(b);
    const cat = b.category || 'Educational PDF';
    let score = currentKind === 'book' ? 5 : 1;
    if (currentCatSlug && tagToSlug(cat) === currentCatSlug) score += 20;
    for (const tag of tags) {
      if (currentTagSlugs.has(tagToSlug(tag))) score += 6;
    }
    candidates.push({
      score,
      resource: { kind: 'book', item: b, slug: getBookSlug(b), category: cat },
    });
  }

  candidates.sort((a, b) => b.score - a.score);
  return candidates.slice(0, count).map((c) => c.resource);
}

function truncateDescription(raw: string, maxLen = 158): string {
  const clean = (raw || '').replace(/\s+/g, ' ').trim();
  if (!clean) return DEFAULT_SEO_DESCRIPTION;
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
}

export function resolveAbsoluteUrl(baseUrl: string, assetPath?: string): string {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const raw = (assetPath || '').trim();
  if (!raw) return `${cleanBase}/pwa-512x512.png`;
  if (/^https?:\/\//i.test(raw)) return raw;
  return `${cleanBase}${raw.startsWith('/') ? raw : `/${raw}`}`;
}

function formatReadableLabel(raw: string): string {
  const cleaned = raw.replace(/-/g, ' ').trim();
  if (!cleaned) return '';
  if (cleaned !== cleaned.toLowerCase()) return cleaned;
  return cleaned
    .split(/\s+/)
    .map((word) => {
      if (['ai', 'pdf', 'apk', 'pwa', 'seo', 'api', 'ui', 'ux'].includes(word)) {
        return word.toUpperCase();
      }
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');
}

export function generateAppFaqs(app: AppItem, lang: AppLanguage = 'en'): FaqEntry[] {
  const version = (app.version || '').trim() || '1.0.0';
  const sizeText =
    typeof app.size_mb === 'number' && Number.isFinite(app.size_mb) && app.size_mb > 0
      ? `${app.size_mb.toFixed(1)} MB`
      : 'lightweight';
  const developer = (app.developer || '').trim() || 'Gerd Labs';
  const category = (app.category || '').trim() || 'Android Utility';

  if (lang === 'ar') {
    const arTitle = app.title_ar?.trim() || app.title;
    return [
      {
        question: `كيف يمكنني تثبيت واستخدام ${arTitle} على أندرويد؟`,
        answer: `انقر على زر "تنزيل" في هذه الصفحة للحصول على حزمة APK لتطبيق ${arTitle} الإصدار v${version} (${sizeText}). بعد التنزيل، افتح ملف APK على جهاز أندرويد الخاص بك ووافق على التثبيت من المتصفح إذا طُلب منك ذلك.`,
      },
      {
        question: `هل ملف ${arTitle} موثوق ومجاني بالكامل؟`,
        answer: `نعم. يتوفر تطبيق ${arTitle} (من تطوير ${developer}) مجاناً بالكامل على منصة Gerd Hub مع إجراء فحص أمان وسلامة قبل بدء التنزيل المباشر.`,
      },
      {
        question: `ما هي تفاصيل الحجم والتصنيف لتطبيق ${arTitle}؟`,
        answer: `هذا الإصدار هو رقم ${version} ضمن فئة ${category}، بحجم ${sizeText} ليعمل وينزل بسلاسة حتى على شبكات الجوال البطيئة.`,
      },
      {
        question: `هل يمكنني مشاركة ${arTitle} أو تقييمه لمستخدمين آخرين؟`,
        answer: `نعم. يمكنك إضافة تقييم من 1 إلى 5 نجوم في الأسفل أو مشاركة الرابط المباشر ورمز QR عبر تيليجرام أو واتساب.`,
      },
    ];
  }

  if (lang === 'am') {
    return [
      {
        question: `${app.title}ን በAndroid ስልክ ላይ እንዴት መጫን እችላለሁ?`,
        answer: `ከዚህ ገጽ ላይ "አውርድ" የሚለውን አዝራር ይንኩ። የ${sizeText} (v${version}) APK ፋይል ከወረደ በኋላ ፋይሉን ይክፈቱ እና ከተጠየቁ ከዚህ አሳሽ መጫንን ይፍቀዱ።`,
      },
      {
        question: `ይህ የ${app.title} ፋይል የተረጋገጠ እና ነፃ ነው?`,
        answer: `አዎ። ${app.title} (በ${developer} የተዘጋጀ) በGerd Hub ላይ ያለምንም ክፍያ ወይም ምዝገባ በነፃ ይቀርባል።`,
      },
      {
        question: `${app.title} ምን ዓይነት መሣሪያዎችን ይደግፋል?`,
        answer: `መተግበሪያው በ${category} ምድብ ውስጥ ለAndroid ስልኮችና ታብሌቶች የተመቻቸ ሲሆን አነስተኛ ቦታ (${sizeText}) ብቻ ይይዛል።`,
      },
      {
        question: `${app.title}ን ለጓደኞቼ ወይም ከመስመር ውጭ እንዴት መጠቀም እችላለሁ?`,
        answer: `የማጋሪያ አዝራሩን ተጠቅመው በቴሌግራም ወይም በዋትስአፕ መላክ ይችላሉ፤ Gerd Hubንም ወደ መነሻ ማያ ገጽዎ በመጫን ፈጣን መዳረሻ ማግኘት ይችላሉ።`,
      },
    ];
  }

  return [
    {
      question: `How do I install and use ${app.title} on Android?`,
      answer: `Tap the Download button on this page to get the ${app.title} v${version} (${sizeText}) APK package. Once downloaded, open the APK file on your Android device and approve installation from your browser if prompted.`,
    },
    {
      question: `Is ${app.title} verified and completely free to download?`,
      answer: `Yes. ${app.title}, developed by ${developer}, is available free of charge on Gerd Hub with integrity checks performed before the direct APK download starts.`,
    },
    {
      question: `What are the size and category details for ${app.title}?`,
      answer: `This release is version ${version} in the ${category} category, packaged at ${sizeText} so it downloads reliably even on mobile 3G connections.`,
    },
    {
      question: `Can I share ${app.title} or rate it for other users?`,
      answer: `Yes. You can leave a 1-to-5 star rating below or share the direct link via Telegram, WhatsApp, or clipboard copy.`,
    },
  ];
}

export function generateBookFaqs(book: BookItem, lang: AppLanguage = 'en'): FaqEntry[] {
  const author = (book.author || '').trim() || 'Gerd Hub';
  const pages =
    typeof book.page_count === 'number' && book.page_count > 0 ? book.page_count : 1;
  const category = (book.category || '').trim() || 'Educational PDF';

  if (lang === 'ar') {
    const arTitle = book.title_ar?.trim() || book.title;
    return [
      {
        question: `كيف يمكنني قراءة كتاب ${arTitle} على الهاتف أو الكمبيوتر؟`,
        answer: `اضغط على زر "قراءة PDF" لفتح كتاب ${arTitle} (${pages} صفحة) مباشرة داخل عارض PDF المدمج في Gerd Hub دون الحاجة لتطبيقات خارجية.`,
      },
      {
        question: `هل ملف PDF هذا موثوق ومجاني بالكامل؟`,
        answer: `نعم. كتاب "${arTitle}" للمؤلف ${author} ضمن قسم ${category} متاح للقراءة المجانية تماماً على منصة Gerd Hub مع عرض سريع للصفحات.`,
      },
      {
        question: `هل يمكنني البحث عن كلمات أو الانتقال لفصول محددة داخل PDF؟`,
        answer: `نعم. داخل عارض PDF، استخدم أيقونة البحث للعثور على الكلمات المطابقة عبر جميع الصفحات، أو افتح فهرس المحتويات والانتقال السريع للصفحة.`,
      },
      {
        question: `هل يحفظ Gerd Hub تقدم القراءة الخاص بي؟`,
        answer: `نعم. يتم حفظ الصفحة الحالية تلقائياً على جهازك لتتمكن من متابعة القراءة من حيث توقفت عبر قسم "متابعة القراءة" في الصفحة الرئيسية.`,
      },
    ];
  }

  if (lang === 'am') {
    return [
      {
        question: `${book.title}ን በAndroid ወይም በኮምፒውተር እንዴት ማንበብ እችላለሁ?`,
        answer: `"አሁን ያንብቡ" የሚለውን ይንኩ። ሰነዱ ተጨማሪ መተግበሪያ ሳያስፈልግ በቀጥታ በGerd Hub የPDF ማንበቢያ ውስጥ ይከፈታል።`,
      },
      {
        question: `ይህ የPDF መጽሐፍ የተረጋገጠ እና ነፃ ነው?`,
        answer: `አዎ። በ${author} የተዘጋጀው "${book.title}" (${pages} ገጾች · ${category}) ለሁሉም ተማሪዎች እና አንባቢዎች ሙሉ በሙሉ በነፃ ይገኛል።`,
      },
      {
        question: `በPDF ሰነዱ ውስጥ ቃላትን መፈለግ ወይም ወደ ተፈለገው ገጽ መዝለል ይቻላል?`,
        answer: `አዎ። በማንበቢያው አናት ላይ ያለውን የፍለጋ አዝራር በመጠቀም ቃላትን ማግኘት፣ እንዲሁም "ማውጫ" እና የገጽ ቁጥር ማስገቢያውን ተጠቅመው በቀጥታ ወደሚፈልጉት ገጽ መሄድ ይችላሉ።`,
      },
      {
        question: `Gerd Hub ያቆምኩበትን ገጽ ያስታውሳል?`,
        answer: `አዎ። የንባብ ሂደትዎ በመሣሪያዎ ላይ ስለሚቀመጥ በመነሻ ገጽ ላይ ከሚገኘው "ንባብዎን ይቀጥሉ" ክፍል ወዲያውኑ መቀጠል ይችላሉ።`,
      },
    ];
  }

  return [
    {
      question: `How can I read ${book.title} on Android or desktop?`,
      answer: `Tap "Read Now" to open ${book.title} (${pages} pages) directly inside Gerd Hub's built-in PDF viewer—no external PDF reader app is required.`,
    },
    {
      question: `Is this PDF file verified and free to access?`,
      answer: `Yes. "${book.title}" by ${author} in the ${category} collection is completely free to read on Gerd Hub with fast page-by-page rendering.`,
    },
    {
      question: `Can I search for keywords or jump to specific chapters inside the PDF?`,
      answer: `Yes. Inside the PDF viewer, use the Search icon to highlight matching words across all pages, or open the Table of Contents and Page Jump bar to navigate directly.`,
    },
    {
      question: `Does Gerd Hub save my reading progress?`,
      answer: `Yes. Your current page is saved automatically on your device so you can resume right where you left off from the Home screen's Continue Reading shelf.`,
    },
  ];
}

export function generateNewsFaqs(article: NewsItem, lang: AppLanguage = 'en'): FaqEntry[] {
  const category = (article.category || '').trim() || 'Education Blog';

  if (lang === 'ar') {
    const arTitle = article.title_ar?.trim() || article.title;
    return [
      {
        question: `كيف يمكنني قراءة مقال "${arTitle}" دون اتصال بالإنترنت؟`,
        answer: `انقر على زر "حفظ للمشاهدة بدون إنترنت" في أعلى المقال. سيقوم Gerd Hub بحفظ النص الكامل والصور محلياً على جهازك لتتمكن من القراءة في أي وقت.`,
      },
      {
        question: `هل يمكنني الاستماع إلى هذا الدليل في فئة ${category} صوتياً؟`,
        answer: `نعم. استخدم زر "استماع" أعلى المقال لتشغيل القراءة الصوتية المدمجة مع أزرار الإيقاف المؤقت والاستئناف.`,
      },
      {
        question: `هل هذا الدليل مجاني للقراءة والمشاركة؟`,
        answer: `نعم. جميع مقالات المدونة التعليمية على Gerd Hub مجانية بالكامل ويمكن حفظها في الإشارات المرجعية ومشاركتها عبر تيليجرام وواتساب.`,
      },
      {
        question: `أين يمكنني العثور على أدوات وكتب PDF ذات صلة بـ ${category}؟`,
        answer: `انتقل إلى أسفل المقال للنقر على أي وسم أو تصفح قسم "موارد ذات صلة" للعثور على تطبيقات أندرويد وكتب وأدلة مشابهة.`,
      },
    ];
  }

  if (lang === 'am') {
    return [
      {
        question: `ይህን "${article.title}" ጽሑፍ ከመስመር ውጭ እንዴት ማንበብ እችላለሁ?`,
        answer: `በጽሑፉ አናት ላይ ያለውን "ከመስመር ውጭ አስቀምጥ" አዝራር ይንኩ። ጽሑፉ እና ምስሎቹ ያለ ኢንተርኔት ለማንበብ በመሣሪያዎ ላይ ይቀመጣሉ።`,
      },
      {
        question: `ጽሑፉን በድምፅ ማዳመጥ ይቻላል?`,
        answer: `አዎ። ከላይ የሚገኘውን "አድምጥ" አዝራር በመንካት ጽሑፉን በድምፅ ማስነበብ፣ ማቆም ወይም መቀጠል ይችላሉ።`,
      },
      {
        question: `ይህ የ${category} መመሪያ ነፃ እና የተረጋገጠ ነው?`,
        answer: `አዎ። በGerd Hub የሚታተሙ ሁሉም የትምህርት ብሎግ ጽሑፎች ለሁሉም ተጠቃሚዎች በነፃ የሚቀርቡ ናቸው።`,
      },
      {
        question: `ተዛማጅ መተግበሪያዎችን ወይም PDF መጻሕፍትን እንዴት ማግኘት እችላለሁ?`,
        answer: `ከጽሑፉ በታች ያሉትን መለያዎች (Tags) ወይም "ተዛማጅ ግብዓቶች" ክፍልን በመንካት ተመሳሳይ መመሪያዎችን፣ መተግበሪያዎችን እና መጻሕፍትን ማግኘት ይችላሉ።`,
      },
    ];
  }

  return [
    {
      question: `How can I read "${article.title}" offline on Android or mobile?`,
      answer: `Tap the "Download for Offline" button in the top bar of this article. Gerd Hub saves both the full guide text and article images locally so you can read without internet access.`,
    },
    {
      question: `Can I listen to this ${category} guide hands-free?`,
      answer: `Yes. Use the "Listen" button at the top of the article to start built-in voice narration with pause, resume, and stop controls.`,
    },
    {
      question: `Is this guide free to read, bookmark, and share?`,
      answer: `Yes. All Education Blog articles on Gerd Hub are free to read, bookmark into your Reading List, and share cleanly on Telegram or WhatsApp.`,
    },
    {
      question: `Where can I find related tools and PDFs for ${category}?`,
      answer: `Scroll to the bottom of the article to click any topic tag or browse the Related Resources section for matching Android apps, PDFs, and guides.`,
    },
  ];
}

export function getHomepageFaqs(lang: AppLanguage = 'en'): FaqEntry[] {
  if (lang === 'ar') {
    return [
      {
        question: 'كيف يمكنني التحقق من سلامة ملف APK وتجزئة SHA-256؟',
        answer:
          'قارن قيمة تشفير SHA-256 المعروضة على صفحة التطبيق في منصة Gerd Hub مع الملف الذي تم تنزيله باستخدام الأمر "sha256sum file.apk" أو فحص VirusTotal المرفق للتأكد من أصالة التطبيق بنسبة 100%.',
      },
      {
        question: 'كيف أقوم بتثبيت ملفات APK بأمان على نظام أندرويد؟',
        answer:
          'قم بتنزيل التطبيقات الموثوقة والمفحوصة حصراً من مصادر معتمدة مثل Gerd Hub، ثم اسمح بالتثبيت من مصادر غير معروفة للمتصفح الموثوق به فقط، وتأكد من تفعيل حماية Google Play Protect قبل بدء التثبيت.',
      },
      {
        question: 'كيف أزيل خلفية الصور مجاناً بالذكاء الاصطناعي وبدون إنترنت؟',
        answer:
          'استخدم أداة إزالة خلفيات الصور بالذكاء الاصطناعي المدمجة محلياً في متصفحك عبر منصة Gerd Hub. تعالج الأداة الصور محلياً داخل جهازك دون رفع أي بيانات إلى خوادم خارجية حفاظاً على الخصوصية الكاملة.',
      },
    ];
  }

  return [
    {
      question: 'How to verify Android APK SHA-256?',
      answer:
        'To verify an Android APK file on Gerd Hub, compare the official cryptographic SHA-256 checksum displayed on the app detail page against your downloaded file. On Linux or macOS terminal, run "sha256sum app.apk"; on Windows PowerShell, run "Get-FileHash app.apk -Algorithm SHA256". If the hashes match, the package is 100% authentic, unmodified, and secure.',
    },
    {
      question: 'How to install APK safely?',
      answer:
        'To safely install an APK on Android: (1) Download exclusively from verified repositories like Gerd Hub that publish cryptographic checksums and VirusTotal scan reports; (2) Go to Android Settings > Security and enable "Install unknown apps" only for your specific browser or file manager; (3) Review granted app permissions before launch; (4) Ensure Google Play Protect is kept active.',
    },
    {
      question: 'How to remove image background free online?',
      answer:
        'Use Gerd Hub’s free client-side AI Background Remover directly in your browser. Upload any JPG, PNG, or WebP photo, and the on-device AI model automatically isolates the foreground subject and exports a transparent background PNG in seconds without uploading your personal images to any external server.',
    },
    {
      question: 'Are educational PDF books on Gerd Hub completely free?',
      answer:
        'Yes. All educational handbooks, programming manuals, and security guides on Gerd Hub are 100% free to read online with our instant keyword-searchable PDF reader or save into your local offline library for disconnected study.',
    },
  ];
}

export function buildFaqPageSchema(faqs: FaqEntry[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: [...SEO_SUPPORTED_LANGUAGES],
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function getLocalizedBreadcrumbName(key: string, lang: AppLanguage): string {
  const dictionary: Record<string, Record<AppLanguage, string>> = {
    home: {
      en: 'Home',
      am: 'መነሻ',
      ar: 'الرئيسية',
      om: 'Fuula Duraa',
      ti: 'መበገሲ ገጽ',
    },
    blog: {
      en: 'Education Blog',
      am: 'የትምህርት ብሎግ',
      ar: 'مدونة التعليم',
      om: 'Biloogii Barnootaa',
      ti: 'ትምህርታዊ ብሎግ',
    },
    apps: {
      en: 'Free Android Apps',
      am: 'ነጻ የአንድሮይድ አፖች',
      ar: 'تطبيقات أندرويد مجانية',
      om: 'Appiiwwan Android Bilisaa',
      ti: 'ናጻ ናይ ኣንድሮይድ ኣፕሊኬሽናት',
    },
    books: {
      en: 'Books & Educational PDFs',
      am: 'መጻሕፍት እና PDF',
      ar: 'الكتب وملفات PDF التعليمية',
      om: 'Kitaabota fi PDF Barnootaa',
      ti: 'መጻሕፍትን ናይ ትምህርቲ PDFን',
    },
    consulting: {
      en: 'Consulting & Mentorship',
      am: 'የማማከር አገልግሎት',
      ar: 'الاستشارات التقنية',
      om: 'Tajaajila Gorsaa',
      ti: 'ናይ ምኽሪ ኣገልግሎት',
    },
    about: {
      en: 'About Gerd Hub',
      am: 'ስለ Gerd Hub',
      ar: 'من نحن',
      om: "Waa'ee Gerd Hub",
      ti: 'ብዛዕባ Gerd Hub',
    },
    privacy: {
      en: 'Privacy Policy',
      am: 'የግላዊነት ፖሊሲ',
      ar: 'سياسة الخصوصية',
      om: 'Imaammata Qubannaa',
      ti: 'ናይ ብሕትውና ፖሊሲ',
    },
    terms: {
      en: 'Terms of Service',
      am: 'የአጠቃቀም ደንቦች',
      ar: 'شروط الاستخدام',
      om: 'Waliigaltee Tajaajilaa',
      ti: 'ናይ ኣጠቓቕማ ደንቢ',
    },
    tags: {
      en: 'Tags',
      am: 'መለያዎች',
      ar: 'الوسوم',
      om: 'Tags',
      ti: 'መለያታት',
    },
    tools: {
      en: 'Free Tools Hub',
      am: 'ነጻ መሣሪያዎች',
      ar: 'مركز الأدوات المجانية',
      om: 'Meeshaalee Bilisaa',
      ti: 'ናጻ መሳርሒታት',
    },
  };

  return dictionary[key]?.[lang] || dictionary[key]?.en || key;
}

export function buildBreadcrumbSchema(
  items: Array<{ name: string; item: string }>
): Record<string, unknown> {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: it.name,
      item: it.item,
    })),
  };
}

export function getOrganizationSchema(baseUrl: string): Record<string, unknown> {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  return {
    '@type': 'Organization',
    '@id': `${cleanBase}/#organization`,
    name: 'Gerd Hub',
    url: cleanBase,
    logo: {
      '@type': 'ImageObject',
      '@id': `${cleanBase}/#logo`,
      url: `${cleanBase}/pwa-512x512.png`,
      caption: 'Gerd Hub',
    },
    image: `${cleanBase}/pwa-512x512.png`,
    description:
      'Gerd Hub is the leading bilingual & multilingual tech portal for free verified Android apps, educational PDFs, AI background tools, and Ethiopian guides.',
    email: 'promptdotai@gmail.com',
    areaServed: ['ET', 'Worldwide'],
    knowsLanguage: ['English', 'Amharic', 'Arabic', 'Afaan Oromoo', 'Tigrinya'],
    sameAs: [
      'https://t.me/gerdhub',
      'https://x.com/gerdhub',
      'https://facebook.com/gerdhub',
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: 'promptdotai@gmail.com',
      availableLanguage: ['English', 'Amharic', 'Arabic', 'Afaan Oromoo', 'Tigrinya'],
    },
  };
}

export function getWebSiteSchema(baseUrl: string, homeDesc?: string): Record<string, unknown> {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  return {
    '@type': 'WebSite',
    '@id': `${cleanBase}/#website`,
    name: 'Gerd Hub',
    alternateName: 'Gerd Hub Digital Library',
    url: cleanBase,
    description: homeDesc || DEFAULT_SEO_DESCRIPTION,
    publisher: {
      '@id': `${cleanBase}/#organization`,
    },
    inLanguage: [...SEO_SUPPORTED_LANGUAGES],
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${cleanBase}/?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

const GOOGLE_VALID_ARTICLE_KEYS = new Set([
  '@type',
  '@id',
  'headline',
  'description',
  'image',
  'datePublished',
  'dateModified',
  'author',
  'publisher',
  'mainEntityOfPage',
  'inLanguage',
]);

function cleanJsonLdItemForGoogle(item: Record<string, unknown>): Record<string, unknown> {
  const rawType = item['@type'];
  const typeStr = typeof rawType === 'string' ? rawType : '';
  const isArticle =
    typeStr === 'Article' ||
    typeStr === 'NewsArticle' ||
    typeStr === 'BlogPosting';

  if (isArticle) {
    const cleanArticle: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(item)) {
      if (GOOGLE_VALID_ARTICLE_KEYS.has(key) && val !== undefined) {
        cleanArticle[key] = val;
      }
    }
    delete cleanArticle['aggregateRating'];
    return cleanArticle;
  }

  const allowsRating =
    typeStr === 'SoftwareApplication' ||
    typeStr === 'Book' ||
    (Array.isArray(rawType) &&
      (rawType.includes('SoftwareApplication') || rawType.includes('Book')));

  if (!allowsRating && 'aggregateRating' in item) {
    const copy = { ...item };
    delete copy['aggregateRating'];
    return copy;
  }

  return item;
}

export function formatJsonLdGraph(
  schemas: Array<Record<string, unknown>>
): Record<string, unknown> {
  const cleaned: Array<Record<string, unknown>> = [];
  const seenTypesAndIds = new Set<string>();

  for (const s of schemas) {
    if (!s) continue;
    if (Array.isArray(s['@graph'])) {
      for (const item of s['@graph']) {
        if (item && typeof item === 'object') {
          const c = cleanJsonLdItemForGoogle({ ...(item as Record<string, unknown>) });
          delete c['@context'];
          const key = `${c['@type'] || ''}::${c['@id'] || c['name'] || c['headline'] || ''}`;
          if (key.length > 2 && seenTypesAndIds.has(key)) continue;
          if (key.length > 2) seenTypesAndIds.add(key);
          cleaned.push(c);
        }
      }
    } else {
      const copy = cleanJsonLdItemForGoogle({ ...s });
      delete copy['@context'];
      const key = `${copy['@type'] || ''}::${copy['@id'] || copy['name'] || copy['headline'] || ''}`;
      if (key.length > 2 && seenTypesAndIds.has(key)) continue;
      if (key.length > 2) seenTypesAndIds.add(key);
      cleaned.push(copy);
    }
  }

  return {
    '@context': 'https://schema.org',
    '@graph': cleaned,
  };
}

export interface RouteSeoInput {
  pathname: string;
  baseUrl: string;
  lang?: AppLanguage;
  catalog: { news: NewsItem[]; apps: AppItem[]; books: BookItem[] };
  searchQuery?: string;
  activeTab?: string;
  activeCategory?: string;
  activeTag?: string | null;
  selectedNews?: NewsItem | null;
  selectedApp?: AppItem | null;
  selectedBook?: BookItem | null;
  getRating?: (kind: 'app' | 'book' | 'news', id: string) => RatingSummary;
}

export function buildSeoMetadata(input: RouteSeoInput): SeoPayload {
  const lang: AppLanguage = input.lang || 'en';
  const cleanBase = input.baseUrl.replace(/\/+$/, '');
  const cleanPath =
    input.pathname && input.pathname.startsWith('/')
      ? input.pathname === '/'
        ? '/'
        : input.pathname.replace(/\/+$/, '')
      : '/';

  const ratingResolver =
    input.getRating || ((kind: 'app' | 'book' | 'news', id: string) => getDefaultRating(kind, id));

  let selectedNews = input.selectedNews || null;
  let selectedApp = input.selectedApp || null;
  let selectedBook = input.selectedBook || null;
  let activeCategory = input.activeCategory || '';
  let activeTag = input.activeTag || '';

  if (!selectedNews && !selectedApp && !selectedBook) {
    if (cleanPath.startsWith('/post/')) {
      selectedNews = findNewsBySlugOrId(input.catalog.news, cleanPath.slice('/post/'.length));
    } else if (cleanPath.startsWith('/app/')) {
      selectedApp = findAppBySlugOrId(input.catalog.apps, cleanPath.slice('/app/'.length));
    } else if (cleanPath.startsWith('/book/')) {
      selectedBook = findBookBySlugOrId(input.catalog.books, cleanPath.slice('/book/'.length));
    } else if (cleanPath.startsWith('/pdf/')) {
      selectedBook = findBookBySlugOrId(input.catalog.books, cleanPath.slice('/pdf/'.length));
    } else if (cleanPath.startsWith('/category/') && !activeCategory) {
      activeCategory = decodeURIComponent(cleanPath.slice('/category/'.length));
    } else if (cleanPath.startsWith('/tag/') && !activeTag) {
      activeTag = decodeURIComponent(cleanPath.slice('/tag/'.length));
    }
  }

  const orgSchema = getOrganizationSchema(cleanBase);
  const siteSchema = getWebSiteSchema(
    cleanBase,
    lang === 'ar' ? DEFAULT_SEO_DESCRIPTION_AR : DEFAULT_SEO_DESCRIPTION
  );
  const publisherRef = {
    '@type': 'Organization',
    '@id': `${cleanBase}/#organization`,
    name: 'Gerd Hub',
    url: cleanBase,
  };

  if (selectedNews) {
    const slug = getNewsSlug(selectedNews);
    const canonicalUrl = `${cleanBase}/post/${slug}`;
    const ogImage = resolveAbsoluteUrl(cleanBase, selectedNews.thumbnail_url);
    const tags = getNewsTags(selectedNews);
    const localizedTitle = getLocalizedField(selectedNews, 'title', lang);
    const localizedExcerpt = getLocalizedField(selectedNews, 'excerpt', lang);
    const localizedContent = getLocalizedField(selectedNews, 'content', lang);
    const localizedDesc = truncateDescription(localizedExcerpt || localizedContent);

    // Google Search Rich Results strictly allows AggregateRating on SoftwareApplication and Book schemas,
    // NOT on Article schemas. Article schema must strictly use valid Google Rich Result properties:
    // headline, description, image, datePublished, dateModified, author, publisher, mainEntityOfPage, inLanguage.
    const articleSchema: Record<string, unknown> = {
      '@type': 'Article',
      headline: localizedTitle,
      description: localizedDesc,
      image: [ogImage],
      datePublished: selectedNews.created_at,
      dateModified: selectedNews.created_at,
      author: {
        '@type': 'Organization',
        name: 'Gerd Hub',
        url: cleanBase,
      },
      publisher: publisherRef,
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': canonicalUrl,
      },
      inLanguage: [...SEO_SUPPORTED_LANGUAGES],
    };

    const breadcrumbs = buildBreadcrumbSchema([
      { name: getLocalizedBreadcrumbName('home', lang), item: cleanBase },
      { name: getLocalizedBreadcrumbName('blog', lang), item: `${cleanBase}/blog` },
      { name: localizedTitle, item: canonicalUrl },
    ]);

    const hasDownloadLink =
      Boolean(selectedNews.content && selectedNews.content.includes('/download/')) ||
      Boolean(selectedNews.excerpt && selectedNews.excerpt.includes('/download/'));

    let howToSchema: Record<string, unknown> | null = null;
    let softwareSourceCodeSchema: Record<string, unknown> | null = null;

    if (hasDownloadLink) {
      const match = selectedNews.content?.match(/\/download\/([a-zA-Z0-9_-]+)/);
      const templateSlug = match ? match[1] : 'rag-pdf-agent-template';
      const templateDownloadUrl = `${cleanBase}/download/${templateSlug}`;

      howToSchema = {
        '@context': 'https://schema.org',
        '@type': 'HowTo',
        name: `How to Deploy and Use ${localizedTitle}`,
        description: `Step-by-step implementation guide to importing and activating the ${localizedTitle} JSON template.`,
        step: [
          {
            '@type': 'HowToStep',
            name: 'Download JSON Template',
            text: `Download the verified automation workflow file from ${templateDownloadUrl}.`,
            url: templateDownloadUrl,
          },
          {
            '@type': 'HowToStep',
            name: 'Import into Workflow Engine',
            text: 'Open your automation engine (n8n, LangChain, or custom agent runner) and choose "Import from File / JSON".',
          },
          {
            '@type': 'HowToStep',
            name: 'Configure Credentials & Activate',
            text: 'Insert your required API keys (LLM provider and vector storage credentials) and enable the production trigger.',
          },
        ],
      };

      softwareSourceCodeSchema = {
        '@context': 'https://schema.org',
        '@type': 'SoftwareSourceCode',
        name: `${localizedTitle} Template Code`,
        programmingLanguage: 'JSON',
        codeSampleType: 'full',
        targetProduct: {
          '@type': 'SoftwareApplication',
          name: 'AI Agent & Workflow Automation',
          operatingSystem: 'Cross-platform',
          applicationCategory: 'DeveloperApplication',
        },
        codeRepository: templateDownloadUrl,
      };
    }

    return {
      title: `${localizedTitle} | Gerd Hub`,
      description: localizedDesc,
      keywords:
        lang === 'ar'
          ? `${tags.join(', ')}, ${DEFAULT_SEO_KEYWORDS_AR}`
          : `${tags.join(', ')}, ${DEFAULT_SEO_KEYWORDS}`,
      canonicalUrl,
      ogType: 'article',
      ogImage,
      jsonLd: [
        articleSchema,
        breadcrumbs,
        buildFaqPageSchema(generateNewsFaqs(selectedNews, lang)),
        ...(howToSchema ? [howToSchema] : []),
        ...(softwareSourceCodeSchema ? [softwareSourceCodeSchema] : []),
        orgSchema,
        siteSchema,
      ],
    };
  }

  if (selectedApp) {
    const slug = getAppSlug(selectedApp);
    const canonicalUrl = `${cleanBase}/app/${slug}`;
    const ogImage = resolveAbsoluteUrl(cleanBase, selectedApp.icon_url || selectedApp.thumbnail_url);
    const tags = getAppTags(selectedApp);
    const rating = ratingResolver('app', selectedApp.id);
    const versionLabel = (selectedApp.version || '').trim() || '1.0.0';
    const hasValidSize =
      typeof selectedApp.size_mb === 'number' &&
      Number.isFinite(selectedApp.size_mb) &&
      selectedApp.size_mb > 0;
    const localizedTitle = getLocalizedField(selectedApp, 'title', lang);
    const rawLocalizedDesc = getLocalizedField(selectedApp, 'description', lang);
    const localizedDesc = truncateDescription(rawLocalizedDesc);

    const appSchema: Record<string, unknown> = {
      '@type': 'SoftwareApplication',
      name: localizedTitle,
      description: truncateDescription(rawLocalizedDesc, 220),
      inLanguage: [...SEO_SUPPORTED_LANGUAGES],
      applicationCategory: selectedApp.category || 'UtilitiesApplication',
      operatingSystem: 'Android',
      softwareVersion: versionLabel,
      isAccessibleForFree: true,
      ...(hasValidSize ? { fileSize: `${selectedApp.size_mb} MB` } : {}),
      image: ogImage,
      url: canonicalUrl,
      ...(selectedApp.apk_url
        ? { downloadUrl: resolveAbsoluteUrl(cleanBase, selectedApp.apk_url) }
        : {}),
      author: {
        '@type': 'Organization',
        name: selectedApp.developer || 'Gerd Hub',
      },
      publisher: publisherRef,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: rating.average.toFixed(1),
        ratingCount: rating.count,
        bestRating: '5',
        worstRating: '1',
      },
    };

    const breadcrumbs = buildBreadcrumbSchema([
      { name: getLocalizedBreadcrumbName('home', lang), item: cleanBase },
      { name: getLocalizedBreadcrumbName('apps', lang), item: `${cleanBase}/apps` },
      { name: localizedTitle, item: canonicalUrl },
    ]);

    return {
      title:
        lang === 'ar'
          ? `${localizedTitle} APK الإصدار v${versionLabel} | Gerd Hub`
          : `${localizedTitle} APK v${versionLabel} | Gerd Hub`,
      description: localizedDesc,
      keywords:
        lang === 'ar'
          ? `${localizedTitle}, تطبيق أندرويد مجاني, ${tags.join(', ')}, ${DEFAULT_SEO_KEYWORDS_AR}`
          : `${localizedTitle}, Android APK, ${tags.join(', ')}, ${DEFAULT_SEO_KEYWORDS}`,
      canonicalUrl,
      ogType: 'website',
      ogImage,
      jsonLd: [
        appSchema,
        breadcrumbs,
        buildFaqPageSchema(generateAppFaqs(selectedApp, lang)),
        orgSchema,
        siteSchema,
      ],
    };
  }

  if (selectedBook) {
    const slug = getBookSlug(selectedBook);
    const canonicalUrl = `${cleanBase}/book/${slug}`;
    const ogImage = resolveAbsoluteUrl(cleanBase, selectedBook.cover_url);
    const tags = getBookTags(selectedBook);
    const rating = ratingResolver('book', selectedBook.id);
    const bookAuthor = getLocalizedField(selectedBook, 'author', lang).trim();
    const localizedTitle = getLocalizedField(selectedBook, 'title', lang);
    const rawLocalizedDesc = getLocalizedField(selectedBook, 'description', lang);
    const localizedDesc = truncateDescription(rawLocalizedDesc);
    const keywordList = [
      localizedTitle,
      lang === 'ar' ? 'كتاب PDF مجاني' : 'PDF handbook',
      ...(bookAuthor ? [bookAuthor] : []),
      ...tags,
    ];

    const bookSchema: Record<string, unknown> = {
      '@type': 'Book',
      name: localizedTitle,
      headline: localizedTitle,
      description: truncateDescription(rawLocalizedDesc, 220),
      inLanguage: [...SEO_SUPPORTED_LANGUAGES],
      image: ogImage,
      datePublished: selectedBook.created_at,
      encodingFormat: 'application/pdf',
      numberOfPages:
        typeof selectedBook.page_count === 'number' && selectedBook.page_count > 0
          ? selectedBook.page_count
          : 1,
      author: {
        '@type': 'Person',
        name: bookAuthor || 'Gerd Hub',
      },
      publisher: publisherRef,
      url: canonicalUrl,
      isAccessibleForFree: true,
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: rating.average.toFixed(1),
        ratingCount: rating.count,
        bestRating: '5',
        worstRating: '1',
      },
    };

    const breadcrumbs = buildBreadcrumbSchema([
      { name: getLocalizedBreadcrumbName('home', lang), item: cleanBase },
      { name: getLocalizedBreadcrumbName('books', lang), item: `${cleanBase}/books` },
      { name: localizedTitle, item: canonicalUrl },
    ]);

    return {
      title:
        lang === 'ar'
          ? `${localizedTitle} (كتاب PDF تعليمي مجاني) | Gerd Hub`
          : `${localizedTitle} (Free Educational PDF) | Gerd Hub`,
      description: localizedDesc,
      keywords:
        lang === 'ar'
          ? `${keywordList.join(', ')}, ${DEFAULT_SEO_KEYWORDS_AR}`
          : `${keywordList.join(', ')}, ${DEFAULT_SEO_KEYWORDS}`,
      canonicalUrl,
      ogType: 'article',
      ogImage,
      jsonLd: [
        bookSchema,
        breadcrumbs,
        buildFaqPageSchema(generateBookFaqs(selectedBook, lang)),
        orgSchema,
        siteSchema,
      ],
    };
  }

  if (cleanPath === '/privacy-policy') {
    const canonicalUrl = `${cleanBase}/privacy-policy`;
    const breadcrumbs = buildBreadcrumbSchema([
      { name: getLocalizedBreadcrumbName('home', lang), item: cleanBase },
      { name: getLocalizedBreadcrumbName('privacy', lang), item: canonicalUrl },
    ]);

    return {
      title: 'Privacy Policy for Gerd Hub | Gerd Hub',
      description:
        'Read how Gerd Hub collects, uses, and protects your data across web and mobile, including cookies, advertising IDs, Supabase storage, and deletion rights.',
      keywords: `Gerd Hub privacy policy, data protection, cookies, AdSense, AdMob, Supabase, ${DEFAULT_SEO_KEYWORDS}`,
      canonicalUrl,
      ogType: 'website',
      ogImage: `${cleanBase}/pwa-512x512.png`,
      jsonLd: [
        {
          '@type': 'WebPage',
          name: 'Privacy Policy for Gerd Hub',
          inLanguage: [...SEO_SUPPORTED_LANGUAGES],
          url: canonicalUrl,
          publisher: publisherRef,
        },
        breadcrumbs,
        orgSchema,
        siteSchema,
      ],
    };
  }

  if (cleanPath === '/terms-of-service') {
    const canonicalUrl = `${cleanBase}/terms-of-service`;
    const breadcrumbs = buildBreadcrumbSchema([
      { name: getLocalizedBreadcrumbName('home', lang), item: cleanBase },
      { name: getLocalizedBreadcrumbName('terms', lang), item: canonicalUrl },
    ]);

    return {
      title: 'Terms of Service for Gerd Hub | Gerd Hub',
      description:
        'Review the Terms of Service, acceptable use guidelines, intellectual property protections, and DMCA copyright notice process for Gerd Hub.',
      keywords: `Gerd Hub terms of service, acceptable use, DMCA policy, digital content platform, ${DEFAULT_SEO_KEYWORDS}`,
      canonicalUrl,
      ogType: 'website',
      ogImage: `${cleanBase}/pwa-512x512.png`,
      jsonLd: [
        {
          '@type': 'WebPage',
          name: 'Terms of Service for Gerd Hub',
          inLanguage: [...SEO_SUPPORTED_LANGUAGES],
          url: canonicalUrl,
          publisher: publisherRef,
        },
        breadcrumbs,
        orgSchema,
        siteSchema,
      ],
    };
  }

  if (cleanPath === '/about') {
    const canonicalUrl = `${cleanBase}/about`;
    const breadcrumbs = buildBreadcrumbSchema([
      { name: getLocalizedBreadcrumbName('home', lang), item: cleanBase },
      { name: getLocalizedBreadcrumbName('about', lang), item: canonicalUrl },
    ]);

    return {
      title: 'About Gerd Hub & Contact Us | Gerd Hub',
      description:
        'Learn about Gerd Hub — our mission to make educational articles, digital PDFs, curated Android apps, and AI tech guides accessible in English, Amharic, Arabic, Afaan Oromoo, and Tigrinya.',
      keywords: `About Gerd Hub, contact Gerd Hub, ${DEFAULT_SEO_KEYWORDS}`,
      canonicalUrl,
      ogType: 'website',
      ogImage: `${cleanBase}/pwa-512x512.png`,
      jsonLd: [
        {
          '@type': 'AboutPage',
          name: 'About Gerd Hub & Contact Us',
          inLanguage: [...SEO_SUPPORTED_LANGUAGES],
          url: canonicalUrl,
          publisher: publisherRef,
        },
        breadcrumbs,
        orgSchema,
        siteSchema,
      ],
    };
  }

  if (cleanPath === '/consulting') {
    const canonicalUrl = `${cleanBase}/consulting`;
    const breadcrumbs = buildBreadcrumbSchema([
      { name: getLocalizedBreadcrumbName('home', lang), item: cleanBase },
      { name: getLocalizedBreadcrumbName('consulting', lang), item: canonicalUrl },
    ]);

    return {
      title: 'Premium 1-on-1 Consulting & Project Mentorship | Gerd Hub',
      description:
        'Book verified 1-on-1 technical consulting, mobile app architecture reviews, SEO growth strategy, and project mentorship on Gerd Hub with Telebirr, CBE Birr, and international payment support.',
      keywords: `Gerd Hub consulting, 1-on-1 mentorship Ethiopia, Telebirr consulting, mobile app architecture review, tech strategy, ${DEFAULT_SEO_KEYWORDS}`,
      canonicalUrl,
      ogType: 'website',
      ogImage: `${cleanBase}/pwa-512x512.png`,
      jsonLd: [
        {
          '@type': 'Service',
          name: 'Gerd Hub Premium Consulting',
          inLanguage: [...SEO_SUPPORTED_LANGUAGES],
          provider: publisherRef,
          url: canonicalUrl,
          serviceType: '1-on-1 Technical & Digital Strategy Consulting',
        },
        breadcrumbs,
        orgSchema,
        siteSchema,
      ],
    };
  }

  if (cleanPath === '/tools/ai-prompt-generator') {
    const canonicalUrl = `${cleanBase}/tools/ai-prompt-generator`;
    const breadcrumbs = buildBreadcrumbSchema([
      { name: getLocalizedBreadcrumbName('home', lang), item: cleanBase },
      { name: getLocalizedBreadcrumbName('tools', lang), item: `${cleanBase}/tools` },
      { name: 'AI Prompt Optimizer', item: canonicalUrl },
    ]);

    return {
      title: 'AI Prompt Optimizer & Generator (ChatGPT, Claude, Gemini) | Gerd Hub',
      description:
        'Generate structured, zero-hallucination prompts for ChatGPT, Claude 3.7, and Google Gemini with custom personas, constraints, XML delimiters, and formatting standards.',
      keywords: `AI prompt optimizer, prompt engineering tool, ChatGPT prompts, Claude XML prompts, Gemini prompts, Midjourney prompts, ${DEFAULT_SEO_KEYWORDS}`,
      canonicalUrl,
      ogType: 'website',
      ogImage: `${cleanBase}/pwa-512x512.png`,
      jsonLd: [
        {
          '@type': 'WebApplication',
          name: 'AI Prompt Optimizer & Generator',
          applicationCategory: 'ProductivityApplication',
          inLanguage: [...SEO_SUPPORTED_LANGUAGES],
          url: canonicalUrl,
          publisher: publisherRef,
          isAccessibleForFree: true,
        },
        breadcrumbs,
        orgSchema,
        siteSchema,
      ],
    };
  }

  if (cleanPath === '/tools/study-timer') {
    const canonicalUrl = `${cleanBase}/tools/study-timer`;
    const breadcrumbs = buildBreadcrumbSchema([
      { name: getLocalizedBreadcrumbName('home', lang), item: cleanBase },
      { name: getLocalizedBreadcrumbName('tools', lang), item: `${cleanBase}/tools` },
      { name: 'Smart Study Timer', item: canonicalUrl },
    ]);

    return {
      title: 'Smart Study & Exam Pomodoro Timer with Audio Chime | Gerd Hub',
      description:
        'Boost study retention with science-backed 25m/50m Pomodoro focus intervals, custom exam date countdowns, daily streak tracking, and gentle Web Audio completion chimes.',
      keywords: `study timer, Pomodoro timer, exam countdown timer, deep work timer, study session tracker, Web Audio timer chime, ${DEFAULT_SEO_KEYWORDS}`,
      canonicalUrl,
      ogType: 'website',
      ogImage: `${cleanBase}/pwa-512x512.png`,
      jsonLd: [
        {
          '@type': 'WebApplication',
          name: 'Smart Study & Exam Pomodoro Timer',
          applicationCategory: 'EducationalApplication',
          inLanguage: [...SEO_SUPPORTED_LANGUAGES],
          url: canonicalUrl,
          publisher: publisherRef,
          isAccessibleForFree: true,
        },
        breadcrumbs,
        orgSchema,
        siteSchema,
      ],
    };
  }

  if (cleanPath === '/tools/word-counter') {
    const canonicalUrl = `${cleanBase}/tools/word-counter`;
    const breadcrumbs = buildBreadcrumbSchema([
      { name: getLocalizedBreadcrumbName('home', lang), item: cleanBase },
      { name: getLocalizedBreadcrumbName('tools', lang), item: `${cleanBase}/tools` },
      { name: 'Word Counter & Citations', item: canonicalUrl },
    ]);

    return {
      title: 'Academic Word Counter & Citation Formatter (APA 7th, MLA 9th) | Gerd Hub',
      description:
        'Real-time academic word counter, character and paragraph statistics, reading time estimates, and instant copyable APA 7th & MLA 9th bibliography citation generator.',
      keywords: `academic word counter, APA citation generator, MLA 9th citation generator, character count with spaces, essay word counter, reading time calculator, ${DEFAULT_SEO_KEYWORDS}`,
      canonicalUrl,
      ogType: 'website',
      ogImage: `${cleanBase}/pwa-512x512.png`,
      jsonLd: [
        {
          '@type': 'WebApplication',
          name: 'Academic Word Counter & Citation Formatter',
          applicationCategory: 'EducationalApplication',
          inLanguage: [...SEO_SUPPORTED_LANGUAGES],
          url: canonicalUrl,
          publisher: publisherRef,
          isAccessibleForFree: true,
        },
        breadcrumbs,
        orgSchema,
        siteSchema,
      ],
    };
  }

  if (cleanPath === '/tools/text-summarizer' || cleanPath === '/tools/notes-summarizer') {
    const canonicalUrl = `${cleanBase}/tools/text-summarizer`;
    const breadcrumbs = buildBreadcrumbSchema([
      { name: getLocalizedBreadcrumbName('home', lang), item: cleanBase },
      { name: getLocalizedBreadcrumbName('tools', lang), item: `${cleanBase}/tools` },
      { name: 'Smart Notes Summarizer & Quiz Maker', item: canonicalUrl },
    ]);

    return {
      title: 'Free Smart Notes Summarizer & Quiz Maker | Active Recall Tool - Gerd Hub',
      description:
        'Summarize lecture notes, research papers, and study material with 100% client-side privacy. Auto-extract top 5 takeaways, vocabulary, and active recall fill-in-the-blank quizzes.',
      keywords: `text summarizer, lecture notes summarizer, active recall quiz maker, fill in the blank generator, study notes tool, free AI summarizer, ${DEFAULT_SEO_KEYWORDS}`,
      canonicalUrl,
      ogType: 'website',
      ogImage: `${cleanBase}/pwa-512x512.png`,
      jsonLd: [
        {
          '@type': 'WebApplication',
          name: 'Smart Notes Summarizer & Quiz Maker',
          applicationCategory: 'EducationalApplication',
          inLanguage: [...SEO_SUPPORTED_LANGUAGES],
          url: canonicalUrl,
          publisher: publisherRef,
          isAccessibleForFree: true,
        },
        breadcrumbs,
        orgSchema,
        siteSchema,
      ],
    };
  }

  if (cleanPath === '/tools/ai-background-remover') {
    const canonicalUrl = `${cleanBase}/tools/ai-background-remover`;
    const breadcrumbs = buildBreadcrumbSchema([
      { name: getLocalizedBreadcrumbName('home', lang), item: cleanBase },
      { name: getLocalizedBreadcrumbName('tools', lang), item: `${cleanBase}/tools` },
      { name: 'AI Background Remover', item: canonicalUrl },
    ]);

    return {
      title: 'Free AI Photo Background Remover (Client-Side WASM) | Gerd Hub',
      description:
        'Remove photo backgrounds 100% on your device with client-side WebAssembly AI. Transparent PNGs, white passport, and blue ID photo presets with zero server uploads.',
      keywords: `AI background remover, remove bg online free, transparent PNG maker, passport photo background, client-side AI image tool, ${DEFAULT_SEO_KEYWORDS}`,
      canonicalUrl,
      ogType: 'website',
      ogImage: `${cleanBase}/pwa-512x512.png`,
      jsonLd: [
        {
          '@type': 'WebApplication',
          name: 'Free AI Photo Background Remover',
          applicationCategory: 'MultimediaApplication',
          inLanguage: [...SEO_SUPPORTED_LANGUAGES],
          url: canonicalUrl,
          publisher: publisherRef,
          isAccessibleForFree: true,
        },
        breadcrumbs,
        orgSchema,
        siteSchema,
      ],
    };
  }

  if (cleanPath === '/tools' || input.activeTab === 'tools') {
    const canonicalUrl = `${cleanBase}/tools`;
    const breadcrumbs = buildBreadcrumbSchema([
      { name: getLocalizedBreadcrumbName('home', lang), item: cleanBase },
      { name: getLocalizedBreadcrumbName('tools', lang), item: canonicalUrl },
    ]);

    return {
      title: 'Free Online Tools Hub - AI Prompt Optimizer, Study Timer & Word Counter | Gerd Hub',
      description:
        'Access 100% free, client-side web tools on Gerd Hub: AI Prompt Optimizer for ChatGPT and Claude, Pomodoro Study Timer with Web Audio chimes, and Academic Word Counter with APA 7th & MLA 9th citation generator.',
      keywords: `free online tools, AI prompt generator, Pomodoro study timer, academic word counter, APA citation generator, MLA citation generator, background remover, ${DEFAULT_SEO_KEYWORDS}`,
      canonicalUrl,
      ogType: 'website',
      ogImage: `${cleanBase}/pwa-512x512.png`,
      jsonLd: [
        {
          '@type': 'CollectionPage',
          name: 'Gerd Hub Free Online Tools Hub',
          inLanguage: [...SEO_SUPPORTED_LANGUAGES],
          url: canonicalUrl,
          isPartOf: { '@type': 'WebSite', name: 'Gerd Hub', url: cleanBase },
        },
        breadcrumbs,
        orgSchema,
        siteSchema,
      ],
    };
  }

  if (activeTag) {
    const cleanTag = formatReadableLabel(activeTag);
    const canonicalUrl = `${cleanBase}/tag/${tagToSlug(activeTag)}`;
    const breadcrumbs = buildBreadcrumbSchema([
      { name: getLocalizedBreadcrumbName('home', lang), item: cleanBase },
      { name: getLocalizedBreadcrumbName('tags', lang), item: `${cleanBase}/` },
      { name: cleanTag, item: canonicalUrl },
    ]);

    return {
      title: `${cleanTag} Guides, Apps & PDFs | Gerd Hub`,
      description: `Browse free apps, educational PDFs, and tech guides tagged with ${cleanTag} on Gerd Hub.`,
      keywords: `${cleanTag}, ${DEFAULT_SEO_KEYWORDS}`,
      canonicalUrl,
      ogType: 'website',
      ogImage: `${cleanBase}/pwa-512x512.png`,
      jsonLd: [
        {
          '@type': 'CollectionPage',
          name: `Resources tagged ${cleanTag}`,
          inLanguage: [...SEO_SUPPORTED_LANGUAGES],
          url: canonicalUrl,
          isPartOf: { '@type': 'WebSite', name: 'Gerd Hub', url: cleanBase },
        },
        breadcrumbs,
        orgSchema,
        siteSchema,
      ],
    };
  }

  if (
    cleanPath.startsWith('/category/') ||
    (activeCategory && activeCategory !== 'ALL' && input.activeTab === 'news')
  ) {
    const rawCategory = activeCategory || cleanPath.slice('/category/'.length);
    const categoryLabel = formatReadableLabel(rawCategory);
    const canonicalUrl = `${cleanBase}/category/${slugify(categoryLabel)}`;
    const breadcrumbs = buildBreadcrumbSchema([
      { name: getLocalizedBreadcrumbName('home', lang), item: cleanBase },
      { name: getLocalizedBreadcrumbName('blog', lang), item: `${cleanBase}/blog` },
      { name: categoryLabel, item: canonicalUrl },
    ]);

    return {
      title: `${categoryLabel} Education Blog & Guides | Gerd Hub`,
      description: `Explore ${categoryLabel} tutorials, educational PDFs, free Android apps, and AI tools on Gerd Hub across English, Amharic, Arabic, Afaan Oromoo, and Tigrinya.`,
      keywords: `${categoryLabel}, ${DEFAULT_SEO_KEYWORDS}`,
      canonicalUrl,
      ogType: 'website',
      ogImage: `${cleanBase}/pwa-512x512.png`,
      jsonLd: [
        {
          '@type': 'CollectionPage',
          name: `${categoryLabel} Articles & Resources`,
          inLanguage: [...SEO_SUPPORTED_LANGUAGES],
          url: canonicalUrl,
          isPartOf: { '@type': 'WebSite', name: 'Gerd Hub', url: cleanBase },
        },
        breadcrumbs,
        orgSchema,
        siteSchema,
      ],
    };
  }

  if (cleanPath === '/blog' || input.activeTab === 'news') {
    const canonicalUrl = `${cleanBase}/blog`;
    const breadcrumbs = buildBreadcrumbSchema([
      { name: getLocalizedBreadcrumbName('home', lang), item: cleanBase },
      { name: getLocalizedBreadcrumbName('blog', lang), item: canonicalUrl },
    ]);

    return {
      title:
        lang === 'ar'
          ? 'مدونة التعليم، أدوات الذكاء الاصطناعي والأدلة التقنية | Gerd Hub'
          : 'Education Blog, AI Tools & Tech Guides | Gerd Hub',
      description:
        lang === 'ar'
          ? 'اقرأ المقالات التعليمية، شروحات هندسة التطبيقات، أدوات الذكاء الاصطناعي، وأدلة الدراسة دون اتصال على Gerd Hub.'
          : 'Read educational guides, AI tool workflows, and tech tutorials on Gerd Hub — የቴክኖሎጂ መመሪያዎች | أدوات الذكاء الاصطناعي | meeshaalee AI | ናይ ቴክኖሎጂ መምርሒታት.',
      keywords:
        lang === 'ar'
          ? `مدونة التعليم, أدلة تقنية, أدوات الذكاء الاصطناعي, ${DEFAULT_SEO_KEYWORDS_AR}`
          : `Education blog, tech guides, AI tools, ${DEFAULT_SEO_KEYWORDS}`,
      canonicalUrl,
      ogType: 'website',
      ogImage: `${cleanBase}/pwa-512x512.png`,
      jsonLd: [
        {
          '@type': 'CollectionPage',
          name: lang === 'ar' ? 'مدونة Gerd Hub التعليمية' : 'Gerd Hub Education Blog',
          inLanguage: [...SEO_SUPPORTED_LANGUAGES],
          url: canonicalUrl,
          isPartOf: { '@type': 'WebSite', name: 'Gerd Hub', url: cleanBase },
        },
        breadcrumbs,
        orgSchema,
        siteSchema,
      ],
    };
  }

  if (cleanPath === '/apps' || input.activeTab === 'apps') {
    const canonicalUrl = `${cleanBase}/apps`;
    const breadcrumbs = buildBreadcrumbSchema([
      { name: getLocalizedBreadcrumbName('home', lang), item: cleanBase },
      { name: getLocalizedBreadcrumbName('apps', lang), item: canonicalUrl },
    ]);

    return {
      title:
        lang === 'ar'
          ? 'تطبيقات أندرويد مجانية وأدوات ذكية | Gerd Hub'
          : 'Free Android Apps & Utilities | Gerd Hub',
      description:
        lang === 'ar'
          ? 'نزّل تطبيقات أندرويد مجانية وموثوقة وأدوات جوال خفيفة على Gerd Hub مع التقييمات وتحديثات الإصدارات وروابط APK المباشرة.'
          : 'Download free Android apps and AI tools on Gerd Hub — ነጻ የአንድሮይድ አፖች | تطبيقات أندرويد مجانية | Appiiwwan Android bilisaa | ናጻ ናይ ኣንድሮይድ ኣፕሊኬሽናት.',
      keywords:
        lang === 'ar'
          ? `تطبيقات أندرويد مجانية, تنزيل APK, أدوات الجوال, ${DEFAULT_SEO_KEYWORDS_AR}`
          : `free Android apps, APK downloads, mobile tools, ${DEFAULT_SEO_KEYWORDS}`,
      canonicalUrl,
      ogType: 'website',
      ogImage: `${cleanBase}/pwa-512x512.png`,
      jsonLd: [
        {
          '@type': 'CollectionPage',
          name: lang === 'ar' ? 'تطبيقات وأدوات Gerd Hub' : 'Gerd Hub Android Apps & Tools',
          inLanguage: [...SEO_SUPPORTED_LANGUAGES],
          url: canonicalUrl,
          isPartOf: { '@type': 'WebSite', name: 'Gerd Hub', url: cleanBase },
        },
        breadcrumbs,
        orgSchema,
        siteSchema,
      ],
    };
  }

  if (cleanPath === '/books' || input.activeTab === 'books') {
    const canonicalUrl = `${cleanBase}/books`;
    const breadcrumbs = buildBreadcrumbSchema([
      { name: getLocalizedBreadcrumbName('home', lang), item: cleanBase },
      { name: getLocalizedBreadcrumbName('books', lang), item: canonicalUrl },
    ]);

    return {
      title:
        lang === 'ar'
          ? 'كتب PDF تعليمية مجانية ومكتبة رقمية | Gerd Hub'
          : 'Free Educational PDFs & Digital Books | Gerd Hub',
      description:
        lang === 'ar'
          ? 'اقرأ كتيبات PDF التعليمية والكتب المرجعية التقنية مجاناً داخل Gerd Hub مع بحث فوري بالكلمات وتكبير الصفحات.'
          : 'Read free educational PDFs & digital books on Gerd Hub — የትምህርት PDF መጽሐፍት | كتب PDF تعليمية | kitaabota PDF barnootaa | ናይ ትምህርቲ PDF መጻሕፍቲ.',
      keywords:
        lang === 'ar'
          ? `كتب PDF تعليمية مجانية, كتب رقمية, قارئ PDF, ${DEFAULT_SEO_KEYWORDS_AR}`
          : `free educational PDFs, digital books, PDF reader, ${DEFAULT_SEO_KEYWORDS}`,
      canonicalUrl,
      ogType: 'website',
      ogImage: `${cleanBase}/pwa-512x512.png`,
      jsonLd: [
        {
          '@type': 'CollectionPage',
          name: lang === 'ar' ? 'مكتبة Gerd Hub للكتب الرقمية' : 'Gerd Hub Digital Books & PDFs',
          inLanguage: [...SEO_SUPPORTED_LANGUAGES],
          url: canonicalUrl,
          isPartOf: { '@type': 'WebSite', name: 'Gerd Hub', url: cleanBase },
        },
        breadcrumbs,
        orgSchema,
        siteSchema,
      ],
    };
  }

  if (cleanPath.startsWith('/download/')) {
    const slug = cleanPath.slice('/download/'.length);
    const canonicalUrl = `${cleanBase}/download/${slug}`;
    const templateName = slug === 'rag-pdf-agent-template'
      ? 'RAG PDF Agent n8n Workflow Template'
      : 'AI Workflow Template';

    return {
      title: `Download Free ${templateName} | Gerd Hub`,
      description: 'Preparing your free verified n8n RAG PDF knowledge agent template. Download starts in 10 seconds.',
      keywords: `download template, n8n RAG agent, AI workflow, ${DEFAULT_SEO_KEYWORDS}`,
      canonicalUrl,
      ogType: 'website',
      ogImage: `${cleanBase}/pwa-512x512.png`,
      robots: 'noindex, nofollow',
      jsonLd: [siteSchema, orgSchema],
    };
  }

  const homeCanonical = `${cleanBase}/`;
  const homeTitle = lang === 'ar' ? DEFAULT_SEO_TITLE_AR : DEFAULT_SEO_TITLE;
  const homeDesc = lang === 'ar' ? DEFAULT_SEO_DESCRIPTION_AR : DEFAULT_SEO_DESCRIPTION;
  const homeKeywords = lang === 'ar' ? DEFAULT_SEO_KEYWORDS_AR : DEFAULT_SEO_KEYWORDS;
  const homeFaqSchema = buildFaqPageSchema(getHomepageFaqs(lang));

  return {
    title: homeTitle,
    description: homeDesc,
    keywords: homeKeywords,
    canonicalUrl: homeCanonical,
    ogType: 'website',
    ogImage: `${cleanBase}/pwa-512x512.png`,
    jsonLd: [siteSchema, orgSchema, homeFaqSchema],
  };
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function injectSeoIntoHtml(html: string, seo: SeoPayload): string {
  const safeTitle = escapeHtmlAttr(seo.title);
  const safeDesc = escapeHtmlAttr(seo.description);
  const safeKeywords = escapeHtmlAttr(seo.keywords);
  const safeCanonical = escapeHtmlAttr(seo.canonicalUrl);
  const safeOgImage = escapeHtmlAttr(seo.ogImage);
  const robotsDirective = seo.robots || 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
  const safeRobots = escapeHtmlAttr(robotsDirective);
  const graph = formatJsonLdGraph(seo.jsonLd);
  const safeJsonLd = JSON.stringify(graph).replace(/</g, '\\u003c');

  const hreflangTags = TARGETED_HREFLANG_CODES.map(
    (code) => `<link rel="alternate" hreflang="${code}" href="${safeCanonical}" />`
  );

  const seoHeadBlock = [
    `<title>${safeTitle}</title>`,
    `<meta name="description" content="${safeDesc}" />`,
    `<meta name="keywords" content="${safeKeywords}" />`,
    `<meta name="robots" content="${safeRobots}" />`,
    `<link rel="canonical" href="${safeCanonical}" />`,
    ...hreflangTags,
    `<meta property="og:site_name" content="Gerd Hub" />`,
    `<meta property="og:type" content="${seo.ogType}" />`,
    `<meta property="og:title" content="${safeTitle}" />`,
    `<meta property="og:description" content="${safeDesc}" />`,
    `<meta property="og:url" content="${safeCanonical}" />`,
    `<meta property="og:image" content="${safeOgImage}" />`,
    `<meta property="og:locale" content="en_US" />`,
    `<meta property="og:locale:alternate" content="am_ET" />`,
    `<meta property="og:locale:alternate" content="ar_AR" />`,
    `<meta property="og:locale:alternate" content="om_ET" />`,
    `<meta property="og:locale:alternate" content="ti_ET" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${safeTitle}" />`,
    `<meta name="twitter:description" content="${safeDesc}" />`,
    `<meta name="twitter:image" content="${safeOgImage}" />`,
    `<script id="gerd-seo-jsonld" type="application/ld+json">${safeJsonLd}</script>`,
  ].join('\n    ');

  if (html.includes('<!--GERD_SEO_START-->') && html.includes('<!--GERD_SEO_END-->')) {
    return html.replace(
      /<!--GERD_SEO_START-->[\s\S]*?<!--GERD_SEO_END-->/,
      `<!--GERD_SEO_START-->\n    ${seoHeadBlock}\n    <!--GERD_SEO_END-->`
    );
  }

  return html.replace('</head>', `    ${seoHeadBlock}\n  </head>`);
}
