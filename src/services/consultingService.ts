import {
  ConsultingBooking,
  ConsultingBookingStatus,
  ConsultingPackage,
  ConsultingPaymentMethod,
  ConsultingSettings,
  ConsultingTestimonial,
} from '../types';
import {
  safeClone,
  safeFinite,
  sanitizePlainText,
  sanitizeRichText,
  sanitizeTelegramHandle,
  sanitizeUrl,
} from '../utils/sanitize';
import { readLocalJson, writeLocalJson } from '../utils/storage';
import {
  dbQuery,
  isDemoMode,
  requireAuthorizedAdmin,
  supabase,
} from './supabaseClient';
import {
  DEFAULT_CUSTOM_METHODS,
  sanitizeCustomPaymentMethods,
} from './supportService';

export const CONSULTING_CACHE_KEYS = {
  packages: 'gerd_hub_consulting_packages_v1',
  settings: 'gerd_hub_consulting_settings_v1',
  bookings: 'gerd_hub_consulting_bookings_v1',
  testimonials: 'gerd_hub_consulting_testimonials_v1',
};

export const DEFAULT_CONSULTING_SETTINGS: ConsultingSettings = {
  id: 'default',
  is_open: true,
  status_note: 'Available Monday – Saturday · 09:00 – 20:00 EAT',
  status_note_am: 'ከሰኞ እስከ ቅዳሜ · ከጠዋቱ 3:00 – ምሽቱ 2:00 (EAT) ክፍት ነው',
  consultant_name: 'Gerd Hub Advisory',
  consultant_role: 'Mobile Architecture, EdTech & Digital Growth Lead',
  telebirr_number: '+251 911 234 567',
  telebirr_name: 'Gerd Hub Digital Services',
  telebirr_qr_url: '',
  cbe_account: '1000234567891',
  cbe_name: 'Gerd Hub Consulting PLC',
  bank_details:
    'Commercial Bank of Ethiopia (CBE) · Account: 1000234567891\nBank of Abyssinia · Account: 84519023',
  international_details:
    'PayPal / Wise: promptdotai@gmail.com\nInclude your booking email in the transfer note.',
  paypal_url: 'https://paypal.me/gerdhub',
  paypal_email: 'promptdotai@gmail.com',
  binance_pay_id: '482910375',
  binance_usdt_address: 'TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE',
  binance_network: 'TRC20 / BEP20 (USDT)',
  binance_qr_url: '',
  bybit_uid: '104928371',
  bybit_usdt_address: 'TJY8w4mZpL2xK9qR7vN3bM6cF1dH5eG8kW',
  bybit_network: 'TRC20 / BEP20 (USDT)',
  bybit_qr_url: '',
  custom_methods: DEFAULT_CUSTOM_METHODS,
  telegram_username: 'gerdhub_consulting',
  whatsapp_number: '+251911234567',
  updated_at: '2026-11-23T00:00:00Z',
};

