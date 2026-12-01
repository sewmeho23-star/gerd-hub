import { AdPolicySettings } from '../types';

export const DEFAULT_ADS_TXT =
  'google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0';

export const DEFAULT_ADS_TXT_CONTENT = DEFAULT_ADS_TXT;

export const CACHE_KEY_AD_POLICY = 'gerd_hub_ad_policy_settings_v1';

export const DEFAULT_AD_POLICY_SETTINGS: AdPolicySettings = {
  strictMode: true,
  adsTxtContent: DEFAULT_ADS_TXT,
};

/**
 * Automatically detects if the application is running inside an Android WebView
 * or packaged Android APK, checking user agent signatures ('wv', 'Version/4.0', etc.)
 * as well as query parameter flags (?app=android or ?platform=android) and native bridges.
 */
export function isAndroidWebView(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return false;
  }

  try {
    const searchParams = new URLSearchParams(window.location.search);
    const appParam = (searchParams.get('app') || '').toLowerCase();
    const platformParam = (searchParams.get('platform') || '').toLowerCase();
    if (appParam === 'android' || platformParam === 'android') {
      return true;
    }
  } catch {
    // Ignore URL parsing errors
  }

  // Check for native Android WebView JavaScript interface injection
  const win = window as unknown as { AndroidBridge?: unknown; Android?: unknown };
  if (typeof win.AndroidBridge !== 'undefined' || typeof win.Android !== 'undefined') {
    return true;
  }

  const ua = (navigator.userAgent || navigator.vendor || '').toLowerCase();

  // Standard Android WebView user agent contains '; wv'
  if (ua.includes('; wv') || ua.includes(';wv')) {
    return true;
  }

  // Android browser that contains Version/X.X without Chrome mobile standalone flag or specifically labeled wv
  if (ua.includes('android') && (ua.includes('version/4.0') || ua.includes('wv') || ua.includes('crosswalk'))) {
    return true;
  }

  // Common wrapper signatures
  if (ua.includes('wv') && (ua.includes('mobile') || ua.includes('linux'))) {
    return true;
  }

  return false;
}

/**
 * Normalizes user input for ads.txt. If the admin pastes just their Google AdSense
 * Publisher ID (e.g. "pub-1234567890123456" or "1234567890123456"), it transforms it into
 * the canonical Google AdSense authorized seller record line.
 */
export function normalizeAdsTxt(input: string): string {
  const trimmed = (input || '').trim();
  if (!trimmed) {
    return DEFAULT_ADS_TXT;
  }

  // If user pasted just a publisher ID like "pub-1234567890123456" or "1234567890123456"
  const pubMatch = trimmed.match(/^(?:pub-)?(\d{16})$/i);
  if (pubMatch) {
    return `google.com, pub-${pubMatch[1]}, DIRECT, f08c47fec0942fa0`;
  }

  // If user entered only "pub-XXXXXXXXXXXXXXXX" with placeholder X
  if (/^pub-x+$/i.test(trimmed)) {
    return DEFAULT_ADS_TXT;
  }

  return trimmed;
}

export function getStoredAdPolicySettings(): AdPolicySettings {
  if (typeof window === 'undefined' || !window.localStorage) {
    return DEFAULT_AD_POLICY_SETTINGS;
  }
  try {
    const raw = localStorage.getItem(CACHE_KEY_AD_POLICY);
    if (!raw) return DEFAULT_AD_POLICY_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AdPolicySettings>;
    return {
      strictMode: typeof parsed.strictMode === 'boolean' ? parsed.strictMode : true,
      adsTxtContent: parsed.adsTxtContent ? normalizeAdsTxt(parsed.adsTxtContent) : DEFAULT_ADS_TXT,
      updated_at: parsed.updated_at,
    };
  } catch {
    return DEFAULT_AD_POLICY_SETTINGS;
  }
}

export function setStoredAdPolicySettings(settings: AdPolicySettings): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    localStorage.setItem(CACHE_KEY_AD_POLICY, JSON.stringify(settings));
  } catch {
    // Ignore storage write issues
  }
}

export async function fetchAdPolicySettings(): Promise<AdPolicySettings> {
  const local = getStoredAdPolicySettings();
  try {
    const res = await fetch('/api/ads-policy', {
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      const data = await res.json();
      const updated: AdPolicySettings = {
        strictMode: typeof data.strictMode === 'boolean' ? data.strictMode : local.strictMode,
        adsTxtContent: data.adsTxtContent ? normalizeAdsTxt(data.adsTxtContent) : local.adsTxtContent,
        updated_at: data.updated_at || new Date().toISOString(),
      };
      setStoredAdPolicySettings(updated);
      return updated;
    }
  } catch {
    // Fall back to local
  }
  return local;
}

export async function saveAdPolicySettings(
  patch: Partial<AdPolicySettings>
): Promise<AdPolicySettings> {
  const current = getStoredAdPolicySettings();
  const next: AdPolicySettings = {
    strictMode: typeof patch.strictMode === 'boolean' ? patch.strictMode : current.strictMode,
    adsTxtContent: patch.adsTxtContent !== undefined ? normalizeAdsTxt(patch.adsTxtContent) : current.adsTxtContent,
    updated_at: new Date().toISOString(),
  };

  setStoredAdPolicySettings(next);

  try {
    const res = await fetch('/api/ads-policy', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(next),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.adsTxtContent) {
        next.adsTxtContent = data.adsTxtContent;
      }
      setStoredAdPolicySettings(next);
    }
  } catch {
    // Local update already persisted
  }

  return next;
}
