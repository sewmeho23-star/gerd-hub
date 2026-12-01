import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import { I18N } from '../i18n';
import {
  deleteConsultingPackage,
  fetchConsultingBookings,
  fetchConsultingPackages,
  fetchConsultingSettings,
  saveConsultingPackage,
  saveConsultingSettings,
} from '../services/consultingService';
import { uploadSupportReceiptOrQr } from '../services/supportService';
import {
  AppLanguage,
  ConsultingBooking,
  ConsultingBookingStatus,
  ConsultingPackage,
  ConsultingPaymentMethod,
  ConsultingSettings,
} from '../types';
import { formatPublishedDate } from '../utils/formatters';
import { sanitizeUrl } from '../utils/sanitize';
import { CustomPaymentMethodsBuilder } from './CustomPaymentMethodsBuilder';

interface AdminConsultingTabProps {
  lang: AppLanguage;
  packages: ConsultingPackage[];
  settings: ConsultingSettings;
  onConsultingDataChanged: () => Promise<void>;
  onToast: (message: string, variant?: 'info' | 'success' | 'warning' | 'error') => void;
  onAuthError?: (err: unknown) => void;
}

type ConsultingSubTab = 'bookings' | 'packages' | 'settings';

const SUPABASE_CONSULTING_SQL = `-- Run in Supabase SQL Editor for Live Consulting Persistence
create table if not exists public.consulting_settings (
  id text primary key default 'default',
  is_open boolean not null default true,
  status_note text,
  status_note_am text,
  consultant_name text not null,
  consultant_role text,
  telebirr_number text,
  telebirr_name text,
  telebirr_qr_url text,
  cbe_account text,
  cbe_name text,
  bank_details text,
  international_details text,
  paypal_url text,
  paypal_email text,
  binance_pay_id text,
  binance_usdt_address text,
  binance_network text default 'TRC20 / BEP20 (USDT)',
  binance_qr_url text,
  bybit_uid text,
  bybit_usdt_address text,
  bybit_network text default 'TRC20 / BEP20 (USDT)',
  bybit_qr_url text,
  custom_methods jsonb default '[]'::jsonb,
  telegram_username text,
  whatsapp_number text,
  updated_at timestamptz default now()
);

-- If upgrading an existing consulting_settings table:
alter table public.consulting_settings
  add column if not exists telebirr_qr_url text,
  add column if not exists paypal_url text,
  add column if not exists paypal_email text,
  add column if not exists binance_pay_id text,
  add column if not exists binance_usdt_address text,
  add column if not exists binance_network text default 'TRC20 / BEP20 (USDT)',
  add column if not exists binance_qr_url text,
  add column if not exists bybit_uid text,
  add column if not exists bybit_usdt_address text,
  add column if not exists bybit_network text default 'TRC20 / BEP20 (USDT)',
  add column if not exists bybit_qr_url text,
  add column if not exists custom_methods jsonb default '[]'::jsonb;

create table if not exists public.consulting_packages (
  id text primary key,
  title text not null,
  title_am text,
  description text not null,
  description_am text,
  duration text not null,
  duration_am text,
  price_etb numeric not null default 0,
  price_usd numeric not null default 0,
  benefits jsonb not null default '[]'::jsonb,
  benefits_am jsonb,
  is_popular boolean default false,
  active boolean default true,
  sort_order int default 1,
  created_at timestamptz default now()
);

create table if not exists public.consulting_bookings (
  id text primary key,
  package_id text not null,
  package_title text not null,
  price_etb numeric not null default 0,
  price_usd numeric not null default 0,
  full_name text not null,
  phone text not null,
  email text not null,
  contact_handle text not null,
  preferred_datetime text not null,
  topic text not null,
  payment_method text not null,
  transaction_ref text,
  receipt_url text,
  status text not null default 'Pending',
  admin_notes text,
  created_at timestamptz default now()
);`;