export const DEFAULT_CONSULTING_PACKAGES: ConsultingPackage[] = [
  {
    id: 'pkg-quick-30m',
    title: '30-Min Quick Consultation',
    title_am: 'የ30 ደቂቃ ፈጣን ምክር',
    description:
      'Focused 1-on-1 diagnostic session to solve a specific technical roadblock, app architecture question, or digital growth challenge.',
    description_am:
      'የተወሰነ የቴክኒክ ችግርን፣ የመተግበሪያ መዋቅር ጥያቄን ወይም የዲጂታል ዕድገት መሰናክልን በፍጥነት ለመፍታት የተዘጋጀ የ1-ለ-1 የምክር ክፍለ ጊዜ።',
    duration: '30 min · Live Call',
    duration_am: '30 ደቂቃ · የቀጥታ ውይይት',
    price_etb: 1200,
    price_usd: 12,
    benefits: [
      'Direct 1-on-1 video or audio call',
      'Instant troubleshooting & action checklist',
      'Follow-up summary via Telegram / Email',
    ],
    benefits_am: [
      'ቀጥተኛ የ1-ለ-1 የቪዲዮ ወይም የድምፅ ውይይት',
      'ፈጣን የችግር መፍቻ እና የተግባር ዝርዝር',
      'ከውይይቱ በኋላ በቴሌግራም/ኢሜይል የሚላክ ማጠቃለያ',
    ],
    is_popular: false,
    active: true,
    sort_order: 1,
    created_at: '2026-11-20T09:00:00Z',
  },
  {
    id: 'pkg-strategy-60m',
    title: '1-Hour Deep Strategy Session',
    title_am: 'የ1 ሰዓት ጥልቅ ስትራቴጂካዊ ምክር',
    description:
      'Comprehensive product review, monetization blueprint (AdMob/AdSense/Payments), SEO growth audit, or full-stack architecture roadmap.',
    description_am:
      'ዝርዝር የምርት ግምገማ፣ የገቢ ማመንጫ ዕቅድ፣ የSEO ዕድገት ፍተሻ ወይም የተሟላ የሶፍትዌር አርክቴክቸር መንገድ-ካርታ (Roadmap)።',
    duration: '60 min · Strategy',
    duration_am: '60 ደቂቃ · ስትራቴጂ',
    price_etb: 2500,
    price_usd: 25,
    benefits: [
      'Full architecture, UX & monetization audit',
      'Tailored 30-day execution roadmap PDF',
      'Code, SEO & deployment security review',
      '48-hour priority Telegram follow-up Q&A',
    ],
    benefits_am: [
      'ሙሉ የአርክቴክቸር፣ የUI/UX እና የገቢ ስትራቴጂ ግምገማ',
      'የ30 ቀናት የአተገባበር መመሪያ PDF ሰነድ',
      'የኮድ፣ የSEO እና የደህንነት ፍተሻ',
      'ለ48 ሰዓታት ቀዳሚ የቴሌግራም ክትትል ድጋፍ',
    ],
    is_popular: true,
    active: true,
    sort_order: 2,
    created_at: '2026-11-20T10:00:00Z',
  },
  {
    id: 'pkg-vip-mentorship',
    title: 'VIP Full Project Mentorship',
    title_am: 'VIP ሙሉ የፕሮጀክት አማካሪነት',
    description:
      'End-to-end dedicated advisory from idea validation and MVP build through Play Store / web launch, Supabase setup, and scaling.',
    description_am:
      'ከሃሳብ ማረጋገጫ እና ከMVP ግንባታ ጀምሮ እስከ ማስጀመር (Launch)፣ Supabase ውቅረት እና ዕድገት ድረስ የሚዘልቅ ሙሉ የአማካሪነት አገልግሎት።',
    duration: '4 Weeks · 4×60 min',
    duration_am: '4 ሳምንታት · 4×60 ደቂቃ',
    price_etb: 9500,
    price_usd: 90,
    benefits: [
      '4 weekly 1-on-1 live deep-dive sessions',
      'Hands-on repo, database & deployment review',
      'Direct private Telegram/WhatsApp priority line',
      'Launch readiness & growth optimization',
    ],
    benefits_am: [
      'በሳምንት አንድ ጊዜ 4 የ1-ለ-1 ጥልቅ ክፍለ ጊዜዎች',
      'በቀጥታ የኮድ፣ የዳታቤዝ እና የማስጀመር ግምገማ',
      'ቀጥተኛ የግል ቴሌግራም/ዋትስአፕ ቅድሚያ መስመር',
      'ለገበያ ዝግጁነት እና የዕድገት ማመቻቸት',
    ],
    is_popular: false,
    active: true,
    sort_order: 3,
    created_at: '2026-11-20T11:00:00Z',
  },
];

