/**
 * Real-time Crypto Price Service
 * Fetches live market prices for USDT, BTC, ETH, BNB, and SOL using CoinGecko and Binance public APIs.
 * Supports ETB (Ethiopian Birr) and USD conversion for Gerd Hub donations and consulting payments.
 */

export interface CryptoMarketItem {
  symbol: string;
  name: string;
  priceUsd: number;
  priceEtb?: number;
  change24h?: number;
}

export interface CryptoPriceData {
  usdt: {
    usd: number;
    etb: number;
    usd_24h_change?: number;
    etb_24h_change?: number;
  };
  benchmarks: {
    btc?: CryptoMarketItem;
    eth?: CryptoMarketItem;
    bnb?: CryptoMarketItem;
    sol?: CryptoMarketItem;
  };
  lastUpdated: number;
  source: 'CoinGecko' | 'Binance' | 'Cached' | 'Fallback';
  isLive: boolean;
}

const CACHE_KEY = 'gerdhub_crypto_prices_cache_v1';
const CACHE_TTL_MS = 60 * 1000; // 1 minute

// Default baseline fallback in case user is offline or public APIs are unavailable
const DEFAULT_FALLBACK_PRICES: CryptoPriceData = {
  usdt: {
    usd: 1.0,
    etb: 161.5,
    usd_24h_change: 0.01,
    etb_24h_change: -0.15,
  },
  benchmarks: {
    btc: { symbol: 'BTC', name: 'Bitcoin', priceUsd: 58800, change24h: -1.4 },
    eth: { symbol: 'ETH', name: 'Ethereum', priceUsd: 1648, change24h: -2.1 },
    bnb: { symbol: 'BNB', name: 'BNB', priceUsd: 541, change24h: -0.8 },
    sol: { symbol: 'SOL', name: 'Solana', priceUsd: 68, change24h: -3.2 },
  },
  lastUpdated: Date.now(),
  source: 'Fallback',
  isLive: false,
};

let inMemoryCache: CryptoPriceData | null = null;

export const getCachedCryptoPrices = (): CryptoPriceData => {
  if (inMemoryCache) {
    return inMemoryCache;
  }
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CryptoPriceData;
      if (parsed && parsed.usdt && typeof parsed.usdt.etb === 'number') {
        inMemoryCache = parsed;
        return parsed;
      }
    }
  } catch {
    // Ignore localStorage parse errors
  }
  return DEFAULT_FALLBACK_PRICES;
};

const saveToCache = (data: CryptoPriceData) => {
  inMemoryCache = data;
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota errors
  }
};

/**
 * Fetches real-time crypto prices with CoinGecko -> Binance fallback cascade
 */