export const AdminConsultingTab: React.FC<AdminConsultingTabProps> = ({
  lang,
  packages: initialPackages,
  settings: initialSettings,
  onConsultingDataChanged,
  onToast,
  onAuthError,
}) => {
  const t = I18N[lang];
  const [subTab, setSubTab] = useState<ConsultingSubTab>('bookings');

  // Bookings state
  const [bookings, setBookings] = useState<ConsultingBooking[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'ALL' | ConsultingBookingStatus>('ALL');
  const [updatingBookingId, setUpdatingBookingId] = useState<string | null>(null);
  const [inspectReceiptBooking, setInspectReceiptBooking] =
    useState<ConsultingBooking | null>(null);

  // Packages state
  const [packages, setPackages] = useState<ConsultingPackage[]>(initialPackages);
  const [editingPkg, setEditingPkg] = useState<ConsultingPackage | null>(null);
  const [pkgTitle, setPkgTitle] = useState('');
  const [pkgTitleAm, setPkgTitleAm] = useState('');
  const [pkgTitleAr, setPkgTitleAr] = useState('');
  const [pkgTitleOm, setPkgTitleOm] = useState('');
  const [pkgTitleTi, setPkgTitleTi] = useState('');
  const [pkgDesc, setPkgDesc] = useState('');
  const [pkgDescAm, setPkgDescAm] = useState('');
  const [pkgDescAr, setPkgDescAr] = useState('');
  const [pkgDescOm, setPkgDescOm] = useState('');
  const [pkgDescTi, setPkgDescTi] = useState('');
  const [pkgDuration, setPkgDuration] = useState('60 min');
  const [pkgDurationAm, setPkgDurationAm] = useState('60 ደቂቃ');
  const [pkgDurationAr, setPkgDurationAr] = useState('60 دقيقة');
  const [pkgDurationOm, setPkgDurationOm] = useState('');
  const [pkgDurationTi, setPkgDurationTi] = useState('');
  const [pkgPriceEtb, setPkgPriceEtb] = useState('2500');
  const [pkgPriceUsd, setPkgPriceUsd] = useState('25');
  const [pkgBenefits, setPkgBenefits] = useState('');
  const [pkgBenefitsAm, setPkgBenefitsAm] = useState('');
  const [pkgBenefitsAr, setPkgBenefitsAr] = useState('');
  const [pkgBenefitsOm, setPkgBenefitsOm] = useState('');
  const [pkgBenefitsTi, setPkgBenefitsTi] = useState('');
  const [pkgPopular, setPkgPopular] = useState(false);
  const [pkgActive, setPkgActive] = useState(true);
  const [pkgSortOrder, setPkgSortOrder] = useState('1');
  const [savingPkg, setSavingPkg] = useState(false);
  const [confirmDeletePkgId, setConfirmDeletePkgId] = useState<string | null>(null);

  // Settings state
  const [settingsDraft, setSettingsDraft] = useState<ConsultingSettings>(initialSettings);
  const [savingSettings, setSavingSettings] = useState(false);
  const [uploadingQrTarget, setUploadingQrTarget] = useState<
    'telebirr' | 'binance' | 'bybit' | null
  >(null);
  const [showSqlHelper, setShowSqlHelper] = useState(false);

  const loadBookings = useCallback(async () => {
    setLoadingBookings(true);
    try {
      const rows = await fetchConsultingBookings();
      setBookings(rows);
    } catch (err) {
      onAuthError?.(err);
    } finally {
      setLoadingBookings(false);
    }
  }, [onAuthError]);

  const reloadAdminConsulting = useCallback(async () => {
    try {
      const [pkgs, cfg] = await Promise.all([
        fetchConsultingPackages(true),
        fetchConsultingSettings(),
      ]);
      setPackages(pkgs);
      setSettingsDraft(cfg);
      await loadBookings();
    } catch (err) {
      onAuthError?.(err);
    }
  }, [loadBookings, onAuthError]);

  useEffect(() => {
    void reloadAdminConsulting();
  }, [reloadAdminConsulting]);

  const pendingCount = useMemo(
    () => bookings.filter((b) => b.status === 'Pending').length,
    [bookings]
  );

  const filteredBookings = useMemo(() => {
    if (statusFilter === 'ALL') return bookings;
    return bookings.filter((b) => b.status === statusFilter);
  }, [bookings, statusFilter]);

  const resetPackageForm = () => {
    setEditingPkg(null);
    setPkgTitle('');
    setPkgTitleAm('');
    setPkgTitleAr('');
    setPkgTitleOm('');
    setPkgTitleTi('');
    setPkgDesc('');
    setPkgDescAm('');
    setPkgDescAr('');
    setPkgDescOm('');
    setPkgDescTi('');
    setPkgDuration('60 min');
    setPkgDurationAm('60 ደቂቃ');
    setPkgDurationAr('60 دقيقة');
    setPkgDurationOm('');
    setPkgDurationTi('');
    setPkgPriceEtb('2500');
    setPkgPriceUsd('25');
    setPkgBenefits('');
    setPkgBenefitsAm('');
    setPkgBenefitsAr('');
    setPkgBenefitsOm('');
    setPkgBenefitsTi('');
    setPkgPopular(false);
    setPkgActive(true);
    setPkgSortOrder(String(packages.length + 1));
  };

  const loadPkgForEdit = (pkg: ConsultingPackage) => {
    setEditingPkg(pkg);
    setPkgTitle(pkg.title);
    setPkgTitleAm(pkg.title_am || '');
    setPkgTitleAr(pkg.title_ar || '');
    setPkgTitleOm(pkg.title_om || '');
    setPkgTitleTi(pkg.title_ti || '');
    setPkgDesc(pkg.description);
    setPkgDescAm(pkg.description_am || '');
    setPkgDescAr(pkg.description_ar || '');
    setPkgDescOm(pkg.description_om || '');
    setPkgDescTi(pkg.description_ti || '');
    setPkgDuration(pkg.duration);
    setPkgDurationAm(pkg.duration_am || '');
    setPkgDurationAr(pkg.duration_ar || '');
    setPkgDurationOm(pkg.duration_om || '');
    setPkgDurationTi(pkg.duration_ti || '');
    setPkgPriceEtb(String(pkg.price_etb));
    setPkgPriceUsd(String(pkg.price_usd));
    setPkgBenefits(pkg.benefits.join('\n'));
    setPkgBenefitsAm((pkg.benefits_am || []).join('\n'));
    setPkgBenefitsAr((pkg.benefits_ar || []).join('\n'));
    setPkgBenefitsOm((pkg.benefits_om || []).join('\n'));
    setPkgBenefitsTi((pkg.benefits_ti || []).join('\n'));
    setPkgPopular(Boolean(pkg.is_popular));
    setPkgActive(pkg.active !== false);
    setPkgSortOrder(String(pkg.sort_order));
  };

  const handleSavePackage = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPkg(true);
    try {
      const benefitsList = pkgBenefits
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const benefitsAmList = pkgBenefitsAm
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const benefitsArList = pkgBenefitsAr
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const benefitsOmList = pkgBenefitsOm
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const benefitsTiList = pkgBenefitsTi
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

      await saveConsultingPackage({
        id: editingPkg?.id || `pkg-${Date.now()}`,
        title: pkgTitle,
        title_am: pkgTitleAm || undefined,
        title_ar: pkgTitleAr || undefined,
        title_om: pkgTitleOm || undefined,
        title_ti: pkgTitleTi || undefined,
        description: pkgDesc,
        description_am: pkgDescAm || undefined,
        description_ar: pkgDescAr || undefined,
        description_om: pkgDescOm || undefined,
        description_ti: pkgDescTi || undefined,
        duration: pkgDuration,
        duration_am: pkgDurationAm || undefined,
        duration_ar: pkgDurationAr || undefined,
        duration_om: pkgDurationOm || undefined,
        duration_ti: pkgDurationTi || undefined,
        price_etb: Number(pkgPriceEtb) || 0,
        price_usd: Number(pkgPriceUsd) || 0,
        benefits: benefitsList.length > 0 ? benefitsList : ['1-on-1 expert consultation'],
        benefits_am: benefitsAmList.length > 0 ? benefitsAmList : undefined,
        benefits_ar: benefitsArList.length > 0 ? benefitsArList : undefined,
        benefits_om: benefitsOmList.length > 0 ? benefitsOmList : undefined,
        benefits_ti: benefitsTiList.length > 0 ? benefitsTiList : undefined,
        is_popular: pkgPopular,
        active: pkgActive,
        sort_order: Number(pkgSortOrder) || 1,
        created_at: editingPkg?.created_at,
      });

      const refreshed = await fetchConsultingPackages(true);
      setPackages(refreshed);
      await onConsultingDataChanged();
      resetPackageForm();
      onToast(t.adminConsultingPackageSaved, 'success');
    } catch (err) {
      onAuthError?.(err);
      onToast(err instanceof Error ? err.message : 'Failed to save package', 'error');
    } finally {
      setSavingPkg(false);
    }
  };

  const handleDeletePackage = async (id: string) => {
    try {
      await deleteConsultingPackage(id);
      const refreshed = await fetchConsultingPackages(true);
      setPackages(refreshed);
      await onConsultingDataChanged();
      setConfirmDeletePkgId(null);
      if (editingPkg?.id === id) resetPackageForm();
      onToast(t.adminConsultingPackageDeleted, 'success');
    } catch (err) {
      onAuthError?.(err);
      onToast(err instanceof Error ? err.message : 'Failed to delete package', 'error');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const saved = await saveConsultingSettings(settingsDraft);
      setSettingsDraft(saved);
      await onConsultingDataChanged();
      onToast(t.adminConsultingSettingsSaved, 'success');
    } catch (err) {
      onAuthError?.(err);
      onToast(err instanceof Error ? err.message : 'Failed to save settings', 'error');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleConsultingQrUpload = async (
    target: 'telebirr' | 'binance' | 'bybit',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingQrTarget(target);
    try {
      const url = await uploadSupportReceiptOrQr(file);
      setSettingsDraft((prev) => ({
        ...prev,
        ...(target === 'telebirr' ? { telebirr_qr_url: url } : {}),
        ...(target === 'binance' ? { binance_qr_url: url } : {}),
        ...(target === 'bybit' ? { bybit_qr_url: url } : {}),
      }));
      onToast('QR code image uploaded', 'success');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'QR upload failed', 'error');
    } finally {
      setUploadingQrTarget(null);
    }
  };

  const handleStatusChange = async (
    bookingId: string,
    nextStatus: ConsultingBookingStatus
  ) => {
    setUpdatingBookingId(bookingId);
    try {
      const { updateConsultingBookingStatus } = await import(
        '../services/consultingService'
      );
      const updated = await updateConsultingBookingStatus(bookingId, nextStatus);
      if (updated) {
        setBookings((prev) => prev.map((b) => (b.id === bookingId ? updated : b)));
        if (inspectReceiptBooking?.id === bookingId) {
          setInspectReceiptBooking(updated);
        }
      }
      onToast(t.adminConsultingStatusUpdated, 'success');
    } catch (err) {
      onAuthError?.(err);
      onToast(
        err instanceof Error ? err.message : 'Unable to update booking status',
        'error'
      );
    } finally {
      setUpdatingBookingId(null);
    }
  };

  const getStatusBadge = (status: ConsultingBookingStatus) => {
    if (status === 'Confirmed') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-semibold whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>{t.adminConsultingStatusConfirmed}</span>
        </span>
      );
    }
    if (status === 'Completed') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-500/15 text-sky-700 dark:text-sky-300 text-xs font-semibold whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>{t.adminConsultingStatusCompleted}</span>
        </span>
      );
    }
    if (status === 'Cancelled') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-700 dark:text-rose-300 text-xs font-semibold whitespace-nowrap">
          <XCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{t.adminConsultingStatusCancelled}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300 text-xs font-semibold whitespace-nowrap">
        <Clock className="w-3.5 h-3.5 shrink-0" />
        <span>{t.adminConsultingStatusPending}</span>
      </span>
    );
  };

  const getMethodLabel = (method: ConsultingPaymentMethod) => {
    switch (method) {
      case 'telebirr':
        return t.consultingMethodTelebirr;
      case 'cbe_birr':
        return t.consultingMethodCbeBirr;
      case 'bank_transfer':
        return t.consultingMethodBank;
      case 'paypal':
        return t.consultingMethodPaypal;
      case 'binance':
        return t.consultingMethodBinance;
      case 'bybit':
        return t.consultingMethodBybit;
      case 'custom':
        return t.consultingMethodCustom;
      case 'international':
        return t.consultingMethodInternational;
    }
  };

  return (
    <div className="space-y-6">
      {/* Sub-Tabs Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-3 sm:p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSubTab('bookings')}
            className={`min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer inline-flex items-center gap-2 whitespace-nowrap ${
              subTab === 'bookings'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-100 dark:bg-[#0B0F19] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <span>{t.adminConsultingBookingsTab}</span>
            <span className="font-mono text-xs tabular-nums opacity-90">
              ({bookings.length}
              {pendingCount > 0 ? ` · ${pendingCount} ${t.adminConsultingStatusPending}` : ''})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('packages')}
            className={`min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              subTab === 'packages'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-100 dark:bg-[#0B0F19] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            {t.adminConsultingPackagesTab} ({packages.length})
          </button>

          <button
            type="button"
            onClick={() => setSubTab('settings')}
            className={`min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              subTab === 'settings'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-100 dark:bg-[#0B0F19] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            {t.adminConsultingSettingsTab}
          </button>
        </div>

        <button
          type="button"
          onClick={() => void reloadAdminConsulting()}
          className="min-h-[44px] px-3.5 rounded-xl border border-slate-200/85 dark:border-white/10 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-white/[0.06] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loadingBookings ? 'animate-spin' : ''}`} />
          <span>{t.refreshAnalytics}</span>
        </button>
      </div>

      {/* SUB-TAB 1: INCOMING CLIENT BOOKINGS */}
      {subTab === 'bookings' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'ALL', label: t.allCategories },
                { id: 'Pending', label: t.adminConsultingStatusPending },
                { id: 'Confirmed', label: t.adminConsultingStatusConfirmed },
                { id: 'Completed', label: t.adminConsultingStatusCompleted },
                { id: 'Cancelled', label: t.adminConsultingStatusCancelled },
              ] as { id: 'ALL' | ConsultingBookingStatus; label: string }[]
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatusFilter(f.id)}
                className={`min-h-[44px] px-3.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                  statusFilter === f.id
                    ? 'bg-emerald-600 text-white border-emerald-500'
                    : 'bg-white dark:bg-[#121826] text-slate-600 dark:text-slate-300 border-slate-200/85 dark:border-white/10 hover:border-emerald-500/40'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {filteredBookings.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              {t.adminConsultingBookingsEmpty}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredBookings.map((booking) => (
                <article
                  key={booking.id}
                  className="rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-4 sm:p-5 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-display font-bold text-base text-slate-900 dark:text-slate-50">
                          {booking.full_name}
                        </h4>
                        {getStatusBadge(booking.status)}
                        <span className="font-mono text-[11px] text-slate-400">
                          {booking.id}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                          {booking.package_title}
                        </span>{' '}
                        · {booking.price_etb.toLocaleString()} ETB / ${booking.price_usd}{' '}
                        · {formatPublishedDate(booking.created_at, lang)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      {(
                        ['Pending', 'Confirmed', 'Completed', 'Cancelled'] as ConsultingBookingStatus[]
                      ).map((st) => (
                        <button
                          key={st}
                          type="button"
                          disabled={updatingBookingId === booking.id || booking.status === st}
                          onClick={() => void handleStatusChange(booking.id, st)}
                          className={`min-h-[44px] px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer disabled:opacity-50 ${
                            booking.status === st
                              ? 'bg-emerald-600 text-white border-emerald-500'
                              : 'bg-slate-50 dark:bg-[#0B0F19] text-slate-700 dark:text-slate-300 border-slate-200/85 dark:border-white/10 hover:border-emerald-500/60'
                          }`}
                        >
                          {st === 'Pending'
                            ? t.adminConsultingStatusPending
                            : st === 'Confirmed'
                              ? t.adminConsultingStatusConfirmed
                              : st === 'Completed'
                                ? t.adminConsultingStatusCompleted
                                : t.adminConsultingStatusCancelled}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/10 rounded-xl p-3.5">
                    <div>
                      <span className="text-slate-400 block">Phone</span>
                      <span className="font-mono font-medium text-slate-800 dark:text-slate-100">
                        {booking.phone}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Email</span>
                      <span className="font-medium text-slate-800 dark:text-slate-100 break-all">
                        {booking.email}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Telegram / WhatsApp</span>
                      <span className="font-medium text-slate-800 dark:text-slate-100">
                        {booking.contact_handle}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Preferred Date &amp; Time</span>
                      <span className="font-mono font-medium text-slate-800 dark:text-slate-100">
                        {booking.preferred_datetime.replace('T', ' ')}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {booking.topic}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200/80 dark:border-white/10 text-xs">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        {getMethodLabel(booking.payment_method)}
                      </span>
                      {booking.transaction_ref && (
                        <span className="font-mono text-emerald-600 dark:text-emerald-400">
                          Ref: {booking.transaction_ref}
                        </span>
                      )}
                    </div>

                    {booking.receipt_url && (
                      <button
                        type="button"
                        onClick={() => setInspectReceiptBooking(booking)}
                        className="min-h-[44px] px-3.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Eye className="w-4 h-4 shrink-0" />
                        <span>{t.adminConsultingInspectReceipt}</span>
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 2: MANAGE CONSULTING PACKAGES */}
      {subTab === 'packages' && (
        <div className="grid lg:grid-cols-2 gap-6 items-start">
          <form
            onSubmit={handleSavePackage}
            className="rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-bold text-base">
                {editingPkg ? 'Edit Consulting Package' : 'Add Consulting Package'}
              </h3>
              {editingPkg && (
                <button
                  type="button"
                  onClick={resetPackageForm}
                  className="min-h-[44px] px-3 rounded-xl border border-slate-200/85 dark:border-white/10 text-xs font-semibold cursor-pointer"
                >
                  {t.cancelEditBtn}
                </button>
              )}
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Title (English) *</label>
                <input
                  required
                  value={pkgTitle}
                  onChange={(e) => setPkgTitle(e.target.value)}
                  placeholder="1-Hour Deep Strategy Session"
                  className="w-full h-11 px-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Title (Amharic)</label>
                <input
                  value={pkgTitleAm}
                  onChange={(e) => setPkgTitleAm(e.target.value)}
                  placeholder="የ1 ሰዓት ጥልቅ ስትራቴጂካዊ ምክር"
                  className="w-full h-11 px-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Title (Arabic)</label>
                <input
                  dir="rtl"
                  value={pkgTitleAr}
                  onChange={(e) => setPkgTitleAr(e.target.value)}
                  placeholder="جلسة استراتيجية لمدة ساعة"
                  className="w-full h-11 px-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">
                  Duration (English) *
                </label>
                <input
                  required
                  value={pkgDuration}
                  onChange={(e) => setPkgDuration(e.target.value)}
                  placeholder="60 min · Live Call"
                  className="w-full h-11 px-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Duration (Amharic)</label>
                <input
                  value={pkgDurationAm}
                  onChange={(e) => setPkgDurationAm(e.target.value)}
                  placeholder="60 ደቂቃ · የቀጥታ ውይይት"
                  className="w-full h-11 px-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Duration (Arabic)</label>
                <input
                  dir="rtl"
                  value={pkgDurationAr}
                  onChange={(e) => setPkgDurationAr(e.target.value)}
                  placeholder="60 دقيقة · مكالمة مباشرة"
                  className="w-full h-11 px-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Price (ETB) *</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={pkgPriceEtb}
                  onChange={(e) => setPkgPriceEtb(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Price (USD) *</label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  required
                  value={pkgPriceUsd}
                  onChange={(e) => setPkgPriceUsd(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Sort Order</label>
                <input
                  type="number"
                  min={1}
                  value={pkgSortOrder}
                  onChange={(e) => setPkgSortOrder(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">
                Description (English) *
              </label>
              <textarea
                rows={2}
                required
                value={pkgDesc}
                onChange={(e) => setPkgDesc(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">
                  Description (Amharic)
                </label>
                <textarea
                  rows={2}
                  value={pkgDescAm}
                  onChange={(e) => setPkgDescAm(e.target.value)}
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  Description (Arabic)
                </label>
                <textarea
                  dir="rtl"
                  rows={2}
                  value={pkgDescAr}
                  onChange={(e) => setPkgDescAr(e.target.value)}
                  placeholder="وصف الباقة بالعربية..."
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">
                  Benefits EN (1 per line)
                </label>
                <textarea
                  rows={3}
                  value={pkgBenefits}
                  onChange={(e) => setPkgBenefits(e.target.value)}
                  placeholder={'Direct 1-on-1 video call\nAction checklist'}
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  Benefits AM (1 per line)
                </label>
                <textarea
                  rows={3}
                  value={pkgBenefitsAm}
                  onChange={(e) => setPkgBenefitsAm(e.target.value)}
                  placeholder={'የ1-ለ-1 የቪዲዮ ውይይት\nየተግባር መመሪያ'}
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  Benefits AR (1 per line)
                </label>
                <textarea
                  dir="rtl"
                  rows={3}
                  value={pkgBenefitsAr}
                  onChange={(e) => setPkgBenefitsAr(e.target.value)}
                  placeholder={'مكالمة فيديو مباشرة 1-لـ-1\nخطة عمل واضحة'}
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs"
                />
              </div>
            </div>

            <div className="space-y-2.5">
              <details className="rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 p-3.5">
                <summary className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 cursor-pointer select-none">
                  Optional Afaan Oromoo Package Fields (title_om, description_om)
                </summary>
                <div className="mt-3 space-y-3">
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium mb-1">Title (Afaan Oromoo)</label>
                      <input
                        value={pkgTitleOm}
                        onChange={(e) => setPkgTitleOm(e.target.value)}
                        placeholder="Gorsa Tarsiimoo Sa'aatii 1"
                        className="w-full h-10 px-3 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium mb-1">Duration (Afaan Oromoo)</label>
                      <input
                        value={pkgDurationOm}
                        onChange={(e) => setPkgDurationOm(e.target.value)}
                        placeholder="Daqiiqaa 60 · Bilbila Kallattii"
                        className="w-full h-10 px-3 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium mb-1">Description (Afaan Oromoo)</label>
                    <textarea
                      rows={2}
                      value={pkgDescOm}
                      onChange={(e) => setPkgDescOm(e.target.value)}
                      placeholder="Ibsa paakeejii Afaan Oromootiin..."
                      className="w-full p-2.5 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium mb-1">Benefits OM (1 per line)</label>
                    <textarea
                      rows={2}
                      value={pkgBenefitsOm}
                      onChange={(e) => setPkgBenefitsOm(e.target.value)}
                      placeholder={'Marii viidiyoo kallattii 1-tti-1\nTarree gochaa'}
                      className="w-full p-2.5 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-xs"
                    />
                  </div>
                </div>
              </details>

              <details className="rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 p-3.5">
                <summary className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 cursor-pointer select-none">
                  Optional Tigrinya Package Fields (ትግርኛ · title_ti, description_ti)
                </summary>
                <div className="mt-3 space-y-3">
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium mb-1">Title (Tigrinya)</label>
                      <input
                        value={pkgTitleTi}
                        onChange={(e) => setPkgTitleTi(e.target.value)}
                        placeholder="ናይ 1 ሰዓት ዓሚቕ ስትራተጂካዊ ምኽሪ"
                        className="w-full h-10 px-3 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium mb-1">Duration (Tigrinya)</label>
                      <input
                        value={pkgDurationTi}
                        onChange={(e) => setPkgDurationTi(e.target.value)}
                        placeholder="60 ደቒቕ · ቀጥታዊ ጻውዒት"
                        className="w-full h-10 px-3 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium mb-1">Description (Tigrinya)</label>
                    <textarea
                      rows={2}
                      value={pkgDescTi}
                      onChange={(e) => setPkgDescTi(e.target.value)}
                      placeholder="መግለጺ ፓኬጅ ብትግርኛ..."
                      className="w-full p-2.5 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium mb-1">Benefits TI (1 per line)</label>
                    <textarea
                      rows={2}
                      value={pkgBenefitsTi}
                      onChange={(e) => setPkgBenefitsTi(e.target.value)}
                      placeholder={'ቀጥታዊ 1-ን-1 ቪድዮ ጻውዒት\nንጹር መደብ ስራሕ'}
                      className="w-full p-2.5 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-xs"
                    />
                  </div>
                </div>
              </details>
            </div>

            <div className="flex flex-wrap items-center gap-5 pt-1">
              <label className="inline-flex items-center gap-2 min-h-[44px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={pkgPopular}
                  onChange={(e) => setPkgPopular(e.target.checked)}
                  className="w-4 h-4 accent-emerald-600 rounded"
                />
                <span className="text-xs font-medium">Highlight as Most Popular</span>
              </label>
              <label className="inline-flex items-center gap-2 min-h-[44px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={pkgActive}
                  onChange={(e) => setPkgActive(e.target.checked)}
                  className="w-4 h-4 accent-emerald-600 rounded"
                />
                <span className="text-xs font-medium">Visible to Clients</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={savingPkg}
              className="w-full min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{savingPkg ? t.savingLabel : t.saveChangesBtn}</span>
            </button>
          </form>

          {/* Existing Packages List */}
          <div className="space-y-3">
            {packages.map((pkg) => (
              <div
                key={pkg.id}
                className="rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-4 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-display font-bold text-sm text-slate-900 dark:text-slate-50">
                        {pkg.title}
                      </h4>
                      {pkg.is_popular && (
                        <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                          · {t.consultingPopularLabel}
                        </span>
                      )}
                      {!pkg.active && (
                        <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                          · Hidden
                        </span>
                      )}
                    </div>
                    <p className="font-mono text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                      {pkg.duration} · {pkg.price_etb.toLocaleString()} ETB / ${pkg.price_usd}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => loadPkgForEdit(pkg)}
                      aria-label={t.editBtn}
                      className="min-h-[44px] px-3 rounded-xl border border-slate-200/85 dark:border-white/10 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-white/[0.06] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>{t.editBtn}</span>
                    </button>

                    {confirmDeletePkgId === pkg.id ? (
                      <button
                        type="button"
                        onClick={() => void handleDeletePackage(pkg.id)}
                        className="min-h-[44px] px-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold cursor-pointer"
                      >
                        {t.confirmBtn}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeletePkgId(pkg.id)}
                        aria-label={t.deleteBtn}
                        className="min-h-[44px] min-w-[44px] rounded-xl border border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                  {pkg.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: PAYMENT INSTRUCTIONS & CONSULTATION AVAILABILITY */}
      {subTab === 'settings' && (
        <form
          onSubmit={handleSaveSettings}
          className="max-w-3xl rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 sm:p-6 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200/80 dark:border-white/10">
            <div>
              <h3 className="font-display font-bold text-base">
                {t.adminConsultingSettingsTab}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Configure Telebirr, CBE account, international payment details, and booking status.
              </p>
            </div>

            <label className="inline-flex items-center gap-2.5 min-h-[44px] px-3.5 rounded-xl bg-slate-100 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={settingsDraft.is_open}
                onChange={(e) =>
                  setSettingsDraft((prev) => ({ ...prev, is_open: e.target.checked }))
                }
                className="w-4 h-4 accent-emerald-600 rounded"
              />
              <span className="text-xs font-semibold">
                {settingsDraft.is_open ? t.consultingStatusOpen : t.consultingStatusClosed}
              </span>
            </label>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Consultant Name</label>
              <input
                required
                value={settingsDraft.consultant_name}
                onChange={(e) =>
                  setSettingsDraft((p) => ({ ...p, consultant_name: e.target.value }))
                }
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Consultant Role / Title</label>
              <input
                value={settingsDraft.consultant_role || ''}
                onChange={(e) =>
                  setSettingsDraft((p) => ({ ...p, consultant_role: e.target.value }))
                }
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Schedule / Status Note (EN)</label>
              <input
                value={settingsDraft.status_note || ''}
                onChange={(e) =>
                  setSettingsDraft((p) => ({ ...p, status_note: e.target.value }))
                }
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Schedule / Status Note (AM)</label>
              <input
                value={settingsDraft.status_note_am || ''}
                onChange={(e) =>
                  setSettingsDraft((p) => ({ ...p, status_note_am: e.target.value }))
                }
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium mb-1">Schedule / Status Note (AR - اختياري)</label>
              <input
                dir="rtl"
                value={settingsDraft.status_note_ar || ''}
                onChange={(e) =>
                  setSettingsDraft((p) => ({ ...p, status_note_ar: e.target.value }))
                }
                placeholder="الحجوزات متاحة من الإثنين إلى السبت..."
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200/80 dark:border-white/10">
            <div>
              <label className="block text-xs font-medium mb-1">Telebirr Phone Number</label>
              <input
                value={settingsDraft.telebirr_number}
                onChange={(e) =>
                  setSettingsDraft((p) => ({ ...p, telebirr_number: e.target.value }))
                }
                placeholder="+251 911 234 567"
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Telebirr Account Name</label>
              <input
                value={settingsDraft.telebirr_name}
                onChange={(e) =>
                  setSettingsDraft((p) => ({ ...p, telebirr_name: e.target.value }))
                }
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium mb-1">
                {t.adminSupportQrImage}
              </label>
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                {(() => {
                  const safeQr = sanitizeUrl(settingsDraft.telebirr_qr_url, {
                    allowDataImage: true,
                  });
                  return (
                    safeQr && (
                      <img
                        src={safeQr}
                        alt="Consulting Telebirr QR"
                        referrerPolicy="no-referrer"
                        className="w-14 h-14 rounded-xl object-contain bg-white p-1 border border-slate-200 shrink-0"
                      />
                    )
                  );
                })()}
                <input
                  type="url"
                  value={settingsDraft.telebirr_qr_url || ''}
                  onChange={(e) =>
                    setSettingsDraft((p) => ({ ...p, telebirr_qr_url: e.target.value }))
                  }
                  placeholder={t.adminQrUrlPlaceholder}
                  className="flex-1 h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs font-mono"
                />
                <label className="min-h-[44px] px-3.5 rounded-xl border border-dashed border-slate-300 dark:border-white/20 hover:border-emerald-500/60 flex items-center justify-center gap-2 text-xs font-semibold cursor-pointer shrink-0 whitespace-nowrap">
                  {uploadingQrTarget === 'telebirr' ? (
                    <Loader2 className="w-4 h-4 animate-spin text-emerald-500" />
                  ) : (
                    <Upload className="w-4 h-4 text-emerald-500" />
                  )}
                  <span>{settingsDraft.telebirr_qr_url ? 'Replace QR' : 'Upload QR'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingQrTarget === 'telebirr'}
                    onChange={(e) => void handleConsultingQrUpload('telebirr', e)}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">CBE Account Number</label>
              <input
                value={settingsDraft.cbe_account}
                onChange={(e) =>
                  setSettingsDraft((p) => ({ ...p, cbe_account: e.target.value }))
                }
                placeholder="1000234567891"
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">CBE Account Holder Name</label>
              <input
                value={settingsDraft.cbe_name}
                onChange={(e) =>
                  setSettingsDraft((p) => ({ ...p, cbe_name: e.target.value }))
                }
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">
                Bank Transfer Instructions
              </label>
              <textarea
                rows={3}
                value={settingsDraft.bank_details}
                onChange={(e) =>
                  setSettingsDraft((p) => ({ ...p, bank_details: e.target.value }))
                }
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">
                International Payment Details
              </label>
              <textarea
                rows={3}
                value={settingsDraft.international_details}
                onChange={(e) =>
                  setSettingsDraft((p) => ({
                    ...p,
                    international_details: e.target.value,
                  }))
                }
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs"
              />
            </div>
          </div>

          {/* PayPal Gateway */}
          <div className="grid sm:grid-cols-2 gap-4 pt-3 border-t border-slate-200/80 dark:border-white/10">
            <div>
              <label className="block text-xs font-medium mb-1">
                {t.adminSupportPaypalUrl}
              </label>
              <input
                type="url"
                value={settingsDraft.paypal_url || ''}
                onChange={(e) =>
                  setSettingsDraft((p) => ({ ...p, paypal_url: e.target.value }))
                }
                placeholder="https://paypal.me/gerdhub"
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">PayPal Email</label>
              <input
                type="email"
                value={settingsDraft.paypal_email || ''}
                onChange={(e) =>
                  setSettingsDraft((p) => ({ ...p, paypal_email: e.target.value }))
                }
                placeholder="promptdotai@gmail.com"
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs"
              />
            </div>
          </div>

          {/* Binance Pay & USDT */}
          <div className="space-y-3 pt-3 border-t border-slate-200/80 dark:border-white/10">
            <h4 className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wide">
              Binance Pay & USDT Deposit
            </h4>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">
                  {t.binancePayIdLabel}
                </label>
                <input
                  value={settingsDraft.binance_pay_id || ''}
                  onChange={(e) =>
                    setSettingsDraft((p) => ({ ...p, binance_pay_id: e.target.value }))
                  }
                  placeholder="482910375"
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  {t.cryptoSelectedNetworkLabel}
                </label>
                <input
                  value={settingsDraft.binance_network || ''}
                  onChange={(e) =>
                    setSettingsDraft((p) => ({ ...p, binance_network: e.target.value }))
                  }
                  placeholder="TRC20 / BEP20 (USDT)"
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs font-mono"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">
                Binance {t.usdtDepositAddressLabel}
              </label>
              <input
                value={settingsDraft.binance_usdt_address || ''}
                onChange={(e) =>
                  setSettingsDraft((p) => ({ ...p, binance_usdt_address: e.target.value }))
                }
                placeholder="TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE"
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs font-mono"
              />
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              {(() => {
                const safeQr = sanitizeUrl(settingsDraft.binance_qr_url, {
                  allowDataImage: true,
                });
                return (
                  safeQr && (
                    <img
                      src={safeQr}
                      alt="Consulting Binance QR"
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 rounded-xl object-contain bg-white p-1 border border-slate-200 shrink-0"
                    />
                  )
                );
              })()}
              <input
                type="url"
                value={settingsDraft.binance_qr_url || ''}
                onChange={(e) =>
                  setSettingsDraft((p) => ({ ...p, binance_qr_url: e.target.value }))
                }
                placeholder={`Binance QR · ${t.adminQrUrlPlaceholder}`}
                className="flex-1 h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs font-mono"
              />
              <label className="min-h-[44px] px-3.5 rounded-xl border border-dashed border-slate-300 dark:border-white/20 hover:border-amber-500/60 flex items-center justify-center gap-2 text-xs font-semibold cursor-pointer shrink-0 whitespace-nowrap">
                {uploadingQrTarget === 'binance' ? (
                  <Loader2 className="w-4 h-4 animate-spin text-amber-500" />
                ) : (
                  <Upload className="w-4 h-4 text-amber-500" />
                )}
                <span>{settingsDraft.binance_qr_url ? 'Replace QR' : 'Upload QR'}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingQrTarget === 'binance'}
                  onChange={(e) => void handleConsultingQrUpload('binance', e)}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          {/* Bybit UID & USDT */}
          <div className="space-y-3 pt-3 border-t border-slate-200/80 dark:border-white/10">
            <h4 className="text-xs font-bold text-orange-600 dark:text-orange-400 uppercase tracking-wide">
              Bybit UID & USDT Deposit
            </h4>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">
                  {t.bybitUidLabel}
                </label>
                <input
                  value={settingsDraft.bybit_uid || ''}
                  onChange={(e) =>
                    setSettingsDraft((p) => ({ ...p, bybit_uid: e.target.value }))
                  }
                  placeholder="104928371"
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  {t.cryptoSelectedNetworkLabel}
                </label>
                <input
                  value={settingsDraft.bybit_network || ''}
                  onChange={(e) =>
                    setSettingsDraft((p) => ({ ...p, bybit_network: e.target.value }))
                  }
                  placeholder="TRC20 / BEP20 (USDT)"
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs font-mono"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">
                Bybit {t.usdtDepositAddressLabel}
              </label>
              <input
                value={settingsDraft.bybit_usdt_address || ''}
                onChange={(e) =>
                  setSettingsDraft((p) => ({ ...p, bybit_usdt_address: e.target.value }))
                }
                placeholder="TJY8w4mZpL2xK9qR7vN3bM6cF1dH5eG8kW"
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs font-mono"
              />
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              {(() => {
                const safeQr = sanitizeUrl(settingsDraft.bybit_qr_url, {
                  allowDataImage: true,
                });
                return (
                  safeQr && (
                    <img
                      src={safeQr}
                      alt="Consulting Bybit QR"
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 rounded-xl object-contain bg-white p-1 border border-slate-200 shrink-0"
                    />
                  )
                );
              })()}
              <input
                type="url"
                value={settingsDraft.bybit_qr_url || ''}
                onChange={(e) =>
                  setSettingsDraft((p) => ({ ...p, bybit_qr_url: e.target.value }))
                }
                placeholder={`Bybit QR · ${t.adminQrUrlPlaceholder}`}
                className="flex-1 h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs font-mono"
              />
              <label className="min-h-[44px] px-3.5 rounded-xl border border-dashed border-slate-300 dark:border-white/20 hover:border-orange-500/60 flex items-center justify-center gap-2 text-xs font-semibold cursor-pointer shrink-0 whitespace-nowrap">
                {uploadingQrTarget === 'bybit' ? (
                  <Loader2 className="w-4 h-4 animate-spin text-orange-500" />
                ) : (
                  <Upload className="w-4 h-4 text-orange-500" />
                )}
                <span>{settingsDraft.bybit_qr_url ? 'Replace QR' : 'Upload QR'}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingQrTarget === 'bybit'}
                  onChange={(e) => void handleConsultingQrUpload('bybit', e)}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          {/* Custom Payment Methods Builder */}
          <div className="pt-2">
            <CustomPaymentMethodsBuilder
              lang={lang}
              methods={settingsDraft.custom_methods || []}
              onChange={(next) =>
                setSettingsDraft((p) => ({ ...p, custom_methods: next }))
              }
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200/80 dark:border-white/10">
            <div>
              <label className="block text-xs font-medium mb-1">
                Admin Telegram Username (without @)
              </label>
              <input
                value={settingsDraft.telegram_username}
                onChange={(e) =>
                  setSettingsDraft((p) => ({ ...p, telegram_username: e.target.value }))
                }
                placeholder="gerdhub_consulting"
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">
                Admin WhatsApp Number
              </label>
              <input
                value={settingsDraft.whatsapp_number}
                onChange={(e) =>
                  setSettingsDraft((p) => ({ ...p, whatsapp_number: e.target.value }))
                }
                placeholder="+251911234567"
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm font-mono"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowSqlHelper((v) => !v)}
              className="min-h-[44px] px-3 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer"
            >
              {showSqlHelper ? 'Hide Supabase SQL Schema' : 'View Supabase SQL Schema'}
            </button>

            <button
              type="submit"
              disabled={savingSettings}
              className="min-h-[44px] px-6 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold cursor-pointer"
            >
              {savingSettings ? t.savingLabel : t.saveChangesBtn}
            </button>
          </div>

          {showSqlHelper && (
            <div className="rounded-xl bg-slate-950 text-slate-100 p-4 space-y-2 border border-white/10">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono text-emerald-400">
                  Supabase Tables + Storage Bucket: receipts
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard
                      .writeText(SUPABASE_CONSULTING_SQL)
                      .then(() => onToast('SQL schema copied', 'success'))
                      .catch(() => {});
                  }}
                  className="min-h-[44px] px-3 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy SQL</span>
                </button>
              </div>
              <pre className="text-[11px] font-mono overflow-x-auto leading-relaxed">
                {SUPABASE_CONSULTING_SQL}
              </pre>
            </div>
          )}
        </form>
      )}

      {/* Payment Receipt Inspector Modal */}
      {inspectReceiptBooking && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.adminConsultingInspectReceipt}
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 pt-safe pb-safe"
          onClick={() => setInspectReceiptBooking(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-dvh-modal overflow-y-auto rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h4 className="font-display font-bold text-base truncate">
                  {inspectReceiptBooking.full_name} · {inspectReceiptBooking.package_title}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                  {inspectReceiptBooking.transaction_ref || inspectReceiptBooking.id}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectReceiptBooking(null)}
                aria-label={t.close}
                className="min-h-[44px] min-w-[44px] rounded-xl hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {(() => {
              const safeReceipt = sanitizeUrl(inspectReceiptBooking.receipt_url, {
                allowDataImage: true,
              });
              if (!safeReceipt) return null;
              return inspectReceiptBooking.receipt_url.startsWith('data:application/pdf') ||
                inspectReceiptBooking.receipt_url.toLowerCase().endsWith('.pdf') ? (
                <div className="rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 p-6 text-center space-y-3">
                  <p className="text-sm font-medium">PDF Payment Receipt</p>
                  <a
                    href={safeReceipt}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] px-4 rounded-xl bg-emerald-600 text-white text-xs font-semibold items-center justify-center"
                  >
                    Open PDF Receipt
                  </a>
                </div>
              ) : (
                <img
                  src={safeReceipt}
                  alt={`Payment receipt for ${inspectReceiptBooking.full_name}`}
                  referrerPolicy="no-referrer"
                  className="w-full max-h-[60vh] object-contain rounded-xl bg-slate-100 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10"
                />
              );
            })()}

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-200/80 dark:border-white/10">
              <button
                type="button"
                onClick={() => void handleStatusChange(inspectReceiptBooking.id, 'Confirmed')}
                className="min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
              >
                {t.adminConsultingStatusConfirmed}
              </button>
              <button
                type="button"
                onClick={() => void handleStatusChange(inspectReceiptBooking.id, 'Completed')}
                className="min-h-[44px] px-4 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold cursor-pointer"
              >
                {t.adminConsultingStatusCompleted}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
