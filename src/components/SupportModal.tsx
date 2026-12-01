import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Coins,
  Copy,
  CreditCard,
  ExternalLink,
  Globe,
  Heart,
  Loader2,
  PhoneCall,
  QrCode,
  Smartphone,
  Sparkles,
  Upload,
  UserCheck,
  Wallet,
  X,
} from 'lucide-react';
import { I18N } from '../i18n';
import { pickLangText } from '../utils/localize';
import { CryptoPriceTicker } from './CryptoPriceTicker';
import {
  fetchSupportSettings,
  fetchSupporterPledges,
  getCachedSupportSettings,
  getCachedSupporterPledges,
  submitSupporterPledge,
  uploadSupportReceiptOrQr,
} from '../services/supportService';
import {
  AppLanguage,
  SupportPaymentMethod,
  SupportSettings,
  SupporterPledge,
} from '../types';
import { sanitizeUrl } from '../utils/sanitize';

interface SupportModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: SupportSettings;
  lang: AppLanguage;
  onToast: (message: string, variant?: 'info' | 'success' | 'warning' | 'error') => void;
  initialAmount?: number;
  initialCurrency?: 'ETB' | 'USD';
}

export const SupportModal: React.FC<SupportModalProps> = ({
  isOpen,
  onClose,
  settings,
  lang,
  onToast,
  initialAmount,
  initialCurrency = 'ETB',
}) => {
  const t = I18N[lang];

  // Dynamic live settings fetched from Supabase table support_settings
  const [liveSettings, setLiveSettings] = useState<SupportSettings>(
    () => settings || getCachedSupportSettings()
  );

  useEffect(() => {
    if (settings) {
      setLiveSettings(settings);
    }
  }, [settings]);

  useEffect(() => {
    if (!isOpen) return;
    let mounted = true;
    fetchSupportSettings().then((fresh) => {
      if (mounted && fresh) {
        setLiveSettings(fresh);
      }
    });
    return () => {
      mounted = false;
    };
  }, [isOpen]);

  const activeCustomMethods = useMemo(
    () => (liveSettings.custom_methods || []).filter((m) => m.active !== false),
    [liveSettings.custom_methods]
  );

  const [activeTab, setActiveTab] = useState<SupportPaymentMethod>('telebirr');
  const [selectedCustomName, setSelectedCustomName] = useState<string>(
    () => activeCustomMethods[0]?.name || ''
  );
  const [pledges, setPledges] = useState<SupporterPledge[]>(() =>
    getCachedSupporterPledges().filter((p) => p.status === 'Approved')
  );
  const [showPledgeForm, setShowPledgeForm] = useState(false);
  const [showLiveCryptoDrawer, setShowLiveCryptoDrawer] = useState(false);

  const handleSelectCryptoAmount = (usdtAmount: number) => {
    setAmount(usdtAmount);
    setCurrency('USDT');
    setShowPledgeForm(true);
    onToast(`Selected ${usdtAmount} USDT for contribution pledge`, 'success');
  };

  // Form state
  const [pledgeName, setPledgeName] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [amount, setAmount] = useState<number | string>(() => initialAmount || 100);
  const [currency, setCurrency] = useState<'ETB' | 'USD' | 'USDT'>(() => initialCurrency);
  const [txRef, setTxRef] = useState('');
  const [receiptUrl, setReceiptUrl] = useState('');
  const [message, setMessage] = useState('');
  const [submittingPledge, setSubmittingPledge] = useState(false);
  const [uploadingReceipt, setUploadingReceipt] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Copy feedback state
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    if (initialAmount) {
      setAmount(initialAmount);
    }
    if (initialCurrency) {
      setCurrency(initialCurrency);
      if (initialCurrency === 'USD') {
        setActiveTab('paypal');
      }
    }
    setFormError(null);
  }, [isOpen, initialAmount, initialCurrency]);

  useEffect(() => {
    if (!selectedCustomName && activeCustomMethods.length > 0) {
      setSelectedCustomName(activeCustomMethods[0].name);
    }
  }, [activeCustomMethods, selectedCustomName]);

  useEffect(() => {
    if (!isOpen) return;
    let mounted = true;
    fetchSupporterPledges().then((items) => {
      if (mounted && items) {
        setPledges(items.filter((p) => p.status === 'Approved'));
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

  const handleSelectGatewayTab = (tab: SupportPaymentMethod) => {
    setActiveTab(tab);
    if (tab === 'telebirr' || tab === 'cbe') {
      setCurrency('ETB');
    } else if (tab === 'paypal') {
      setCurrency('USD');
    } else if (tab === 'binance' || tab === 'bybit') {
      setCurrency('USDT');
    }
  };

  const handleCopy = async (text: string, key: string, toastMessage: string) => {
    if (!text.trim()) return;
    try {
      await navigator.clipboard.writeText(text.trim());
      setCopiedKey(key);
      onToast(toastMessage, 'success');
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      onToast(toastMessage, 'info');
    }
  };

  const handleReceiptUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError(null);
    setUploadingReceipt(true);
    try {
      const url = await uploadSupportReceiptOrQr(file);
      setReceiptUrl(url);
      onToast(t.consultingReceiptUploadedToast, 'success');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to upload receipt image.');
    } finally {
      setUploadingReceipt(false);
    }
  };

  const handleSubmitPledge = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const parsedAmount = Number(amount);
    if (!parsedAmount || parsedAmount <= 0) {
      setFormError('Please enter a valid contribution amount.');
      return;
    }

    const gatewayName =
      activeTab === 'other' && selectedCustomName
        ? selectedCustomName
        : activeTab;

    setSubmittingPledge(true);
    try {
      const newPledge = await submitSupporterPledge({
        supporter_name: pledgeName,
        amount: parsedAmount,
        currency,
        payment_method: gatewayName,
        transaction_ref: txRef,
        receipt_url: receiptUrl,
        message,
        is_anonymous: isAnonymous,
      });

      setPledges((prev) => [newPledge, ...prev]);
      setShowPledgeForm(false);
      setPledgeName('');
      setTxRef('');
      setReceiptUrl('');
      setMessage('');
      setIsAnonymous(false);
      onToast(t.supportPledgeSuccessToast, 'success');
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Unable to submit your contribution.'
      );
    } finally {
      setSubmittingPledge(false);
    }
  };

  const paypalSafeHref =
    sanitizeUrl(liveSettings.paypal_url || 'https://paypal.me/gerdhub') ||
    'https://paypal.me/gerdhub';

  const tabs: {
    id: SupportPaymentMethod;
    label: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'telebirr',
      label: t.supportTabTelebirr,
      icon: <Smartphone className="w-4 h-4 text-emerald-600 shrink-0" />,
    },
    {
      id: 'cbe',
      label: t.supportTabCbe,
      icon: <CreditCard className="w-4 h-4 text-indigo-600 shrink-0" />,
    },
    {
      id: 'paypal',
      label: t.supportTabPaypal,
      icon: <Globe className="w-4 h-4 text-sky-600 shrink-0" />,
    },
    {
      id: 'binance',
      label: t.supportTabBinance,
      icon: <Coins className="w-4 h-4 text-amber-500 shrink-0" />,
    },
    {
      id: 'bybit',
      label: t.supportTabBybit,
      icon: <Coins className="w-4 h-4 text-orange-500 shrink-0" />,
    },
    {
      id: 'other',
      label: t.supportTabOther,
      icon: <Wallet className="w-4 h-4 text-teal-600 shrink-0" />,
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.supportModalTitle}
      className="fixed inset-0 z-[75] flex flex-col bg-[#F6F7F9] dark:bg-[#0B0F19] text-slate-900 dark:text-slate-100 pt-safe pb-safe"
    >
      {/* Sticky Header */}
      <header className="h-16 px-4 sm:px-6 bg-white/85 dark:bg-[#121826]/90 backdrop-blur-xl border-b border-slate-200/85 dark:border-white/10 flex items-center justify-between gap-3 shrink-0">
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
            <h1 className="font-display font-bold text-base sm:text-lg flex items-center gap-1.5 truncate">
              <Heart className="w-4 h-4 text-rose-500 fill-rose-500 shrink-0" />
              <span>{t.supportModalTitle}</span>
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate font-mono tabular-nums">
              {t.supportMonthlyGoalLabel}: {liveSettings.monthly_goal_percent}% {t.supportFundedLabel}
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

      {/* Main Scrollable Content */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
        <div className="max-w-4xl mx-auto space-y-8 gerd-page-enter">
          {/* Hero Banner with Monthly Goal */}
          <div className="rounded-[22px] bg-gradient-to-br from-amber-500/10 via-emerald-500/5 to-transparent dark:from-amber-500/15 dark:via-emerald-500/10 dark:to-[#121826] border border-amber-500/30 dark:border-amber-400/20 p-6 sm:p-7 space-y-4">
            <div className="space-y-1.5 max-w-2xl">
              <span className="text-xs font-semibold text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>{t.supportMonthlyGoalLabel}</span>
              </span>
              <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-900 dark:text-slate-50 [text-wrap:balance]">
                {t.supportModalTitle}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {t.supportModalSubtitle}
              </p>
            </div>

            {/* Goal Progress bar */}
            <div className="space-y-1.5 max-w-xl">
              <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                <span className="text-slate-600 dark:text-slate-400">
                  {liveSettings.monthly_goal_current_etb.toLocaleString()} ETB{' '}
                  {pickLangText(lang, 'raised', 'ተሰብስቧል', 'تم جمعه', 'walitti qabame', 'ተኣኪቡ')}
                </span>
                <span className="font-bold text-amber-600 dark:text-amber-400">
                  {liveSettings.monthly_goal_percent}% {t.supportFundedLabel}
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-200/80 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r rtl:bg-gradient-to-l from-amber-500 to-emerald-500"
                  style={{ width: `${Math.min(100, liveSettings.monthly_goal_percent || 69)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Payment Gateways Section */}
          <section aria-label="Payment Gateways" className="space-y-4">
            {/* Quick Live Crypto Ticker & Converter Drawer Toggle */}
            <div className="flex items-center justify-between gap-2 px-1">
              <button
                type="button"
                onClick={() => setShowLiveCryptoDrawer((p) => !p)}
                className="min-h-[38px] px-3.5 rounded-xl border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/15 text-amber-900 dark:text-amber-200 text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors"
              >
                <Coins className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>
                  {showLiveCryptoDrawer
                    ? pickLangText(
                        lang,
                        'Hide Live Crypto Rates',
                        'የቀጥታ ክሪፕቶ ተመንን ደብቅ',
                        'إخفاء أسعار العملات الرقمية المباشرة',
                        'Gatii Kiriptoo Kallattii Dhoksi',
                        'ናይ ቀጥታ ክሪፕቶ ተመን ሕባእ'
                      )
                    : pickLangText(
                        lang,
                        'Live USDT Ticker & Converter (CoinGecko / Binance)',
                        'የቀጥታ USDT ተመን እና መቀየሪያ (CoinGecko / Binance)',
                        'سعر USDT المباشر والمحوّل (CoinGecko / Binance)',
                        'Gatii USDT Kallattii fi Jijjiirraa (CoinGecko / Binance)',
                        'ናይ ቀጥታ USDT ተመንን መቀየርን (CoinGecko / Binance)'
                      )}
                </span>
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-800 dark:text-amber-300">
                  LIVE
                </span>
              </button>
            </div>

            {showLiveCryptoDrawer && activeTab !== 'binance' && activeTab !== 'bybit' && (
              <CryptoPriceTicker
                lang={lang}
                defaultAmount={typeof amount === 'number' ? amount : 25}
                onSelectAmount={handleSelectCryptoAmount}
              />
            )}

            {/* Scrollable Single-Line 6-Gateway Tab Bar */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar p-1.5 rounded-2xl bg-slate-200/70 dark:bg-white/[0.06] border border-slate-300/60 dark:border-white/10">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectGatewayTab(tab.id)}
                  className={`min-h-[44px] px-3.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    activeTab === tab.id
                      ? 'bg-white dark:bg-[#121826] text-slate-900 dark:text-slate-50 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Tab 1: Telebirr */}
            {activeTab === 'telebirr' && (
              <div className="rounded-[22px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 sm:p-7 space-y-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wide">
                      Ethio Telecom Telebirr
                    </span>
                    <h3 className="font-display font-bold text-xl text-slate-900 dark:text-slate-50">
                      {t.supportTabTelebirr}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Send directly via Telebirr SuperApp, SMS, or USSD (*127#).
                    </p>
                  </div>

                  <a
                    href="tel:*127#"
                    className="min-h-[44px] px-4 rounded-xl bg-emerald-600/10 hover:bg-emerald-600/20 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors shrink-0 whitespace-nowrap"
                  >
                    <PhoneCall className="w-4 h-4 text-emerald-500" />
                    <span>{t.supportDialTelebirrUssd}</span>
                  </a>
                </div>

                <div className="rounded-2xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/10 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {t.supportTelebirrNumberLabel}
                    </span>
                    <p className="font-mono font-bold text-xl sm:text-2xl text-slate-900 dark:text-slate-50 tabular-nums">
                      {liveSettings.telebirr_number || '+251 911 234 567'}
                    </p>
                    {liveSettings.telebirr_name && (
                      <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                        {t.supportAccountHolderLabel}: {liveSettings.telebirr_name}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        liveSettings.telebirr_number || '+251 911 234 567',
                        'telebirr',
                        t.supportTelebirrCopiedToast
                      )
                    }
                    className="min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-[0.98] transition-all shrink-0 whitespace-nowrap"
                  >
                    {copiedKey === 'telebirr' ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>{t.supportCopyTelebirrBtn}</span>
                      </>
                    )}
                  </button>
                </div>

                {(() => {
                  const telebirrQrSrc = sanitizeUrl(liveSettings.telebirr_qr_url, {
                    allowDataImage: true,
                  });
                  return telebirrQrSrc ? (
                    <div className="rounded-2xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/10 p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-5">
                      <img
                        src={telebirrQrSrc}
                        alt="Telebirr QR Code for donations"
                        referrerPolicy="no-referrer"
                        className="w-36 h-36 rounded-xl object-contain bg-white p-2 border border-slate-200 shadow-sm shrink-0"
                      />
                      <div className="space-y-1.5 text-center sm:text-start">
                        <span className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center justify-center sm:justify-start gap-1.5">
                          <QrCode className="w-4 h-4 text-emerald-500" />
                          <span>{t.supportQrCodeLabel}</span>
                        </span>
                        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                          {t.supportScanQrHint}
                        </p>
                      </div>
                    </div>
                  ) : null;
                })()}
              </div>
            )}

            {/* Tab 2: Commercial Bank of Ethiopia (CBE) */}
            {activeTab === 'cbe' && (
              <div className="rounded-[22px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 sm:p-7 space-y-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wide">
                      Commercial Bank of Ethiopia
                    </span>
                    <h3 className="font-display font-bold text-xl text-slate-900 dark:text-slate-50">
                      {t.supportTabCbe}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Transfer using CBE Mobile App, CBE Birr, or direct bank deposit.
                    </p>
                  </div>

                  <a
                    href="tel:*889#"
                    className="min-h-[44px] px-4 rounded-xl bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-500/30 text-indigo-700 dark:text-indigo-300 text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors shrink-0 whitespace-nowrap"
                  >
                    <PhoneCall className="w-4 h-4 text-indigo-500" />
                    <span>{t.supportDialCbeUssd}</span>
                  </a>
                </div>

                <div className="rounded-2xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/10 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {t.supportCbeAccountLabel}
                    </span>
                    <p className="font-mono font-bold text-xl sm:text-2xl text-slate-900 dark:text-slate-50 tabular-nums tracking-wide">
                      {liveSettings.cbe_account || '1000234567891'}
                    </p>
                    {liveSettings.cbe_name && (
                      <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                        {t.supportAccountHolderLabel}: {liveSettings.cbe_name}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        liveSettings.cbe_account || '1000234567891',
                        'cbe',
                        t.supportCbeCopiedToast
                      )
                    }
                    className="min-h-[44px] px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-[0.98] transition-all shrink-0 whitespace-nowrap"
                  >
                    {copiedKey === 'cbe' ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>{t.supportCopyCbeBtn}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Tab 3: PayPal (International) */}
            {activeTab === 'paypal' && (
              <div className="rounded-[22px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 sm:p-7 space-y-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-sky-600 dark:text-sky-400 uppercase tracking-wide">
                      International Diaspora Support
                    </span>
                    <h3 className="font-display font-bold text-xl text-slate-900 dark:text-slate-50">
                      {t.supportTabPaypal}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Support securely using debit, credit card, or your PayPal balance.
                    </p>
                  </div>

                  <a
                    href={paypalSafeHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] px-5 rounded-xl bg-[#0070BA] hover:bg-[#005ea6] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm transition-colors shrink-0 whitespace-nowrap"
                  >
                    <Globe className="w-4 h-4" />
                    <span>{t.supportPaypalDonateBtn}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div className="rounded-2xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/10 p-4 flex flex-col justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        PayPal.me Link
                      </span>
                      <p className="font-mono font-bold text-sm text-slate-900 dark:text-slate-50 break-all">
                        {liveSettings.paypal_url || 'https://paypal.me/gerdhub'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          liveSettings.paypal_url || 'https://paypal.me/gerdhub',
                          'paypal-link',
                          t.supportPaypalCopiedToast
                        )
                      }
                      className="min-h-[44px] px-3.5 rounded-xl border border-slate-200/85 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/[0.06] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      {copiedKey === 'paypal-link' ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>{t.supportCopyPaypalBtn}</span>
                        </>
                      )}
                    </button>
                  </div>

                  {liveSettings.paypal_email && (
                    <div className="rounded-2xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/10 p-4 flex flex-col justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          PayPal Email
                        </span>
                        <p className="font-mono font-bold text-sm text-slate-900 dark:text-slate-50 break-all">
                          {liveSettings.paypal_email}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(
                            liveSettings.paypal_email || '',
                            'paypal-email',
                            t.supportPaypalEmailCopiedToast
                          )
                        }
                        className="min-h-[44px] px-3.5 rounded-xl border border-slate-200/85 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/[0.06] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        {copiedKey === 'paypal-email' ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                            <span>Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>{t.supportCopyPaypalEmailBtn}</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Tab 4: Binance (Pay ID & USDT Deposit) */}
            {activeTab === 'binance' && (
              <div className="rounded-[22px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 sm:p-7 space-y-5 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wide">
                      Binance Pay · USDT Crypto
                    </span>
                    <h3 className="font-display font-bold text-xl text-slate-900 dark:text-slate-50">
                      {t.supportTabBinance}
                    </h3>
                  </div>

                  <span className="font-mono text-xs font-bold text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-lg px-3 py-1.5 self-start sm:self-auto">
                    {liveSettings.binance_network || 'TRC20 / BEP20 (USDT)'}
                  </span>
                </div>

                {/* Real-time Crypto Price Ticker & Value Comparison Calculator */}
                <CryptoPriceTicker
                  lang={lang}
                  defaultAmount={typeof amount === 'number' ? amount : 25}
                  onSelectAmount={handleSelectCryptoAmount}
                />

                {/* Network Warning Banner */}
                <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 px-4 py-3 flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-200">
                  <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <span>
                    {t.cryptoNetworkWarning}{' '}
                    <strong className="font-mono">
                      ({liveSettings.binance_network || 'TRC20 / BEP20 (USDT)'})
                    </strong>
                  </span>
                </div>

                {/* Binance Pay ID */}
                <div className="rounded-2xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {t.binancePayIdLabel}
                    </span>
                    <p className="font-mono font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-50 tabular-nums">
                      {liveSettings.binance_pay_id || 'Not configured'}
                    </p>
                  </div>
                  {liveSettings.binance_pay_id && (
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          liveSettings.binance_pay_id || '',
                          'binance-pay-id',
                          t.copiedPayIdToast
                        )
                      }
                      className="min-h-[44px] px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer shrink-0 whitespace-nowrap"
                    >
                      {copiedKey === 'binance-pay-id' ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>{t.copyPayIdBtn}</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                {/* Binance USDT Address */}
                <div className="rounded-2xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0 flex-1">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {t.usdtDepositAddressLabel}
                    </span>
                    <p className="font-mono font-bold text-xs sm:text-sm text-slate-900 dark:text-slate-50 break-all">
                      {liveSettings.binance_usdt_address || 'Not configured'}
                    </p>
                  </div>
                  {liveSettings.binance_usdt_address && (
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          liveSettings.binance_usdt_address || '',
                          'binance-addr',
                          t.copiedAddressToast
                        )
                      }
                      className="min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#121826] hover:border-amber-500/60 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer shrink-0 whitespace-nowrap"
                    >
                      {copiedKey === 'binance-addr' ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-500" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>{t.copyAddressBtn}</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                {(() => {
                  const binanceQrSrc = sanitizeUrl(liveSettings.binance_qr_url, {
                    allowDataImage: true,
                  });
                  return (
                    binanceQrSrc && (
                      <div className="rounded-2xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/10 p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-5">
                        <img
                          src={binanceQrSrc}
                          alt="Binance USDT QR Code"
                          referrerPolicy="no-referrer"
                          className="w-36 h-36 rounded-xl object-contain bg-white p-2 border border-slate-200 shadow-sm shrink-0"
                        />
                        <div className="space-y-1 text-center sm:text-start">
                          <span className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center justify-center sm:justify-start gap-1.5">
                            <QrCode className="w-4 h-4 text-amber-500" />
                            <span>{t.scanCryptoQrLabel}</span>
                          </span>
                          <p className="text-xs text-slate-600 dark:text-slate-400">
                            {t.cryptoSelectedNetworkLabel}:{' '}
                            <span className="font-mono font-semibold">
                              {liveSettings.binance_network || 'TRC20 / BEP20 (USDT)'}
                            </span>
                          </p>
                        </div>
                      </div>
                    )
                  );
                })()}
              </div>
            )}

            {/* Tab 5: Bybit (UID & USDT Deposit) */}
            {activeTab === 'bybit' && (
              <div className="rounded-[22px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 sm:p-7 space-y-5 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-orange-600 dark:text-orange-400 uppercase tracking-wide">
                      Bybit Internal Transfer · USDT
                    </span>
                    <h3 className="font-display font-bold text-xl text-slate-900 dark:text-slate-50">
                      {t.supportTabBybit}
                    </h3>
                  </div>

                  <span className="font-mono text-xs font-bold text-orange-700 dark:text-orange-300 bg-orange-500/10 border border-orange-500/30 rounded-lg px-3 py-1.5 self-start sm:self-auto">
                    {liveSettings.bybit_network || 'TRC20 / BEP20 (USDT)'}
                  </span>
                </div>

                {/* Real-time Crypto Price Ticker & Value Comparison Calculator */}
                <CryptoPriceTicker
                  lang={lang}
                  defaultAmount={typeof amount === 'number' ? amount : 25}
                  onSelectAmount={handleSelectCryptoAmount}
                />

                <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 px-4 py-3 flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-200">
                  <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <span>
                    {t.cryptoNetworkWarning}{' '}
                    <strong className="font-mono">
                      ({liveSettings.bybit_network || 'TRC20 / BEP20 (USDT)'})
                    </strong>
                  </span>
                </div>

                {/* Bybit UID */}
                <div className="rounded-2xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {t.bybitUidLabel}
                    </span>
                    <p className="font-mono font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-50 tabular-nums">
                      {liveSettings.bybit_uid || 'Not configured'}
                    </p>
                  </div>
                  {liveSettings.bybit_uid && (
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          liveSettings.bybit_uid || '',
                          'bybit-uid',
                          t.copiedUidToast
                        )
                      }
                      className="min-h-[44px] px-4 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer shrink-0 whitespace-nowrap"
                    >
                      {copiedKey === 'bybit-uid' ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>{t.copyUidBtn}</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                {/* Bybit USDT Address */}
                <div className="rounded-2xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0 flex-1">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {t.usdtDepositAddressLabel}
                    </span>
                    <p className="font-mono font-bold text-xs sm:text-sm text-slate-900 dark:text-slate-50 break-all">
                      {liveSettings.bybit_usdt_address || 'Not configured'}
                    </p>
                  </div>
                  {liveSettings.bybit_usdt_address && (
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          liveSettings.bybit_usdt_address || '',
                          'bybit-addr',
                          t.copiedAddressToast
                        )
                      }
                      className="min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#121826] hover:border-orange-500/60 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer shrink-0 whitespace-nowrap"
                    >
                      {copiedKey === 'bybit-addr' ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-500" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>{t.copyAddressBtn}</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                {(() => {
                  const bybitQrSrc = sanitizeUrl(liveSettings.bybit_qr_url, {
                    allowDataImage: true,
                  });
                  return (
                    bybitQrSrc && (
                      <div className="rounded-2xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/10 p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-5">
                        <img
                          src={bybitQrSrc}
                          alt="Bybit USDT QR Code"
                          referrerPolicy="no-referrer"
                          className="w-36 h-36 rounded-xl object-contain bg-white p-2 border border-slate-200 shadow-sm shrink-0"
                        />
                        <div className="space-y-1 text-center sm:text-start">
                          <span className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center justify-center sm:justify-start gap-1.5">
                            <QrCode className="w-4 h-4 text-orange-500" />
                            <span>{t.scanCryptoQrLabel}</span>
                          </span>
                          <p className="text-xs text-slate-600 dark:text-slate-400">
                            {t.cryptoSelectedNetworkLabel}:{' '}
                            <span className="font-mono font-semibold">
                              {liveSettings.bybit_network || 'TRC20 / BEP20 (USDT)'}
                            </span>
                          </p>
                        </div>
                      </div>
                    )
                  );
                })()}
              </div>
            )}

            {/* Tab 6: Other Custom Methods */}
            {activeTab === 'other' && (
              <div className="rounded-[22px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 sm:p-7 space-y-4 shadow-sm">
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-teal-600 dark:text-teal-400 uppercase tracking-wide">
                    Additional Local & Global Gateways
                  </span>
                  <h3 className="font-display font-bold text-xl text-slate-900 dark:text-slate-50">
                    {t.supportTabOther}
                  </h3>
                </div>

                {activeCustomMethods.length === 0 ? (
                  <div className="rounded-2xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/10 p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                    {t.otherMethodsEmptyHint}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {activeCustomMethods.map((method) => {
                      const isWebLink = /^https?:\/\//i.test(
                        method.account_or_address.trim()
                      );
                      const safeExternalLink = isWebLink
                        ? sanitizeUrl(method.account_or_address.trim())
                        : '';

                      return (
                        <div
                          key={method.id}
                          className="rounded-2xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/10 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="space-y-1 min-w-0">
                            <p className="font-display font-bold text-sm sm:text-base text-slate-900 dark:text-slate-50">
                              {method.name}
                            </p>
                            <p className="font-mono font-semibold text-sm sm:text-base text-emerald-700 dark:text-emerald-300 break-all">
                              {method.account_or_address}
                            </p>
                            {method.instructions && (
                              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                                {method.instructions}
                              </p>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                handleCopy(
                                  method.account_or_address,
                                  `custom-${method.id}`,
                                  t.copiedDetailsToast
                                )
                              }
                              className="min-h-[44px] px-4 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                            >
                              {copiedKey === `custom-${method.id}` ? (
                                <>
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Copied!</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>{t.copyDetailsBtn}</span>
                                </>
                              )}
                            </button>

                            {safeExternalLink && (
                              <a
                                href={safeExternalLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#121826] hover:border-teal-500/60 text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                                <span>{t.openPaymentLinkBtn}</span>
                              </a>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Record Contribution Form Toggle & Form */}
          <section aria-label="Record Contribution" className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="space-y-0.5">
                <h3 className="font-display font-bold text-lg text-slate-900 dark:text-slate-50 flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-emerald-500 shrink-0" />
                  <span>{t.supportLeavePledgeBtn}</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {pickLangText(
                    lang,
                    'After sending your donation, record your name and encouragement for our Community Wall of Fame.',
                    'ድጋፍዎን ከላኩ በኋላ ስምዎን እና የምስጋና መልዕክትዎን በደጋፊዎች ሰሌዳ ላይ ያስመዝግቡ።',
                    'بعد إرسال تبرعك، سجّل اسمك ورسالة التشجيع في لوحة شرف الداعمين.',
                    'Ergama deeggarsa keessanii ergitanii booda, maqaa fi ergaa jajjabinaa keessan gabatee hawaasaa irratti galmeessaa.',
                    'ደገፍኩም ምስ ሰደድኩም፡ ስምኩምን ናይ ምትብባዕ መልእኽትኹምን ኣብ ሰሌዳ ደገፍቲ ማሕበረሰብ ኣመዝግቡ።'
                  )}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowPledgeForm((prev) => !prev)}
                className="min-h-[44px] px-4 rounded-xl bg-slate-900 dark:bg-white/[0.1] hover:bg-slate-800 dark:hover:bg-white/[0.16] text-white text-xs font-semibold cursor-pointer shrink-0 whitespace-nowrap"
              >
                {showPledgeForm
                  ? pickLangText(lang, 'Close Form', 'ዝጋ', 'إغلاق النموذج', 'Unka Cufi', 'ቅጥዒ ዕጾ')
                  : pickLangText(lang, 'Add My Name', 'ስሜን አስገባ', 'أضف اسمي', 'Maqaa Koo Dabali', 'ስመይ ወስኽ')}
              </button>
            </div>

            {showPledgeForm && (
              <form
                onSubmit={handleSubmitPledge}
                className="rounded-[22px] bg-white dark:bg-[#121826] border border-emerald-500/35 p-5 sm:p-6 space-y-4 shadow-sm gerd-page-enter"
              >
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      {t.supportPledgeNameLabel} *
                    </label>
                    <input
                      type="text"
                      required={!isAnonymous}
                      disabled={isAnonymous}
                      maxLength={100}
                      value={pledgeName}
                      onChange={(e) => setPledgeName(e.target.value)}
                      placeholder={isAnonymous ? 'Anonymous' : 'e.g. Henok Alemu'}
                      className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm focus:outline-none focus:border-emerald-500 disabled:opacity-60"
                    />
                    <label className="flex items-center gap-2 mt-2 cursor-pointer text-xs text-slate-600 dark:text-slate-400">
                      <input
                        type="checkbox"
                        checked={isAnonymous}
                        onChange={(e) => setIsAnonymous(e.target.checked)}
                        className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                      />
                      <span>{t.supportPledgeAnonymousCheckbox}</span>
                    </label>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                        {t.supportPledgeAmountLabel} *
                      </label>
                      <input
                        type="number"
                        min={1}
                        step="any"
                        required
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm font-mono focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                        {t.supportPledgeCurrencyLabel}
                      </label>
                      <select
                        value={currency}
                        onChange={(e) =>
                          setCurrency(e.target.value as 'ETB' | 'USD' | 'USDT')
                        }
                        className="w-full h-11 px-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm font-mono cursor-pointer"
                      >
                        <option value="ETB">ETB (ብር)</option>
                        <option value="USD">USD ($)</option>
                        <option value="USDT">USDT (Crypto)</option>
                      </select>
                    </div>
                  </div>
                </div>

                {activeTab === 'other' && activeCustomMethods.length > 0 && (
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      {t.supportPledgeMethodLabel}
                    </label>
                    <select
                      value={selectedCustomName}
                      onChange={(e) => setSelectedCustomName(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm cursor-pointer"
                    >
                      {activeCustomMethods.map((m) => (
                        <option key={m.id} value={m.name}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      {t.supportPledgeTxRefLabel}
                    </label>
                    <input
                      type="text"
                      maxLength={100}
                      value={txRef}
                      onChange={(e) => setTxRef(e.target.value)}
                      placeholder="e.g. TB-8492014 or TxHash"
                      className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm font-mono focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      {t.supportPledgeReceiptLabel}
                    </label>
                    <label className="min-h-[44px] px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-dashed border-slate-300 dark:border-white/20 hover:border-emerald-500/60 flex items-center justify-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer transition-colors">
                      {uploadingReceipt ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-emerald-500" />
                          <span>Uploading...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4 text-emerald-500 shrink-0" />
                          <span className="truncate">
                            {receiptUrl ? 'Receipt attached ✓' : 'Upload Screenshot (Max 5MB)'}
                          </span>
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingReceipt}
                        onChange={handleReceiptUpload}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.supportPledgeNoteLabel}
                  </label>
                  <textarea
                    rows={2}
                    maxLength={500}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={t.supportPledgeNotePlaceholder}
                    className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>

                {formError && (
                  <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">
                    {formError}
                  </p>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowPledgeForm(false)}
                    className="min-h-[44px] px-4 rounded-xl border border-slate-200/85 dark:border-white/10 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer"
                  >
                    {t.cancelPrepBtn}
                  </button>
                  <button
                    type="submit"
                    disabled={submittingPledge || uploadingReceipt}
                    className="min-h-[44px] px-6 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-60 transition-colors"
                  >
                    {submittingPledge ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>{t.supportSubmittingPledge}</span>
                      </>
                    ) : (
                      <span>{t.supportSubmitPledgeBtn}</span>
                    )}
                  </button>
                </div>
              </form>
            )}
          </section>

          {/* Supporter Wall of Fame */}
          <section aria-label={t.supportWallTitle} className="space-y-4">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>{t.supportWallTitle}</span>
              </div>
              <h3 className="font-display font-bold text-xl text-slate-900 dark:text-slate-50">
                {t.supportWallTitle}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.supportWallSubtitle}
              </p>
            </div>

            {pledges.length === 0 ? (
              <div className="rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                {t.supportWallEmpty}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {pledges.map((p) => (
                  <article
                    key={p.id}
                    className="rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-4 space-y-2.5 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-display font-bold text-sm text-slate-900 dark:text-slate-50 truncate">
                          {p.is_anonymous ? 'Anonymous Supporter' : p.supporter_name}
                        </p>
                        <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                          <span className="capitalize">{p.payment_method}</span>
                          <span>·</span>
                          <span>
                            {new Date(p.created_at).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                            })}
                          </span>
                        </div>
                      </div>

                      <span className="font-mono font-bold text-xs px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 tabular-nums shrink-0">
                        {p.amount.toLocaleString()} {p.currency}
                      </span>
                    </div>

                    {p.message && (
                      <p className="text-xs text-slate-600 dark:text-slate-300 italic leading-relaxed">
                        "{p.message}"
                      </p>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