const DEMO_CONSULTING_BOOKINGS: ConsultingBooking[] = [
  {
    id: 'bk-seed-101',
    package_id: 'pkg-strategy-60m',
    package_title: '1-Hour Deep Strategy Session',
    price_etb: 2500,
    price_usd: 25,
    full_name: 'Dawit Bekele',
    phone: '+251 911 458 210',
    email: 'dawit.bekele@example.com',
    contact_handle: '@dawit_dev',
    preferred_datetime: '2026-11-25T14:30',
    topic:
      'Looking to review our Android WebView payment integration with Telebirr and prepare our Supabase schema for production scale.',
    payment_method: 'telebirr',
    transaction_ref: 'TB-984210745',
    receipt_url: '',
    status: 'Pending',
    created_at: '2026-11-23T08:15:00Z',
  },
  {
    id: 'bk-seed-102',
    package_id: 'pkg-quick-30m',
    package_title: '30-Min Quick Consultation',
    price_etb: 1200,
    price_usd: 12,
    full_name: 'Selamawit Tadesse',
    phone: '+251 922 710 339',
    email: 'selam.tadesse@example.com',
    contact_handle: '@selam_t',
    preferred_datetime: '2026-11-24T10:00',
    topic:
      'SEO indexing checklist and Cloudflare Pages routing setup for our bilingual educational portal.',
    payment_method: 'cbe_birr',
    transaction_ref: 'FT26328X9104',
    receipt_url: '',
    status: 'Confirmed',
    created_at: '2026-11-22T15:40:00Z',
  },
];

export const DEFAULT_CONSULTING_TESTIMONIALS: ConsultingTestimonial[] = [
  {
    id: 't-1',
    client_name: 'Yared Hailu',
    client_role: 'Lead Mobile Architect',
    client_role_am: 'የሞባይል አርክቴክቸር መሪ',
    company: 'FinTech Addis',
    rating: 5,
    package_id: 'pkg-strategy-60m',
    package_title: '1-Hour Deep Strategy Session',
    comment:
      'The strategy session transformed our Telebirr payment integration architecture. In 60 minutes we diagnosed three major bottlenecks and streamlined our offline receipt sync.',
    comment_am:
      'የ1 ሰዓቱ ጥልቅ ስትራቴጂካዊ የምክር ክፍለ ጊዜ የቴሌብር ክፍያ አተገባበር አርክቴክቸራችንን በከፍተኛ ሁኔታ ቀይሮታል። በ60 ደቂቃ ውስጥ ቁልፍ የሆኑ የቴክኒክ መሰናክሎችን ለይተን ፈተናችንን ፈትተናል።',
    verified: true,
    created_at: '2026-11-21T14:00:00Z',
  },
  {
    id: 't-2',
    client_name: 'Bethelhem Girma',
    client_role: 'Co-Founder & CTO',
    client_role_am: 'መስራች እና የቴክኖሎጂ መሪ',
    company: 'EthioEdu Hub',
    rating: 5,
    package_id: 'pkg-vip-mentorship',
    package_title: 'VIP Full Project Mentorship',
    comment:
      'We booked the VIP Mentorship before launching our digital learning platform. Having a verified principal engineer review our Supabase RLS policies and caching saved us months of rework.',
    comment_am:
      'የዲጂታል ትምህርት መድረካችንን ከማስጀመራችን በፊት የVIP አማካሪነት አገልግሎትን ወስደናል። የSupabase ዳታቤዝ ደህንነት እና ከመስመር ውጭ የንባብ ካሽ አሰራርን መፈተሻ ማግኘታችን ወራት የሚፈጅ ድካምን አድኖልናል።',
    verified: true,
    created_at: '2026-11-19T10:30:00Z',
  },
  {
    id: 't-3',
    client_name: 'Samuel Tesfaye',
    client_role: 'Full-Stack Developer',
    client_role_am: 'የሶፍትዌር አልሚ',
    company: 'Indie Mobile Studio',
    rating: 5,
    package_id: 'pkg-quick-30m',
    package_title: '30-Min Quick Consultation',
    comment:
      'Fast, razor-sharp advice on Android WebView bridges and Play Store compliance. Answered every roadblock clearly and provided a crystal-clear checklist within minutes.',
    comment_am:
      'በAndroid WebView እና በGoogle Play Store መስፈርቶች ላይ እጅግ ፈጣን እና ጥርት ያለ ምክር አግኝቻለሁ። ሁሉንም ጥያቄዎቼን በግልጽ አስረድተው ተግባራዊ መመሪያ ሰጥተውኛል።',
    verified: true,
    created_at: '2026-11-18T16:15:00Z',
  },
  {
    id: 't-4',
    client_name: 'Meron Assefa',
    client_role: 'Head of Product',
    client_role_am: 'የምርት ክፍል ኃላፊ',
    company: 'AgriTech Ethiopia',
    rating: 5,
    package_id: 'pkg-strategy-60m',
    package_title: '1-Hour Deep Strategy Session',
    comment:
      'The best investment for our engineering roadmap. The consultation was pragmatic, deeply knowledgeable about local payment gateways, and delivered actionable results right away.',
    comment_am:
      'ለሶፍትዌር ዕድገት እቅዳችን የተሻለው ኢንቨስትመንት ነው። ምክሩ እጅግ ተግባራዊ፣ ስለ ሀገር ውስጥ የክፍያ መንገዶች በቂ እውቀት ያለው እና ወዲያውኑ ውጤት ያሳየ ነበር።',
    verified: true,
    created_at: '2026-11-16T11:45:00Z',
  },
];

