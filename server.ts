import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { DEMO_APPS, DEMO_BOOKS, DEMO_NEWS } from './src/demoData.ts';
import type { AppItem, BookItem, NewsItem } from './src/types.ts';
import {
  buildSeoMetadata,
  getAppPath,
  getBookPath,
  getPostPath,
  injectSeoIntoHtml,
  slugify,
  TARGETED_HREFLANG_CODES,
} from './src/utils/seo.ts';

dotenv.config();

type SocialPlatformId = 'x' | 'linkedin' | 'facebook';

interface StoredTokenPayload {
  accessToken: string;
  refreshToken?: string;
  expiresAt?: number;
  accountId: string;
  displayName: string;
  handle: string;
  profileUrl?: string;
  pageId?: string;
  connectedAt: string;
}

type TokenBag = Partial<Record<SocialPlatformId, StoredTokenPayload>>;

interface OAuthStatePayload {
  platform: SocialPlatformId;
  state: string;
  codeVerifier?: string;
  redirectUri: string;
  createdAt: number;
}

interface ShareRequestBody {
  articleId?: string;
  title?: string;
  excerpt?: string;
  category?: string;
  articleUrl?: string;
  platforms?: SocialPlatformId[];
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const TOKEN_COOKIE_NAME = 'gerd_social_tokens';
const STATE_COOKIE_NAME = 'gerd_social_oauth_state';

// Derive 32-byte AES-GCM key from SESSION_SECRET or a process-local random secret
const COOKIE_SECRET = crypto
  .createHash('sha256')
  .update(
    process.env.SESSION_SECRET ||
      process.env.GEMINI_API_KEY ||
      `gerd-hub-ephemeral-${crypto.randomBytes(32).toString('hex')}`
  )
  .digest();

function encryptCookieJson(value: unknown): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', COOKIE_SECRET, iv);
  const plaintext = Buffer.from(JSON.stringify(value), 'utf8');
  const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]).toString('base64url');
}

function decryptCookieJson<T>(raw: string | undefined): T | null {
  if (!raw) return null;
  try {
    const buf = Buffer.from(raw, 'base64url');
    if (buf.length < 28) return null;
    const iv = buf.subarray(0, 12);
    const tag = buf.subarray(12, 28);
    const ciphertext = buf.subarray(28);
    const decipher = crypto.createDecipheriv('aes-256-gcm', COOKIE_SECRET, iv);
    decipher.setAuthTag(tag);
    const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
    return JSON.parse(decrypted.toString('utf8')) as T;
  } catch {
    return null;
  }
}

function parseCookies(req: Request): Record<string, string> {
  const header = req.headers.cookie;
  if (!header) return {};
  const result: Record<string, string> = {};
  for (const part of header.split(';')) {
    const eqIdx = part.indexOf('=');
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx).trim();
    const val = part.slice(eqIdx + 1).trim();
    if (key) {
      result[key] = decodeURIComponent(val);
    }
  }
  return result;
}

function setSecureCookie(res: Response, name: string, value: string, maxAgeMs: number): void {
  res.cookie(name, value, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    path: '/',
    maxAge: maxAgeMs,
  });
}

function clearSecureCookie(res: Response, name: string): void {
  res.clearCookie(name, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    path: '/',
  });
}

function getBaseAppUrl(req: Request): string {
  const configured = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
  if (configured && configured !== 'MY_APP_URL' && /^https?:\/\//.test(configured)) {
    return configured;
  }
  const proto = req.get('x-forwarded-proto')?.split(',')[0]?.trim() || req.protocol || 'https';
  const host = req.get('x-forwarded-host')?.split(',')[0]?.trim() || req.get('host') || `localhost:${PORT}`;
  return `${proto}://${host}`.replace(/\/+$/, '');
}

interface ServerCatalog {
  news: NewsItem[];
  apps: AppItem[];
  books: BookItem[];
}

let cachedCatalogData: { expiresAt: number; data: ServerCatalog } | null = null;

