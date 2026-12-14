export enum NavTab {
  Home = 'home',
  News = 'news',
  Apps = 'apps',
  Books = 'books',
  Tools = 'tools',
  Settings = 'settings',
}

export enum FontSizePreference {
  Small = 'small',
  Medium = 'medium',
  Large = 'large',
}

export type AppLanguage = 'en' | 'am' | 'ar' | 'om' | 'ti';

export enum AdminStudioTab {
  News = 'news',
  Apps = 'apps',
  Books = 'books',
  Media = 'media',
  Manage = 'manage',
  Referrals = 'referrals',
  Ads = 'ads',
  Social = 'social',
  Consulting = 'consulting',
  Support = 'support',
  Requests = 'requests',
  Features = 'features',
  Templates = 'templates',
}

export type SocialPlatformId = 'x' | 'linkedin' | 'facebook';

export interface SocialAccountSummary {
  displayName: string;
  handle: string;
  profileUrl?: string;
  connectedAt: string;
}

export interface SocialPlatformStatus {
  platform: SocialPlatformId;
  label: string;
  configured: boolean;
  requiredEnvVars: string[];
  connected: boolean;
  account: SocialAccountSummary | null;
}

export interface SocialStatusResponse {
  callbackUrl: string;
  platforms: SocialPlatformStatus[];
}

export interface SocialShareResult {
  platform: SocialPlatformId;
  ok: boolean;
  postUrl?: string;
  externalId?: string;
  error?: string;
}

export interface SocialShareRecord {
  id: string;
  articleId: string;
  articleTitle: string;
  sharedAt: string;
  results: SocialShareResult[];
}

export type AdSlotId = 'top_banner' | 'feed_banner' | 'sticky_bottom';

export interface AdConfig {
  id: string;
  slot: AdSlotId;
  enabled: boolean;
  image_url: string;
  target_url: string;
  snippet_html: string;
  alt_text: string;
  updated_at: string;
}

export interface AdPolicySettings {
  strictMode: boolean;
  adsTxtContent: string;
  updated_at?: string;
}


export interface ResolvedMedia {
  originalUrl: string;
  title: string;
  platform: string;
  mediaType: 'video' | 'audio' | 'image' | 'embed' | 'link';
  previewUrl: string;
  thumbnailUrl?: string;
  downloadUrl?: string;
  embedUrl?: string;
  duration?: string;
  usedFallback: boolean;
}

export interface NewsMediaSlide {
  type: 'image' | 'video';
  url: string;
  caption?: string;
  poster_url?: string;
}

export interface NewsItem {
  id: string;
  slug?: string;
  title: string;
  title_am?: string;
  title_ar?: string;
  title_om?: string;
  title_ti?: string;
  excerpt: string;
  excerpt_am?: string;
  excerpt_ar?: string;
  excerpt_om?: string;
  excerpt_ti?: string;
  content: string;
  content_am?: string;
  content_ar?: string;
  content_om?: string;
  content_ti?: string;
  thumbnail_url: string;
  media_gallery: NewsMediaSlide[];
  category: string;
  category_am?: string;
  category_ar?: string;
  category_om?: string;
  category_ti?: string;
  tags?: string[];
  created_at: string;
}

export interface AppVersionHistory {
  version: string;
  size_mb?: number | string;
  download_url: string;
  release_date?: string;
}

export interface AppItem {
  id: string;
  slug?: string;
  title: string;
  title_am?: string;
  title_ar?: string;
  title_om?: string;
  title_ti?: string;
  developer: string;
  version: string;
  size_mb: number;
  downloads: number;
  category: string;
  category_am?: string;
  category_ar?: string;
  category_om?: string;
  category_ti?: string;
  tags?: string[];
  description: string;
  description_am?: string;
  description_ar?: string;
  description_om?: string;
  description_ti?: string;
  icon_url: string;
  thumbnail_url: string;
  screenshots: string[];
  apk_url: string;
  package_name?: string;
  min_android?: string;
  sha256_hash?: string;
  virustotal_url?: string;
  old_versions?: AppVersionHistory[];
  rating_avg?: number;
  rating_count?: number;
  created_at: string;
}

export interface BookItem {
  id: string;
  slug?: string;
  title: string;
  title_am?: string;
  title_ar?: string;
  title_om?: string;
  title_ti?: string;
  author: string;
  author_am?: string;
  author_ar?: string;
  author_om?: string;
  author_ti?: string;
  description: string;
  description_am?: string;
  description_ar?: string;
  description_om?: string;
  description_ti?: string;
  page_count: number;
  cover_url: string;
  pdf_url: string;
  reads_count: number;
  category?: string;
  category_am?: string;
  category_ar?: string;
  category_om?: string;
  category_ti?: string;
  tags?: string[];
  rating_avg?: number;
  rating_count?: number;
  created_at: string;
}

export interface SeoPayload {
  title: string;
  description: string;
  keywords: string;
  canonicalUrl: string;
  ogType: 'website' | 'article';
  ogImage: string;
  jsonLd: Array<Record<string, unknown>>;
  robots?: string;
}

export interface MediaItem {
  id: string;
  type: 'photo' | 'video' | 'audio';
  title: string;
  caption: string;
  resolution_or_duration: string;
  thumbnail_url: string;
  file_url: string;
  poster_url?: string;
  views_count: number;
  created_at: string;
}

export interface FaqEntry {
  question: string;
  answer: string;
}

