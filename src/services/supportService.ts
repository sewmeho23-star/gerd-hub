import {
  CustomPaymentMethod,
  SupportPaymentMethod,
  SupportSettings,
  SupporterPledge,
  SupporterPledgeStatus,
} from '../types';
import {
  safeClone,
  safeFinite,
  sanitizePlainText,
  sanitizeRichText,
  sanitizeUrl,
} from '../utils/sanitize';
import {
  dbQuery,
  isDemoMode,
  requireAuthorizedAdmin,
  supabase,
} from './supabaseClient';
import { readLocalJson, writeLocalJson } from '../utils/storage';

export const SUPPORT_CACHE_KEYS = {
  settings: 'gerd_hub_support_settings_v1',
  pledges: 'gerd_hub_supporter_pledges_v1',
};

export const DEFAULT_CUSTOM_METHODS: CustomPaymentMethod[] = [
  {
    id: 'custom-boa',
    name: 'Bank of Abyssinia (BOA)',
    account_or_address: '84519023',
    instructions: 'Transfer via Apollo / Abyssinia Mobile Banking and keep the FT reference.',
    active: true,
  },
  {
    id: 'custom-awash',
    name: 'Awash Bank / AwashBirr',
    account_or_address: '01320485910200',
    instructions: 'Send via AwashBirr or branch deposit and upload receipt.',
    active: true,
  },
];

export const DEFAULT_SUPPORT_SETTINGS: SupportSettings = {
  id: 'default',
  is_active: true,
  telebirr_number: '+251 911 234 567',
  telebirr_name: 'Gerd Hub Community Fund',
  telebirr_qr_url: '',
  cbe_account: '1000234567891',
  cbe_name: 'Gerd Hub Educational Foundation',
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
  monthly_goal_title: 'Monthly Server Hosting & Free APK Builds',
  monthly_goal_title_am: 'የወርሃዊ ሰርቨር እና የነጻ መተግበሪያዎች ድጋፍ ግብ',
  monthly_goal_target_etb: 50000,
  monthly_goal_current_etb: 34500,
  monthly_goal_percent: 69,
  updated_at: '2026-11-23T00:00:00Z',
};

export function sanitizeCustomPaymentMethods(raw: unknown): CustomPaymentMethod[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item) => item && typeof item === 'object')
    .map((item, idx) => {
      const rec = item as Partial<CustomPaymentMethod>;
      const name = sanitizePlainText(rec.name, 80);
      const account = sanitizePlainText(rec.account_or_address, 220);
      const instructions = sanitizeRichText(rec.instructions || '', 400);
      return {
        id: sanitizePlainText(rec.id, 60) || `custom-${Date.now()}-${idx}`,
        name,
        account_or_address: account,
        instructions: instructions || undefined,
        active: rec.active !== false,
      };
    })
    .filter((item) => Boolean(item.name && item.account_or_address));
}

function mergeSupportSettings(raw?: Partial<SupportSettings> | null): SupportSettings {
  const merged = { ...DEFAULT_SUPPORT_SETTINGS, ...(raw || {}) };
  return {
    ...merged,
    binance_network: merged.binance_network || DEFAULT_SUPPORT_SETTINGS.binance_network,
    bybit_network: merged.bybit_network || DEFAULT_SUPPORT_SETTINGS.bybit_network,
    custom_methods: Array.isArray(raw?.custom_methods)
      ? sanitizeCustomPaymentMethods(raw.custom_methods)
      : safeClone(DEFAULT_CUSTOM_METHODS),
  };
}

export const DEMO_SUPPORTER_PLEDGES: SupporterPledge[] = [
  {
    id: 'pledge-101',
    supporter_name: 'Henok Alemu',
    amount: 500,
    currency: 'ETB',
    payment_method: 'telebirr',
    transaction_ref: 'TB-8492014',
    message: 'Keep building amazing free educational tools and offline guides for Ethiopia!',
    is_anonymous: false,
    status: 'Approved',
    created_at: '2026-11-23T14:30:00Z',
  },
  {
    id: 'pledge-102',
    supporter_name: 'Dr. Mahlet Solomon',
    amount: 1000,
    currency: 'ETB',
    payment_method: 'cbe',
    transaction_ref: 'FT263198004',
    message: 'Proud to support free digital textbooks and accessible science manuals.',
    is_anonymous: false,
    status: 'Approved',
    created_at: '2026-11-22T18:15:00Z',
  },
  {
    id: 'pledge-103',
    supporter_name: 'Diaspora Supporter',
    amount: 25,
    currency: 'USD',
    payment_method: 'paypal',
    transaction_ref: 'PAYID-MT7910',
    message: 'Greetings from Washington DC! Keep this vital knowledge hub accessible.',
    is_anonymous: true,
    status: 'Approved',
    created_at: '2026-11-21T09:40:00Z',
  },
  {
    id: 'pledge-104',
    supporter_name: 'Binyam Worku',
    amount: 250,
    currency: 'ETB',
    payment_method: 'telebirr',
    transaction_ref: 'TB-7391028',
    message: 'Thank you for the offline PDF reader and verified APK packages.',
    is_anonymous: false,
    status: 'Approved',
    created_at: '2026-11-20T11:00:00Z',
  },
  {
    id: 'pledge-105',
    supporter_name: 'Rahel Bekele',
    amount: 15,
    currency: 'USDT',
    payment_method: 'binance',
    transaction_ref: 'BIN-902418',
    message: 'Sent USDT via Binance Pay to support free tech resources.',
    is_anonymous: false,
    status: 'Approved',
    created_at: '2026-11-19T16:20:00Z',
  },
];