async function fetchServerCatalog(): Promise<ServerCatalog> {
  if (cachedCatalogData && cachedCatalogData.expiresAt > Date.now()) {
    return cachedCatalogData.data;
  }

  const supabaseUrl = (process.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const supabaseKey = (process.env.VITE_SUPABASE_ANON_KEY || '').trim();

  if (
    supabaseUrl &&
    supabaseKey &&
    supabaseUrl !== 'YOUR_SUPABASE_URL' &&
    supabaseKey !== 'YOUR_SUPABASE_ANON_KEY' &&
    /^https?:\/\//.test(supabaseUrl)
  ) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    try {
      const headers = {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
      };

      const [newsRes, appsRes, booksRes] = await Promise.all([
        fetch(`${supabaseUrl}/rest/v1/news?select=*&order=created_at.desc`, {
          headers,
          signal: controller.signal,
        }),
        fetch(`${supabaseUrl}/rest/v1/apps?select=*&order=created_at.desc`, {
          headers,
          signal: controller.signal,
        }),
        fetch(`${supabaseUrl}/rest/v1/books?select=*&order=created_at.desc`, {
          headers,
          signal: controller.signal,
        }),
      ]);

      if (newsRes.ok && appsRes.ok && booksRes.ok) {
        const [news, apps, books] = (await Promise.all([
          newsRes.json(),
          appsRes.json(),
          booksRes.json(),
        ])) as [NewsItem[], AppItem[], BookItem[]];

        const data: ServerCatalog = {
          news: Array.isArray(news) && news.length > 0 ? news : DEMO_NEWS,
          apps: Array.isArray(apps) && apps.length > 0 ? apps : DEMO_APPS,
          books: Array.isArray(books) && books.length > 0 ? books : DEMO_BOOKS,
        };
        cachedCatalogData = { expiresAt: Date.now() + 60_000, data };
        return data;
      }
    } catch {
      // Fallback cleanly to demo catalog
    } finally {
      clearTimeout(timeout);
    }
  }

  const fallback: ServerCatalog = {
    news: DEMO_NEWS,
    apps: DEMO_APPS,
    books: DEMO_BOOKS,
  };
  cachedCatalogData = { expiresAt: Date.now() + 60_000, data: fallback };
  return fallback;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toIsoDate(raw?: string): string {
  if (!raw) return new Date().toISOString().split('T')[0];
  const dt = new Date(raw);
  if (Number.isNaN(dt.getTime())) return new Date().toISOString().split('T')[0];
  return dt.toISOString().split('T')[0];
}

function getProviderConfig(platform: SocialPlatformId) {
  switch (platform) {
    case 'x': {
      const clientId = (process.env.X_CLIENT_ID || '').trim();
      const clientSecret = (process.env.X_CLIENT_SECRET || '').trim();
      return {
        platform,
        label: 'X (Twitter)',
        clientId,
        clientSecret,
        configured: Boolean(clientId),
        requiredEnvVars: ['X_CLIENT_ID', 'X_CLIENT_SECRET'],
      };
    }
    case 'linkedin': {
      const clientId = (process.env.LINKEDIN_CLIENT_ID || '').trim();
      const clientSecret = (process.env.LINKEDIN_CLIENT_SECRET || '').trim();
      return {
        platform,
        label: 'LinkedIn',
        clientId,
        clientSecret,
        configured: Boolean(clientId && clientSecret),
        requiredEnvVars: ['LINKEDIN_CLIENT_ID', 'LINKEDIN_CLIENT_SECRET'],
      };
    }
    case 'facebook': {
      const clientId = (process.env.META_APP_ID || '').trim();
      const clientSecret = (process.env.META_APP_SECRET || '').trim();
      return {
        platform,
        label: 'Facebook Pages',
        clientId,
        clientSecret,
        configured: Boolean(clientId && clientSecret),
        requiredEnvVars: ['META_APP_ID', 'META_APP_SECRET'],
      };
    }
  }
}

function isPlatformId(val: string): val is SocialPlatformId {
  return val === 'x' || val === 'linkedin' || val === 'facebook';
}

function renderPopupHtml(payload: {
  ok: boolean;
  platform?: SocialPlatformId;
  error?: string;
  targetOrigin?: string;
  account?: {
    displayName: string;
    handle: string;
    profileUrl?: string;
    connectedAt: string;
  };
}): string {
  const safeJson = JSON.stringify({
    type: payload.ok ? 'OAUTH_AUTH_SUCCESS' : 'OAUTH_AUTH_ERROR',
    platform: payload.platform,
    account: payload.account,
    error: payload.error,
  }).replace(/</g, '\\u003c');
  const safeTargetOrigin = JSON.stringify(payload.targetOrigin || '').replace(/</g, '\\u003c');

  const heading = escapeXml(payload.ok ? 'Account Connected' : 'Authorization Failed');
  const subtext = escapeXml(
    payload.ok
      ? 'Returning to Gerd Hub Admin Studio...'
      : payload.error || 'Could not complete OAuth sign-in.'
  );

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${heading} · Gerd Hub</title>
    <style>
      body {
        margin: 0;
        min-height: 100vh;
        min-height: 100dvh;
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: system-ui, -apple-system, sans-serif;
        background: #0B0F19;
        color: #f1f5f9;
        padding: 24px;
        text-align: center;
      }
      .card {
        max-width: 360px;
        background: #121826;
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 16px;
        padding: 24px;
      }
      h1 { font-size: 16px; margin: 0 0 8px; }
      p { font-size: 13px; color: #94a3b8; margin: 0; line-height: 1.5; }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>${heading}</h1>
      <p>${subtext}</p>
    </div>
    <script>
      (function () {
        var msg = ${safeJson};
        var targetOrigin = ${safeTargetOrigin} || window.location.origin;
        try {
          if (window.opener) {
            window.opener.postMessage(msg, targetOrigin);
          }
        } catch (e) {}
        setTimeout(function () {
          window.close();
        }, 450);
      })();
    </script>
  </body>
</html>`;
}

async function exchangeOAuthCode(
  oauthState: OAuthStatePayload,
  code: string
): Promise<StoredTokenPayload> {
  const { platform, codeVerifier, redirectUri } = oauthState;
  const cfg = getProviderConfig(platform);

  if (platform === 'x') {
    const body = new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: redirectUri,
      client_id: cfg.clientId,
      code_verifier: codeVerifier || '',
    });

    const headers: Record<string, string> = {
      'Content-Type': 'application/x-www-form-urlencoded',
    };
    if (cfg.clientSecret) {
      const basic = Buffer.from(`${cfg.clientId}:${cfg.clientSecret}`).toString('base64');
      headers.Authorization = `Basic ${basic}`;
    }

    const tokenRes = await fetch('https://api.twitter.com/2/oauth2/token', {
      method: 'POST',
      headers,
      body: body.toString(),
    });
    const tokenData = (await tokenRes.json()) as {
      access_token?: string;
      refresh_token?: string;
      expires_in?: number;
      error_description?: string;
      error?: string;
    };
    if (!tokenRes.ok || !tokenData.access_token) {
      throw new Error(tokenData.error_description || tokenData.error || 'X token exchange failed');
    }

    const meRes = await fetch('https://api.twitter.com/2/users/me', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const meJson = (await meRes.json()) as {
      data?: { id?: string; name?: string; username?: string };
    };
    const user = meJson.data;
    const handle = user?.username ? `@${user.username}` : '@x_account';

    return {
      accessToken: tokenData.access_token,
      refreshToken: tokenData.refresh_token,
      expiresAt: tokenData.expires_in ? Date.now() + tokenData.expires_in * 1000 : undefined,
      accountId: user?.id || 'me',
      displayName: user?.name || handle,
      handle,
      profileUrl: user?.username ? `https://x.com/${user.username}` : 'https://x.com',
      connectedAt: new Date().toISOString(),
    };
  }

  if (platform === 'linkedin') {
    const body = new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: redirectUri,
      client_id: cfg.clientId,
      client_secret: cfg.clientSecret,
    });
    const tokenRes = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });
    const tokenData = (await tokenRes.json()) as {
      access_token?: string;
      expires_in?: number;
      error_description?: string;
      error?: string;
    };
    if (!tokenRes.ok || !tokenData.access_token) {
      throw new Error(
        tokenData.error_description || tokenData.error || 'LinkedIn token exchange failed'
      );
    }

    const meRes = await fetch('https://api.linkedin.com/v2/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const meJson = (await meRes.json()) as {
      sub?: string;
      name?: string;
      email?: string;
    };
    if (!meRes.ok || !meJson.sub) {
      throw new Error('Unable to fetch LinkedIn member profile');
    }

    return {
      accessToken: tokenData.access_token,
      expiresAt: tokenData.expires_in ? Date.now() + tokenData.expires_in * 1000 : undefined,
      accountId: meJson.sub,
      displayName: meJson.name || 'LinkedIn Member',
      handle: meJson.email || meJson.name || meJson.sub,
      profileUrl: 'https://www.linkedin.com/feed/',
      connectedAt: new Date().toISOString(),
    };
  }

  // Facebook Pages OAuth
  const tokenUrl = new URL('https://graph.facebook.com/v20.0/oauth/access_token');
  tokenUrl.searchParams.set('client_id', cfg.clientId);
  tokenUrl.searchParams.set('client_secret', cfg.clientSecret);
  tokenUrl.searchParams.set('redirect_uri', redirectUri);
  tokenUrl.searchParams.set('code', code);

  const tokenRes = await fetch(tokenUrl.toString());
  const tokenData = (await tokenRes.json()) as {
    access_token?: string;
    expires_in?: number;
    error?: { message?: string };
  };
  if (!tokenRes.ok || !tokenData.access_token) {
    throw new Error(tokenData.error?.message || 'Facebook token exchange failed');
  }

  // Prefer managed Page token if user grants pages_manage_posts
  const pagesUrl = new URL('https://graph.facebook.com/v20.0/me/accounts');
  pagesUrl.searchParams.set('access_token', tokenData.access_token);
  const pagesRes = await fetch(pagesUrl.toString());
  const pagesData = (await pagesRes.json()) as {
    data?: Array<{ id: string; name: string; access_token?: string }>;
  };

  const firstPage = pagesData.data?.[0];
  if (firstPage && firstPage.access_token) {
    return {
      accessToken: firstPage.access_token,
      expiresAt: tokenData.expires_in ? Date.now() + tokenData.expires_in * 1000 : undefined,
      accountId: firstPage.id,
      pageId: firstPage.id,
      displayName: firstPage.name,
      handle: `Page · ${firstPage.name}`,
      profileUrl: `https://www.facebook.com/${firstPage.id}`,
      connectedAt: new Date().toISOString(),
    };
  }

  const meUrl = new URL('https://graph.facebook.com/v20.0/me');
  meUrl.searchParams.set('fields', 'id,name');
  meUrl.searchParams.set('access_token', tokenData.access_token);
  const meRes = await fetch(meUrl.toString());
  const meData = (await meRes.json()) as { id?: string; name?: string };

  return {
    accessToken: tokenData.access_token,
    expiresAt: tokenData.expires_in ? Date.now() + tokenData.expires_in * 1000 : undefined,
    accountId: meData.id || 'me',
    displayName: meData.name || 'Facebook Account',
    handle: meData.name || 'Facebook Profile',
    profileUrl: 'https://www.facebook.com',
    connectedAt: new Date().toISOString(),
  };
}

