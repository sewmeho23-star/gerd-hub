import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Eye,
  Heart,
  Loader2,
  Save,
  Trash2,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import { I18N } from '../i18n';
import {
  deleteSupporterPledge,
  saveSupportSettings,
  updateSupporterPledgeStatus,
  uploadSupportReceiptOrQr,
} from '../services/supportService';
import {
  AppLanguage,
  CustomPaymentMethod,
  SupportSettings,
  SupporterPledge,
  SupporterPledgeStatus,
} from '../types';
import { sanitizeUrl } from '../utils/sanitize';
import { CustomPaymentMethodsBuilder } from './CustomPaymentMethodsBuilder';

interface AdminSupportTabProps {
  settings: SupportSettings;
  pledges: SupporterPledge[];
  lang: AppLanguage;
  onToast: (message: string, variant?: 'info' | 'success' | 'warning' | 'error') => void;
  onSettingsUpdated: (updated: SupportSettings) => void;
  onPledgesUpdated: (updated: SupporterPledge[]) => void;
}

const SUPABASE_SUPPORT_SQL = `-- Run in Supabase SQL Editor for Multi-Gateway Support & Donations
create table if not exists public.support_settings (
  id text primary key default 'default',
  is_active boolean not null default true,
  telebirr_number text,
  telebirr_name text,
  telebirr_qr_url text,
  cbe_account text,
  cbe_name text,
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
  monthly_goal_title text,
  monthly_goal_title_am text,
  monthly_goal_target_etb numeric not null default 50000,
  monthly_goal_current_etb numeric not null default 0,
  monthly_goal_percent int not null default 0,
  updated_at timestamptz default now()
);

-- If upgrading an existing support_settings table:
alter table public.support_settings
  add column if not exists binance_pay_id text,
  add column if not exists binance_usdt_address text,
  add column if not exists binance_network text default 'TRC20 / BEP20 (USDT)',
  add column if not exists binance_qr_url text,
  add column if not exists bybit_uid text,
  add column if not exists bybit_usdt_address text,
  add column if not exists bybit_network text default 'TRC20 / BEP20 (USDT)',
  add column if not exists bybit_qr_url text,
  add column if not exists custom_methods jsonb default '[]'::jsonb;`;