function normalizePackagesList(rows: ConsultingPackage[]): ConsultingPackage[] {
  const safeRows = (Array.isArray(rows) ? rows : [])
    .filter((p) => p && typeof p.id === 'string' && p.title)
    .map((p, idx) => ({
      ...p,
      benefits: Array.isArray(p.benefits) ? p.benefits : [],
      benefits_am: Array.isArray(p.benefits_am) ? p.benefits_am : undefined,
      benefits_ar: Array.isArray(p.benefits_ar) ? p.benefits_ar : undefined,
      price_etb: Math.max(0, safeFinite(p.price_etb, 0)),
      price_usd: Math.max(0, safeFinite(p.price_usd, 0)),
      sort_order: safeFinite(p.sort_order, idx + 1),
      active: typeof p.active === 'boolean' ? p.active : true,
    }));

  safeRows.sort((a, b) => a.sort_order - b.sort_order);
  return safeRows;
}

export function getCachedConsultingPackages(): ConsultingPackage[] {
  const cached = readLocalJson<ConsultingPackage[]>(
    CONSULTING_CACHE_KEYS.packages,
    DEFAULT_CONSULTING_PACKAGES
  );
  const normalized = normalizePackagesList(cached);
  return normalized.length > 0 ? normalized : safeClone(DEFAULT_CONSULTING_PACKAGES);
}

export async function fetchConsultingPackages(
  includeInactive = false
): Promise<ConsultingPackage[]> {
  const local = getCachedConsultingPackages();
  const filterRows = (list: ConsultingPackage[]) =>
    includeInactive ? list : list.filter((p) => p.active !== false);

  if (isDemoMode || !supabase) {
    return filterRows(local);
  }

  const client = supabase;
  const rows = await dbQuery(
    async () => {
      const { data, error } = await client
        .from('consulting_packages')
        .select('*')
        .order('sort_order', { ascending: true });
      if (error) throw new Error(error.message);
      const list = normalizePackagesList((data as ConsultingPackage[]) || []);
      if (list.length > 0) {
        writeLocalJson(CONSULTING_CACHE_KEYS.packages, list);
        return list;
      }
      return local;
    },
    local
  );

  return filterRows(rows);
}

export function getCachedConsultingTestimonials(): ConsultingTestimonial[] {
  const cached = readLocalJson<ConsultingTestimonial[]>(
    CONSULTING_CACHE_KEYS.testimonials,
    DEFAULT_CONSULTING_TESTIMONIALS
  );
  return Array.isArray(cached) && cached.length > 0
    ? cached
    : safeClone(DEFAULT_CONSULTING_TESTIMONIALS);
}

export async function fetchConsultingTestimonials(): Promise<ConsultingTestimonial[]> {
  const local = getCachedConsultingTestimonials();
  if (isDemoMode || !supabase) {
    return local;
  }

  const client = supabase;
  return dbQuery(
    async () => {
      const { data, error } = await client
        .from('consulting_testimonials')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw new Error(error.message);
      const rows = (data as ConsultingTestimonial[]) || [];
      if (rows.length > 0) {
        writeLocalJson(CONSULTING_CACHE_KEYS.testimonials, rows);
        return rows;
      }
      return local;
    },
    local
  );
}