async function publishToPlatform(
  platform: SocialPlatformId,
  token: StoredTokenPayload,
  article: { title: string; excerpt: string; category: string; articleUrl: string }
): Promise<{ ok: boolean; postUrl?: string; externalId?: string; error?: string }> {
  const cleanTag = article.category.replace(/[^a-zA-Z0-9]/g, '');
  const summaryText = `${article.title}\n\n${article.excerpt}${cleanTag ? `\n\n#${cleanTag} #GerdHub` : '\n\n#GerdHub'}`;

  if (platform === 'x') {
    const tweetBody = `${article.title}\n${article.excerpt}\n${article.articleUrl}`.slice(0, 280);
    const res = await fetch('https://api.twitter.com/2/tweets', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ text: tweetBody }),
    });
    const json = (await res.json()) as {
      data?: { id?: string };
      detail?: string;
      title?: string;
    };
    if (!res.ok || !json.data?.id) {
      return { ok: false, error: json.detail || json.title || `X API error (${res.status})` };
    }
    const username = token.handle.replace(/^@/, '');
    return {
      ok: true,
      externalId: json.data.id,
      postUrl: `https://x.com/${username}/status/${json.data.id}`,
    };
  }

  if (platform === 'linkedin') {
    const res = await fetch('https://api.linkedin.com/v2/ugcPosts', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token.accessToken}`,
        'Content-Type': 'application/json',
        'X-Restli-Protocol-Version': '2.0.0',
      },
      body: JSON.stringify({
        author: `urn:li:person:${token.accountId}`,
        lifecycleState: 'PUBLISHED',
        specificContent: {
          'com.linkedin.ugc.ShareContent': {
            shareCommentary: {
              text: summaryText,
            },
            shareMediaCategory: 'ARTICLE',
            media: [
              {
                status: 'READY',
                originalUrl: article.articleUrl,
                title: { text: article.title },
                description: { text: article.excerpt },
              },
            ],
          },
        },
        visibility: {
          'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC',
        },
      }),
    });
    const json = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
    if (!res.ok) {
      return { ok: false, error: json.message || `LinkedIn API error (${res.status})` };
    }
    return {
      ok: true,
      externalId: json.id,
      postUrl: token.profileUrl || 'https://www.linkedin.com/feed/',
    };
  }

  // Facebook Graph API
  const rawTargetId = token.pageId || 'me';
  const targetId = /^[A-Za-z0-9._-]+$/.test(rawTargetId) ? rawTargetId : 'me';
  const params = new URLSearchParams({
    message: summaryText,
    link: article.articleUrl,
    access_token: token.accessToken,
  });
  const res = await fetch(`https://graph.facebook.com/v20.0/${encodeURIComponent(targetId)}/feed`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });
  const json = (await res.json()) as { id?: string; error?: { message?: string } };
  if (!res.ok || !json.id) {
    return { ok: false, error: json.error?.message || `Facebook API error (${res.status})` };
  }
  return {
    ok: true,
    externalId: json.id,
    postUrl: `https://www.facebook.com/${json.id}`,
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json());

  // 1. Inspect connected social platforms & server OAuth readiness
  app.get('/api/social/status', (req, res) => {
    const cookies = parseCookies(req);
    const bag = decryptCookieJson<TokenBag>(cookies[TOKEN_COOKIE_NAME]) || {};
    const baseUrl = getBaseAppUrl(req);
    const callbackUrl = `${baseUrl}/auth/callback`;

    const platforms = (['x', 'linkedin', 'facebook'] as SocialPlatformId[]).map((platform) => {
      const cfg = getProviderConfig(platform);
      const token = bag[platform];
      const expired = Boolean(token?.expiresAt && token.expiresAt < Date.now());
      const activeToken = token && !expired ? token : undefined;

      return {
        platform,
        label: cfg.label,
        configured: cfg.configured,
        requiredEnvVars: cfg.requiredEnvVars,
        connected: Boolean(activeToken),
        account: activeToken
          ? {
              displayName: activeToken.displayName,
              handle: activeToken.handle,
              profileUrl: activeToken.profileUrl,
              connectedAt: activeToken.connectedAt,
            }
          : null,
      };
    });

    res.json({
      callbackUrl,
      platforms,
    });
  });

  // 2. Generate OAuth authorization URL for popup flow
  app.get('/api/social/auth/:platform/url', (req, res) => {
    const rawPlatform = req.params.platform;
    if (!isPlatformId(rawPlatform)) {
      res.status(400).json({ error: 'Unsupported social platform' });
      return;
    }

    const cfg = getProviderConfig(rawPlatform);
    const baseUrl = getBaseAppUrl(req);
    const redirectUri = `${baseUrl}/auth/callback`;

    if (!cfg.configured) {
      res.status(400).json({
        error: `${cfg.label} OAuth credentials are not configured on the server.`,
        requiredEnvVars: cfg.requiredEnvVars,
        callbackUrl: redirectUri,
      });
      return;
    }

    const state = crypto.randomBytes(24).toString('base64url');
    let codeVerifier: string | undefined;
    let authUrl = '';

    if (rawPlatform === 'x') {
      codeVerifier = crypto.randomBytes(48).toString('base64url');
      const codeChallenge = crypto
        .createHash('sha256')
        .update(codeVerifier)
        .digest('base64url');
      const url = new URL('https://twitter.com/i/oauth2/authorize');
      url.searchParams.set('response_type', 'code');
      url.searchParams.set('client_id', cfg.clientId);
      url.searchParams.set('redirect_uri', redirectUri);
      url.searchParams.set('scope', 'tweet.read tweet.write users.read offline.access');
      url.searchParams.set('state', state);
      url.searchParams.set('code_challenge', codeChallenge);
      url.searchParams.set('code_challenge_method', 'S256');
      authUrl = url.toString();
    } else if (rawPlatform === 'linkedin') {
      const url = new URL('https://www.linkedin.com/oauth/v2/authorization');
      url.searchParams.set('response_type', 'code');
      url.searchParams.set('client_id', cfg.clientId);
      url.searchParams.set('redirect_uri', redirectUri);
      url.searchParams.set('scope', 'openid profile w_member_social');
      url.searchParams.set('state', state);
      authUrl = url.toString();
    } else {
      const url = new URL('https://www.facebook.com/v20.0/dialog/oauth');
      url.searchParams.set('client_id', cfg.clientId);
      url.searchParams.set('redirect_uri', redirectUri);
      url.searchParams.set('scope', 'public_profile,pages_show_list,pages_manage_posts');
      url.searchParams.set('state', state);
      authUrl = url.toString();
    }

    const statePayload: OAuthStatePayload = {
      platform: rawPlatform,
      state,
      codeVerifier,
      redirectUri,
      createdAt: Date.now(),
    };
    setSecureCookie(res, STATE_COOKIE_NAME, encryptCookieJson(statePayload), 10 * 60 * 1000);

    res.json({ url: authUrl, callbackUrl: redirectUri });
  });

  // 3. OAuth Callback endpoint (handles both /auth/callback and /auth/callback/)
  app.get(['/auth/callback', '/auth/callback/'], async (req, res) => {
    const code = typeof req.query.code === 'string' ? req.query.code : '';
    const state = typeof req.query.state === 'string' ? req.query.state : '';
    const oauthError =
      typeof req.query.error_description === 'string'
        ? req.query.error_description
        : typeof req.query.error === 'string'
          ? req.query.error
          : '';

    const cookies = parseCookies(req);
    const savedState = decryptCookieJson<OAuthStatePayload>(cookies[STATE_COOKIE_NAME]);
    clearSecureCookie(res, STATE_COOKIE_NAME);

    const expectedOrigin = savedState?.redirectUri
      ? (() => {
          try {
            return new URL(savedState.redirectUri).origin;
          } catch {
            return getBaseAppUrl(req);
          }
        })()
      : getBaseAppUrl(req);

    if (oauthError) {
      res.status(400).send(
        renderPopupHtml({ ok: false, error: oauthError, targetOrigin: expectedOrigin })
      );
      return;
    }

    if (!code || !state || !savedState || savedState.state !== state) {
      res.status(400).send(
        renderPopupHtml({
          ok: false,
          error: 'Invalid or expired OAuth state.',
          targetOrigin: expectedOrigin,
        })
      );
      return;
    }

    try {
      const tokenPayload = await exchangeOAuthCode(savedState, code);
      const currentBag = decryptCookieJson<TokenBag>(cookies[TOKEN_COOKIE_NAME]) || {};
      const nextBag: TokenBag = {
        ...currentBag,
        [savedState.platform]: tokenPayload,
      };
      setSecureCookie(res, TOKEN_COOKIE_NAME, encryptCookieJson(nextBag), 30 * 24 * 60 * 60 * 1000);

      res.send(
        renderPopupHtml({
          ok: true,
          platform: savedState.platform,
          targetOrigin: expectedOrigin,
          account: {
            displayName: tokenPayload.displayName,
            handle: tokenPayload.handle,
            profileUrl: tokenPayload.profileUrl,
            connectedAt: tokenPayload.connectedAt,
          },
        })
      );
    } catch (err) {
      res.status(500).send(
        renderPopupHtml({
          ok: false,
          platform: savedState.platform,
          targetOrigin: expectedOrigin,
          error: err instanceof Error ? err.message : 'OAuth token exchange failed',
        })
      );
    }
  });

  const isSameOriginRequest = (req: Request): boolean => {
    const baseOrigin = (() => {
      try {
        return new URL(getBaseAppUrl(req)).origin;
      } catch {
        return '';
      }
    })();
    const hostHeader = (req.get('x-forwarded-host')?.split(',')[0] || req.get('host') || '').trim();
    const candidate = req.get('origin') || req.get('referer') || '';
    if (!candidate) {
      return false;
    }
    try {
      const parsed = new URL(candidate);
      return (
        (baseOrigin !== '' && parsed.origin === baseOrigin) ||
        (hostHeader !== '' && parsed.host === hostHeader)
      );
    } catch {
      return false;
    }
  };

  // 4. Disconnect a social platform
  app.post('/api/social/disconnect', (req, res) => {
    if (!isSameOriginRequest(req)) {
      res.status(403).json({ error: 'Forbidden: Cross-origin request rejected.' });
      return;
    }
    const platform = String((req.body as { platform?: string })?.platform || '');
    if (!isPlatformId(platform)) {
      res.status(400).json({ error: 'Unsupported social platform' });
      return;
    }
    const cookies = parseCookies(req);
    const bag = decryptCookieJson<TokenBag>(cookies[TOKEN_COOKIE_NAME]) || {};
    delete bag[platform];
    setSecureCookie(res, TOKEN_COOKIE_NAME, encryptCookieJson(bag), 30 * 24 * 60 * 60 * 1000);
    res.json({ ok: true, platform });
  });

  const sanitizeServerText = (val: string | undefined, maxLen: number): string =>
    (val || '')
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
      .replace(/<[^>]*>/g, '')
      .trim()
      .slice(0, maxLen);

  // 5. One-click publish Education Blog article to selected connected social accounts
  app.post('/api/social/share', async (req, res) => {
    if (!isSameOriginRequest(req)) {
      res.status(403).json({ error: 'Forbidden: Cross-origin request rejected.' });
      return;
    }
    const body = (req.body || {}) as ShareRequestBody;
    const title = sanitizeServerText(body.title, 220);
    const excerpt = sanitizeServerText(body.excerpt, 600);
    const category = sanitizeServerText(body.category || 'General', 60) || 'General';
    const baseUrl = getBaseAppUrl(req);
    const baseOrigin = new URL(baseUrl).origin;
    const rawArticleUrl = (body.articleUrl || '').trim();
    const articleUrl = (() => {
      if (rawArticleUrl.startsWith('/') && !rawArticleUrl.startsWith('//')) {
        return `${baseUrl}${rawArticleUrl}`;
      }
      if (/^https?:\/\//i.test(rawArticleUrl)) {
        try {
          const parsed = new URL(rawArticleUrl);
          if (parsed.origin === baseOrigin) {
            return parsed.toString();
          }
        } catch {
          // Fall through to safe canonical rebuild
        }
      }
      return `${baseUrl}/?article=${encodeURIComponent(sanitizeServerText(body.articleId, 120))}`;
    })();

    if (!title) {
      res.status(400).json({ error: 'Article title is required' });
      return;
    }

    const cookies = parseCookies(req);
    const bag = decryptCookieJson<TokenBag>(cookies[TOKEN_COOKIE_NAME]) || {};
    const requested = Array.isArray(body.platforms) && body.platforms.length > 0
      ? body.platforms.filter(isPlatformId)
      : (Object.keys(bag).filter(isPlatformId) as SocialPlatformId[]);

    if (requested.length === 0) {
      res.status(400).json({ error: 'No connected social media accounts selected.' });
      return;
    }

    const results = await Promise.all(
      requested.map(async (platform) => {
        const token = bag[platform];
        if (!token) {
          return {
            platform,
            ok: false,
            error: 'Account is not connected.',
          };
        }
        try {
          const outcome = await publishToPlatform(platform, token, {
            title,
            excerpt,
            category,
            articleUrl,
          });
          return {
            platform,
            ...outcome,
          };
        } catch (err) {
          return {
            platform,
            ok: false,
            error: err instanceof Error ? err.message : 'Publishing request failed',
          };
        }
      })
    );

    res.json({ results });
  });

  // 6. Contact form inquiry submission endpoint for /about
  const recentContactInquiries: Array<{
    id: string;
    name: string;
    email: string;
    subject: string;
    message: string;
    receivedAt: string;
  }> = [];

  app.post('/api/contact', (req, res) => {
    const body = (req.body || {}) as {
      name?: string;
      email?: string;
      subject?: string;
      message?: string;
    };
    const name = sanitizeServerText(body.name, 160);
    const email = sanitizeServerText(body.email, 254);
    const subject = sanitizeServerText(body.subject, 250);
    const message = sanitizeServerText(body.message, 5000);

    if (!name || !email || !subject || !message) {
      res.status(400).json({ error: 'All contact form fields are required.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }

    const entry = {
      id: crypto.randomUUID(),
      name,
      email,
      subject,
      message,
      receivedAt: new Date().toISOString(),
    };
    recentContactInquiries.unshift(entry);
    if (recentContactInquiries.length > 100) {
      recentContactInquiries.length = 100;
    }

    res.json({
      ok: true,
      id: entry.id,
      receivedAt: entry.receivedAt,
    });
  });

  const ADS_TXT_PATH = path.resolve(__dirname, 'public', 'ads.txt');
  const DEFAULT_ADS_TXT = 'google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0';

  const currentAdsPolicy = {
    strictMode: true,
    adsTxtContent: DEFAULT_ADS_TXT,
    updated_at: new Date().toISOString(),
  };

  try {
    if (fs.existsSync(ADS_TXT_PATH)) {
      const existing = fs.readFileSync(ADS_TXT_PATH, 'utf8').trim();
      if (existing) {
        currentAdsPolicy.adsTxtContent = existing;
      }
    } else {
      fs.writeFileSync(ADS_TXT_PATH, DEFAULT_ADS_TXT + '\n', 'utf8');
    }
  } catch {
    // Ignore disk read error
  }

  // 7. Dynamic /ads.txt for Google AdSense authorized digital sellers
  app.get('/ads.txt', (req, res) => {
    try {
      if (fs.existsSync(ADS_TXT_PATH)) {
        const fileContent = fs.readFileSync(ADS_TXT_PATH, 'utf8');
        res.type('text/plain; charset=utf-8');
        res.send(fileContent);
        return;
      }
    } catch {
      // Fallback
    }
    res.type('text/plain; charset=utf-8');
    res.send(currentAdsPolicy.adsTxtContent + '\n');
  });

  // API endpoints for Ad Policy & ads.txt Manager
  app.get('/api/ads-policy', (req, res) => {
    res.json(currentAdsPolicy);
  });

  app.post('/api/ads-policy', (req, res) => {
    const { strictMode, adsTxtContent } = req.body || {};
    if (typeof strictMode === 'boolean') {
      currentAdsPolicy.strictMode = strictMode;
    }
    if (typeof adsTxtContent === 'string' && adsTxtContent.trim()) {
      currentAdsPolicy.adsTxtContent = adsTxtContent.trim();
      try {
        fs.writeFileSync(ADS_TXT_PATH, currentAdsPolicy.adsTxtContent + '\n', 'utf8');
      } catch (err) {
        console.error('Failed to write public/ads.txt:', err);
      }
    }
    currentAdsPolicy.updated_at = new Date().toISOString();
    res.json({ ok: true, ...currentAdsPolicy });
  });

  // 7.5. Dynamic Site Feature Visibility Toggles
  const currentSiteFeatures = {
    support_donations: true,
    premium_consulting: true,
    ai_background_remover: true,
    community_requests: true,
    user_comments: true,
    updated_at: new Date().toISOString(),
  };

  app.get('/api/site-features', (_req, res) => {
    res.json(currentSiteFeatures);
  });

  app.post('/api/site-features', (req, res) => {
    const {
      support_donations,
      premium_consulting,
      ai_background_remover,
      community_requests,
      user_comments,
    } = req.body || {};

    if (typeof support_donations === 'boolean') currentSiteFeatures.support_donations = support_donations;
    if (typeof premium_consulting === 'boolean') currentSiteFeatures.premium_consulting = premium_consulting;
    if (typeof ai_background_remover === 'boolean') currentSiteFeatures.ai_background_remover = ai_background_remover;
    if (typeof community_requests === 'boolean') currentSiteFeatures.community_requests = community_requests;
    if (typeof user_comments === 'boolean') currentSiteFeatures.user_comments = user_comments;

    currentSiteFeatures.updated_at = new Date().toISOString();
    res.json({ ok: true, ...currentSiteFeatures });
  });

  // 8. Dynamic /robots.txt
  app.get('/robots.txt', (req, res) => {
    const baseUrl = getBaseAppUrl(req);
    res.type('text/plain; charset=utf-8');
    res.send(
      `User-agent: *\nAllow: /\n\nUser-agent: Googlebot\nAllow: /\n\nUser-agent: Bingbot\nAllow: /\n\nUser-agent: Yandex\nAllow: /\n\nUser-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: PerplexityBot\nAllow: /\n\nSitemap: ${baseUrl}/sitemap.xml\n`
    );
  });

  // 9. Dynamic /sitemap.xml fetching published posts, apps, PDFs, and categories
  app.get('/sitemap.xml', async (req, res) => {
    const baseUrl = getBaseAppUrl(req);
    const catalog = await fetchServerCatalog();
    const today = new Date().toISOString().split('T')[0];

    const entries: Array<{ loc: string; lastmod: string; changefreq: string; priority: string }> = [
      { loc: `${baseUrl}/`, lastmod: today, changefreq: 'daily', priority: '1.0' },
      { loc: `${baseUrl}/tools`, lastmod: today, changefreq: 'weekly', priority: '0.9' },
      { loc: `${baseUrl}/tools/ai-prompt-generator`, lastmod: today, changefreq: 'weekly', priority: '0.9' },
      { loc: `${baseUrl}/tools/study-timer`, lastmod: today, changefreq: 'weekly', priority: '0.9' },
      { loc: `${baseUrl}/tools/word-counter`, lastmod: today, changefreq: 'weekly', priority: '0.9' },
      { loc: `${baseUrl}/tools/ai-background-remover`, lastmod: today, changefreq: 'weekly', priority: '0.8' },
      { loc: `${baseUrl}/blog`, lastmod: today, changefreq: 'daily', priority: '0.9' },
      { loc: `${baseUrl}/apps`, lastmod: today, changefreq: 'daily', priority: '0.9' },
      { loc: `${baseUrl}/books`, lastmod: today, changefreq: 'daily', priority: '0.9' },
      { loc: `${baseUrl}/consulting`, lastmod: today, changefreq: 'weekly', priority: '0.8' },
      { loc: `${baseUrl}/about`, lastmod: '2026-11-23', changefreq: 'monthly', priority: '0.5' },
      { loc: `${baseUrl}/privacy-policy`, lastmod: '2026-11-23', changefreq: 'monthly', priority: '0.5' },
      { loc: `${baseUrl}/terms-of-service`, lastmod: '2026-11-23', changefreq: 'monthly', priority: '0.5' },
    ];

    const categorySlugs = new Set<string>();
    for (const item of catalog.news) {
      if (item.category?.trim()) {
        categorySlugs.add(slugify(item.category));
      }
      entries.push({
        loc: `${baseUrl}${getPostPath(item)}`,
        lastmod: toIsoDate(item.created_at),
        changefreq: 'weekly',
        priority: '0.9',
      });
    }

    for (const catSlug of categorySlugs) {
      entries.push({
        loc: `${baseUrl}/category/${catSlug}`,
        lastmod: today,
        changefreq: 'weekly',
        priority: '0.7',
      });
    }

    for (const item of catalog.apps) {
      if (item.category?.trim()) {
        categorySlugs.add(slugify(item.category));
      }
      entries.push({
        loc: `${baseUrl}${getAppPath(item)}`,
        lastmod: toIsoDate(item.created_at),
        changefreq: 'weekly',
        priority: '0.9',
      });
    }

    for (const item of catalog.books) {
      entries.push({
        loc: `${baseUrl}${getBookPath(item)}`,
        lastmod: toIsoDate(item.created_at),
        changefreq: 'weekly',
        priority: '0.8',
      });
    }

    const xmlUrls = entries
      .map((u) => {
        const escapedLoc = escapeXml(u.loc);
        const alternateLinks = TARGETED_HREFLANG_CODES
          .map(
            (code) =>
              `    <xhtml:link rel="alternate" hreflang="${code}" href="${escapedLoc}" />`
          )
          .join('\n');
        return `  <url>\n    <loc>${escapedLoc}</loc>\n${alternateLinks}\n    <lastmod>${u.lastmod}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`;
      })
      .join('\n');

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${xmlUrls}\n</urlset>`
    );
  });

  // Vite middleware (dev) or static dist serving (prod) with route-level SEO meta & JSON-LD injection
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.get('*', async (req, res, next) => {
      if (req.path.startsWith('/api/') || /\.[a-zA-Z0-9]+$/.test(req.path)) {
        next();
        return;
      }
      try {
        const rawHtml = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawHtml);
        const catalog = await fetchServerCatalog();
        const seo = buildSeoMetadata({
          pathname: req.path,
          baseUrl: getBaseAppUrl(req),
          catalog,
        });
        res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(injectSeoIntoHtml(transformed, seo));
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { index: false }));
    app.get('*', async (req, res, next) => {
      try {
        const distHtmlPath = path.join(distDir, 'index.html');
        const rawHtml = fs.readFileSync(distHtmlPath, 'utf8');
        const catalog = await fetchServerCatalog();
        const seo = buildSeoMetadata({
          pathname: req.path,
          baseUrl: getBaseAppUrl(req),
          catalog,
        });
        res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(injectSeoIntoHtml(rawHtml, seo));
      } catch (err) {
        next(err);
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Gerd Hub server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