export const fetchRealTimeCryptoPrices = async (
  forceRefresh = false
): Promise<CryptoPriceData> => {
  const cached = getCachedCryptoPrices();
  const now = Date.now();

  if (!forceRefresh && cached.source !== 'Fallback' && now - cached.lastUpdated < CACHE_TTL_MS) {
    return cached;
  }

  // 1. Attempt primary fetch via CoinGecko (supports both USD and ETB pairs directly)
  const cgController = new AbortController();
  const cgTimeoutId = setTimeout(() => cgController.abort(), 4500);
  try {
    const coingeckoUrl =
      'https://api.coingecko.com/api/v3/simple/price?ids=tether,bitcoin,ethereum,binancecoin,solana&vs_currencies=usd,etb&include_24hr_change=true';

    const res = await fetch(coingeckoUrl, {
      signal: cgController.signal,
      headers: { Accept: 'application/json' },
    });

    if (res.ok) {
      const data = await res.json();
      if (data?.tether?.usd) {
        const usdtUsd = Number(data.tether.usd) || 1.0;
        const usdtEtb = Number(data.tether.etb) || (cached.usdt.etb > 0 ? cached.usdt.etb : 161.5);
        const usdtUsdChange = typeof data.tether.usd_24h_change === 'number' ? data.tether.usd_24h_change : 0;
        const usdtEtbChange = typeof data.tether.etb_24h_change === 'number' ? data.tether.etb_24h_change : 0;

        const result: CryptoPriceData = {
          usdt: {
            usd: usdtUsd,
            etb: usdtEtb,
            usd_24h_change: usdtUsdChange,
            etb_24h_change: usdtEtbChange,
          },
          benchmarks: {
            btc: data.bitcoin
              ? {
                  symbol: 'BTC',
                  name: 'Bitcoin',
                  priceUsd: data.bitcoin.usd || 0,
                  priceEtb: data.bitcoin.etb,
                  change24h: data.bitcoin.usd_24h_change,
                }
              : cached.benchmarks.btc,
            eth: data.ethereum
              ? {
                  symbol: 'ETH',
                  name: 'Ethereum',
                  priceUsd: data.ethereum.usd || 0,
                  priceEtb: data.ethereum.etb,
                  change24h: data.ethereum.usd_24h_change,
                }
              : cached.benchmarks.eth,
            bnb: data.binancecoin
              ? {
                  symbol: 'BNB',
                  name: 'BNB',
                  priceUsd: data.binancecoin.usd || 0,
                  priceEtb: data.binancecoin.etb,
                  change24h: data.binancecoin.usd_24h_change,
                }
              : cached.benchmarks.bnb,
            sol: data.solana
              ? {
                  symbol: 'SOL',
                  name: 'Solana',
                  priceUsd: data.solana.usd || 0,
                  priceEtb: data.solana.etb,
                  change24h: data.solana.usd_24h_change,
                }
              : cached.benchmarks.sol,
          },
          lastUpdated: now,
          source: 'CoinGecko',
          isLive: true,
        };

        saveToCache(result);
        return result;
      }
    }
  } catch {
    // CoinGecko failed or timed out, attempt Binance public API fallback
  } finally {
    clearTimeout(cgTimeoutId);
  }

  // 2. Secondary fallback via Binance Public API
  const binanceController = new AbortController();
  const binanceTimeoutId = setTimeout(() => binanceController.abort(), 4500);
  try {
    const binanceUrl =
      'https://api.binance.com/api/v3/ticker/24hr?symbols=%5B%22BTCUSDT%22,%22ETHUSDT%22,%22BNBUSDT%22,%22SOLUSDT%22%5D';

    const res = await fetch(binanceUrl, {
      signal: binanceController.signal,
      headers: { Accept: 'application/json' },
    });

    if (res.ok) {
      const items: Array<{
        symbol: string;
        lastPrice: string;
        priceChangePercent: string;
      }> = await res.json();

      const btcItem = items.find((i) => i.symbol === 'BTCUSDT');
      const ethItem = items.find((i) => i.symbol === 'ETHUSDT');
      const bnbItem = items.find((i) => i.symbol === 'BNBUSDT');
      const solItem = items.find((i) => i.symbol === 'SOLUSDT');

      // USDT is pegged to USD ~1.00; preserve latest known ETB exchange rate from cache or standard
      const currentEtbRate = cached.usdt.etb > 0 ? cached.usdt.etb : 161.5;

      const result: CryptoPriceData = {
        usdt: {
          usd: 1.0,
          etb: currentEtbRate,
          usd_24h_change: 0.0,
          etb_24h_change: cached.usdt.etb_24h_change || 0,
        },
        benchmarks: {
          btc: btcItem
            ? {
                symbol: 'BTC',
                name: 'Bitcoin',
                priceUsd: parseFloat(btcItem.lastPrice) || 0,
                change24h: parseFloat(btcItem.priceChangePercent) || 0,
              }
            : cached.benchmarks.btc,
          eth: ethItem
            ? {
                symbol: 'ETH',
                name: 'Ethereum',
                priceUsd: parseFloat(ethItem.lastPrice) || 0,
                change24h: parseFloat(ethItem.priceChangePercent) || 0,
              }
            : cached.benchmarks.eth,
          bnb: bnbItem
            ? {
                symbol: 'BNB',
                name: 'BNB',
                priceUsd: parseFloat(bnbItem.lastPrice) || 0,
                change24h: parseFloat(bnbItem.priceChangePercent) || 0,
              }
            : cached.benchmarks.bnb,
          sol: solItem
            ? {
                symbol: 'SOL',
                name: 'Solana',
                priceUsd: parseFloat(solItem.lastPrice) || 0,
                change24h: parseFloat(solItem.priceChangePercent) || 0,
              }
            : cached.benchmarks.sol,
        },
        lastUpdated: now,
        source: 'Binance',
        isLive: true,
      };

      saveToCache(result);
      return result;
    }
  } catch {
    // Fall back cleanly to cached/default prices
  } finally {
    clearTimeout(binanceTimeoutId);
  }

  // 3. Resilient fallback: return last known cached prices or defaults
  return {
    ...cached,
    lastUpdated: cached.lastUpdated || now,
    source: cached.source === 'Fallback' ? 'Fallback' : 'Cached',
    isLive: false,
  };
};

/**
 * Calculates live multi-currency values for a specified USDT amount
 */
export const calculateUsdtEquivalents = (
  usdtAmount: number,
  priceData: CryptoPriceData
): {
  usd: number;
  etb: number;
  formattedUsd: string;
  formattedEtb: string;
} => {
  const safeAmount = isNaN(usdtAmount) || usdtAmount < 0 ? 0 : usdtAmount;
  const usdValue = safeAmount * (priceData.usdt.usd || 1.0);
  const etbValue = safeAmount * (priceData.usdt.etb || 161.5);

  return {
    usd: usdValue,
    etb: etbValue,
    formattedUsd: usdValue.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }),
    formattedEtb: etbValue.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }),
  };
};