export async function saveConsultingPackage(
  pkg: Omit<ConsultingPackage, 'created_at'> & { created_at?: string }
): Promise<ConsultingPackage> {
  await requireAuthorizedAdmin();

  const record: ConsultingPackage = {
    id:
      sanitizePlainText(pkg.id, 80) ||
      `pkg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: sanitizePlainText(pkg.title, 140) || 'Consulting Session',
    title_am: pkg.title_am ? sanitizePlainText(pkg.title_am, 140) : undefined,
    description: sanitizeRichText(pkg.description, 2000),
    description_am: pkg.description_am
      ? sanitizeRichText(pkg.description_am, 2000)
      : undefined,
    duration: sanitizePlainText(pkg.duration, 60) || '60 min',
    duration_am: pkg.duration_am ? sanitizePlainText(pkg.duration_am, 60) : undefined,
    price_etb: Math.max(0, Math.round(safeFinite(pkg.price_etb, 0))),
    price_usd: Math.max(0, Math.round(safeFinite(pkg.price_usd, 0) * 100) / 100),
    benefits: Array.isArray(pkg.benefits)
      ? pkg.benefits.map((b) => sanitizePlainText(b, 160)).filter(Boolean)
      : [],
    benefits_am: Array.isArray(pkg.benefits_am)
      ? pkg.benefits_am.map((b) => sanitizePlainText(b, 160)).filter(Boolean)
      : undefined,
    is_popular: Boolean(pkg.is_popular),
    active: pkg.active !== false,
    sort_order: Math.max(1, Math.floor(safeFinite(pkg.sort_order, 1))),
    created_at: pkg.created_at || new Date().toISOString(),
  };

  if (pkg.title_ar?.trim()) record.title_ar = sanitizePlainText(pkg.title_ar, 140);
  if (pkg.description_ar?.trim()) record.description_ar = sanitizeRichText(pkg.description_ar, 2000);
  if (pkg.duration_ar?.trim()) record.duration_ar = sanitizePlainText(pkg.duration_ar, 60);
  if (Array.isArray(pkg.benefits_ar)) {
    const cleanAr = pkg.benefits_ar.map((b) => sanitizePlainText(b, 160)).filter(Boolean);
    if (cleanAr.length > 0) record.benefits_ar = cleanAr;
  }

  if (pkg.title_om?.trim()) record.title_om = sanitizePlainText(pkg.title_om, 140);
  if (pkg.description_om?.trim()) record.description_om = sanitizeRichText(pkg.description_om, 2000);
  if (pkg.duration_om?.trim()) record.duration_om = sanitizePlainText(pkg.duration_om, 60);
  if (Array.isArray(pkg.benefits_om)) {
    const cleanOm = pkg.benefits_om.map((b) => sanitizePlainText(b, 160)).filter(Boolean);
    if (cleanOm.length > 0) record.benefits_om = cleanOm;
  }

  if (pkg.title_ti?.trim()) record.title_ti = sanitizePlainText(pkg.title_ti, 140);
  if (pkg.description_ti?.trim()) record.description_ti = sanitizeRichText(pkg.description_ti, 2000);
  if (pkg.duration_ti?.trim()) record.duration_ti = sanitizePlainText(pkg.duration_ti, 60);
  if (Array.isArray(pkg.benefits_ti)) {
    const cleanTi = pkg.benefits_ti.map((b) => sanitizePlainText(b, 160)).filter(Boolean);
    if (cleanTi.length > 0) record.benefits_ti = cleanTi;
  }

  const current = getCachedConsultingPackages();
  const exists = current.some((p) => p.id === record.id);
  const nextLocal = normalizePackagesList(
    exists ? current.map((p) => (p.id === record.id ? record : p)) : [...current, record]
  );
  writeLocalJson(CONSULTING_CACHE_KEYS.packages, nextLocal);

  if (isDemoMode || !supabase) {
    return record;
  }

  const { data, error } = await supabase
    .from('consulting_packages')
    .upsert(record)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as ConsultingPackage;
}

export async function deleteConsultingPackage(id: string): Promise<void> {
  await requireAuthorizedAdmin();

  const current = getCachedConsultingPackages();
  writeLocalJson(
    CONSULTING_CACHE_KEYS.packages,
    current.filter((p) => p.id !== id)
  );

  if (isDemoMode || !supabase) {
    return;
  }

  const { error } = await supabase.from('consulting_packages').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

function mergeConsultingSettings(
  raw?: Partial<ConsultingSettings> | null
): ConsultingSettings {
  const merged = { ...DEFAULT_CONSULTING_SETTINGS, ...(raw || {}) };
  return {
    ...merged,
    binance_network: merged.binance_network || DEFAULT_CONSULTING_SETTINGS.binance_network,
    bybit_network: merged.bybit_network || DEFAULT_CONSULTING_SETTINGS.bybit_network,
    custom_methods: Array.isArray(raw?.custom_methods)
      ? sanitizeCustomPaymentMethods(raw.custom_methods)
      : safeClone(DEFAULT_CUSTOM_METHODS),
  };
}

export function getCachedConsultingSettings(): ConsultingSettings {
  const cached = readLocalJson<ConsultingSettings>(
    CONSULTING_CACHE_KEYS.settings,
    DEFAULT_CONSULTING_SETTINGS
  );
  return mergeConsultingSettings(cached);
}

export async function fetchConsultingSettings(): Promise<ConsultingSettings> {
  const local = getCachedConsultingSettings();
  if (isDemoMode || !supabase) {
    return local;
  }

  const client = supabase;
  return dbQuery(
    async () => {
      const { data, error } = await client
        .from('consulting_settings')
        .select('*')
        .limit(1)
        .maybeSingle();
      if (error) throw new Error(error.message);
      if (data) {
        const merged = mergeConsultingSettings(data as ConsultingSettings);
        writeLocalJson(CONSULTING_CACHE_KEYS.settings, merged);
        return merged;
      }
      return local;
    },
    local
  );
}

export async function saveConsultingSettings(
  settings: Omit<ConsultingSettings, 'updated_at'> & { updated_at?: string }
): Promise<ConsultingSettings> {
  await requireAuthorizedAdmin();

  const record: ConsultingSettings = {
    id: sanitizePlainText(settings.id, 40) || 'default',
    is_open: Boolean(settings.is_open),
    status_note: sanitizePlainText(settings.status_note || '', 180),
    status_note_am: sanitizePlainText(settings.status_note_am || '', 180),
    ...(settings.status_note_ar?.trim()
      ? { status_note_ar: sanitizePlainText(settings.status_note_ar, 180) }
      : {}),
    consultant_name:
      sanitizePlainText(settings.consultant_name, 120) ||
      DEFAULT_CONSULTING_SETTINGS.consultant_name,
    consultant_role: sanitizePlainText(settings.consultant_role || '', 140),
    telebirr_number: sanitizePlainText(settings.telebirr_number, 60),
    telebirr_name: sanitizePlainText(settings.telebirr_name, 120),
    telebirr_qr_url: sanitizeUrl(settings.telebirr_qr_url, { allowDataImage: true }),
    cbe_account: sanitizePlainText(settings.cbe_account, 60),
    cbe_name: sanitizePlainText(settings.cbe_name, 120),
    bank_details: sanitizeRichText(settings.bank_details, 1000),
    international_details: sanitizeRichText(settings.international_details, 1000),
    paypal_url: sanitizeUrl(settings.paypal_url),
    paypal_email: sanitizePlainText(settings.paypal_email || '', 160),
    binance_pay_id: sanitizePlainText(settings.binance_pay_id || '', 80),
    binance_usdt_address: sanitizePlainText(settings.binance_usdt_address || '', 160),
    binance_network:
      sanitizePlainText(settings.binance_network || '', 80) || 'TRC20 / BEP20 (USDT)',
    binance_qr_url: sanitizeUrl(settings.binance_qr_url, { allowDataImage: true }),
    bybit_uid: sanitizePlainText(settings.bybit_uid || '', 80),
    bybit_usdt_address: sanitizePlainText(settings.bybit_usdt_address || '', 160),
    bybit_network:
      sanitizePlainText(settings.bybit_network || '', 80) || 'TRC20 / BEP20 (USDT)',
    bybit_qr_url: sanitizeUrl(settings.bybit_qr_url, { allowDataImage: true }),
    custom_methods: sanitizeCustomPaymentMethods(settings.custom_methods || []),
    telegram_username: sanitizeTelegramHandle(settings.telegram_username) || 'gerdhub_consulting',
    whatsapp_number: sanitizePlainText(settings.whatsapp_number, 40),
    updated_at: new Date().toISOString(),
  };

  writeLocalJson(CONSULTING_CACHE_KEYS.settings, record);

  if (isDemoMode || !supabase) {
    return record;
  }

  const { data, error } = await supabase
    .from('consulting_settings')
    .upsert(record)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return mergeConsultingSettings(data as ConsultingSettings);
}

export function normalizeEthiopianPhone(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const digitsAndPlus = trimmed.replace(/[\s()-]/g, '');
  if (/^0[79]\d{8}$/.test(digitsAndPlus)) {
    return `+251${digitsAndPlus.slice(1)}`;
  }
  if (/^251[79]\d{8}$/.test(digitsAndPlus)) {
    return `+${digitsAndPlus}`;
  }
  if (/^\+2510[79]\d{8}$/.test(digitsAndPlus)) {
    return `+251${digitsAndPlus.slice(5)}`;
  }
  return trimmed;
}

export function isValidConsultingPhone(raw: string): boolean {
  const compact = raw.replace(/[\s()-]/g, '');
  // Accept Ethiopian (+251 9/7XXXXXXXX or 09/07XXXXXXXX) and international numbers (8-16 digits)
  if (/^(\+?251|0)[79]\d{8}$/.test(compact)) return true;
  return /^\+?\d{8,15}$/.test(compact);
}

const ALLOWED_RECEIPT_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
  'application/pdf',
]);

export async function uploadConsultingReceipt(file: File): Promise<string> {
  if (!file) throw new Error('No receipt file selected.');
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Receipt file must be smaller than 5 MB.');
  }
  const mime = (file.type || '').toLowerCase();
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  const isAllowedExt = ['png', 'jpg', 'jpeg', 'webp', 'gif', 'pdf'].includes(ext);
  if (
    ['svg', 'html', 'htm', 'js', 'mjs', 'xhtml', 'xml'].includes(ext) ||
    mime.includes('svg') ||
    mime.includes('html')
  ) {
    throw new Error('SVG or HTML files are not permitted. Upload JPG, PNG, WebP, or PDF.');
  }
  if (!isAllowedExt && !(mime && ALLOWED_RECEIPT_TYPES.has(mime))) {
    throw new Error('Unsupported receipt format. Upload JPG, PNG, WebP, or PDF.');
  }

  if (!isDemoMode && supabase) {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const filePath = `receipt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}-${safeName}`;
    const { error } = await supabase.storage.from('receipts').upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type || undefined,
    });
    if (error) {
      throw new Error(
        `Receipt upload failed (${error.message}). Verify the Supabase "receipts" bucket policy.`
      );
    }
    const { data } = supabase.storage.from('receipts').getPublicUrl(filePath);
    return data.publicUrl;
  }

  // Demo Mode: convert to compact Data URL for reliable local preview
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Unable to read receipt file locally.'));
    reader.readAsDataURL(file);
  });
}

export interface SubmitBookingInput {
  package_id: string;
  package_title: string;
  price_etb: number;
  price_usd: number;
  full_name: string;
  phone: string;
  email: string;
  contact_handle: string;
  preferred_datetime: string;
  topic: string;
  payment_method: ConsultingPaymentMethod;
  transaction_ref: string;
  receipt_url: string;
}

export async function submitConsultingBooking(
  input: SubmitBookingInput
): Promise<ConsultingBooking> {
  const fullName = sanitizePlainText(input.full_name, 120);
  const phone = sanitizePlainText(normalizeEthiopianPhone(input.phone), 40);
  const email = sanitizePlainText(input.email, 160).toLowerCase();
  const contactHandle = sanitizePlainText(input.contact_handle, 80);
  const preferredDatetime = sanitizePlainText(input.preferred_datetime, 60);
  const topic = sanitizeRichText(input.topic, 3000);
  const txRef = sanitizePlainText(input.transaction_ref, 120);
  const receiptUrl = sanitizeUrl(input.receipt_url, { allowDataImage: true });

  if (!fullName || !phone || !email || !contactHandle || !preferredDatetime || !topic) {
    throw new Error('Please fill in all required booking fields.');
  }
  if (!isValidConsultingPhone(phone)) {
    throw new Error('Enter a valid Ethiopian (+251) or international phone number.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    throw new Error('Enter a valid email address.');
  }
  if (!txRef && !receiptUrl) {
    throw new Error('Provide a Transaction Reference ID or upload a payment receipt screenshot.');
  }

  const record: ConsultingBooking = {
    id: `bk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    package_id: sanitizePlainText(input.package_id, 80),
    package_title: sanitizePlainText(input.package_title, 140),
    price_etb: Math.max(0, Math.round(safeFinite(input.price_etb, 0))),
    price_usd: Math.max(0, Math.round(safeFinite(input.price_usd, 0) * 100) / 100),
    full_name: fullName,
    phone,
    email,
    contact_handle: contactHandle,
    preferred_datetime: preferredDatetime,
    topic,
    payment_method: input.payment_method,
    transaction_ref: txRef,
    receipt_url: receiptUrl,
    status: 'Pending',
    created_at: new Date().toISOString(),
  };

  // Always cache locally so Admin Demo & offline checks stay consistent
  const localList = readLocalJson<ConsultingBooking[]>(
    CONSULTING_CACHE_KEYS.bookings,
    DEMO_CONSULTING_BOOKINGS
  );
  writeLocalJson(CONSULTING_CACHE_KEYS.bookings, [record, ...localList]);

  if (isDemoMode || !supabase) {
    return record;
  }

  const { data, error } = await supabase
    .from('consulting_bookings')
    .insert({
      id: record.id,
      package_id: record.package_id,
      package_title: record.package_title,
      price_etb: record.price_etb,
      price_usd: record.price_usd,
      full_name: record.full_name,
      phone: record.phone,
      email: record.email,
      contact_handle: record.contact_handle,
      preferred_datetime: record.preferred_datetime,
      topic: record.topic,
      payment_method: record.payment_method,
      transaction_ref: record.transaction_ref,
      receipt_url: record.receipt_url,
      status: record.status,
      created_at: record.created_at,
    })
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }
  return data as ConsultingBooking;
}

