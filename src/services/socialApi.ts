import {
  NewsItem,
  SocialPlatformId,
  SocialShareRecord,
  SocialShareResult,
  SocialStatusResponse,
} from '../types';
import { getPostPath } from '../utils/seo';

const SOCIAL_SHARE_LOG_KEY = 'gerd_hub_social_share_log_v1';

export async function fetchSocialStatus(): Promise<SocialStatusResponse> {
  const res = await fetch('/api/social/status', {
    method: 'GET',
    credentials: 'include',
  });
  if (!res.ok) {
    throw new Error(`Unable to fetch social connection status (${res.status})`);
  }
  return (await res.json()) as SocialStatusResponse;
}

export async function requestSocialAuthUrl(platform: SocialPlatformId): Promise<{
  url?: string;
  callbackUrl: string;
  error?: string;
  requiredEnvVars?: string[];
}> {
  const res = await fetch(`/api/social/auth/${encodeURIComponent(platform)}/url`, {
    method: 'GET',
    credentials: 'include',
  });
  const data = (await res.json()) as {
    url?: string;
    callbackUrl?: string;
    error?: string;
    requiredEnvVars?: string[];
  };
  return {
    url: data.url,
    callbackUrl: data.callbackUrl || `${window.location.origin}/auth/callback`,
    error: !res.ok ? data.error || `OAuth setup error (${res.status})` : undefined,
    requiredEnvVars: data.requiredEnvVars,
  };
}

export async function disconnectSocialPlatform(platform: SocialPlatformId): Promise<void> {
  const res = await fetch('/api/social/disconnect', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ platform }),
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(data.error || `Failed to disconnect ${platform}`);
  }
}

export async function publishArticleToSocials(params: {
  article: NewsItem;
  platforms: SocialPlatformId[];
  customNote?: string;
}): Promise<SocialShareResult[]> {
  const articleUrl = `${window.location.origin}${getPostPath(params.article)}`;
  const excerpt = params.customNote?.trim()
    ? `${params.customNote.trim()} — ${params.article.excerpt}`
    : params.article.excerpt;

  const res = await fetch('/api/social/share', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      articleId: params.article.id,
      title: params.article.title,
      excerpt,
      category: params.article.category,
      articleUrl,
      platforms: params.platforms,
    }),
  });

  const data = (await res.json()) as { results?: SocialShareResult[]; error?: string };
  if (!res.ok || !Array.isArray(data.results)) {
    throw new Error(data.error || `Social publishing failed (${res.status})`);
  }
  return data.results;
}

export function getWebShareIntentUrl(platform: SocialPlatformId, article: NewsItem): string {
  const articleUrl = `${window.location.origin}${getPostPath(article)}`;
  const text = `${article.title} — ${article.excerpt}`;
  if (platform === 'x') {
    return `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(articleUrl)}`;
  }
  if (platform === 'linkedin') {
    return `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(articleUrl)}`;
  }
  return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(articleUrl)}&quote=${encodeURIComponent(text)}`;
}

export function loadSocialShareLogs(): SocialShareRecord[] {
  try {
    const raw = localStorage.getItem(SOCIAL_SHARE_LOG_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SocialShareRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function appendSocialShareLog(record: SocialShareRecord): SocialShareRecord[] {
  const existing = loadSocialShareLogs();
  const next = [record, ...existing].slice(0, 20);
  try {
    localStorage.setItem(SOCIAL_SHARE_LOG_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}