export interface ReferralVisit {
  id: string;
  ref_code: string;
  landing_path: string;
  user_agent: string;
  created_at: string;
}

export interface ReferralLeaderboardEntry {
  code: string;
  clicks: number;
  conversions: number;
  conversionRate: number;
  topLandingPath: string;
  lastVisitAt: string;
}

export interface ToastNotice {
  id: string;
  message: string;
  variant: 'info' | 'success' | 'warning' | 'error';
}

export interface CustomPaymentMethod {
  id: string;
  name: string;
  account_or_address: string;
  instructions?: string;
  active: boolean;
}

export type ConsultingPaymentMethod =
  | 'telebirr'
  | 'cbe_birr'
  | 'bank_transfer'
  | 'paypal'
  | 'binance'
  | 'bybit'
  | 'custom'
  | 'international';

export type ConsultingBookingStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Completed'
  | 'Cancelled';

export interface ConsultingPackage {
  id: string;
  title: string;
  title_am?: string;
  title_ar?: string;
  title_om?: string;
  title_ti?: string;
  description: string;
  description_am?: string;
  description_ar?: string;
  description_om?: string;
  description_ti?: string;
  duration: string;
  duration_am?: string;
  duration_ar?: string;
  duration_om?: string;
  duration_ti?: string;
  price_etb: number;
  price_usd: number;
  benefits: string[];
  benefits_am?: string[];
  benefits_ar?: string[];
  benefits_om?: string[];
  benefits_ti?: string[];
  is_popular?: boolean;
  active: boolean;
  sort_order: number;
  created_at: string;
}

export interface ConsultingSettings {
  id: string;
  is_open: boolean;
  status_note?: string;
  status_note_am?: string;
  status_note_ar?: string;
  status_note_om?: string;
  status_note_ti?: string;
  consultant_name: string;
  consultant_role?: string;
  telebirr_number: string;
  telebirr_name: string;
  telebirr_qr_url?: string;
  cbe_account: string;
  cbe_name: string;
  bank_details: string;
  international_details: string;
  paypal_url?: string;
  paypal_email?: string;
  binance_pay_id?: string;
  binance_usdt_address?: string;
  binance_network?: string;
  binance_qr_url?: string;
  bybit_uid?: string;
  bybit_usdt_address?: string;
  bybit_network?: string;
  bybit_qr_url?: string;
  custom_methods?: CustomPaymentMethod[];
  telegram_username: string;
  whatsapp_number: string;
  updated_at: string;
}

export interface ConsultingBooking {
  id: string;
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
  status: ConsultingBookingStatus;
  admin_notes?: string;
  created_at: string;
}

export interface ConsultingTestimonial {
  id: string;
  client_name: string;
  client_role: string;
  client_role_am?: string;
  client_role_ar?: string;
  client_role_om?: string;
  client_role_ti?: string;
  client_avatar?: string;
  company?: string;
  rating: number;
  package_id?: string;
  package_title?: string;
  comment: string;
  comment_am?: string;
  comment_ar?: string;
  comment_om?: string;
  comment_ti?: string;
  verified: boolean;
  created_at: string;
}

export type SupportPaymentMethod =
  | 'telebirr'
  | 'cbe'
  | 'paypal'
  | 'binance'
  | 'bybit'
  | 'other';

export type SupporterPledgeStatus = 'Approved' | 'Pending' | 'Rejected';

export interface SupportSettings {
  id: string;
  is_active: boolean;
  telebirr_number: string;
  telebirr_name: string;
  telebirr_qr_url?: string;
  cbe_account: string;
  cbe_name: string;
  paypal_url: string;
  paypal_email: string;
  binance_pay_id?: string;
  binance_usdt_address?: string;
  binance_network?: string;
  binance_qr_url?: string;
  bybit_uid?: string;
  bybit_usdt_address?: string;
  bybit_network?: string;
  bybit_qr_url?: string;
  custom_methods?: CustomPaymentMethod[];
  monthly_goal_title: string;
  monthly_goal_title_am?: string;
  monthly_goal_title_ar?: string;
  monthly_goal_title_om?: string;
  monthly_goal_title_ti?: string;
  monthly_goal_target_etb: number;
  monthly_goal_current_etb: number;
  monthly_goal_percent: number;
  updated_at: string;
}

export interface SupporterPledge {
  id: string;
  supporter_name: string;
  amount: number;
  currency: 'ETB' | 'USD' | 'USDT';
  payment_method: SupportPaymentMethod | string;
  transaction_ref?: string;
  receipt_url?: string;
  message?: string;
  is_anonymous: boolean;
  status: SupporterPledgeStatus;
  created_at: string;
}

export interface SiteFeatures {
  support_donations: boolean; // When OFF: hide Top Header "Donate" button and Support/Donate banner
  premium_consulting: boolean; // When OFF: hide "Premium Consulting" section and booking buttons
  ai_background_remover: boolean; // When OFF: hide AI Background Remover tool card from Home screen
  community_requests: boolean; // When OFF: hide "Request an App or Book" section from main site
  user_comments: boolean; // When OFF: hide comment submission box inside App, Book, and Blog detail modals
  updated_at?: string;
}

export const DEFAULT_SITE_FEATURES: SiteFeatures = {
  support_donations: true,
  premium_consulting: true,
  ai_background_remover: true,
  community_requests: true,
  user_comments: true,
};

export interface TemplateItem {
  id: string;
  title: string;
  slug: string;
  file_name: string;
  size_kb: number;
  description?: string;
  json_content: string;
  created_at?: string;
}