export async function fetchConsultingBookings(): Promise<ConsultingBooking[]> {
  await requireAuthorizedAdmin();

  const local = readLocalJson<ConsultingBooking[]>(
    CONSULTING_CACHE_KEYS.bookings,
    DEMO_CONSULTING_BOOKINGS
  );

  if (isDemoMode || !supabase) {
    return local;
  }

  const client = supabase;
  return dbQuery(
    async () => {
      const { data, error } = await client
        .from('consulting_bookings')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200);
      if (error) throw new Error(error.message);
      const rows = (data as ConsultingBooking[]) || [];
      writeLocalJson(CONSULTING_CACHE_KEYS.bookings, rows);
      return rows;
    },
    local
  );
}

export async function updateConsultingBookingStatus(
  bookingId: string,
  status: ConsultingBookingStatus
): Promise<ConsultingBooking | null> {
  await requireAuthorizedAdmin();

  const local = readLocalJson<ConsultingBooking[]>(
    CONSULTING_CACHE_KEYS.bookings,
    DEMO_CONSULTING_BOOKINGS
  );
  let updatedLocal: ConsultingBooking | null = null;
  const nextLocal = local.map((b) => {
    if (b.id === bookingId) {
      updatedLocal = { ...b, status };
      return updatedLocal;
    }
    return b;
  });
  writeLocalJson(CONSULTING_CACHE_KEYS.bookings, nextLocal);

  if (isDemoMode || !supabase) {
    return updatedLocal;
  }

  const { data, error } = await supabase
    .from('consulting_bookings')
    .update({ status })
    .eq('id', bookingId)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as ConsultingBooking;
}
