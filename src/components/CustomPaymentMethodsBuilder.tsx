import React, { useState } from 'react';
import {
  Building2,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  Layers,
  Plus,
  Sparkles,
  Trash2,
  Wallet,
} from 'lucide-react';
import { I18N } from '../i18n';
import { AppLanguage, CustomPaymentMethod } from '../types';
import { sanitizeUrl } from '../utils/sanitize';

interface CustomPaymentMethodsBuilderProps {
  lang: AppLanguage;
  methods: CustomPaymentMethod[];
  onChange: (next: CustomPaymentMethod[]) => void;
  title?: string;
  description?: string;
}

interface PresetTemplate {
  name: string;
  account: string;
  instructions: string;
  isLink?: boolean;
}

const POPULAR_PRESETS: PresetTemplate[] = [
  {
    name: 'Bank of Abyssinia (BOA)',
    account: '84519023',
    instructions:
      'Transfer via Apollo / BOA Mobile Banking and keep the FT transaction reference.',
  },
  {
    name: 'Wise (TransferWise)',
    account: 'https://wise.com/pay/me/gerdhub',
    instructions:
      'Send international support via Wise tag or email (promptdotai@gmail.com).',
    isLink: true,
  },
  {
    name: 'Awash Bank / AwashBirr',
    account: '01320485910200',
    instructions:
      'Transfer via AwashBirr (*901#) or branch deposit and upload receipt.',
  },
  {
    name: 'Chapa Direct Checkout',
    account: 'https://checkout.chapa.co/to/gerdhub-support',
    instructions:
      'Instant payment with Ethiopian debit cards or mobile wallets via Chapa.',
    isLink: true,
  },
  {
    name: 'Dashen Bank (Amole)',
    account: '5241098471',
    instructions:
      'Transfer using Dashen Bank Mobile app or Amole wallet (*996#).',
  },
];

