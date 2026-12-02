import { DEFAULT_SITE_FEATURES, SiteFeatures } from '../types';
import { readLocalJson, writeLocalJson } from '../utils/storage';
import { isDemoMode, supabase } from './supabaseClient';

export const SITE_FEATURES_CACHE_KEY = 'gerd_hub_site_features_v1';

/**
 * Returns immediately cached site feature flags or defaults.
 */
export function getCachedSiteFeatures(): SiteFeatures {
  const cached = readLocalJson<SiteFeatures>(SITE_FEATURES_CACHE_KEY, DEFAULT_SITE_FEATURES);
  return {
    ...DEFAULT_SITE_FEATURES,
    ...cached,
  };
}

/**
 * Fetches latest site feature visibility flags from Supabase,
 * falling back to /api/site-features and local cache.
 */
export async function fetchSiteFeatures(): Promise<SiteFeatures> {
  const local = getCachedSiteFeatures();

  // Try Supabase first if available and not demo mode
  if (!isDemoMode && supabase) {
    try {
      const { data, error } = await supabase
        .from('site_features')
        .select('*')
        .eq('id', 'default')
        .maybeSingle();

      if (!error && data) {
        const merged: SiteFeatures = {
          support_donations: data.support_donations ?? local.support_donations,
          premium_consulting: data.premium_consulting ?? local.premium_consulting,
          ai_background_remover: data.ai_background_remover ?? local.ai_background_remover,
          community_requests: data.community_requests ?? local.community_requests,
          user_comments: data.user_comments ?? local.user_comments,
          updated_at: data.updated_at || new Date().toISOString(),
        };
        writeLocalJson(SITE_FEATURES_CACHE_KEY, merged);
        return merged;
      }
    } catch {
      // Table may not exist yet, fallback gracefully
    }
  }

  // Fallback to Express / Vite API endpoint
  if (typeof window !== 'undefined') {
    try {
      const res = await fetch('/api/site-features', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        const merged: SiteFeatures = {
          support_donations:
            typeof data.support_donations === 'boolean'
              ? data.support_donations
              : local.support_donations,
          premium_consulting:
            typeof data.premium_consulting === 'boolean'
              ? data.premium_consulting
              : local.premium_consulting,
          ai_background_remover:
            typeof data.ai_background_remover === 'boolean'
              ? data.ai_background_remover
              : local.ai_background_remover,
          community_requests:
            typeof data.community_requests === 'boolean'
              ? data.community_requests
              : local.community_requests,
          user_comments:
            typeof data.user_comments === 'boolean'
              ? data.user_comments
              : local.user_comments,
          updated_at: data.updated_at || new Date().toISOString(),
        };
        writeLocalJson(SITE_FEATURES_CACHE_KEY, merged);
        return merged;
      }
    } catch {
      // Network/offline fallback
    }
  }

  return local;
}

/**
 * Saves updated site feature visibility flags to Supabase,
 * backend API, and local storage cache so changes apply immediately.
 */
export async function saveSiteFeatures(
  patch: Partial<SiteFeatures>
): Promise<SiteFeatures> {
  const current = getCachedSiteFeatures();
  const next: SiteFeatures = {
    ...current,
    ...patch,
    updated_at: new Date().toISOString(),
  };

  // 1. Write to local storage immediately
  writeLocalJson(SITE_FEATURES_CACHE_KEY, next);

  // 2. Sync to local backend API
  if (typeof window !== 'undefined') {
    try {
      await fetch('/api/site-features', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(next),
      });
    } catch {
      // Ignore transient network errors
    }
  }

  // 3. Sync to Supabase if connected
  if (!isDemoMode && supabase) {
    try {
      await supabase.from('site_features').upsert({
        id: 'default',
        support_donations: next.support_donations,
        premium_consulting: next.premium_consulting,
        ai_background_remover: next.ai_background_remover,
        community_requests: next.community_requests,
        user_comments: next.user_comments,
        updated_at: next.updated_at,
      });
    } catch {
      // Table may not exist or permission restricted
    }

    // Also sync support_settings.is_active
    try {
      await supabase
        .from('support_settings')
        .update({ is_active: next.support_donations })
        .eq('id', 'default');
    } catch {
      // Ignore
    }

    // Also sync consulting_settings.is_open
    try {
      await supabase
        .from('consulting_settings')
        .update({ is_open: next.premium_consulting })
        .eq('id', 'default');
    } catch {
      // Ignore
    }
  }

  return next;
}