export function getCachedSupportSettings(): SupportSettings {
  const cached = readLocalJson<SupportSettings>(
    SUPPORT_CACHE_KEYS.settings,
    DEFAULT_SUPPORT_SETTINGS
  );
  return mergeSupportSettings(cached);
}

export async function fetchSupportSettings(): Promise<SupportSettings> {
  const local = getCachedSupportSettings();
  if (isDemoMode || !supabase) {
    return local;
  }

  const client = supabase;
  return dbQuery(
    async () => {
      const { data, error } = await client
        .from('support_settings')
        .select('*')
        .limit(1)
        .maybeSingle();
      if (error) throw new Error(error.message);
      if (data) {
        const merged = mergeSupportSettings(data as SupportSettings);
        writeLocalJson(SUPPORT_CACHE_KEYS.settings, merged);
        return merged;
      }
      return local;
    },
    local
  );
}

export async function saveSupportSettings(
  settings: Omit<SupportSettings, 'updated_at'> & { updated_at?: string }
): Promise<SupportSettings> {
  await requireAuthorizedAdmin();

  const target = Math.max(1, Math.round(safeFinite(settings.monthly_goal_target_etb, 50000)));
  const current = Math.max(0, Math.round(safeFinite(settings.monthly_goal_current_etb, 0)));
  const calculatedPercent = Math.min(100, Math.max(0, Math.round((current / target) * 100)));

  const record: SupportSettings = {
    id: sanitizePlainText(settings.id, 40) || 'default',
    is_active: settings.is_active !== false,
    telebirr_number: sanitizePlainText(settings.telebirr_number, 60),
    telebirr_name: sanitizePlainText(settings.telebirr_name, 120),
    telebirr_qr_url: sanitizeUrl(settings.telebirr_qr_url, { allowDataImage: true }),
    cbe_account: sanitizePlainText(settings.cbe_account, 60),
    cbe_name: sanitizePlainText(settings.cbe_name, 120),
    paypal_url: sanitizeUrl(settings.paypal_url),
    paypal_email: sanitizePlainText(settings.paypal_email, 160),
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
    monthly_goal_title:
      sanitizePlainText(settings.monthly_goal_title, 140) ||
      DEFAULT_SUPPORT_SETTINGS.monthly_goal_title,
    monthly_goal_title_am: settings.monthly_goal_title_am
      ? sanitizePlainText(settings.monthly_goal_title_am, 140)
      : undefined,
    monthly_goal_target_etb: target,
    monthly_goal_current_etb: current,
    monthly_goal_percent:
      typeof settings.monthly_goal_percent === 'number' &&
      Number.isFinite(settings.monthly_goal_percent)
        ? Math.min(100, Math.max(0, Math.round(settings.monthly_goal_percent)))
        : calculatedPercent,
    updated_at: new Date().toISOString(),
  };

  writeLocalJson(SUPPORT_CACHE_KEYS.settings, record);

  if (isDemoMode || !supabase) {
    return record;
  }

  const { data, error } = await supabase
    .from('support_settings')
    .upsert(record)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return mergeSupportSettings(data as SupportSettings);
}

export function getCachedSupporterPledges(): SupporterPledge[] {
  const cached = readLocalJson<SupporterPledge[]>(
    SUPPORT_CACHE_KEYS.pledges,
    DEMO_SUPPORTER_PLEDGES
  );
  return Array.isArray(cached) && cached.length > 0 ? cached : safeClone(DEMO_SUPPORTER_PLEDGES);
}

export async function fetchSupporterPledges(
  includeAll = false
): Promise<SupporterPledge[]> {
  const local = getCachedSupporterPledges();
  const filterList = (list: SupporterPledge[]) =>
    includeAll ? list : list.filter((p) => p.status === 'Approved');

  if (isDemoMode || !supabase) {
    return filterList(local);
  }

  const client = supabase;
  const rows = await dbQuery(
    async () => {
      const query = client
        .from('supporter_pledges')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200);

      const { data, error } = await query;
      if (error) throw new Error(error.message);
      const list = (data as SupporterPledge[]) || [];
      if (list.length > 0) {
        writeLocalJson(SUPPORT_CACHE_KEYS.pledges, list);
        return list;
      }
      return local;
    },
    local
  );

  return filterList(rows);
}

