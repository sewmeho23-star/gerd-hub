import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BadgeCheck,
  Briefcase,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coins,
  Copy,
  CreditCard,
  ExternalLink,
  Globe,
  Loader2,
  MessageCircle,
  QrCode,
  Quote,
  Send,
  ShieldCheck,
  Smartphone,
  Star,
  Upload,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import { I18N } from '../i18n';
import { getLocalizedConsultingPackage, pickLangText } from '../utils/localize';
import { CryptoPriceTicker } from './CryptoPriceTicker';
import {
  fetchConsultingSettings,
  fetchConsultingTestimonials,
  getCachedConsultingSettings,
  getCachedConsultingTestimonials,
  submitConsultingBooking,
  uploadConsultingReceipt,
} from '../services/consultingService';
import {
  AppLanguage,
  ConsultingBooking,
  ConsultingPackage,
  ConsultingPaymentMethod,
  ConsultingSettings,
  ConsultingTestimonial,
} from '../types';
import { sanitizeTelegramHandle, sanitizeUrl } from '../utils/sanitize';

interface ConsultingModalProps {
  isOpen: boolean;
  onClose: () => void;
  packages: ConsultingPackage[];
  settings: ConsultingSettings;
  lang: AppLanguage;
  onToast: (message: string, variant?: 'info' | 'success' | 'warning' | 'error') => void;
  initialPackageId?: string;
}

type ModalStep = 'showcase' | 'booking' | 'confirmed';

