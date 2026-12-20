interface CloudflarePagesEnv {
  VITE_SUPABASE_URL?: string;
  VITE_SUPABASE_ANON_KEY?: string;
  SUPABASE_URL?: string;
  SUPABASE_ANON_KEY?: string;
}

interface NewsRecord {
  id: string;
  title: string;
  slug?: string;
  excerpt?: string;
  content?: string;
  category?: string;
  author?: string;
  image_url?: string;
  thumbnail_url?: string;
  created_at?: string;
  tags?: string[] | string;
  min_read?: number;
}

const DEFAULT_BASE_URL = 'https://gerd-hub.pages.dev';

// User-Agent pattern for search engine crawlers and social media rich preview bots
const BOT_UA_REGEX =
  /(googlebot|bingbot|yandex|baiduspider|duckduckbot|slurp|facebookexternalhit|twitterbot|telegrambot|linkedinbot|whatsapp|applebot|petalbot)/i;

// Built-in fallback articles for offline resilience and instant indexing
const FALLBACK_ARTICLES: Record<string, NewsRecord> = {
  'news-edge-runtime': {
    id: 'news-edge-runtime',
    slug: 'news-edge-runtime',
    title: 'Zero-Latency Mobile Edge Sync: Architecture Notes for 2026',
    author: 'Gerd Hub Engineering Team',
    category: 'Engineering',
    created_at: '2026-11-20T08:00:00Z',
    min_read: 6,
    tags: ['Edge Sync', 'Android', 'Offline First', 'PWA', 'AI Tools'],
    thumbnail_url: '/assets/news-edge.svg',
    excerpt:
      'How local-first delta queues, compact binary manifests, and background service workers cut cold-start latency below 40ms on mid-tier Android hardware.',
    content: `Modern mobile publishing platforms face an unforgiving constraint: users expect instant content availability whether they are on fiber Wi-Fi or riding through an underground transit tunnel.

In this engineering breakdown, we examine how Gerd Hub pairs local snapshot caching with background delta validation. Instead of blocking the initial render behind sequential network round-trips, the shell hydrates from structured local storage in under 15 milliseconds while verifying remote integrity asynchronously.

### Three-Tier Cache Architecture
Key practices highlighted in our field benchmarks include:
- Keeping media payloads lean with vector thumbnails for zero cumulative layout shift (CLS).
- Separating read-only canvas document streams from mutable application state.
- Queuing background telemetry and rating updates in IndexedDB for opportunistic dispatch when connectivity resumes.

### Automated Workflow Integration
Download our free autonomous n8n workflow template to automate offline validation queues:
https://gerd-hub.pages.dev/download/rag-pdf-agent-template

You can also optimize your AI workflow prompts using our interactive tool: https://gerd-hub.pages.dev/tools/ai-prompt-generator or master study retention with https://gerd-hub.pages.dev/tools/text-summarizer.`,
  },
  'news-webview-bridge': {
    id: 'news-webview-bridge',
    slug: 'news-webview-bridge',
    title: 'Hardening Android WebView Bridges for Hybrid Content Hubs',
    author: 'Mobile Security Architecture Group',
    category: 'Android Security',
    created_at: '2026-11-18T10:30:00Z',
    min_read: 8,
    tags: ['Android', 'WebView', 'Security', 'APK Verification'],
    thumbnail_url: '/assets/news-architecture.svg',
    excerpt:
      'Best practices for isolating @JavascriptInterface callbacks, enforcing origin allowlists, and handling APK downloads safely.',
    content: `Hybrid native shells remain one of the most efficient ways to ship a unified web and mobile experience. However, careless bridge design introduces surface area for untrusted scripts or broken download intents.

By routing asset bundles through WebViewAssetLoader and restricting native bridge methods to explicit context identifiers, teams gain native hardware performance without sacrificing browser security boundaries.

### Core Security Tenets
1. Enforce strict origin allowlists on all postMessage and bridge dispatches.
2. Verify SHA-256 cryptographic hashes for every binary APK package prior to user confirmation.
3. Isolate third-party analytics and ad iframes into sandboxed sub-contexts.`,
  },
};

