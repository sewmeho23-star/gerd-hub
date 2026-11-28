import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Calculator,
  Check,
  Coins,
  RefreshCw,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { I18N } from '../i18n';
import {
  CryptoPriceData,
  calculateUsdtEquivalents,
  fetchRealTimeCryptoPrices,
  getCachedCryptoPrices,
} from '../services/cryptoPriceService';
import { AppLanguage } from '../types';

interface CryptoPriceTickerProps {
  lang: AppLanguage;
  onSelectAmount?: (usdtAmount: number) => void;
  defaultAmount?: number;
  compact?: boolean;
}

export const CryptoPriceTicker: React.FC<CryptoPriceTickerProps> = ({
  lang,
  onSelectAmount,
  defaultAmount = 25,
  compact = false,
}) => {
  const t = I18N[lang];
  const [priceData, setPriceData] = useState<CryptoPriceData>(() =>
    getCachedCryptoPrices()
  );
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [inputAmount, setInputAmount] = useState<number | string>(defaultAmount);
  const [appliedFeedback, setAppliedFeedback] = useState(false);
  const mountedRef = useRef(true);
  const feedbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const presets = [5, 10, 25, 50, 100];

  const loadPrices = useCallback(async (force = false) => {
    if (mountedRef.current) {
      setIsRefreshing(true);
    }
    try {
      const fresh = await fetchRealTimeCryptoPrices(force);
      if (mountedRef.current) {
        setPriceData(fresh);
      }
    } catch {
      // Keep existing cached price data on refresh failure
    } finally {
      if (mountedRef.current) {
        setIsRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    void loadPrices(false);
    // Auto-refresh every 60 seconds while mounted
    const interval = setInterval(() => {
      void loadPrices(false);
    }, 60000);
    return () => clearInterval(interval);
  }, [loadPrices]);

  const parsedAmount = typeof inputAmount === 'number' ? inputAmount : parseFloat(inputAmount) || 0;
  const equivalents = useMemo(
    () => calculateUsdtEquivalents(parsedAmount, priceData),
    [parsedAmount, priceData]
  );

  const isUsdPositive = (priceData.usdt.usd_24h_change || 0) >= 0;
  const isEtbPositive = (priceData.usdt.etb_24h_change || 0) >= 0;

  const handleApply = () => {
    if (parsedAmount > 0 && onSelectAmount) {
      onSelectAmount(parsedAmount);
      setAppliedFeedback(true);
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
      feedbackTimerRef.current = window.setTimeout(() => setAppliedFeedback(false), 2000);
    }
  };

  return (
    <div className="rounded-[22px] bg-gradient-to-br from-amber-500/[0.08] via-emerald-500/[0.06] to-slate-900/[0.02] dark:from-amber-500/[0.12] dark:via-emerald-500/[0.08] dark:to-[#0B0F19] border border-amber-500/30 dark:border-amber-400/25 p-4 sm:p-5 space-y-4 shadow-sm gerd-page-enter">
      {/* Top Header: Live Badge, Source, and Manual Refresh */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="relative flex h-2.5 w-2.5 shrink-0">
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                priceData.isLive ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
            />
            <span
              className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                priceData.isLive ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
          </div>

          <div className="min-w-0">
            <h4 className="font-display font-bold text-sm sm:text-base text-slate-900 dark:text-slate-50 flex items-center gap-2">
              <Coins className="w-4 h-4 text-amber-500 shrink-0" />
              <span>{t.cryptoTickerTitle}</span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 shrink-0">
                {t.cryptoLiveBadge}
              </span>
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {t.cryptoDataSource} ·{' '}
              <span className="font-mono text-[11px]">
                {priceData.source} ({new Date(priceData.lastUpdated).toLocaleTimeString()})
              </span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => loadPrices(true)}
          disabled={isRefreshing}
          title={t.cryptoRefreshTooltip}
          aria-label={t.cryptoRefreshTooltip}
          className="min-h-[40px] px-3 rounded-xl border border-slate-200/85 dark:border-white/10 hover:bg-white dark:hover:bg-white/[0.08] text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-all active:scale-[0.98] disabled:opacity-60 shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-amber-500' : ''}`} />
          <span>{isRefreshing ? 'Refreshing...' : 'Refresh'}</span>
        </button>
      </div>

      {/* Main Peg & Conversion Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {/* USDT / ETB Rate Card */}
        <div className="rounded-2xl bg-white/90 dark:bg-[#121826]/90 border border-slate-200/80 dark:border-white/10 p-3.5 sm:p-4 space-y-1 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-emerald-700 dark:text-emerald-400">
              1 USDT ⇄ ETB (Birr)
            </span>
            {typeof priceData.usdt.etb_24h_change === 'number' && (
              <span
                className={`inline-flex items-center gap-0.5 font-mono text-[11px] font-bold ${
                  isEtbPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {isEtbPositive ? (
                  <TrendingUp className="w-3 h-3" />
                ) : (
                  <TrendingDown className="w-3 h-3" />
                )}
                {priceData.usdt.etb_24h_change > 0 ? '+' : ''}
                {priceData.usdt.etb_24h_change.toFixed(2)}%
              </span>
            )}
          </div>
          <p className="font-mono font-bold text-xl sm:text-2xl text-slate-900 dark:text-slate-50 tabular-nums">
            {priceData.usdt.etb.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}{' '}
            <span className="text-sm font-sans font-semibold text-slate-500">ETB</span>
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Local Ethiopian commercial market valuation
          </p>
        </div>

        {/* USDT / USD Peg Card */}
        <div className="rounded-2xl bg-white/90 dark:bg-[#121826]/90 border border-slate-200/80 dark:border-white/10 p-3.5 sm:p-4 space-y-1 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-amber-700 dark:text-amber-400">
              1 USDT ⇄ USD ($)
            </span>
            {typeof priceData.usdt.usd_24h_change === 'number' && (
              <span
                className={`inline-flex items-center gap-0.5 font-mono text-[11px] font-bold ${
                  isUsdPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {isUsdPositive ? (
                  <TrendingUp className="w-3 h-3" />
                ) : (
                  <TrendingDown className="w-3 h-3" />
                )}
                {priceData.usdt.usd_24h_change > 0 ? '+' : ''}
                {priceData.usdt.usd_24h_change.toFixed(2)}%
              </span>
            )}
          </div>
          <p className="font-mono font-bold text-xl sm:text-2xl text-slate-900 dark:text-slate-50 tabular-nums">
            ${priceData.usdt.usd.toFixed(4)}{' '}
            <span className="text-sm font-sans font-semibold text-slate-500">USD</span>
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Tether 1:1 USD Dollar Stablecoin backing
          </p>
        </div>

        {/* Major Crypto Benchmarks (BTC, ETH, BNB, SOL) */}
        <div className="rounded-2xl bg-white/90 dark:bg-[#121826]/90 border border-slate-200/80 dark:border-white/10 p-3.5 sm:p-4 space-y-2 shadow-xs sm:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-indigo-500" />
              <span>Crypto Benchmarks</span>
            </span>
            <span className="text-[10px] font-mono text-slate-400">24h USD</span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs font-mono">
            {priceData.benchmarks.btc && (
              <div className="bg-slate-50 dark:bg-[#0B0F19] rounded-xl p-2 border border-slate-200/60 dark:border-white/5">
                <div className="text-[10px] text-slate-500 font-sans font-semibold">BTC</div>
                <div className="font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  ${priceData.benchmarks.btc.priceUsd.toLocaleString()}
                </div>
              </div>
            )}
            {priceData.benchmarks.eth && (
              <div className="bg-slate-50 dark:bg-[#0B0F19] rounded-xl p-2 border border-slate-200/60 dark:border-white/5">
                <div className="text-[10px] text-slate-500 font-sans font-semibold">ETH</div>
                <div className="font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  ${priceData.benchmarks.eth.priceUsd.toLocaleString()}
                </div>
              </div>
            )}
            {priceData.benchmarks.bnb && (
              <div className="bg-slate-50 dark:bg-[#0B0F19] rounded-xl p-2 border border-slate-200/60 dark:border-white/5">
                <div className="text-[10px] text-slate-500 font-sans font-semibold">BNB</div>
                <div className="font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  ${priceData.benchmarks.bnb.priceUsd.toLocaleString()}
                </div>
              </div>
            )}
            {priceData.benchmarks.sol && (
              <div className="bg-slate-50 dark:bg-[#0B0F19] rounded-xl p-2 border border-slate-200/60 dark:border-white/5">
                <div className="text-[10px] text-slate-500 font-sans font-semibold">SOL</div>
                <div className="font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  ${priceData.benchmarks.sol.priceUsd.toLocaleString()}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Live Value Comparison & Calculator Tool */}
      {!compact && (
        <div className="rounded-2xl bg-white/95 dark:bg-[#121826]/95 border border-amber-500/30 dark:border-amber-400/20 p-4 sm:p-5 space-y-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="space-y-0.5">
              <h5 className="font-display font-bold text-sm sm:text-base text-slate-900 dark:text-slate-50 flex items-center gap-1.5">
                <Calculator className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>{t.cryptoConverterTitle}</span>
              </h5>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {t.cryptoConverterDesc}
              </p>
            </div>

            {/* Quick Presets */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
              <span className="text-[11px] font-semibold text-slate-500 shrink-0 hidden sm:inline">
                {t.cryptoQuickPresets}
              </span>
              {presets.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setInputAmount(amt)}
                  className={`min-h-[32px] px-2.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer shrink-0 whitespace-nowrap ${
                    parsedAmount === amt
                      ? 'bg-amber-500 text-slate-950 shadow-xs'
                      : 'bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/[0.1]'
                  }`}
                >
                  {amt} USDT
                </button>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-12 gap-3 items-center">
            {/* Input Amount */}
            <div className="sm:col-span-5">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {t.cryptoEnterAmountLabel}
              </label>
              <div className="relative">
                <input
                  type="number"
                  min={1}
                  step="any"
                  value={inputAmount}
                  onChange={(e) => setInputAmount(e.target.value)}
                  placeholder="25"
                  className="w-full h-11 ps-3.5 pe-16 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-300 dark:border-white/15 text-sm font-mono font-bold focus:outline-none focus:border-amber-500 text-slate-900 dark:text-slate-100"
                />
                <span className="absolute end-3.5 top-1/2 -translate-y-1/2 font-mono text-xs font-bold text-amber-600 dark:text-amber-400">
                  USDT
                </span>
              </div>
            </div>

            {/* Equals / Conversion Output */}
            <div className="sm:col-span-7 grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-2.5 space-y-0.5">
                <span className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                  Ethiopian Birr
                </span>
                <p className="font-mono font-bold text-base sm:text-lg text-emerald-900 dark:text-emerald-100 tabular-nums truncate">
                  ~{equivalents.formattedEtb} <span className="text-xs font-sans">ETB</span>
                </p>
              </div>

              <div className="rounded-xl bg-sky-500/10 border border-sky-500/30 p-2.5 space-y-0.5">
                <span className="text-[11px] font-semibold text-sky-800 dark:text-sky-300">
                  US Dollar
                </span>
                <p className="font-mono font-bold text-base sm:text-lg text-sky-900 dark:text-sky-100 tabular-nums truncate">
                  ~${equivalents.formattedUsd} <span className="text-xs font-sans">USD</span>
                </p>
              </div>
            </div>
          </div>

          {/* Action to use in donation */}
          {onSelectAmount && (
            <div className="pt-1 flex flex-col sm:flex-row items-center justify-between gap-3">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                100% of your USDT contribution directly funds server bandwidth & digital educational resources.
              </p>
              <button
                type="button"
                onClick={handleApply}
                disabled={parsedAmount <= 0}
                className="w-full sm:w-auto min-h-[42px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-xs active:scale-[0.98] transition-all disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                {appliedFeedback ? (
                  <>
                    <Check className="w-4 h-4 text-white" />
                    <span>Applied to Donation Form ✓</span>
                  </>
                ) : (
                  <>
                    <span>{t.cryptoApplyToPledgeBtn}</span>
                    <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