export const ConsultingModal: React.FC<ConsultingModalProps> = ({
  isOpen,
  onClose,
  packages,
  settings,
  lang,
  onToast,
  initialPackageId,
}) => {
  const t = I18N[lang];
  const activePackages = useMemo(
    () => packages.filter((p) => p.active !== false),
    [packages]
  );

  // Dynamic live settings fetched from Supabase table consulting_settings
  const [liveSettings, setLiveSettings] = useState<ConsultingSettings>(
    () => settings || getCachedConsultingSettings()
  );

  useEffect(() => {
    if (settings) {
      setLiveSettings(settings);
    }
  }, [settings]);

  useEffect(() => {
    if (!isOpen) return;
    let mounted = true;
    fetchConsultingSettings().then((fresh) => {
      if (mounted && fresh) {
        setLiveSettings(fresh);
      }
    });
    return () => {
      mounted = false;
    };
  }, [isOpen]);

  const [step, setStep] = useState<ModalStep>('showcase');
  const [selectedPkgId, setSelectedPkgId] = useState<string>(
    () => initialPackageId || activePackages[1]?.id || activePackages[0]?.id || ''
  );

  const activeCustomMethods = useMemo(
    () => (liveSettings.custom_methods || []).filter((m) => m.active !== false),
    [liveSettings.custom_methods]
  );

  // Booking form state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('+251 ');
  const [email, setEmail] = useState('');
  const [contactHandle, setContactHandle] = useState('');
  const [preferredDatetime, setPreferredDatetime] = useState('');
  const [topic, setTopic] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<ConsultingPaymentMethod>('telebirr');
  const [selectedCustomMethodId, setSelectedCustomMethodId] = useState<string>(
    () => activeCustomMethods[0]?.id || ''
  );
  const [transactionRef, setTransactionRef] = useState('');
  const [receiptUrl, setReceiptUrl] = useState('');
  const [uploadingReceipt, setUploadingReceipt] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<ConsultingBooking | null>(null);

  // Testimonials state
  const [testimonials, setTestimonials] = useState<ConsultingTestimonial[]>(() =>
    getCachedConsultingTestimonials()
  );
  const [testimonialIdx, setTestimonialIdx] = useState(0);

  useEffect(() => {
    let mounted = true;
    fetchConsultingTestimonials().then((items) => {
      if (mounted && items && items.length > 0) {
        setTestimonials(items);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    setFormError(null);
    if (initialPackageId) {
      setSelectedPkgId(initialPackageId);
      setStep(liveSettings.is_open ? 'booking' : 'showcase');
    } else {
      setStep('showcase');
      if (!selectedPkgId && activePackages.length > 0) {
        setSelectedPkgId(activePackages[0].id);
      }
    }
  }, [isOpen, initialPackageId, liveSettings.is_open, activePackages, selectedPkgId]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const selectedPackage = useMemo(
    () =>
      activePackages.find((p) => p.id === selectedPkgId) ||
      activePackages[0] ||
      packages[0] ||
      null,
    [activePackages, packages, selectedPkgId]
  );

  const minDateTimeLocal = useMemo(() => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  }, []);

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  if (!isOpen) return null;

  const getLocalizedPkg = (pkg: ConsultingPackage) => getLocalizedConsultingPackage(pkg, lang);

  const handleSelectPackageForBooking = (pkg: ConsultingPackage) => {
    setSelectedPkgId(pkg.id);
    setFormError(null);
    setStep('booking');
  };

  const handleCopyText = async (val: string, key?: string) => {
    if (!val.trim()) return;
    try {
      await navigator.clipboard.writeText(val.trim());
      if (key) {
        setCopiedKey(key);
        if (copyTimerRef.current !== null) {
          window.clearTimeout(copyTimerRef.current);
        }
        copyTimerRef.current = window.setTimeout(() => setCopiedKey(null), 2000);
      }
      onToast(t.consultingAccountCopiedToast, 'success');
    } catch {
      onToast(t.consultingAccountCopiedToast, 'info');
    }
  };

  const handleReceiptFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError(null);
    setUploadingReceipt(true);
    try {
      const uploaded = await uploadConsultingReceipt(file);
      setReceiptUrl(uploaded);
      onToast(t.consultingReceiptUploadedToast, 'success');
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Unable to upload payment receipt.'
      );
    } finally {
      setUploadingReceipt(false);
    }
  };

  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPackage) return;
    setFormError(null);

    if (!liveSettings.is_open) {
      setFormError(t.consultingClosedNotice);
      return;
    }

    setSubmitting(true);
    try {
      const localized = getLocalizedPkg(selectedPackage);
      const selectedCustom = activeCustomMethods.find(
        (m) => m.id === selectedCustomMethodId
      ) || activeCustomMethods[0];
      const formattedTxRef =
        paymentMethod === 'custom' && selectedCustom
          ? transactionRef.trim()
            ? `[${selectedCustom.name}] ${transactionRef.trim()}`
            : `[${selectedCustom.name}]`
          : transactionRef;

      const saved = await submitConsultingBooking({
        package_id: selectedPackage.id,
        package_title: localized.title,
        price_etb: selectedPackage.price_etb,
        price_usd: selectedPackage.price_usd,
        full_name: fullName,
        phone,
        email,
        contact_handle: contactHandle,
        preferred_datetime: preferredDatetime,
        topic,
        payment_method: paymentMethod,
        transaction_ref: formattedTxRef,
        receipt_url: receiptUrl,
      });
      setConfirmedBooking(saved);
      setStep('confirmed');
      onToast(t.consultingConfirmHeading, 'success');
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Failed to submit booking request.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetFormAndClose = () => {
    setConfirmedBooking(null);
    setTransactionRef('');
    setReceiptUrl('');
    setTopic('');
    setFormError(null);
    setStep('showcase');
    onClose();
  };

  const getMethodLabel = (method: ConsultingPaymentMethod): string => {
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

  const buildTelegramConfirmHref = (bk: ConsultingBooking) => {
    const cleanUser =
      sanitizeTelegramHandle(liveSettings.telegram_username) || 'gerdhub_consulting';
    const msg = [
      `Hello ${liveSettings.consultant_name}!`,
      `I just booked a Consulting Session.`,
      `Booking ID: ${bk.id}`,
      `Package: ${bk.package_title} (${bk.price_etb.toLocaleString()} ETB / $${bk.price_usd})`,
      `Name: ${bk.full_name}`,
      `Phone: ${bk.phone}`,
      `Preferred Time: ${bk.preferred_datetime.replace('T', ' ')}`,
      `Payment: ${getMethodLabel(bk.payment_method)}${
        bk.transaction_ref ? ` (Ref: ${bk.transaction_ref})` : ' (Receipt Uploaded)'
      }`,
    ].join('\n');
    return `https://t.me/${encodeURIComponent(cleanUser)}?text=${encodeURIComponent(msg)}`;
  };

  const buildWhatsAppConfirmHref = (bk: ConsultingBooking) => {
    const digits = (liveSettings.whatsapp_number || '+251911234567').replace(/[^\d]/g, '');
    const msg = [
      `Hello ${liveSettings.consultant_name}!`,
      `I just booked a Consulting Session.`,
      `Booking ID: ${bk.id}`,
      `Package: ${bk.package_title} (${bk.price_etb.toLocaleString()} ETB / $${bk.price_usd})`,
      `Name: ${bk.full_name}`,
      `Phone: ${bk.phone}`,
      `Preferred Time: ${bk.preferred_datetime.replace('T', ' ')}`,
      `Payment: ${getMethodLabel(bk.payment_method)}${
        bk.transaction_ref ? ` (Ref: ${bk.transaction_ref})` : ' (Receipt Uploaded)'
      }`,
    ].join('\n');
    return `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`;
  };

  const renderPaymentAccountBox = () => {
    if (paymentMethod === 'telebirr') {
      return (
        <div className="rounded-xl bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/25 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              {t.consultingMethodTelebirr}
            </span>
            {liveSettings.telebirr_number && (
              <button
                type="button"
                onClick={() => handleCopyText(liveSettings.telebirr_number, 'telebirr')}
                className="min-h-[44px] px-3.5 rounded-lg bg-white dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-emerald-500/60 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap active:scale-[0.98] transition-all"
              >
                {copiedKey === 'telebirr' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>{t.consultingCopyAccountBtn}</span>
                  </>
                )}
              </button>
            )}
          </div>
          <p className="font-mono font-bold text-base text-slate-900 dark:text-slate-50 tabular-nums">
            {liveSettings.telebirr_number || 'Not configured'}
          </p>
          {liveSettings.telebirr_name && (
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {liveSettings.telebirr_name}
            </p>
          )}
          {(() => {
            const telebirrQrSrc = sanitizeUrl(liveSettings.telebirr_qr_url, {
              allowDataImage: true,
            });
            return (
              telebirrQrSrc && (
                <div className="pt-2 border-t border-emerald-500/20 flex items-center gap-3">
                  <img
                    src={telebirrQrSrc}
                    alt="Telebirr QR Code"
                    referrerPolicy="no-referrer"
                    className="w-20 h-20 rounded-xl object-contain bg-white p-1 border border-slate-200 shrink-0 shadow-xs"
                  />
                  <span className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                    <QrCode className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>{t.supportScanQrHint}</span>
                  </span>
                </div>
              )
            );
          })()}
        </div>
      );
    }

    if (paymentMethod === 'cbe_birr') {
      return (
        <div className="rounded-xl bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/25 p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              {t.consultingMethodCbeBirr}
            </span>
            {liveSettings.cbe_account && (
              <button
                type="button"
                onClick={() => handleCopyText(liveSettings.cbe_account, 'cbe_birr')}
                className="min-h-[44px] px-3.5 rounded-lg bg-white dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-emerald-500/60 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap active:scale-[0.98] transition-all"
              >
                {copiedKey === 'cbe_birr' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>{t.consultingCopyAccountBtn}</span>
                  </>
                )}
              </button>
            )}
          </div>
          <p className="font-mono font-bold text-base text-slate-900 dark:text-slate-50 tabular-nums">
            {liveSettings.cbe_account || 'Not configured'}
          </p>
          {liveSettings.cbe_name && (
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {liveSettings.cbe_name}
            </p>
          )}
        </div>
      );
    }

    if (paymentMethod === 'bank_transfer') {
      return (
        <div className="rounded-xl bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/25 p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              {t.consultingMethodBank}
            </span>
            {liveSettings.cbe_account && (
              <button
                type="button"
                onClick={() => handleCopyText(liveSettings.cbe_account, 'bank')}
                className="min-h-[44px] px-3.5 rounded-lg bg-white dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-emerald-500/60 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap active:scale-[0.98] transition-all"
              >
                {copiedKey === 'bank' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>{t.consultingCopyAccountBtn}</span>
                  </>
                )}
              </button>
            )}
          </div>
          <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-100 whitespace-pre-line leading-relaxed">
            {liveSettings.bank_details || `${liveSettings.cbe_account} — ${liveSettings.cbe_name}`}
          </p>
        </div>
      );
    }

    if (paymentMethod === 'paypal') {
      const safePaypalHref =
        sanitizeUrl(liveSettings.paypal_url || 'https://paypal.me/gerdhub') ||
        'https://paypal.me/gerdhub';
      return (
        <div className="rounded-xl bg-sky-500/5 dark:bg-sky-500/10 border border-sky-500/25 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-sky-700 dark:text-sky-300">
              {t.consultingMethodPaypal}
            </span>
            <a
              href={safePaypalHref}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-4 rounded-lg bg-[#0070BA] hover:bg-[#005ea6] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap active:scale-[0.98] transition-all"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Pay via PayPal</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <div className="grid sm:grid-cols-2 gap-2.5">
            <div className="rounded-lg bg-white dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 p-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="text-[11px] text-slate-500 block">PayPal.me</span>
                <p className="font-mono text-xs font-bold truncate">
                  {liveSettings.paypal_url || 'https://paypal.me/gerdhub'}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleCopyText(
                    liveSettings.paypal_url || 'https://paypal.me/gerdhub',
                    'paypal-url'
                  )
                }
                className="min-h-[36px] px-2.5 rounded-lg border border-slate-200 dark:border-white/10 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
              >
                {copiedKey === 'paypal-url' ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-500" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>{t.consultingCopyAccountBtn}</span>
                  </>
                )}
              </button>
            </div>
            {liveSettings.paypal_email && (
              <div className="rounded-lg bg-white dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 p-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[11px] text-slate-500 block">PayPal Email</span>
                  <p className="font-mono text-xs font-bold truncate">
                    {liveSettings.paypal_email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyText(liveSettings.paypal_email || '', 'paypal-email')}
                  className="min-h-[36px] px-2.5 rounded-lg border border-slate-200 dark:border-white/10 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  {copiedKey === 'paypal-email' ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-500" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>{t.consultingCopyAccountBtn}</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
          {liveSettings.international_details && (
            <p className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-line">
              {liveSettings.international_details}
            </p>
          )}
        </div>
      );
    }

    if (paymentMethod === 'binance') {
      const network = liveSettings.binance_network || 'TRC20 / BEP20 (USDT)';
      return (
        <div className="rounded-xl bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/30 p-4 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-amber-700 dark:text-amber-300">
              {t.consultingMethodBinance}
            </span>
            <span className="font-mono text-[11px] font-bold text-amber-700 dark:text-amber-300 bg-amber-500/15 border border-amber-500/30 px-2.5 py-1 rounded-md">
              {network}
            </span>
          </div>

          {/* Real-time Crypto Price Ticker & Value Comparison Calculator */}
          <CryptoPriceTicker
            lang={lang}
            defaultAmount={selectedPackage?.price_usd || 50}
          />

          {/* Network-Specific Warning Banner */}
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-200">
            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <span>
              {t.cryptoNetworkWarning}{' '}
              <strong className="font-mono">({network})</strong>
            </span>
          </div>

          <div className="space-y-2.5">
            <div className="rounded-xl bg-white dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 p-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-[11px] text-slate-500 block">
                  {t.binancePayIdLabel}
                </span>
                <p className="font-mono text-sm sm:text-base font-bold tabular-nums text-slate-900 dark:text-slate-50">
                  {liveSettings.binance_pay_id || 'Not configured'}
                </p>
              </div>
              {liveSettings.binance_pay_id && (
                <button
                  type="button"
                  onClick={() =>
                    handleCopyText(liveSettings.binance_pay_id || '', 'binance-pay-id')
                  }
                  className="min-h-[44px] px-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap active:scale-[0.98] transition-all"
                >
                  {copiedKey === 'binance-pay-id' ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{t.copyPayIdBtn}</span>
                    </>
                  )}
                </button>
              )}
            </div>

            <div className="rounded-xl bg-white dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 p-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <span className="text-[11px] text-slate-500 block">
                  {t.usdtDepositAddressLabel}
                </span>
                <p className="font-mono text-xs sm:text-sm font-bold break-all text-slate-900 dark:text-slate-50">
                  {liveSettings.binance_usdt_address || 'Not configured'}
                </p>
              </div>
              {liveSettings.binance_usdt_address && (
                <button
                  type="button"
                  onClick={() =>
                    handleCopyText(
                      liveSettings.binance_usdt_address || '',
                      'binance-addr'
                    )
                  }
                  className="min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#121826] hover:border-amber-500/60 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap active:scale-[0.98] transition-all"
                >
                  {copiedKey === 'binance-addr' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{t.copyAddressBtn}</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {(() => {
            const binanceQrSrc = sanitizeUrl(liveSettings.binance_qr_url, {
              allowDataImage: true,
            });
            return (
              binanceQrSrc && (
                <div className="pt-2 border-t border-amber-500/20 flex items-center gap-3.5">
                  <img
                    src={binanceQrSrc}
                    alt="Binance QR Code"
                    referrerPolicy="no-referrer"
                    className="w-20 h-20 rounded-xl object-contain bg-white p-1 border border-slate-200 shrink-0 shadow-xs"
                  />
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                      <QrCode className="w-3.5 h-3.5 text-amber-500" />
                      <span>{t.scanCryptoQrLabel}</span>
                    </span>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400">
                      {t.cryptoSelectedNetworkLabel}:{' '}
                      <span className="font-mono font-semibold">{network}</span>
                    </p>
                  </div>
                </div>
              )
            );
          })()}
        </div>
      );
    }

    if (paymentMethod === 'bybit') {
      const network = liveSettings.bybit_network || 'TRC20 / BEP20 (USDT)';
      return (
        <div className="rounded-xl bg-orange-500/5 dark:bg-orange-500/10 border border-orange-500/30 p-4 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-orange-700 dark:text-orange-300">
              {t.consultingMethodBybit}
            </span>
            <span className="font-mono text-[11px] font-bold text-orange-700 dark:text-orange-300 bg-orange-500/15 border border-orange-500/30 px-2.5 py-1 rounded-md">
              {network}
            </span>
          </div>

          {/* Real-time Crypto Price Ticker & Value Comparison Calculator */}
          <CryptoPriceTicker
            lang={lang}
            defaultAmount={selectedPackage?.price_usd || 50}
          />

          {/* Network-Specific Warning Banner */}
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-200">
            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <span>
              {t.cryptoNetworkWarning}{' '}
              <strong className="font-mono">({network})</strong>
            </span>
          </div>

          <div className="space-y-2.5">
            <div className="rounded-xl bg-white dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 p-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-[11px] text-slate-500 block">
                  {t.bybitUidLabel}
                </span>
                <p className="font-mono text-sm sm:text-base font-bold tabular-nums text-slate-900 dark:text-slate-50">
                  {liveSettings.bybit_uid || 'Not configured'}
                </p>
              </div>
              {liveSettings.bybit_uid && (
                <button
                  type="button"
                  onClick={() =>
                    handleCopyText(liveSettings.bybit_uid || '', 'bybit-uid')
                  }
                  className="min-h-[44px] px-3.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap active:scale-[0.98] transition-all"
                >
                  {copiedKey === 'bybit-uid' ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{t.copyUidBtn}</span>
                    </>
                  )}
                </button>
              )}
            </div>

            <div className="rounded-xl bg-white dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 p-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <span className="text-[11px] text-slate-500 block">
                  {t.usdtDepositAddressLabel}
                </span>
                <p className="font-mono text-xs sm:text-sm font-bold break-all text-slate-900 dark:text-slate-50">
                  {liveSettings.bybit_usdt_address || 'Not configured'}
                </p>
              </div>
              {liveSettings.bybit_usdt_address && (
                <button
                  type="button"
                  onClick={() =>
                    handleCopyText(
                      liveSettings.bybit_usdt_address || '',
                      'bybit-addr'
                    )
                  }
                  className="min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#121826] hover:border-orange-500/60 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap active:scale-[0.98] transition-all"
                >
                  {copiedKey === 'bybit-addr' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{t.copyAddressBtn}</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {(() => {
            const bybitQrSrc = sanitizeUrl(liveSettings.bybit_qr_url, {
              allowDataImage: true,
            });
            return (
              bybitQrSrc && (
                <div className="pt-2 border-t border-orange-500/20 flex items-center gap-3.5">
                  <img
                    src={bybitQrSrc}
                    alt="Bybit QR Code"
                    referrerPolicy="no-referrer"
                    className="w-20 h-20 rounded-xl object-contain bg-white p-1 border border-slate-200 shrink-0 shadow-xs"
                  />
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                      <QrCode className="w-3.5 h-3.5 text-orange-500" />
                      <span>{t.scanCryptoQrLabel}</span>
                    </span>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400">
                      {t.cryptoSelectedNetworkLabel}:{' '}
                      <span className="font-mono font-semibold">{network}</span>
                    </p>
                  </div>
                </div>
              )
            );
          })()}
        </div>
      );
    }

    if (paymentMethod === 'custom') {
      const selectedCustom =
        activeCustomMethods.find((m) => m.id === selectedCustomMethodId) ||
        activeCustomMethods[0];
      return (
        <div className="rounded-xl bg-teal-500/5 dark:bg-teal-500/10 border border-teal-500/25 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-teal-700 dark:text-teal-300">
              {t.consultingMethodCustom}
            </span>
          </div>

          {activeCustomMethods.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.otherMethodsEmptyHint}
            </p>
          ) : (
            <div className="space-y-3">
              {activeCustomMethods.length > 1 && (
                <div className="flex flex-wrap gap-1.5">
                  {activeCustomMethods.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedCustomMethodId(m.id)}
                      className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                        selectedCustom?.id === m.id
                          ? 'bg-teal-600 text-white border-teal-500'
                          : 'bg-white dark:bg-[#0B0F19] text-slate-700 dark:text-slate-300 border-slate-200/85 dark:border-white/10'
                      }`}
                    >
                      {m.name}
                    </button>
                  ))}
                </div>
              )}

              {selectedCustom && (
                <div className="rounded-lg bg-white dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <p className="text-xs font-bold text-slate-900 dark:text-slate-50">
                      {selectedCustom.name}
                    </p>
                    <p className="font-mono font-bold text-sm text-teal-700 dark:text-teal-300 break-all">
                      {selectedCustom.account_or_address}
                    </p>
                    {selectedCustom.instructions && (
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {selectedCustom.instructions}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyText(
                          selectedCustom.account_or_address,
                          `custom-${selectedCustom.id}`
                        )
                      }
                      className="min-h-[44px] px-3.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap active:scale-[0.98] transition-all"
                    >
                      {copiedKey === `custom-${selectedCustom.id}` ? (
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
                    {(() => {
                      const safeCustomHref = /^https?:\/\//i.test(
                        selectedCustom.account_or_address.trim()
                      )
                        ? sanitizeUrl(selectedCustom.account_or_address.trim(), {
                            allowRelative: false,
                          })
                        : '';
                      return (
                        safeCustomHref && (
                          <a
                            href={safeCustomHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-h-[44px] px-3 rounded-lg border border-slate-200/85 dark:border-white/10 text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )
                      );
                    })()}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      );
    }

    return (
      <div className="rounded-xl bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/25 p-4 space-y-1.5">
        <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 block">
          {t.consultingMethodInternational}
        </span>
        <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-100 whitespace-pre-line leading-relaxed">
          {liveSettings.international_details || 'Contact consultant for international link.'}
        </p>
      </div>
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.consultingTitle}
      className="fixed inset-0 z-[75] flex flex-col bg-[#F6F7F9] dark:bg-[#0B0F19] text-slate-900 dark:text-slate-100 pt-safe pb-safe"
    >
      {/* Top Sticky Bar */}
      <header className="h-16 px-4 sm:px-6 bg-white/85 dark:bg-[#121826]/90 backdrop-blur-xl border-b border-slate-200/85 dark:border-white/10 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => {
              if (step === 'booking') {
                setStep('showcase');
              } else {
                onClose();
              }
            }}
            aria-label={step === 'booking' ? t.back : t.close}
            className="min-h-[44px] min-w-[44px] rounded-xl hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-5 h-5 rtl:rotate-180" />
          </button>
          <div className="min-w-0">
            <h1 className="font-display font-bold text-base sm:text-lg truncate">
              {t.consultingTitle}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {liveSettings.consultant_name}
              {liveSettings.consultant_role ? ` · ${liveSettings.consultant_role}` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${
              liveSettings.is_open
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-amber-600 dark:text-amber-400'
            }`}
          >
            {liveSettings.is_open ? (
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <Clock className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>
              {liveSettings.is_open ? t.consultingStatusOpen : t.consultingStatusClosed}
            </span>
          </span>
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

      {/* Main Scrollable Area */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
        <div className="max-w-5xl mx-auto">
          {step === 'showcase' && (
            <div className="space-y-8 gerd-page-enter">
              {/* Hero Summary & Trust Markers */}
              <div className="rounded-[22px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-6 sm:p-8 space-y-5">
                <div className="space-y-2 max-w-3xl">
                  <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.consultingShortTitle}</span>
                  </p>
                  <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-slate-900 dark:text-slate-50 [text-wrap:balance]">
                    {t.consultingPackagesHeading}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {t.consultingPackagesSubheading}
                  </p>
                </div>

                {/* Trust Markers */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-200/80 dark:border-white/10">
                  <div className="flex items-center gap-2.5 py-1.5">
                    <span className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-4 h-4" />
                    </span>
                    <span className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100">
                      {t.consultingTrustGuidance}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 py-1.5">
                    <span className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                      <BadgeCheck className="w-4 h-4" />
                    </span>
                    <span className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100">
                      {t.consultingTrustVerified}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 py-1.5">
                    <span className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                      <Zap className="w-4 h-4" />
                    </span>
                    <span className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100">
                      {t.consultingTrustResponse}
                    </span>
                  </div>
                </div>

                {/* Availability Status Message */}
                {!liveSettings.is_open ? (
                  <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 px-4 py-3 text-xs sm:text-sm text-amber-800 dark:text-amber-300">
                    {t.consultingClosedNotice}
                  </div>
                ) : (
                  pickLangText(
                    lang,
                    liveSettings.status_note || '',
                    liveSettings.status_note_am,
                    liveSettings.status_note_ar,
                    liveSettings.status_note_om,
                    liveSettings.status_note_ti
                  ) && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>
                        {pickLangText(
                          lang,
                          liveSettings.status_note || '',
                          liveSettings.status_note_am,
                          liveSettings.status_note_ar,
                          liveSettings.status_note_om,
                          liveSettings.status_note_ti
                        )}
                      </span>
                    </p>
                  )
                )}
              </div>

              {/* Packages Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
                {activePackages.map((pkg) => {
                  const loc = getLocalizedPkg(pkg);
                  return (
                    <article
                      key={pkg.id}
                      className={`rounded-[20px] bg-white dark:bg-[#121826] p-5 sm:p-6 flex flex-col justify-between gap-5 transition-all duration-150 ${
                        pkg.is_popular
                          ? 'border-2 border-emerald-500/70 shadow-lg shadow-emerald-950/5 dark:shadow-black/40'
                          : 'border border-slate-200/85 dark:border-white/10 shadow-sm'
                      }`}
                    >
                      <div className="space-y-4">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-mono text-slate-500 dark:text-slate-400">
                              {loc.duration}
                            </span>
                            {pkg.is_popular && (
                              <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                                {t.consultingPopularLabel}
                              </span>
                            )}
                          </div>
                          <h3 className="font-display font-bold text-lg text-slate-900 dark:text-slate-50 leading-snug">
                            {loc.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                            {loc.description}
                          </p>
                        </div>

                        <div className="py-3 border-y border-slate-200/80 dark:border-white/10">
                          <div className="flex items-baseline gap-2">
                            <span className="font-mono font-bold text-2xl text-slate-900 dark:text-slate-50 tabular-nums">
                              {pkg.price_etb.toLocaleString()} ETB
                            </span>
                            <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                              / ${pkg.price_usd} USD
                            </span>
                          </div>
                        </div>

                        <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                          {loc.benefits.map((benefit, bIdx) => (
                            <li key={bIdx} className="flex items-start gap-2">
                              <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                              <span>{benefit}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        type="button"
                        disabled={!liveSettings.is_open}
                        onClick={() => handleSelectPackageForBooking(pkg)}
                        className={`w-full min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-semibold active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                          pkg.is_popular
                            ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm'
                            : 'bg-slate-900 dark:bg-white/[0.1] hover:bg-slate-800 dark:hover:bg-white/[0.16] text-white'
                        }`}
                      >
                        {t.consultingBookSessionBtn}
                      </button>
                    </article>
                  );
                })}
              </div>

              {/* Client Testimonials Carousel */}
              {testimonials.length > 0 && (
                <section
                  aria-label={t.consultingTestimonialsTitle}
                  className="rounded-[22px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-6 sm:p-8 space-y-6"
                >
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div className="space-y-1 max-w-2xl">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        <Quote className="w-3.5 h-3.5 shrink-0" />
                        <span>{t.consultingTestimonialsTitle}</span>
                      </div>
                      <h3 className="font-display font-bold text-xl sm:text-2xl text-slate-900 dark:text-slate-50">
                        {t.consultingTestimonialsTitle}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                        {t.consultingTestimonialsSubtitle}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                      <span className="text-xs font-mono text-slate-500 dark:text-slate-400 me-1 tabular-nums">
                        {testimonialIdx + 1} / {testimonials.length}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setTestimonialIdx((prev) =>
                            prev === 0 ? testimonials.length - 1 : prev - 1
                          )
                        }
                        aria-label={t.prevTestimonialBtn}
                        className="w-10 h-10 rounded-xl border border-slate-200/85 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer transition-colors"
                      >
                        <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setTestimonialIdx((prev) =>
                            prev === testimonials.length - 1 ? 0 : prev + 1
                          )
                        }
                        aria-label={t.nextTestimonialBtn}
                        className="w-10 h-10 rounded-xl border border-slate-200/85 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer transition-colors"
                      >
                        <ChevronRight className="w-4 h-4 rtl:rotate-180" />
                      </button>
                    </div>
                  </div>

                  {/* Testimonial Active Slide */}
                  {(() => {
                    const item = testimonials[testimonialIdx] || testimonials[0];
                    const comment = pickLangText(
                      lang,
                      item.comment,
                      item.comment_am,
                      item.comment_ar,
                      item.comment_om,
                      item.comment_ti
                    );
                    const role = pickLangText(
                      lang,
                      item.client_role,
                      item.client_role_am,
                      item.client_role_ar,
                      item.client_role_om,
                      item.client_role_ti
                    );

                    return (
                      <div className="rounded-2xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/[0.08] p-5 sm:p-6 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div
                            className="flex items-center gap-1"
                            aria-label={`${item.rating} of 5 stars`}
                          >
                            {Array.from({ length: 5 }).map((_, sIdx) => (
                              <Star
                                key={sIdx}
                                className={`w-4 h-4 ${
                                  sIdx < item.rating
                                    ? 'text-amber-400 fill-amber-400'
                                    : 'text-slate-300 dark:text-slate-600'
                                }`}
                              />
                            ))}
                          </div>

                          <div className="flex items-center gap-2 text-xs">
                            {item.package_title && (
                              <span className="font-mono text-slate-500 dark:text-slate-400">
                                {item.package_title}
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                              <BadgeCheck className="w-3.5 h-3.5 shrink-0" />
                              <span>{t.verifiedClientBadge}</span>
                            </span>
                          </div>
                        </div>

                        <blockquote className="text-sm sm:text-base text-slate-800 dark:text-slate-100 leading-relaxed italic">
                          "{comment}"
                        </blockquote>

                        <div className="pt-3 border-t border-slate-200/80 dark:border-white/10 flex items-center justify-between gap-3">
                          <div>
                            <p className="font-display font-bold text-sm text-slate-900 dark:text-slate-50">
                              {item.client_name}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {role}
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {testimonials.map((_, dotIdx) => (
                              <button
                                key={dotIdx}
                                type="button"
                                onClick={() => setTestimonialIdx(dotIdx)}
                                aria-label={`Go to slide ${dotIdx + 1}`}
                                className={`h-2 rounded-full transition-all cursor-pointer ${
                                  dotIdx === testimonialIdx
                                    ? 'w-6 bg-emerald-600 dark:bg-emerald-400'
                                    : 'w-2 bg-slate-300 dark:bg-white/20 hover:bg-slate-400'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </section>
              )}
            </div>
          )}

          {step === 'booking' && selectedPackage && (
            <form
              onSubmit={handleSubmitBooking}
              className="max-w-3xl mx-auto space-y-6 gerd-page-enter"
            >
              {/* Selected Package Summary */}
              <div className="rounded-[20px] bg-white dark:bg-[#121826] border border-emerald-500/35 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    {getLocalizedPkg(selectedPackage).duration}
                  </p>
                  <h2 className="font-display font-bold text-lg text-slate-900 dark:text-slate-50 truncate">
                    {getLocalizedPkg(selectedPackage).title}
                  </h2>
                  <p className="font-mono text-sm font-bold text-slate-700 dark:text-slate-200 tabular-nums mt-0.5">
                    {selectedPackage.price_etb.toLocaleString()} ETB · $
                    {selectedPackage.price_usd} USD
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    aria-label={t.consultingChangePkgBtn}
                    value={selectedPackage.id}
                    onChange={(e) => setSelectedPkgId(e.target.value)}
                    className="h-11 px-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs font-semibold cursor-pointer"
                  >
                    {activePackages.map((pkg) => (
                      <option key={pkg.id} value={pkg.id}>
                        {getLocalizedPkg(pkg).title} ({pkg.price_etb.toLocaleString()} ETB)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Client Details Card */}
              <div className="rounded-[20px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 sm:p-6 space-y-4">
                <div>
                  <h3 className="font-display font-bold text-base sm:text-lg">
                    {t.consultingBookingTitle}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                    {t.consultingBookingSubtitle}
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      {t.consultingFullNameLabel} *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Abebe Kebede"
                      className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      {t.consultingPhoneLabel} *
                    </label>
                    <input
                      type="tel"
                      required
                      maxLength={40}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+251 911 234 567"
                      className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm font-mono focus:outline-none focus:border-emerald-500"
                    />
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      {t.consultingPhoneHint}
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      {t.consultingEmailLabel} *
                    </label>
                    <input
                      type="email"
                      required
                      maxLength={160}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      {t.consultingHandleLabel} *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={contactHandle}
                      onChange={(e) => setContactHandle(e.target.value)}
                      placeholder="@telegram_user or WhatsApp +251..."
                      className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.consultingDateTimeLabel} *
                  </label>
                  <div className="relative">
                    <Calendar className="pointer-events-none absolute start-3.5 top-3.5 w-4 h-4 text-slate-400" />
                    <input
                      type="datetime-local"
                      required
                      min={minDateTimeLocal}
                      value={preferredDatetime}
                      onChange={(e) => setPreferredDatetime(e.target.value)}
                      className="w-full h-11 ps-10 pe-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.consultingTopicLabel} *
                  </label>
                  <textarea
                    rows={3}
                    required
                    maxLength={2500}
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder={t.consultingTopicPlaceholder}
                    className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Payment Method & Proof Card */}
              <div className="rounded-[20px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 sm:p-6 space-y-4">
                <div>
                  <label className="block text-sm font-display font-bold text-slate-900 dark:text-slate-50 mb-2">
                    {t.consultingPaymentMethodLabel}
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {(
                      [
                        {
                          id: 'telebirr',
                          label: t.consultingMethodTelebirr,
                          icon: <Smartphone className="w-4 h-4 shrink-0" />,
                        },
                        {
                          id: 'cbe_birr',
                          label: t.consultingMethodCbeBirr,
                          icon: <CreditCard className="w-4 h-4 shrink-0" />,
                        },
                        {
                          id: 'bank_transfer',
                          label: t.consultingMethodBank,
                          icon: <Building2 className="w-4 h-4 shrink-0" />,
                        },
                        {
                          id: 'paypal',
                          label: t.consultingMethodPaypal,
                          icon: <Globe className="w-4 h-4 shrink-0" />,
                        },
                        {
                          id: 'binance',
                          label: t.consultingMethodBinance,
                          icon: <Coins className="w-4 h-4 shrink-0" />,
                        },
                        {
                          id: 'bybit',
                          label: t.consultingMethodBybit,
                          icon: <Coins className="w-4 h-4 shrink-0" />,
                        },
                        {
                          id: 'custom',
                          label: t.consultingMethodCustom,
                          icon: <Wallet className="w-4 h-4 shrink-0" />,
                        },
                        {
                          id: 'international',
                          label: t.consultingMethodInternational,
                          icon: <Globe className="w-4 h-4 shrink-0" />,
                        },
                      ] as {
                        id: ConsultingPaymentMethod;
                        label: string;
                        icon: React.ReactNode;
                      }[]
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPaymentMethod(m.id)}
                        className={`min-h-[44px] px-3 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                          paymentMethod === m.id
                            ? 'bg-emerald-600 text-white border-emerald-500 shadow-sm'
                            : 'bg-slate-50 dark:bg-[#0B0F19] text-slate-700 dark:text-slate-300 border-slate-200/85 dark:border-white/10 hover:border-emerald-500/40'
                        }`}
                      >
                        {m.icon}
                        <span className="truncate">{m.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Admin Payment Instructions */}
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                    {t.consultingAccountInstructionsTitle}
                  </p>
                  {renderPaymentAccountBox()}
                </div>

                {/* Proof Inputs */}
                <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200/80 dark:border-white/10">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      {t.consultingTxRefLabel}
                    </label>
                    <input
                      type="text"
                      maxLength={120}
                      value={transactionRef}
                      onChange={(e) => setTransactionRef(e.target.value)}
                      placeholder={t.consultingTxRefPlaceholder}
                      className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm font-mono focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      {t.consultingReceiptUploadLabel}
                    </label>
                    <label className="min-h-[44px] px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-dashed border-slate-300 dark:border-white/20 hover:border-emerald-500/60 flex items-center justify-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer transition-colors">
                      {uploadingReceipt ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-emerald-500" />
                          <span>{t.consultingUploadingReceipt}</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4 text-emerald-500 shrink-0" />
                          <span className="truncate">{t.consultingReceiptUploadHint}</span>
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        disabled={uploadingReceipt}
                        onChange={handleReceiptFileChange}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>

                {receiptUrl && (
                  <div className="rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 p-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {receiptUrl.startsWith('data:application/pdf') ||
                      receiptUrl.toLowerCase().endsWith('.pdf') ? (
                        <span className="w-11 h-11 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-xs font-mono shrink-0">
                          PDF
                        </span>
                      ) : (
                        <img
                          src={sanitizeUrl(receiptUrl, { allowDataImage: true })}
                          alt="Uploaded payment receipt preview"
                          className="w-12 h-12 rounded-lg object-cover border border-slate-200/85 dark:border-white/10 shrink-0"
                        />
                      )}
                      <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 truncate">
                        {t.consultingReceiptUploadedToast}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setReceiptUrl('')}
                      className="min-h-[44px] px-3 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 cursor-pointer shrink-0"
                    >
                      {t.consultingRemoveReceiptBtn}
                    </button>
                  </div>
                )}

                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t.consultingProofRequiredHint}
                </p>

                {formError && (
                  <div
                    role="alert"
                    className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-4 py-2.5 text-xs sm:text-sm text-rose-600 dark:text-rose-400 font-medium"
                  >
                    {formError}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep('showcase')}
                    className="min-h-[44px] px-4 rounded-xl border border-slate-200/85 dark:border-white/10 text-xs sm:text-sm font-semibold hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer"
                  >
                    {t.consultingBackToPackagesBtn}
                  </button>
                  <button
                    type="submit"
                    disabled={submitting || uploadingReceipt}
                    className="min-h-[48px] px-6 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition-all cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>{t.consultingSubmittingBooking}</span>
                      </>
                    ) : (
                      <span>{t.consultingSubmitBookingBtn}</span>
                    )}
                  </button>
                </div>
              </div>
            </form>
          )}

          {step === 'confirmed' && confirmedBooking && (
            <div className="max-w-xl mx-auto rounded-[22px] bg-white dark:bg-[#121826] border border-emerald-500/35 p-6 sm:p-8 space-y-6 shadow-xl gerd-page-enter">
              <div className="text-center space-y-2.5">
                <span className="w-14 h-14 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7" />
                </span>
                <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-900 dark:text-slate-50">
                  {t.consultingConfirmHeading}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {t.consultingConfirmSubheading}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 p-4 space-y-2.5 text-xs sm:text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 dark:text-slate-400">
                    {t.consultingBookingRefLabel}
                  </span>
                  <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                    {confirmedBooking.id}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 dark:text-slate-400">
                    {confirmedBooking.package_title}
                  </span>
                  <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {confirmedBooking.price_etb.toLocaleString()} ETB / $
                    {confirmedBooking.price_usd}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 dark:text-slate-400">
                    {t.consultingDateTimeLabel}
                  </span>
                  <span className="font-mono text-slate-800 dark:text-slate-200">
                    {confirmedBooking.preferred_datetime.replace('T', ' ')}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 dark:text-slate-400">
                    {t.consultingPaymentMethodLabel}
                  </span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {getMethodLabel(confirmedBooking.payment_method)}
                    {confirmedBooking.transaction_ref
                      ? ` · ${confirmedBooking.transaction_ref}`
                      : ''}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/80 dark:border-white/10">
                  <span className="text-slate-500 dark:text-slate-400">Status</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{t.consultingStatusPendingLabel}</span>
                  </span>
                </div>
              </div>

              {/* One-Click Telegram / WhatsApp Confirmation Actions */}
              <div className="space-y-2.5">
                <a
                  href={buildTelegramConfirmHref(confirmedBooking)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[48px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition-all"
                >
                  <Send className="w-4 h-4 shrink-0" />
                  <span>{t.consultingConfirmViaBtn}</span>
                </a>

                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={buildTelegramConfirmHref(confirmedBooking)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] px-3 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/30 text-sky-700 dark:text-sky-300 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Send className="w-4 h-4 shrink-0" />
                    <span>{t.consultingOpenTelegramBtn}</span>
                  </a>
                  <a
                    href={buildWhatsAppConfirmHref(confirmedBooking)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] px-3 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>{t.consultingOpenWhatsAppBtn}</span>
                  </a>
                </div>
              </div>

              <button
                type="button"
                onClick={resetFormAndClose}
                className="w-full min-h-[44px] rounded-xl border border-slate-200/85 dark:border-white/10 text-xs sm:text-sm font-semibold hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer"
              >
                {t.consultingDoneBtn}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