export const AdminSupportTab: React.FC<AdminSupportTabProps> = ({
  settings,
  pledges,
  lang,
  onToast,
  onSettingsUpdated,
  onPledgesUpdated,
}) => {
  const t = I18N[lang];
  const [activeSubTab, setActiveSubTab] = useState<'settings' | 'pledges'>('settings');

  // Form state
  const [telebirrNumber, setTelebirrNumber] = useState(settings.telebirr_number || '');
  const [telebirrName, setTelebirrName] = useState(settings.telebirr_name || '');
  const [telebirrQrUrl, setTelebirrQrUrl] = useState(settings.telebirr_qr_url || '');
  const [cbeAccount, setCbeAccount] = useState(settings.cbe_account || '');
  const [cbeName, setCbeName] = useState(settings.cbe_name || '');
  const [paypalUrl, setPaypalUrl] = useState(settings.paypal_url || '');
  const [paypalEmail, setPaypalEmail] = useState(settings.paypal_email || '');

  // Crypto state
  const [binancePayId, setBinancePayId] = useState(settings.binance_pay_id || '');
  const [binanceUsdtAddress, setBinanceUsdtAddress] = useState(
    settings.binance_usdt_address || ''
  );
  const [binanceNetwork, setBinanceNetwork] = useState(
    settings.binance_network || 'TRC20 / BEP20 (USDT)'
  );
  const [binanceQrUrl, setBinanceQrUrl] = useState(settings.binance_qr_url || '');

  const [bybitUid, setBybitUid] = useState(settings.bybit_uid || '');
  const [bybitUsdtAddress, setBybitUsdtAddress] = useState(
    settings.bybit_usdt_address || ''
  );
  const [bybitNetwork, setBybitNetwork] = useState(
    settings.bybit_network || 'TRC20 / BEP20 (USDT)'
  );
  const [bybitQrUrl, setBybitQrUrl] = useState(settings.bybit_qr_url || '');

  // Custom methods state
  const [customMethods, setCustomMethods] = useState<CustomPaymentMethod[]>(
    Array.isArray(settings.custom_methods) ? settings.custom_methods : []
  );

  // Goal state
  const [goalTargetEtb, setGoalTargetEtb] = useState(settings.monthly_goal_target_etb || 50000);
  const [goalRaisedEtb, setGoalRaisedEtb] = useState(settings.monthly_goal_current_etb || 34500);
  const [goalPercent, setGoalPercent] = useState(settings.monthly_goal_percent || 69);

  useEffect(() => {
    if (settings) {
      setTelebirrNumber(settings.telebirr_number || '');
      setTelebirrName(settings.telebirr_name || '');
      setTelebirrQrUrl(settings.telebirr_qr_url || '');
      setCbeAccount(settings.cbe_account || '');
      setCbeName(settings.cbe_name || '');
      setPaypalUrl(settings.paypal_url || '');
      setPaypalEmail(settings.paypal_email || '');
      setBinancePayId(settings.binance_pay_id || '');
      setBinanceUsdtAddress(settings.binance_usdt_address || '');
      setBinanceNetwork(settings.binance_network || 'TRC20 / BEP20 (USDT)');
      setBinanceQrUrl(settings.binance_qr_url || '');
      setBybitUid(settings.bybit_uid || '');
      setBybitUsdtAddress(settings.bybit_usdt_address || '');
      setBybitNetwork(settings.bybit_network || 'TRC20 / BEP20 (USDT)');
      setBybitQrUrl(settings.bybit_qr_url || '');
      setCustomMethods(Array.isArray(settings.custom_methods) ? settings.custom_methods : []);
      setGoalTargetEtb(settings.monthly_goal_target_etb || 50000);
      setGoalRaisedEtb(settings.monthly_goal_current_etb || 34500);
      setGoalPercent(settings.monthly_goal_percent || 69);
    }
  }, [settings]);

  const [savingSettings, setSavingSettings] = useState(false);
  const [uploadingTarget, setUploadingTarget] = useState<
    'telebirr' | 'binance' | 'bybit' | null
  >(null);
  const [statusFilter, setStatusFilter] = useState<'All' | SupporterPledgeStatus>('All');
  const [inspectReceiptUrl, setInspectReceiptUrl] = useState<string | null>(null);
  const [showSqlHelper, setShowSqlHelper] = useState(false);

  const filteredPledges = pledges.filter((p) => {
    if (statusFilter === 'All') return true;
    return p.status === statusFilter;
  });

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const saved = await saveSupportSettings({
        ...settings,
        telebirr_number: telebirrNumber,
        telebirr_name: telebirrName,
        telebirr_qr_url: telebirrQrUrl,
        cbe_account: cbeAccount,
        cbe_name: cbeName,
        paypal_url: paypalUrl,
        paypal_email: paypalEmail,
        binance_pay_id: binancePayId,
        binance_usdt_address: binanceUsdtAddress,
        binance_network: binanceNetwork,
        binance_qr_url: binanceQrUrl,
        bybit_uid: bybitUid,
        bybit_usdt_address: bybitUsdtAddress,
        bybit_network: bybitNetwork,
        bybit_qr_url: bybitQrUrl,
        custom_methods: customMethods,
        monthly_goal_target_etb: Number(goalTargetEtb) || 50000,
        monthly_goal_current_etb: Number(goalRaisedEtb) || 0,
        monthly_goal_percent: Number(goalPercent) || 69,
      });

      onSettingsUpdated(saved);
      setCustomMethods(saved.custom_methods || []);
      onToast(t.adminSupportSettingsSaved, 'success');
    } catch (err) {
      onToast(
        err instanceof Error ? err.message : 'Failed to save support settings',
        'error'
      );
    } finally {
      setSavingSettings(false);
    }
  };

  const handleQrUpload = async (
    target: 'telebirr' | 'binance' | 'bybit',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingTarget(target);
    try {
      const url = await uploadSupportReceiptOrQr(file);
      if (target === 'telebirr') setTelebirrQrUrl(url);
      if (target === 'binance') setBinanceQrUrl(url);
      if (target === 'bybit') setBybitQrUrl(url);
      onToast('QR code image uploaded', 'success');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'QR upload failed', 'error');
    } finally {
      setUploadingTarget(null);
    }
  };

  const handleStatusChange = async (pledgeId: string, status: SupporterPledgeStatus) => {
    try {
      const updated = await updateSupporterPledgeStatus(pledgeId, status);
      if (updated) {
        onPledgesUpdated(pledges.map((p) => (p.id === pledgeId ? updated : p)));
        onToast(t.adminSupportPledgeUpdated, 'success');
      }
    } catch (err) {
      onToast(
        err instanceof Error ? err.message : 'Failed to update pledge status',
        'error'
      );
    }
  };

  const handleDeletePledge = async (pledgeId: string) => {
    try {
      await deleteSupporterPledge(pledgeId);
      onPledgesUpdated(pledges.filter((p) => p.id !== pledgeId));
      onToast(t.adminSupportPledgeDeleted, 'success');
    } catch (err) {
      onToast(
        err instanceof Error ? err.message : 'Failed to delete supporter pledge',
        'error'
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Sub-tab navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 dark:border-white/10 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveSubTab('settings')}
            className={`min-h-[44px] px-4 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              activeSubTab === 'settings'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                : 'bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-300'
            }`}
          >
            <Heart className="w-3.5 h-3.5 text-rose-500" />
            <span>{t.adminSupportSettingsTitle}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('pledges')}
            className={`min-h-[44px] px-4 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              activeSubTab === 'pledges'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                : 'bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-300'
            }`}
          >
            <span>{t.adminSupportPledgesTitle}</span>
            <span className="font-mono text-[11px] px-1.5 py-0.5 rounded-full bg-slate-300 dark:bg-white/20 tabular-nums">
              {pledges.length}
            </span>
          </button>
        </div>
      </div>

      {activeSubTab === 'settings' && (
        <form onSubmit={handleSaveSettings} className="space-y-6">
          <div className="space-y-1">
            <h3 className="font-display font-bold text-lg text-slate-900 dark:text-slate-50">
              {t.adminSupportSettingsTitle}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.adminSupportSettingsDesc}
            </p>
          </div>

          {/* Telebirr Settings */}
          <div className="rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 space-y-4">
            <h4 className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wide">
              Telebirr Gateway
            </h4>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.adminSupportTelebirrPhone}
                </label>
                <input
                  type="text"
                  value={telebirrNumber}
                  onChange={(e) => setTelebirrNumber(e.target.value)}
                  placeholder="+251 911 234 567"
                  className="w-full h-11 px-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.adminSupportTelebirrName}
                </label>
                <input
                  type="text"
                  value={telebirrName}
                  onChange={(e) => setTelebirrName(e.target.value)}
                  placeholder="Gerd Hub Community Fund"
                  className="w-full h-11 px-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {t.adminSupportQrImage}
              </label>
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                {telebirrQrUrl && (
                  <img
                    src={sanitizeUrl(telebirrQrUrl, { allowDataImage: true })}
                    alt="Current Telebirr QR"
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-xl object-contain bg-white p-1 border border-slate-200 shrink-0"
                  />
                )}
                <input
                  type="url"
                  value={telebirrQrUrl}
                  onChange={(e) => setTelebirrQrUrl(e.target.value)}
                  placeholder={t.adminQrUrlPlaceholder}
                  className="flex-1 h-11 px-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs font-mono"
                />
                <label className="min-h-[44px] px-3.5 rounded-xl border border-dashed border-slate-300 dark:border-white/20 hover:border-emerald-500/60 flex items-center justify-center gap-2 text-xs font-semibold cursor-pointer shrink-0 whitespace-nowrap">
                  {uploadingTarget === 'telebirr' ? (
                    <Loader2 className="w-4 h-4 animate-spin text-emerald-500" />
                  ) : (
                    <Upload className="w-4 h-4 text-emerald-500" />
                  )}
                  <span>{telebirrQrUrl ? 'Replace QR' : 'Upload QR'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingTarget === 'telebirr'}
                    onChange={(e) => void handleQrUpload('telebirr', e)}
                    className="sr-only"
                  />
                </label>
                {telebirrQrUrl && (
                  <button
                    type="button"
                    onClick={() => setTelebirrQrUrl('')}
                    className="min-h-[44px] px-3 text-xs text-rose-500 hover:underline cursor-pointer shrink-0"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* CBE Settings */}
          <div className="rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 space-y-4">
            <h4 className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wide">
              Commercial Bank of Ethiopia (CBE)
            </h4>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.adminSupportCbeAccount}
                </label>
                <input
                  type="text"
                  value={cbeAccount}
                  onChange={(e) => setCbeAccount(e.target.value)}
                  placeholder="1000234567891"
                  className="w-full h-11 px-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.adminSupportCbeName}
                </label>
                <input
                  type="text"
                  value={cbeName}
                  onChange={(e) => setCbeName(e.target.value)}
                  placeholder="Gerd Hub Educational Foundation"
                  className="w-full h-11 px-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs"
                />
              </div>
            </div>
          </div>

          {/* PayPal Settings */}
          <div className="rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 space-y-4">
            <h4 className="text-xs font-bold text-sky-600 dark:text-sky-400 uppercase tracking-wide">
              PayPal (International)
            </h4>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.adminSupportPaypalUrl}
                </label>
                <input
                  type="url"
                  value={paypalUrl}
                  onChange={(e) => setPaypalUrl(e.target.value)}
                  placeholder="https://paypal.me/gerdhub"
                  className="w-full h-11 px-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  PayPal Email
                </label>
                <input
                  type="email"
                  value={paypalEmail}
                  onChange={(e) => setPaypalEmail(e.target.value)}
                  placeholder="promptdotai@gmail.com"
                  className="w-full h-11 px-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Binance Settings */}
          <div className="rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 space-y-4">
            <h4 className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wide">
              Binance Pay & USDT Wallet
            </h4>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.binancePayIdLabel}
                </label>
                <input
                  type="text"
                  value={binancePayId}
                  onChange={(e) => setBinancePayId(e.target.value)}
                  placeholder="482910375"
                  className="w-full h-11 px-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.cryptoSelectedNetworkLabel}
                </label>
                <input
                  type="text"
                  value={binanceNetwork}
                  onChange={(e) => setBinanceNetwork(e.target.value)}
                  placeholder="TRC20 / BEP20 (USDT)"
                  className="w-full h-11 px-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Binance {t.usdtDepositAddressLabel}
              </label>
              <input
                type="text"
                value={binanceUsdtAddress}
                onChange={(e) => setBinanceUsdtAddress(e.target.value)}
                placeholder="TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE"
                className="w-full h-11 px-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Binance QR Code Image
              </label>
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                {binanceQrUrl && (
                  <img
                    src={sanitizeUrl(binanceQrUrl, { allowDataImage: true })}
                    alt="Binance QR preview"
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-xl object-contain bg-white p-1 border border-slate-200 shrink-0"
                  />
                )}
                <input
                  type="url"
                  value={binanceQrUrl}
                  onChange={(e) => setBinanceQrUrl(e.target.value)}
                  placeholder={t.adminQrUrlPlaceholder}
                  className="flex-1 h-11 px-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs font-mono"
                />
                <label className="min-h-[44px] px-3.5 rounded-xl border border-dashed border-slate-300 dark:border-white/20 hover:border-amber-500/60 flex items-center justify-center gap-2 text-xs font-semibold cursor-pointer shrink-0 whitespace-nowrap">
                  {uploadingTarget === 'binance' ? (
                    <Loader2 className="w-4 h-4 animate-spin text-amber-500" />
                  ) : (
                    <Upload className="w-4 h-4 text-amber-500" />
                  )}
                  <span>{binanceQrUrl ? 'Replace QR' : 'Upload QR'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingTarget === 'binance'}
                    onChange={(e) => void handleQrUpload('binance', e)}
                    className="sr-only"
                  />
                </label>
                {binanceQrUrl && (
                  <button
                    type="button"
                    onClick={() => setBinanceQrUrl('')}
                    className="min-h-[44px] px-3 text-xs text-rose-500 hover:underline cursor-pointer shrink-0"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Bybit Settings */}
          <div className="rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 space-y-4">
            <h4 className="text-xs font-bold text-orange-600 dark:text-orange-400 uppercase tracking-wide">
              Bybit UID & USDT Deposit
            </h4>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.bybitUidLabel}
                </label>
                <input
                  type="text"
                  value={bybitUid}
                  onChange={(e) => setBybitUid(e.target.value)}
                  placeholder="104928371"
                  className="w-full h-11 px-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.cryptoSelectedNetworkLabel}
                </label>
                <input
                  type="text"
                  value={bybitNetwork}
                  onChange={(e) => setBybitNetwork(e.target.value)}
                  placeholder="TRC20 / BEP20 (USDT)"
                  className="w-full h-11 px-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Bybit {t.usdtDepositAddressLabel}
              </label>
              <input
                type="text"
                value={bybitUsdtAddress}
                onChange={(e) => setBybitUsdtAddress(e.target.value)}
                placeholder="TJY8w4mZpL2xK9qR7vN3bM6cF1dH5eG8kW"
                className="w-full h-11 px-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Bybit QR Code Image
              </label>
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                {bybitQrUrl && (
                  <img
                    src={sanitizeUrl(bybitQrUrl, { allowDataImage: true })}
                    alt="Bybit QR preview"
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-xl object-contain bg-white p-1 border border-slate-200 shrink-0"
                  />
                )}
                <input
                  type="url"
                  value={bybitQrUrl}
                  onChange={(e) => setBybitQrUrl(e.target.value)}
                  placeholder={t.adminQrUrlPlaceholder}
                  className="flex-1 h-11 px-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs font-mono"
                />
                <label className="min-h-[44px] px-3.5 rounded-xl border border-dashed border-slate-300 dark:border-white/20 hover:border-orange-500/60 flex items-center justify-center gap-2 text-xs font-semibold cursor-pointer shrink-0 whitespace-nowrap">
                  {uploadingTarget === 'bybit' ? (
                    <Loader2 className="w-4 h-4 animate-spin text-orange-500" />
                  ) : (
                    <Upload className="w-4 h-4 text-orange-500" />
                  )}
                  <span>{bybitQrUrl ? 'Replace QR' : 'Upload QR'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingTarget === 'bybit'}
                    onChange={(e) => void handleQrUpload('bybit', e)}
                    className="sr-only"
                  />
                </label>
                {bybitQrUrl && (
                  <button
                    type="button"
                    onClick={() => setBybitQrUrl('')}
                    className="min-h-[44px] px-3 text-xs text-rose-500 hover:underline cursor-pointer shrink-0"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Custom Payment Methods Builder */}
          <CustomPaymentMethodsBuilder
            lang={lang}
            methods={customMethods}
            onChange={setCustomMethods}
          />

          {/* Monthly Goal Settings */}
          <div className="rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 space-y-4">
            <h4 className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wide">
              Monthly Funding Goal Progress
            </h4>
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.adminSupportGoalTargetEtb}
                </label>
                <input
                  type="number"
                  min={1}
                  value={goalTargetEtb}
                  onChange={(e) => setGoalTargetEtb(Number(e.target.value))}
                  className="w-full h-11 px-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.adminSupportGoalRaisedEtb}
                </label>
                <input
                  type="number"
                  min={0}
                  value={goalRaisedEtb}
                  onChange={(e) => setGoalRaisedEtb(Number(e.target.value))}
                  className="w-full h-11 px-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.adminSupportGoalPercent}
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={goalPercent}
                  onChange={(e) => setGoalPercent(Number(e.target.value))}
                  className="w-full h-11 px-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs font-mono"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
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
              className="min-h-[44px] px-6 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-60 transition-colors"
            >
              {savingSettings ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>{t.adminSupportSaveSettingsBtn}</span>
                </>
              )}
            </button>
          </div>

          {showSqlHelper && (
            <div className="rounded-xl bg-slate-950 text-slate-100 p-4 space-y-2 border border-white/10">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono text-emerald-400">
                  Supabase Table: public.support_settings
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard
                      .writeText(SUPABASE_SUPPORT_SQL)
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
                {SUPABASE_SUPPORT_SQL}
              </pre>
            </div>
          )}
        </form>
      )}

      {activeSubTab === 'pledges' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <h3 className="font-display font-bold text-lg text-slate-900 dark:text-slate-50">
                {t.adminSupportPledgesTitle}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.adminSupportPledgesDesc}
              </p>
            </div>

            {/* Filter buttons */}
            <div className="flex items-center gap-1.5">
              {(['All', 'Approved', 'Pending', 'Rejected'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                    statusFilter === st
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                      : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {filteredPledges.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-8 text-center text-xs text-slate-500 dark:text-slate-400">
              {t.adminSupportNoPledges}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredPledges.map((p) => (
                <article
                  key={p.id}
                  className="rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-4 space-y-3 shadow-xs"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-display font-bold text-sm text-slate-900 dark:text-slate-50">
                          {p.is_anonymous ? 'Anonymous Supporter' : p.supporter_name}
                        </span>
                        <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                          {p.amount.toLocaleString()} {p.currency}
                        </span>
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full capitalize bg-slate-100 dark:bg-white/10">
                          {p.payment_method}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                        <span>ID: {p.id}</span>
                        {p.transaction_ref && (
                          <>
                            <span>·</span>
                            <span className="font-mono">Ref: {p.transaction_ref}</span>
                          </>
                        )}
                        <span>·</span>
                        <span>{new Date(p.created_at).toLocaleString()}</span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                      {p.receipt_url && (
                        <button
                          type="button"
                          onClick={() => setInspectReceiptUrl(p.receipt_url || null)}
                          className="min-h-[36px] px-2.5 rounded-lg border border-slate-200/85 dark:border-white/10 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Receipt</span>
                        </button>
                      )}

                      {p.status !== 'Approved' && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(p.id, 'Approved')}
                          className="min-h-[36px] px-2.5 rounded-lg bg-emerald-600/10 text-emerald-600 hover:bg-emerald-600/20 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>{t.adminSupportApproveBtn}</span>
                        </button>
                      )}

                      {p.status !== 'Rejected' && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(p.id, 'Rejected')}
                          className="min-h-[36px] px-2.5 rounded-lg bg-amber-500/10 text-amber-600 hover:bg-amber-500/20 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>{t.adminSupportRejectBtn}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDeletePledge(p.id)}
                        className="min-h-[36px] px-2.5 rounded-lg text-rose-500 hover:bg-rose-500/10 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{t.adminSupportDeleteBtn}</span>
                      </button>
                    </div>
                  </div>

                  {p.message && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 italic pt-1 border-t border-slate-100 dark:border-white/5">
                      "{p.message}"
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Inspect Receipt Modal */}
      {inspectReceiptUrl && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[80] bg-black/70 flex items-center justify-center p-4"
        >
          <div className="bg-white dark:bg-[#121826] rounded-2xl max-w-lg w-full p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-sm">Receipt Image</h4>
              <button
                type="button"
                onClick={() => setInspectReceiptUrl(null)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {(() => {
              const safeReceipt = sanitizeUrl(inspectReceiptUrl, { allowDataImage: true });
              return safeReceipt ? (
                <img
                  src={safeReceipt}
                  alt="Receipt preview"
                  referrerPolicy="no-referrer"
                  className="max-h-[70vh] w-auto mx-auto object-contain rounded-xl"
                />
              ) : null;
            })()}
          </div>
        </div>
      )}
    </div>
  );
};