export const CustomPaymentMethodsBuilder: React.FC<CustomPaymentMethodsBuilderProps> = ({
  lang,
  methods,
  onChange,
  title,
  description,
}) => {
  const t = I18N[lang];
  const [showPreviewForId, setShowPreviewForId] = useState<string | null>(null);

  const activeCount = methods.filter((m) => m.active !== false).length;

  const handleAddBlank = () => {
    const newItem: CustomPaymentMethod = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: '',
      account_or_address: '',
      instructions: '',
      active: true,
    };
    onChange([...methods, newItem]);
  };

  const handleAddPreset = (preset: PresetTemplate) => {
    const newItem: CustomPaymentMethod = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: preset.name,
      account_or_address: preset.account,
      instructions: preset.instructions,
      active: true,
    };
    onChange([...methods, newItem]);
  };

  const handleUpdate = (id: string, patch: Partial<CustomPaymentMethod>) => {
    onChange(
      methods.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const handleRemove = (id: string) => {
    onChange(methods.filter((item) => item.id !== id));
    if (showPreviewForId === id) {
      setShowPreviewForId(null);
    }
  };

  const handleDuplicate = (item: CustomPaymentMethod) => {
    const duplicate: CustomPaymentMethod = {
      ...item,
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: `${item.name} (Copy)`,
    };
    onChange([...methods, duplicate]);
  };

  const handleMove = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= methods.length) return;
    const reordered = [...methods];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);
    onChange(reordered);
  };

  return (
    <div className="rounded-[22px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 sm:p-6 space-y-5 shadow-sm">
      {/* Header and Schema Status */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-xs font-bold text-teal-600 dark:text-teal-400 uppercase tracking-wide flex items-center gap-1.5">
              <Wallet className="w-3.5 h-3.5 shrink-0" />
              <span>{title || t.customPaymentMethodsTitle}</span>
            </h4>
            <span className="font-mono text-[10px] font-semibold px-2 py-0.5 rounded-md bg-teal-500/10 text-teal-700 dark:text-teal-300 border border-teal-500/25">
              JSONB: support_settings.custom_methods
            </span>
            <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-300">
              {methods.length} {methods.length === 1 ? 'gateway' : 'gateways'} ({activeCount} active)
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            {description || t.customPaymentMethodsDesc}
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddBlank}
          className="min-h-[44px] px-4 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap shadow-xs active:scale-[0.98] transition-all"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span>{t.addCustomMethodBtn}</span>
        </button>
      </div>

      {/* Quick Add Presets Bar */}
      <div className="rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/70 dark:border-white/[0.06] p-3 space-y-2">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-400">
          <Sparkles className="w-3 h-3 text-teal-500 shrink-0" />
          <span>{t.quickAddPresetLabel}</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {POPULAR_PRESETS.map((preset) => (
            <button
              key={preset.name}
              type="button"
              onClick={() => handleAddPreset(preset)}
              className="min-h-[36px] px-2.5 py-1 rounded-lg bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 hover:border-teal-500/60 hover:text-teal-600 dark:hover:text-teal-400 text-xs font-medium text-slate-700 dark:text-slate-300 inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
            >
              <Plus className="w-3 h-3 text-teal-500 shrink-0" />
              <span>{preset.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Methods List */}
      {methods.length === 0 ? (
        <div className="rounded-2xl bg-slate-50 dark:bg-[#0B0F19] border border-dashed border-slate-300 dark:border-white/15 p-8 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center mx-auto">
            <Building2 className="w-6 h-6" />
          </div>
          <div className="max-w-md mx-auto space-y-1">
            <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">
              {t.noCustomMethodsHint}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Click any quick preset above or create a new bank or wallet gateway to store in Supabase JSONB.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {methods.map((item, idx) => {
            const isUrl = /^https?:\/\//i.test(item.account_or_address.trim());
            const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(item.account_or_address.trim());
            const isActive = item.active !== false;
            const isPreviewOpen = showPreviewForId === item.id;

            return (
              <div
                key={item.id}
                className={`rounded-2xl bg-slate-50 dark:bg-[#0B0F19] border transition-all space-y-3.5 p-4 sm:p-5 ${
                  isActive
                    ? 'border-slate-200/90 dark:border-white/10 shadow-xs'
                    : 'border-slate-200/50 dark:border-white/5 opacity-75'
                }`}
              >
                {/* Top Row: Index, Name, Type, Active Toggle & Actions */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-slate-200/80 dark:border-white/[0.08]">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-slate-200/70 dark:bg-white/10 text-slate-800 dark:text-slate-200">
                      #{idx + 1}
                    </span>
                    <span className="font-display font-bold text-sm text-slate-900 dark:text-slate-100 truncate">
                      {item.name || '(Untitled Method)'}
                    </span>
                    {isUrl && (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-500/20 inline-flex items-center gap-1">
                        <Globe className="w-2.5 h-2.5" />
                        <span>Link</span>
                      </span>
                    )}
                    {isEmail && (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20">
                        Email
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    {/* Active Toggle Button */}
                    <button
                      type="button"
                      onClick={() => handleUpdate(item.id, { active: !isActive })}
                      className={`min-h-[38px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                        isActive
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                          : 'bg-slate-200/60 dark:bg-white/[0.06] border-slate-300/60 dark:border-white/10 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {isActive ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          <span>{t.customMethodActiveBadge}</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3.5 h-3.5 shrink-0" />
                          <span>{t.customMethodInactiveBadge}</span>
                        </>
                      )}
                    </button>

                    {/* Move Up */}
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMove(idx, 'up')}
                      aria-label={t.moveUpBtn}
                      title={t.moveUpBtn}
                      className="min-h-[38px] min-w-[38px] rounded-xl border border-slate-200/85 dark:border-white/10 hover:bg-white dark:hover:bg-[#121826] text-slate-700 dark:text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed inline-flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>

                    {/* Move Down */}
                    <button
                      type="button"
                      disabled={idx === methods.length - 1}
                      onClick={() => handleMove(idx, 'down')}
                      aria-label={t.moveDownBtn}
                      title={t.moveDownBtn}
                      className="min-h-[38px] min-w-[38px] rounded-xl border border-slate-200/85 dark:border-white/10 hover:bg-white dark:hover:bg-[#121826] text-slate-700 dark:text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed inline-flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>

                    {/* Duplicate */}
                    <button
                      type="button"
                      onClick={() => handleDuplicate(item)}
                      aria-label={t.duplicateBtn}
                      title={t.duplicateBtn}
                      className="min-h-[38px] min-w-[38px] rounded-xl border border-slate-200/85 dark:border-white/10 hover:bg-white dark:hover:bg-[#121826] text-slate-700 dark:text-slate-300 inline-flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>

                    {/* Preview Toggle */}
                    <button
                      type="button"
                      onClick={() =>
                        setShowPreviewForId((prev) => (prev === item.id ? null : item.id))
                      }
                      aria-label="Preview donor view"
                      title={t.previewDonorView}
                      className={`min-h-[38px] min-w-[38px] rounded-xl border inline-flex items-center justify-center cursor-pointer transition-colors ${
                        isPreviewOpen
                          ? 'bg-teal-500/10 border-teal-500/40 text-teal-600 dark:text-teal-400'
                          : 'border-slate-200/85 dark:border-white/10 hover:bg-white dark:hover:bg-[#121826] text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>

                    {/* Delete */}
                    <button
                      type="button"
                      onClick={() => handleRemove(item.id)}
                      aria-label={t.deleteBtn}
                      title={t.deleteBtn}
                      className="min-h-[38px] min-w-[38px] rounded-xl border border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 inline-flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Form Inputs Grid */}
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      {t.customMethodNameLabel} *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={item.name}
                      onChange={(e) => handleUpdate(item.id, { name: e.target.value })}
                      placeholder="e.g. Bank of Abyssinia / Wise / Chapa"
                      className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-xs sm:text-sm font-medium focus:outline-none focus:border-teal-500"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {t.customMethodAccountLabel} *
                      </label>
                      {(() => {
                        const safeTestUrl = isUrl
                          ? sanitizeUrl(item.account_or_address.trim(), {
                              allowRelative: false,
                            })
                          : '';
                        return (
                          safeTestUrl && (
                            <a
                              href={safeTestUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[11px] font-semibold text-teal-600 dark:text-teal-400 hover:underline inline-flex items-center gap-1"
                            >
                              <span>Test URL</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          )
                        );
                      })()}
                    </div>
                    <input
                      type="text"
                      required
                      maxLength={220}
                      value={item.account_or_address}
                      onChange={(e) =>
                        handleUpdate(item.id, { account_or_address: e.target.value })
                      }
                      placeholder="e.g. 84519023 or https://..."
                      className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-xs sm:text-sm font-mono focus:outline-none focus:border-teal-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t.customMethodInstructionsLabel}
                  </label>
                  <input
                    type="text"
                    maxLength={350}
                    value={item.instructions || ''}
                    onChange={(e) =>
                      handleUpdate(item.id, { instructions: e.target.value })
                    }
                    placeholder="e.g. Transfer via mobile banking and enter your phone number in remark..."
                    className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-xs sm:text-sm focus:outline-none focus:border-teal-500"
                  />
                </div>

                {/* Inline Donor Preview Card */}
                {isPreviewOpen && (
                  <div className="rounded-xl bg-white dark:bg-[#121826] border border-teal-500/30 p-4 space-y-2.5 mt-2">
                    <div className="flex items-center justify-between text-[11px] text-teal-600 dark:text-teal-400 font-semibold uppercase tracking-wider">
                      <span className="flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5" />
                        <span>{t.previewDonorView}</span>
                      </span>
                      <span>
                        {isActive ? 'Visible to Supporters' : 'Hidden when inactive'}
                      </span>
                    </div>

                    <div className="rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/10 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <p className="font-display font-bold text-sm text-slate-900 dark:text-slate-50">
                          {item.name || 'Custom Method Name'}
                        </p>
                        <p className="font-mono font-bold text-sm text-teal-700 dark:text-teal-300 break-all">
                          {item.account_or_address || 'Account / Link / Address'}
                        </p>
                        {item.instructions && (
                          <p className="text-xs text-slate-600 dark:text-slate-400">
                            {item.instructions}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="min-h-[40px] px-3.5 rounded-lg bg-teal-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 opacity-90 cursor-default">
                          <Copy className="w-3.5 h-3.5" />
                          <span>{t.copyDetailsBtn}</span>
                        </span>
                        {isUrl && (
                          <span className="min-h-[40px] px-3 rounded-lg border border-slate-200/85 dark:border-white/10 text-xs font-semibold inline-flex items-center gap-1 opacity-90 cursor-default">
                            <ExternalLink className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