export interface SubmitPledgeInput {
  supporter_name: string;
  amount: number;
  currency: 'ETB' | 'USD' | 'USDT';
  payment_method: SupportPaymentMethod | string;
  transaction_ref?: string;
  receipt_url?: string;
  message?: string;
  is_anonymous: boolean;
}

export async function submitSupporterPledge(
  input: SubmitPledgeInput
): Promise<SupporterPledge> {
  const isAnonymous = Boolean(input.is_anonymous);
  const rawName = sanitizePlainText(input.supporter_name, 100);
  const supporterName = isAnonymous || !rawName ? 'Anonymous Supporter' : rawName;
  const amount = Math.max(1, safeFinite(input.amount, 100));
  const txRef = sanitizePlainText(input.transaction_ref, 120);
  const receiptUrl = sanitizeUrl(input.receipt_url, { allowDataImage: true });
  const message = sanitizePlainText(input.message, 500);
  const paymentMethod = sanitizePlainText(String(input.payment_method || 'telebirr'), 60) || 'telebirr';
  const currency: 'ETB' | 'USD' | 'USDT' =
    input.currency === 'USDT' ? 'USDT' : input.currency === 'USD' ? 'USD' : 'ETB';

  const record: SupporterPledge = {
    id: `plg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    supporter_name: supporterName,
    amount,
    currency,
    payment_method: paymentMethod,
    transaction_ref: txRef,
    receipt_url: receiptUrl,
    message: message || undefined,
    is_anonymous: isAnonymous,
    status: 'Approved', // Auto-publish for immediate Wall of Fame gratification; Admin can reject/hide
    created_at: new Date().toISOString(),
  };

  const local = getCachedSupporterPledges();
  writeLocalJson(SUPPORT_CACHE_KEYS.pledges, [record, ...local]);

  if (isDemoMode || !supabase) {
    return record;
  }

  const { data, error } = await supabase
    .from('supporter_pledges')
    .insert({
      id: record.id,
      supporter_name: record.supporter_name,
      amount: record.amount,
      currency: record.currency,
      payment_method: record.payment_method,
      transaction_ref: record.transaction_ref,
      receipt_url: record.receipt_url,
      message: record.message,
      is_anonymous: record.is_anonymous,
      status: record.status,
      created_at: record.created_at,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as SupporterPledge;
}

export async function updateSupporterPledgeStatus(
  pledgeId: string,
  status: SupporterPledgeStatus
): Promise<SupporterPledge | null> {
  await requireAuthorizedAdmin();

  const local = getCachedSupporterPledges();
  let updated: SupporterPledge | null = null;
  const next = local.map((p) => {
    if (p.id === pledgeId) {
      updated = { ...p, status };
      return updated;
    }
    return p;
  });
  writeLocalJson(SUPPORT_CACHE_KEYS.pledges, next);

  if (isDemoMode || !supabase) {
    return updated;
  }

  const { data, error } = await supabase
    .from('supporter_pledges')
    .update({ status })
    .eq('id', pledgeId)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as SupporterPledge;
}

export async function deleteSupporterPledge(pledgeId: string): Promise<void> {
  await requireAuthorizedAdmin();

  const local = getCachedSupporterPledges();
  writeLocalJson(
    SUPPORT_CACHE_KEYS.pledges,
    local.filter((p) => p.id !== pledgeId)
  );

  if (isDemoMode || !supabase) {
    return;
  }

  const { error } = await supabase.from('supporter_pledges').delete().eq('id', pledgeId);
  if (error) throw new Error(error.message);
}

const ALLOWED_SUPPORT_IMAGE_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
]);
const ALLOWED_SUPPORT_IMAGE_EXTS = new Set(['png', 'jpg', 'jpeg', 'webp', 'gif']);

export async function uploadSupportReceiptOrQr(file: File): Promise<string> {
  if (!file) throw new Error('No file selected.');
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Image file must be smaller than 5 MB.');
  }
  const mime = (file.type || '').toLowerCase();
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  if (
    ['svg', 'html', 'htm', 'js', 'mjs', 'xhtml', 'xml'].includes(ext) ||
    mime.includes('svg') ||
    mime.includes('html')
  ) {
    throw new Error('SVG or HTML files are not permitted. Upload PNG, JPG, WebP, or GIF.');
  }
  if (!ALLOWED_SUPPORT_IMAGE_EXTS.has(ext) && !(mime && ALLOWED_SUPPORT_IMAGE_MIMES.has(mime))) {
    throw new Error('Unsupported image format. Upload PNG, JPG, WebP, or GIF.');
  }

  if (!isDemoMode && supabase) {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const filePath = `support-${Date.now()}-${safeName}`;
    const { error } = await supabase.storage.from('media-assets').upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type || undefined,
    });
    if (!error) {
      const { data } = supabase.storage.from('media-assets').getPublicUrl(filePath);
      return data.publicUrl;
    }
  }

  // Local Data URL fallback
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read file locally.'));
    reader.readAsDataURL(file);
  });
}