function slugify(text: string, fallback = 'item'): string {
  const ascii = String(text ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-')
    .slice(0, 76)
    .replace(/-+$/g, '');

  if (ascii.length >= 2) return ascii;
  const fb = String(fallback ?? 'item')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return fb || 'item';
}

function escapeHtml(str: string): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isBotRequest(request: Request): boolean {
  const url = new URL(request.url);
  // Support explicit SSR preview for testing: /post/<slug>?ssr=1 or ?bot=1
  if (
    url.searchParams.has('bot') ||
    url.searchParams.get('ssr') === '1' ||
    url.searchParams.has('_escaped_fragment_')
  ) {
    return true;
  }
  const ua = request.headers.get('user-agent') || '';
  return BOT_UA_REGEX.test(ua);
}

function extractSlugParam(context: {
  request: Request;
  params: { slug?: string | string[] };
}): string {
  if (context.params && context.params.slug) {
    if (Array.isArray(context.params.slug)) {
      return context.params.slug.join('/').trim();
    }
    return String(context.params.slug).trim();
  }
  const pathname = new URL(context.request.url).pathname;
  return pathname.replace(/^\/post\/?/, '').replace(/\/+$/, '').trim();
}

async function fetchArticle(
  slugOrId: string,
  supabaseUrl: string,
  supabaseKey: string
): Promise<NewsRecord | null> {
  // Check in-memory fallback articles first
  if (FALLBACK_ARTICLES[slugOrId]) {
    return FALLBACK_ARTICLES[slugOrId];
  }
  for (const item of Object.values(FALLBACK_ARTICLES)) {
    if (item.slug === slugOrId || slugify(item.title) === slugOrId) {
      return item;
    }
  }

  // If Supabase credentials are not available, return null
  if (!supabaseUrl || !supabaseKey || !/^https?:\/\//.test(supabaseUrl)) {
    return null;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);

  try {
    const headers = {
      apikey: supabaseKey,
      Authorization: `Bearer ${supabaseKey}`,
      Accept: 'application/json',
    };

    const encoded = encodeURIComponent(slugOrId);

    // 1. Query by exact slug match
    const slugUrl = `${supabaseUrl}/rest/v1/news?slug=eq.${encoded}&select=*&limit=1`;
    const resSlug = await fetch(slugUrl, { headers, signal: controller.signal }).catch(() => null);
    if (resSlug && resSlug.ok) {
      const data = (await resSlug.json()) as NewsRecord[];
      if (Array.isArray(data) && data.length > 0 && data[0]) {
        return data[0];
      }
    }

    // 2. Query by exact id match
    const idUrl = `${supabaseUrl}/rest/v1/news?id=eq.${encoded}&select=*&limit=1`;
    const resId = await fetch(idUrl, { headers, signal: controller.signal }).catch(() => null);
    if (resId && resId.ok) {
      const data = (await resId.json()) as NewsRecord[];
      if (Array.isArray(data) && data.length > 0 && data[0]) {
        return data[0];
      }
    }

    // 3. Fallback: Query recent published articles and match by slugified title
    const recentUrl = `${supabaseUrl}/rest/v1/news?select=*&order=created_at.desc&limit=25`;
    const resRecent = await fetch(recentUrl, { headers, signal: controller.signal }).catch(() => null);
    if (resRecent && resRecent.ok) {
      const items = (await resRecent.json()) as NewsRecord[];
      if (Array.isArray(items)) {
        for (const item of items) {
          if (item && (item.slug === slugOrId || slugify(item.title) === slugOrId || item.id === slugOrId)) {
            return item;
          }
        }
      }
    }
  } catch (err) {
    console.warn('Failed to fetch article from Supabase in Cloudflare Pages edge function:', err);
  } finally {
    clearTimeout(timer);
  }

  return null;
}

function renderContentToSemanticHtml(rawContent: string): string {
  if (!rawContent) return '';

  const paragraphs = rawContent.split(/\n\s*\n/);
  const renderedBlocks: string[] = [];

  for (const block of paragraphs) {
    const trimmed = block.trim();
    if (!trimmed) continue;

    // Headings
    if (trimmed.startsWith('### ')) {
      renderedBlocks.push(`<h3>${escapeHtml(trimmed.slice(4))}</h3>`);
      continue;
    }
    if (trimmed.startsWith('## ')) {
      renderedBlocks.push(`<h2>${escapeHtml(trimmed.slice(3))}</h2>`);
      continue;
    }
    if (trimmed.startsWith('# ')) {
      renderedBlocks.push(`<h2>${escapeHtml(trimmed.slice(2))}</h2>`);
      continue;
    }

    // Blockquotes
    if (trimmed.startsWith('> ')) {
      renderedBlocks.push(`<blockquote><p>${escapeHtml(trimmed.slice(2))}</p></blockquote>`);
      continue;
    }

    // Unordered list items
    const lines = trimmed.split('\n');
    const isList = lines.every((l) => /^\s*[-*•]\s+/.test(l));
    if (isList) {
      const listItems = lines
        .map((l) => `<li>${escapeHtml(l.replace(/^\s*[-*•]\s+/, ''))}</li>`)
        .join('');
      renderedBlocks.push(`<ul>${listItems}</ul>`);
      continue;
    }

    // Standard paragraph with link formatting
    let pText = escapeHtml(trimmed);

    // Format markdown links: [text](url)
    pText = pText.replace(
      /\[([^\]]+)\]\(((?:https?:\/\/|\/)[^\s)]+)\)/g,
      '<a href="$2" rel="noopener">$1</a>'
    );

    // Format bare URLs
    pText = pText.replace(
      /(^|[\s(])(https?:\/\/[^\s<>"'()[\]]+)/g,
      '$1<a href="$2" rel="noopener">$2</a>'
    );

    // Format internal relative paths
    pText = pText.replace(
      /(^|[\s(])(\/(?:download|tools|app|book|pdf|post)\/[^\s<>"'()[\]]+)/g,
      '$1<a href="$2">$2</a>'
    );

    renderedBlocks.push(`<p>${pText}</p>`);
  }

  return renderedBlocks.join('\n');
}

export async function onRequest(context: {
  request: Request;
  env: CloudflarePagesEnv;
  params: { slug?: string | string[] };
  next: () => Promise<Response>;
}): Promise<Response> {
  const request = context.request;

  // 1. For normal human visitors, pass straight through to the React SPA
  if (!isBotRequest(request)) {
    return context.next();
  }

  // 2. Extract slug or ID parameter from URL
  const slugParam = extractSlugParam(context);
  if (!slugParam) {
    return context.next();
  }

  const url = new URL(request.url);
  const host = url.hostname;
  const proto = url.protocol || 'https:';
  const baseUrl =
    host && host !== 'localhost' && host !== '127.0.0.1'
      ? `${proto}//${host}`
      : DEFAULT_BASE_URL;

  const env = context.env || {};
  const supabaseUrl = (
    env.VITE_SUPABASE_URL ||
    env.SUPABASE_URL ||
    (typeof process !== 'undefined' ? process.env?.VITE_SUPABASE_URL : '') ||
    ''
  ).trim().replace(/\/+$/, '');

  const supabaseKey = (
    env.VITE_SUPABASE_ANON_KEY ||
    env.SUPABASE_ANON_KEY ||
    (typeof process !== 'undefined' ? process.env?.VITE_SUPABASE_ANON_KEY : '') ||
    ''
  ).trim();

  // 3. Query article from Supabase or fallback demo items
  const article = await fetchArticle(slugParam, supabaseUrl, supabaseKey);
  if (!article || !article.title) {
    // If not found or error, let the client SPA handle 404/redirection gracefully
    return context.next();
  }

  // 4. Construct rich SEO metadata, Open Graph, Twitter Cards, and Schema.org
  const articleSlug = article.slug ? slugify(article.slug) : slugify(article.title, article.id);
  const canonicalUrl = `${baseUrl}/post/${articleSlug}`;
  const pageTitle = `${article.title} - Gerd Hub`;
  const metaDesc =
    article.excerpt ||
    (article.content ? article.content.slice(0, 160).replace(/\s+/g, ' ').trim() : '') ||
    'Read free educational technology guides, Android architecture insights, and AI automation tutorials on Gerd Hub.';

  const rawImage = article.image_url || article.thumbnail_url || '/pwa-512x512.png';
  const imageUrl = rawImage.startsWith('http') ? rawImage : `${baseUrl}${rawImage.startsWith('/') ? '' : '/'}${rawImage}`;

  const publishedIso = article.created_at || new Date().toISOString();
  const authorName = article.author || 'Gerd Hub Editorial Team';
  const categoryName = article.category || 'Education & Technology';

  let tagList: string[] = [];
  if (Array.isArray(article.tags)) {
    tagList = article.tags.map(String);
  } else if (typeof article.tags === 'string' && article.tags.trim()) {
    tagList = article.tags.split(',').map((t) => t.trim()).filter(Boolean);
  }
  const keywordsStr = tagList.length > 0 ? tagList.join(', ') : 'Android, Tech Guides, Education, AI Tools, Gerd Hub';

  // Check if article references a download template
  const hasDownloadLink =
    Boolean(article.content && article.content.includes('/download/')) ||
    Boolean(article.excerpt && article.excerpt.includes('/download/'));

  let howToSchema: Record<string, unknown> | null = null;
  let softwareSourceCodeSchema: Record<string, unknown> | null = null;

  if (hasDownloadLink) {
    const match = article.content?.match(/\/download\/([a-zA-Z0-9_-]+)/);
    const templateSlug = match ? match[1] : 'rag-pdf-agent-template';
    const downloadPageUrl = `${baseUrl}/download/${templateSlug}`;

    howToSchema = {
      '@type': 'HowTo',
      name: `How to Deploy ${article.title} Workflow`,
      description: `Step-by-step instructions for downloading, importing, and activating the ${article.title} template.`,
      step: [
        {
          '@type': 'HowToStep',
          name: 'Download JSON Template',
          text: `Download the verified automation workflow file from ${downloadPageUrl}.`,
          url: downloadPageUrl,
        },
        {
          '@type': 'HowToStep',
          name: 'Import Workflow File',
          text: 'Open your automation environment (n8n, LangChain, or AI agent runner) and choose "Import from File / JSON".',
        },
        {
          '@type': 'HowToStep',
          name: 'Configure Credentials and Deploy',
          text: 'Fill in your required API keys (LLM provider and vector storage credentials) and enable the production trigger.',
        },
      ],
    };

    softwareSourceCodeSchema = {
      '@type': 'SoftwareSourceCode',
      name: `${article.title} Template Code`,
      programmingLanguage: 'JSON',
      codeSampleType: 'full',
      targetProduct: {
        '@type': 'SoftwareApplication',
        name: 'AI Agent & Workflow Automation',
        operatingSystem: 'Cross-platform',
        applicationCategory: 'DeveloperApplication',
      },
      codeRepository: downloadPageUrl,
    };
  }

  // Schema.org Article JSON-LD
  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: metaDesc,
    image: [imageUrl],
    datePublished: publishedIso,
    dateModified: publishedIso,
    author: [
      {
        '@type': 'Person',
        name: authorName,
      },
    ],
    publisher: {
      '@type': 'Organization',
      name: 'Gerd Hub',
      url: baseUrl,
      logo: {
        '@type': 'ImageObject',
        url: `${baseUrl}/pwa-512x512.png`,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl,
    },
    inLanguage: ['en', 'am', 'ar', 'om', 'ti'],
    articleSection: categoryName,
    keywords: keywordsStr,
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${baseUrl}/`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Education Blog',
        item: `${baseUrl}/blog`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: article.title,
        item: canonicalUrl,
      },
    ],
  };

  const schemasToEmbed: unknown[] = [articleJsonLd, breadcrumbJsonLd];
  if (howToSchema) schemasToEmbed.push(howToSchema);
  if (softwareSourceCodeSchema) schemasToEmbed.push(softwareSourceCodeSchema);

  const jsonLdContent = JSON.stringify(schemasToEmbed).replace(/</g, '\\u003c');
  const renderedBodyHtml = renderContentToSemanticHtml(article.content || article.excerpt || '');

  // 5. Build clean, semantic, pre-rendered HTML response for crawlers
  const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(pageTitle)}</title>
  <meta name="description" content="${escapeHtml(metaDesc)}" />
  <meta name="keywords" content="${escapeHtml(keywordsStr)}" />
  <meta name="author" content="${escapeHtml(authorName)}" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />

  <!-- Open Graph / Facebook -->
  <meta property="og:site_name" content="Gerd Hub" />
  <meta property="og:type" content="article" />
  <meta property="og:title" content="${escapeHtml(article.title)}" />
  <meta property="og:description" content="${escapeHtml(metaDesc)}" />
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
  <meta property="og:image" content="${escapeHtml(imageUrl)}" />
  <meta property="article:published_time" content="${escapeHtml(publishedIso)}" />
  <meta property="article:section" content="${escapeHtml(categoryName)}" />

  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(article.title)}" />
  <meta name="twitter:description" content="${escapeHtml(metaDesc)}" />
  <meta name="twitter:image" content="${escapeHtml(imageUrl)}" />

  <!-- Schema.org Structured Data -->
  <script type="application/ld+json">${jsonLdContent}</script>

  <style>
    :root {
      color-scheme: dark;
    }
    body {
      margin: 0;
      padding: 0;
      background-color: #0b0f19;
      color: #f1f5f9;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, "Helvetica Neue", sans-serif;
      line-height: 1.75;
      font-size: 16px;
    }
    .wrapper {
      max-width: 820px;
      margin: 0 auto;
      padding: 32px 20px 80px;
    }
    header.site-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      padding-bottom: 20px;
      margin-bottom: 36px;
    }
    .site-brand {
      font-size: 20px;
      font-weight: 800;
      color: #10b981;
      text-decoration: none;
      letter-spacing: -0.02em;
    }
    .breadcrumbs {
      font-size: 13px;
      color: #94a3b8;
    }
    .breadcrumbs a {
      color: #cbd5e1;
      text-decoration: none;
    }
    .badge {
      display: inline-block;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      padding: 4px 10px;
      border-radius: 9999px;
      background-color: rgba(16, 185, 129, 0.15);
      color: #34d399;
      border: 1px solid rgba(16, 185, 129, 0.3);
      margin-bottom: 16px;
    }
    h1.article-title {
      font-size: 32px;
      line-height: 1.25;
      font-weight: 800;
      margin: 0 0 16px 0;
      color: #ffffff;
      letter-spacing: -0.02em;
    }
    .article-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      font-size: 13px;
      color: #94a3b8;
      margin-bottom: 28px;
    }
    .hero-figure {
      margin: 0 0 36px 0;
      border-radius: 16px;
      overflow: hidden;
      border: 1px solid rgba(255, 255, 255, 0.08);
      background-color: #121826;
    }
    .hero-figure img {
      width: 100%;
      height: auto;
      max-height: 460px;
      object-fit: cover;
      display: block;
    }
    .article-body {
      font-size: 17px;
      color: #cbd5e1;
    }
    .article-body p {
      margin: 0 0 20px 0;
    }
    .article-body h2 {
      font-size: 24px;
      color: #ffffff;
      margin: 36px 0 16px 0;
    }
    .article-body h3 {
      font-size: 20px;
      color: #ffffff;
      margin: 28px 0 12px 0;
    }
    .article-body ul {
      margin: 0 0 24px 0;
      padding-left: 24px;
    }
    .article-body li {
      margin-bottom: 8px;
    }
    .article-body a {
      color: #38bdf8;
      text-decoration: underline;
      text-underline-offset: 4px;
    }
    .article-body blockquote {
      margin: 24px 0;
      padding: 16px 20px;
      border-left: 4px solid #10b981;
      background-color: rgba(16, 185, 129, 0.06);
      border-radius: 0 12px 12px 0;
      font-style: italic;
      color: #e2e8f0;
    }
    .tags-container {
      margin-top: 36px;
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .tag {
      font-size: 12px;
      padding: 4px 10px;
      background-color: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 8px;
      color: #94a3b8;
    }
    .cta-banner {
      margin-top: 48px;
      padding: 24px;
      border-radius: 16px;
      background: linear-gradient(135deg, rgba(16, 185, 129, 0.12), rgba(6, 182, 212, 0.12));
      border: 1px solid rgba(16, 185, 129, 0.25);
      text-align: center;
    }
    .cta-btn {
      display: inline-block;
      margin-top: 14px;
      padding: 12px 24px;
      font-size: 14px;
      font-weight: 700;
      color: #ffffff;
      background-color: #059669;
      border-radius: 12px;
      text-decoration: none;
      transition: background-color 0.2s;
    }
    .cta-btn:hover {
      background-color: #10b981;
    }
    footer.site-footer {
      margin-top: 60px;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      padding-top: 24px;
      font-size: 13px;
      color: #64748b;
      text-align: center;
    }
  </style>
</head>
<body>
  <div class="wrapper">
    <header class="site-header">
      <a href="${escapeHtml(baseUrl)}" class="site-brand">Gerd Hub</a>
      <nav class="breadcrumbs" aria-label="Breadcrumb">
        <a href="${escapeHtml(baseUrl)}/">Home</a> &rsaquo;
        <a href="${escapeHtml(baseUrl)}/blog">Blog</a> &rsaquo;
        <span>${escapeHtml(categoryName)}</span>
      </nav>
    </header>

    <main>
      <article>
        <header>
          <span class="badge">${escapeHtml(categoryName)}</span>
          <h1 class="article-title">${escapeHtml(article.title)}</h1>
          <div class="article-meta">
            <span>By <strong>${escapeHtml(authorName)}</strong></span>
            <span>&bull;</span>
            <time datetime="${escapeHtml(publishedIso)}">${new Date(publishedIso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</time>
            ${article.min_read ? `<span>&bull;</span><span>${article.min_read} min read</span>` : ''}
          </div>
        </header>

        ${
          imageUrl
            ? `<figure class="hero-figure">
                <img src="${escapeHtml(imageUrl)}" alt="${escapeHtml(article.title)}" width="800" height="450" />
              </figure>`
            : ''
        }

        <div class="article-body">
          ${renderedBodyHtml}
        </div>

        ${
          tagList.length > 0
            ? `<div class="tags-container">
                ${tagList.map((t) => `<span class="tag">#${escapeHtml(t)}</span>`).join('')}
              </div>`
            : ''
        }

        <div class="cta-banner">
          <h3 style="margin: 0 0 8px 0; color: #ffffff; font-size: 18px;">Read Full Interactive Experience on Gerd Hub</h3>
          <p style="margin: 0; color: #cbd5e1; font-size: 14px;">Access verified Android APK downloads, client-side AI background remover tools, and educational PDF books.</p>
          <a href="${escapeHtml(canonicalUrl)}" class="cta-btn">Open in Gerd Hub App &rarr;</a>
        </div>
      </article>
    </main>

    <footer class="site-footer">
      <p>&copy; ${new Date().getFullYear()} Gerd Hub. All rights reserved. Verified APKs, Free PDF Library & AI Tools.</p>
    </footer>
  </div>
</body>
</html>`;

  return new Response(fullHtml, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
      'X-Robots-Tag': 'index, follow, max-image-preview:large, max-snippet:-1',
      'Vary': 'User-Agent',
    },
  });
}
