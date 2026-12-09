import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  LayoutGrid,
  Loader2,
  Newspaper,
  Pause,
  Play,
  Share2,
  Sparkles,
  Square,
  Volume2,
  Wrench,
  QrCode,
} from 'lucide-react';
import { QrCodeShareModal } from './QrCodeShareModal';
import { I18N } from '../i18n';
import {
  collectArticleImageUrls,
  getOfflineArticle,
  getOfflineImageObjectUrls,
  removeOfflineArticle,
  saveArticleForOffline,
} from '../services/offlineArticles';
import { recordReferralConversion } from '../services/supabaseClient';
import { AppLanguage, BookItem, AppItem, NewsItem, NewsMediaSlide } from '../types';
import { formatPublishedDate, parseYouTubeEmbedUrl } from '../utils/formatters';
import { getLocalizedNews, pickLangText } from '../utils/localize';
import { sanitizeUrl } from '../utils/sanitize';
import { findRelatedResources, generateNewsFaqs, getNewsTags, getPostPath } from '../utils/seo';
import { MediaThumbnail } from './MediaThumbnail';
import {
  FaqAccordionSection,
  RelatedResourcesSection,
  SeoTagChips,
  SocialShareBar,
  StarRatingWidget,
} from './RetentionBlocks';
import { CommunityCommentsSection } from './CommunityCommentsSection';

interface NewsDetailModalProps {
  article: NewsItem;
  allNews?: NewsItem[];
  allApps?: AppItem[];
  allBooks?: BookItem[];
  onClose: () => void;
  onOpenNews?: (item: NewsItem) => void;
  onOpenApp?: (item: AppItem) => void;
  onOpenBook?: (item: BookItem) => void;
  onNavigate?: (path: string) => void;
  onSelectTag?: (tag: string) => void;
  onRatingUpdated?: () => void;
  onToast: (message: string, variant?: 'info' | 'success' | 'warning' | 'error') => void;
  onOfflineStatusChange?: (articleId: string, saved: boolean) => void;
  onReadingProgress?: (article: NewsItem, pct: number) => void;
  isBookmarked?: boolean;
  onToggleBookmark?: (article: NewsItem) => void;
  lang?: AppLanguage;
  allowComments?: boolean;
}

type LinkType = 'download' | 'tools' | 'app' | 'book' | 'post' | 'general_internal' | 'external';

interface ParsedLinkInfo {
  isInternal: boolean;
  internalPath: string;
  url: string;
  label?: string;
  type: LinkType;
}

function cleanTrailingPunctuation(rawUrl: string): { url: string; trailing: string } {
  let url = rawUrl;
  let trailing = '';
  while (url.length > 0 && /[.,;:!?)\]}>]$/.test(url)) {
    if (url.endsWith(')')) {
      const openCount = (url.match(/\(/g) || []).length;
      const closeCount = (url.match(/\)/g) || []).length;
      if (closeCount <= openCount) break;
    }
    trailing = url.slice(-1) + trailing;
    url = url.slice(0, -1);
  }
  return { url, trailing };
}

function analyzeLink(rawUrl: string, markdownLabel?: string): ParsedLinkInfo {
  const url = rawUrl.trim();
  let pathname = '';
  let search = '';
  let hash = '';
  let isInternal = false;

  if (url.startsWith('/')) {
    isInternal = true;
    try {
      const dummy = new URL(url, 'https://gerd-hub.local');
      pathname = dummy.pathname;
      search = dummy.search;
      hash = dummy.hash;
    } catch {
      pathname = url;
    }
  } else if (url.startsWith('http://') || url.startsWith('https://')) {
    try {
      const parsed = new URL(url);
      const isKnownHost =
        typeof window !== 'undefined' ? parsed.host === window.location.host : false;
      const isGerdDomain =
        parsed.hostname.includes('gerd-hub') ||
        parsed.hostname.includes('gerdhub') ||
        parsed.hostname === 'localhost' ||
        parsed.hostname === '127.0.0.1';

      const hasInternalRoutePrefix =
        parsed.pathname.startsWith('/download/') ||
        parsed.pathname.startsWith('/tools') ||
        parsed.pathname.startsWith('/app/') ||
        parsed.pathname.startsWith('/book/') ||
        parsed.pathname.startsWith('/pdf/') ||
        parsed.pathname.startsWith('/post/') ||
        parsed.pathname.startsWith('/category/') ||
        parsed.pathname.startsWith('/tag/');

      if (isKnownHost || isGerdDomain || hasInternalRoutePrefix) {
        isInternal = true;
        pathname = parsed.pathname;
        search = parsed.search;
        hash = parsed.hash;
      }
    } catch {
      // invalid URL
    }
  }

  if (isInternal) {
    const internalPath = pathname + search + hash;
    let type: LinkType = 'general_internal';
    if (pathname.startsWith('/download/')) type = 'download';
    else if (pathname === '/tools' || pathname.startsWith('/tools/')) type = 'tools';
    else if (pathname.startsWith('/app/')) type = 'app';
    else if (pathname.startsWith('/book/') || pathname.startsWith('/pdf/')) type = 'book';
    else if (pathname.startsWith('/post/')) type = 'post';

    return {
      isInternal: true,
      internalPath,
      url,
      label: markdownLabel,
      type,
    };
  }

  return {
    isInternal: false,
    internalPath: '',
    url,
    label: markdownLabel,
    type: 'external',
  };
}

function cleanDisplayUrl(url: string): string {
  try {
    const parsed = new URL(url);
    const domain = parsed.hostname.replace(/^www\./, '');
    const path = parsed.pathname === '/' ? '' : parsed.pathname;
    const full = domain + path;
    return full.length > 40 ? `${full.slice(0, 37)}…` : full;
  } catch {
    return url.length > 40 ? `${url.slice(0, 37)}…` : url;
  }
}

function getLinkTitle(type: LinkType): string {
  switch (type) {
    case 'download':
      return 'Free AI Workflow Template';
    case 'tools':
      return 'Interactive Free Tool';
    case 'app':
      return 'Verified Android APK & App';
    case 'book':
      return 'Free Educational PDF Book';
    case 'post':
      return 'Related Education & Mobile Guide';
    default:
      return 'Gerd Hub Resource';
  }
}

function getLinkBadge(type: LinkType): string {
  switch (type) {
    case 'download':
      return 'Free JSON';
    case 'tools':
      return 'Instant Tool';
    case 'app':
      return 'Verified';
    case 'book':
      return 'Free PDF';
    case 'post':
      return 'Guide';
    default:
      return 'Official';
  }
}

function getLinkActionLabel(type: LinkType): string {
  switch (type) {
    case 'download':
      return 'Open / Download Now →';
    case 'tools':
      return 'Launch Free Tool →';
    case 'app':
      return 'View App & APK →';
    case 'book':
      return 'Read Book →';
    case 'post':
      return 'Read Guide →';
    default:
      return 'Open Resource →';
  }
}

function getLinkIcon(type: LinkType, className = 'w-5 h-5') {
  switch (type) {
    case 'download':
      return <Download className={className} />;
    case 'tools':
      return <Wrench className={className} />;
    case 'app':
      return <LayoutGrid className={className} />;
    case 'book':
      return <BookOpen className={className} />;
    case 'post':
      return <Newspaper className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}

function getStandaloneLinkInfo(line: string): ParsedLinkInfo | null {
  const stripped = line
    .replace(
      /^(?:download(?:\s+link|\s+here|\s+now|\s+file)?|get(?:\s+it\s+here)?|template(?:\s+link)?|link|url|source|resource|free\s+tool)\s*[:：-]\s*/i,
      ''
    )
    .trim();

  // 1. Markdown link: [Label](url)
  const mdMatch = stripped.match(/^\[([^\]]+)\]\(((?:https?:\/\/|\/)[^\s)]+)\)$/);
  if (mdMatch) {
    return analyzeLink(mdMatch[2], mdMatch[1]);
  }

  // 2. Bare URL or internal path:
  const bareMatch = stripped.match(
    /^(https?:\/\/[^\s<>"'()[\]]+|\/(?:download|tools|app|book|pdf|post|category|tag)\/[^\s<>"'()[\]]*|\/tools)$/i
  );
  if (bareMatch) {
    const { url } = cleanTrailingPunctuation(bareMatch[1]);
    return analyzeLink(url);
  }

  return null;
}

function cleanTextForSpeech(rawText: string): string {
  if (!rawText) return '';
  return rawText
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/https?:\/\/[^\s]+/g, 'link')
    .replace(/\/(?:download|tools|app|book|post)\/[^\s]+/g, 'link');
}

function renderInlineLink(
  info: ParsedLinkInfo,
  onNavigateInternal: (e: React.MouseEvent, path: string) => void,
  key: string
): React.ReactNode {
  if (info.isInternal) {
    const ctaText = info.label || getLinkActionLabel(info.type);
    const icon = getLinkIcon(info.type, 'w-3.5 h-3.5 shrink-0');

    return (
      <a
        key={key}
        href={info.internalPath}
        onClick={(e) => onNavigateInternal(e, info.internalPath)}
        title={info.internalPath}
        className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 my-0.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-emerald-600/25 transition-all duration-150 mx-1 align-baseline hover:scale-[1.02] active:scale-95 cursor-pointer no-underline group"
      >
        {icon}
        <span>{ctaText}</span>
        <ArrowRight className="w-3.5 h-3.5 shrink-0 group-hover:translate-x-0.5 transition-transform" />
      </a>
    );
  }

  const displayUrl = cleanDisplayUrl(info.url);
  return (
    <a
      key={key}
      href={info.url}
      target="_blank"
      rel="noopener noreferrer"
      className="text-cyan-600 dark:text-cyan-400 font-semibold underline underline-offset-4 decoration-cyan-500/60 hover:text-cyan-500 dark:hover:text-cyan-300 hover:decoration-cyan-400 transition-colors inline-flex items-center gap-1 break-all cursor-pointer mx-0.5"
    >
      <span>{info.label || displayUrl}</span>
      <ExternalLink className="w-3 h-3 shrink-0 opacity-80" />
    </a>
  );
}

function linkifyText(
  text: string,
  onNavigateInternal: (e: React.MouseEvent, path: string) => void
): React.ReactNode[] {
  const elements: React.ReactNode[] = [];
  const TOKEN_REGEX =
    /\[([^\]]+)\]\(((?:https?:\/\/|\/)[^\s)]+)\)|((?:https?:\/\/|\/(?:download|tools|app|book|pdf|post|category|tag)\/|\/tools(?=[\s.,!?;:]|$))[^\s<>"'()[\]]*)/gi;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = TOKEN_REGEX.exec(text)) !== null) {
    const matchIndex = match.index;

    if (matchIndex > lastIndex) {
      elements.push(text.slice(lastIndex, matchIndex));
    }

    if (match[1] && match[2]) {
      const label = match[1];
      const rawUrl = match[2];
      const linkInfo = analyzeLink(rawUrl, label);
      elements.push(renderInlineLink(linkInfo, onNavigateInternal, `link-${keyIdx++}`));
    } else if (match[3]) {
      const { url, trailing } = cleanTrailingPunctuation(match[3]);
      const linkInfo = analyzeLink(url);
      elements.push(renderInlineLink(linkInfo, onNavigateInternal, `link-${keyIdx++}`));
      if (trailing) {
        elements.push(trailing);
      }
    }

    lastIndex = TOKEN_REGEX.lastIndex;
  }

  if (lastIndex < text.length) {
    elements.push(text.slice(lastIndex));
  }

  return elements.length > 0 ? elements : [text];
}

type SpeechPlaybackState = 'idle' | 'speaking' | 'paused';

function splitTextForSpeech(rawText: string): string[] {
  const normalized = rawText.replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];

  const sentences = normalized
    .split(/(?<=[.!?።])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let buffer = '';

  for (const sentence of sentences) {
    if (!buffer) {
      buffer = sentence;
    } else if (buffer.length + sentence.length + 1 <= 220) {
      buffer = `${buffer} ${sentence}`;
    } else {
      chunks.push(buffer);
      buffer = sentence;
    }
  }
  if (buffer) {
    chunks.push(buffer);
  }
  return chunks;
}

export const NewsDetailModal: React.FC<NewsDetailModalProps> = ({
  article,
  allNews = [],
  allApps = [],
  allBooks = [],
  onClose,
  onOpenNews,
  onOpenApp,
  onOpenBook,
  onNavigate,
  onSelectTag,
  onRatingUpdated,
  onToast,
  onOfflineStatusChange,
  onReadingProgress,
  isBookmarked = false,
  onToggleBookmark,
  lang = 'en',
  allowComments = true,
}) => {
  const t = I18N[lang];
  const isRtl = lang === 'ar';
  const [cachedArticle, setCachedArticle] = useState<NewsItem | null>(null);
  const effectiveArticle = cachedArticle || article;
  const locArticle = getLocalizedNews(effectiveArticle, lang);

  const slides: NewsMediaSlide[] =
    effectiveArticle.media_gallery && effectiveArticle.media_gallery.length > 0
      ? effectiveArticle.media_gallery
      : [
          {
            type: 'image',
            url: effectiveArticle.thumbnail_url,
            caption: locArticle.title,
          },
        ];

  const [activeIndex, setActiveIndex] = useState(0);
  const [isSavedOffline, setIsSavedOffline] = useState(false);
  const [isSavingOffline, setIsSavingOffline] = useState(false);
  const [offlineImages, setOfflineImages] = useState<Record<string, string>>({});
  const [speechState, setSpeechState] = useState<SpeechPlaybackState>('idle');
  const [speechProgress, setSpeechProgress] = useState({ current: 0, total: 0 });
  const [readingProgress, setReadingProgress] = useState(0);
  const [videoError, setVideoError] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);

  const touchStartX = useRef<number | null>(null);
  const revokeRef = useRef<(() => void) | null>(null);
  const speechSessionRef = useRef(0);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const updateReadingProgress = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 0) {
      setReadingProgress(0);
      return;
    }
    const pct = Math.min(100, Math.max(0, (el.scrollTop / maxScroll) * 100));
    setReadingProgress((prev) => (Math.abs(prev - pct) >= 0.2 ? pct : prev));
    if (pct >= 15) {
      onReadingProgress?.(effectiveArticle, pct);
    }
  }, [effectiveArticle, onReadingProgress]);

  const stopSpeech = useCallback(() => {
    speechSessionRef.current += 1;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore speech cancellation errors
      }
    }
    setSpeechState('idle');
    setSpeechProgress({ current: 0, total: 0 });
  }, []);

  useEffect(() => {
    let cancelled = false;
    setActiveIndex(0);
    setCachedArticle(null);
    setIsSavedOffline(false);
    setOfflineImages({});
    setReadingProgress(0);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
    revokeRef.current?.();
    revokeRef.current = null;
    stopSpeech();

    (async () => {
      const record = await getOfflineArticle(article.id);
      if (cancelled) return;
      if (record) {
        setIsSavedOffline(true);
        setCachedArticle(record.article);
        const urls = collectArticleImageUrls(record.article);
        const { objectUrls, revokeAll } = await getOfflineImageObjectUrls(urls);
        if (cancelled) {
          revokeAll();
          return;
        }
        revokeRef.current = revokeAll;
        setOfflineImages(objectUrls);
      }
    })();

    return () => {
      cancelled = true;
      revokeRef.current?.();
      revokeRef.current = null;
      stopSpeech();
    };
  }, [article.id, stopSpeech]);

  useEffect(() => {
    updateReadingProgress();
    window.addEventListener('resize', updateReadingProgress);
    return () => window.removeEventListener('resize', updateReadingProgress);
  }, [updateReadingProgress, effectiveArticle.id, speechState]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopSpeech();
        onClose();
      }
      if (e.key === 'ArrowRight') setActiveIndex((i) => (i + 1) % slides.length);
      if (e.key === 'ArrowLeft') setActiveIndex((i) => (i - 1 + slides.length) % slides.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, slides.length, stopSpeech]);

  const speakChunk = useCallback(
    (index: number, chunks: string[], sessionId: number) => {
      if (sessionId !== speechSessionRef.current) return;
      if (index >= chunks.length) {
        setSpeechState('idle');
        setSpeechProgress({ current: 0, total: 0 });
        return;
      }

      const chunk = chunks[index];
      const utterance = new SpeechSynthesisUtterance(chunk);
      const hasEthiopic = /[\u1200-\u137F]/.test(chunk);
      const hasArabic = /[\u0600-\u06FF]/.test(chunk);
      const targetLangPrefix = hasEthiopic ? 'am' : hasArabic ? 'ar' : 'en';
      utterance.lang = hasEthiopic ? 'am-ET' : hasArabic ? 'ar-SA' : 'en-US';
      utterance.rate = 1;
      utterance.pitch = 1;

      try {
        const voices = window.speechSynthesis.getVoices();
        const preferred = voices.find((v) =>
          v.lang.toLowerCase().startsWith(targetLangPrefix)
        );
        if (preferred) {
          utterance.voice = preferred;
        }
      } catch {
        // Use browser default voice
      }

      utterance.onstart = () => {
        if (sessionId !== speechSessionRef.current) return;
        setSpeechState('speaking');
        setSpeechProgress({ current: index + 1, total: chunks.length });
      };

      utterance.onend = () => {
        if (sessionId !== speechSessionRef.current) return;
        speakChunk(index + 1, chunks, sessionId);
      };

      utterance.onerror = (event) => {
        if (sessionId !== speechSessionRef.current) return;
        if (event.error === 'interrupted' || event.error === 'canceled') return;
        setSpeechState('idle');
        setSpeechProgress({ current: 0, total: 0 });
        onToast(t.speechErrorToast, 'warning');
      };

      window.speechSynthesis.speak(utterance);
    },
    [onToast, t.speechErrorToast]
  );

  const handleToggleListen = () => {
    if (
      typeof window === 'undefined' ||
      !('speechSynthesis' in window) ||
      typeof SpeechSynthesisUtterance === 'undefined'
    ) {
      onToast(t.speechUnsupportedToast, 'warning');
      return;
    }

    if (speechState === 'speaking') {
      try {
        window.speechSynthesis.pause();
        setSpeechState('paused');
      } catch {
        stopSpeech();
      }
      return;
    }

    if (speechState === 'paused') {
      try {
        window.speechSynthesis.resume();
        setSpeechState('speaking');
      } catch {
        stopSpeech();
      }
      return;
    }

    const fullText = [
      locArticle.title,
      locArticle.excerpt,
      cleanTextForSpeech(locArticle.content),
    ]
      .filter(Boolean)
      .join('. ');

    const chunks = splitTextForSpeech(fullText);
    if (chunks.length === 0) return;

    speechSessionRef.current += 1;
    const sessionId = speechSessionRef.current;

    try {
      window.speechSynthesis.cancel();
      setSpeechState('speaking');
      setSpeechProgress({ current: 1, total: chunks.length });
      speakChunk(0, chunks, sessionId);
    } catch {
      stopSpeech();
      onToast(t.speechErrorToast, 'warning');
    }
  };

  const currentSlide = slides[activeIndex] || slides[0];
  const safeSlideVideoUrl = sanitizeUrl(currentSlide?.url, { allowBlob: true });
  const ytUrl = currentSlide.type === 'video' ? parseYouTubeEmbedUrl(safeSlideVideoUrl) : null;
  const resolveImageSrc = (url?: string) => {
    if (!url) return '';
    return offlineImages[url] || sanitizeUrl(url, { allowDataImage: true, allowBlob: true });
  };

  useEffect(() => {
    setVideoError(false);
  }, [activeIndex, effectiveArticle.id]);

  const handleToggleOffline = async () => {
    if (isSavingOffline) return;

    if (isSavedOffline) {
      setIsSavingOffline(true);
      try {
        await removeOfflineArticle(article.id);
        revokeRef.current?.();
        revokeRef.current = null;
        setOfflineImages({});
        setCachedArticle(null);
        setIsSavedOffline(false);
        onOfflineStatusChange?.(article.id, false);
        onToast(t.removedOfflineToast, 'info');
      } catch {
        onToast(t.offlineSaveErrorToast, 'error');
      } finally {
        setIsSavingOffline(false);
      }
      return;
    }

    setIsSavingOffline(true);
    try {
      const record = await saveArticleForOffline(article);
      const { objectUrls, revokeAll } = await getOfflineImageObjectUrls(record.imageKeys);
      revokeRef.current?.();
      revokeRef.current = revokeAll;
      setOfflineImages(objectUrls);
      setCachedArticle(record.article);
      setIsSavedOffline(true);
      onOfflineStatusChange?.(article.id, true);
      onToast(
        record.skippedImageCount > 0 ? t.savedOfflinePartialToast : t.savedOfflineToast,
        record.skippedImageCount > 0 ? 'warning' : 'success'
      );
    } catch {
      onToast(t.offlineSaveErrorToast, 'error');
    } finally {
      setIsSavingOffline(false);
    }
  };

  const shareUrl = `${window.location.origin}${getPostPath(effectiveArticle)}`;
  const articleTags = getNewsTags(effectiveArticle);
  const relatedResources = findRelatedResources(
    'news',
    effectiveArticle.id,
    { news: allNews, apps: allApps, books: allBooks },
    4
  );

  const handleShare = async () => {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: locArticle.title,
          text: locArticle.excerpt,
          url: shareUrl,
        });
        recordReferralConversion('share');
        return;
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }
        // Fallback to clipboard when native share fails for non-abort reasons
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      recordReferralConversion('share');
      onToast(t.articleCopiedToast, 'success');
    } catch {
      onToast(`${t.shareReadyPrefix} ${locArticle.title}`, 'info');
    }
  };

  const handleInternalNavigate = useCallback(
    (e: React.MouseEvent, path: string) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
        return;
      }
      e.preventDefault();
      stopSpeech();

      if (path.startsWith('/app/') && onOpenApp && allApps.length > 0) {
        const slug = path.slice('/app/'.length).replace(/\/+$/, '');
        const match = allApps.find(
          (a) => a.id === slug || a.title.toLowerCase().replace(/\s+/g, '-') === slug
        );
        if (match) {
          onClose();
          onOpenApp(match);
          return;
        }
      }
      if (
        (path.startsWith('/book/') || path.startsWith('/pdf/')) &&
        onOpenBook &&
        allBooks.length > 0
      ) {
        const slug = (
          path.startsWith('/book/') ? path.slice('/book/'.length) : path.slice('/pdf/'.length)
        ).replace(/\/+$/, '');
        const match = allBooks.find(
          (b) => b.id === slug || b.title.toLowerCase().replace(/\s+/g, '-') === slug
        );
        if (match) {
          onClose();
          onOpenBook(match);
          return;
        }
      }
      if (path.startsWith('/post/') && onOpenNews && allNews.length > 0) {
        const slug = path.slice('/post/'.length).replace(/\/+$/, '');
        const match = allNews.find(
          (n) => n.id === slug || n.title.toLowerCase().replace(/\s+/g, '-') === slug
        );
        if (match) {
          onClose();
          onOpenNews(match);
          return;
        }
      }

      onClose();
      if (onNavigate) {
        onNavigate(path);
      } else if (typeof window !== 'undefined') {
        if (window.location.pathname !== path) {
          window.history.pushState(null, '', path);
        }
        window.dispatchEvent(new PopStateEvent('popstate'));
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [allApps, allBooks, allNews, onClose, onNavigate, onOpenApp, onOpenBook, onOpenNews, stopSpeech]
  );

  const renderFormattedArticleContent = (rawContent: string) => {
    if (!rawContent) return null;

    const paragraphs = rawContent.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

    return paragraphs.map((paragraph, pIdx) => {
      const lines = paragraph.split('\n');

      return (
        <div key={`p-${pIdx}`} className="space-y-2.5">
          {lines.map((line, lIdx) => {
            const trimmedLine = line.trim();
            if (!trimmedLine) return null;

            const standalone = getStandaloneLinkInfo(trimmedLine);
            if (standalone) {
              if (standalone.isInternal) {
                return (
                  <div key={`line-${lIdx}`} className="my-3.5 not-prose">
                    <a
                      href={standalone.internalPath}
                      onClick={(e) => handleInternalNavigate(e, standalone.internalPath)}
                      className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-emerald-600 via-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-lg shadow-emerald-950/20 dark:shadow-emerald-950/40 border border-emerald-400/30 transition-all duration-200 active:scale-[0.99] cursor-pointer no-underline"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-11 h-11 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 flex items-center justify-center shrink-0 text-white shadow-inner">
                          {getLinkIcon(standalone.type)}
                        </div>
                        <div className="min-w-0 space-y-0.5">
                          <div className="font-bold text-sm sm:text-base text-white flex items-center gap-2 truncate">
                            <span>{standalone.label || getLinkTitle(standalone.type)}</span>
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/20 text-emerald-100 border border-white/10">
                              {getLinkBadge(standalone.type)}
                            </span>
                          </div>
                          <p className="text-xs text-emerald-100/90 truncate font-mono">
                            {standalone.internalPath}
                          </p>
                        </div>
                      </div>
                      <div className="shrink-0 flex items-center justify-center gap-2 text-xs sm:text-sm font-bold bg-white text-emerald-900 px-4 py-2 rounded-xl shadow-md group-hover:bg-emerald-50 transition-colors">
                        <span>{getLinkActionLabel(standalone.type)}</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </a>
                  </div>
                );
              }
              return (
                <div key={`line-${lIdx}`} className="my-2">
                  <a
                    href={standalone.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-cyan-600 dark:text-cyan-400 font-semibold underline underline-offset-4 decoration-cyan-500/60 hover:text-cyan-500 dark:hover:text-cyan-300 hover:decoration-cyan-400 transition-colors inline-flex items-center gap-1.5 break-all cursor-pointer"
                  >
                    <span>{standalone.label || cleanDisplayUrl(standalone.url)}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-80" />
                  </a>
                </div>
              );
            }

            return (
              <p key={`line-${lIdx}`} className="leading-relaxed">
                {linkifyText(trimmedLine, handleInternalNavigate)}
              </p>
            );
          })}
        </div>
      );
    });
  };

  const handleCloseModal = () => {
    stopSpeech();
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={locArticle.title}
      className="fixed inset-0 z-[70] flex flex-col bg-[#F6F7F9] dark:bg-[#0B0F19] text-slate-900 dark:text-slate-100 pt-safe pb-safe"
    >
      {/* Top Bar */}
      <div className="h-14 sm:h-16 px-3 sm:px-6 bg-white/85 dark:bg-[#121826]/85 backdrop-blur-xl border-b border-slate-200/80 dark:border-white/10 flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={handleCloseModal}
          className="min-h-[44px] px-2.5 flex items-center gap-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-white/[0.06] text-sm font-medium cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-5 h-5 rtl:rotate-180" />
          <span>{t.back}</span>
        </button>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={handleToggleListen}
            aria-pressed={speechState !== 'idle'}
            className={`min-h-[44px] px-3 sm:px-3.5 flex items-center gap-1.5 rounded-xl border text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
              speechState !== 'idle'
                ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-500 shadow-sm'
                : 'border-slate-200/85 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/[0.06] text-slate-700 dark:text-slate-200'
            }`}
          >
            {speechState === 'speaking' ? (
              <Pause className="w-4 h-4 shrink-0" />
            ) : speechState === 'paused' ? (
              <Play className="w-4 h-4 shrink-0" />
            ) : (
              <Volume2 className="w-4 h-4 shrink-0" />
            )}
            <span>
              {speechState === 'speaking'
                ? t.pauseListeningBtn
                : speechState === 'paused'
                  ? t.resumeListeningBtn
                  : t.listenBtn}
            </span>
          </button>

          {onToggleBookmark && (
            <button
              type="button"
              onClick={() => onToggleBookmark(effectiveArticle)}
              aria-pressed={isBookmarked}
              aria-label={isBookmarked ? t.bookmarkedBtn : t.bookmarkBtn}
              title={isBookmarked ? t.bookmarkedBtn : t.bookmarkBtn}
              className={`min-h-[44px] min-w-[44px] px-2.5 sm:px-3.5 flex items-center justify-center gap-1.5 rounded-xl border text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                isBookmarked
                  ? 'bg-emerald-600/10 border-emerald-500/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600/20'
                  : 'border-slate-200/85 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/[0.06] text-slate-700 dark:text-slate-200'
              }`}
            >
              <Bookmark className={`w-4 h-4 shrink-0 ${isBookmarked ? 'fill-current' : ''}`} />
              <span className="hidden md:inline">
                {isBookmarked ? t.bookmarkedBtn : t.bookmarkBtn}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={handleToggleOffline}
            disabled={isSavingOffline}
            aria-pressed={isSavedOffline}
            aria-label={isSavedOffline ? t.savedOffline : t.downloadOffline}
            title={isSavedOffline ? t.savedOffline : t.downloadOffline}
            className={`min-h-[44px] min-w-[44px] px-2.5 sm:px-3.5 flex items-center justify-center gap-1.5 rounded-xl border text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60 ${
              isSavedOffline
                ? 'bg-emerald-600/10 border-emerald-500/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600/20'
                : 'border-slate-200/85 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/[0.06] text-slate-700 dark:text-slate-200'
            }`}
          >
            {isSavingOffline ? (
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            ) : isSavedOffline ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            ) : (
              <Download className="w-4 h-4 shrink-0" />
            )}
            <span className="hidden md:inline">
              {isSavingOffline
                ? t.savingOffline
                : isSavedOffline
                  ? t.savedOffline
                  : t.downloadOffline}
            </span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            aria-label={t.share}
            title={t.share}
            className="min-h-[44px] min-w-[44px] px-2.5 sm:px-3.5 flex items-center justify-center gap-1.5 rounded-xl border border-slate-200/85 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/[0.06] text-xs sm:text-sm font-medium cursor-pointer shrink-0"
          >
            <Share2 className="w-4 h-4" />
            <span className="hidden sm:inline">{t.share}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowQrModal(true)}
            aria-label={t.shareQrCode}
            title={t.shareQrCode}
            className="min-h-[44px] min-w-[44px] px-2.5 sm:px-3.5 flex items-center justify-center gap-1.5 rounded-xl border border-slate-200/85 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/[0.06] text-xs sm:text-sm font-medium cursor-pointer shrink-0 text-emerald-600 dark:text-emerald-400"
          >
            <QrCode className="w-4 h-4" />
            <span className="hidden sm:inline">{t.shareQrCode}</span>
          </button>
        </div>
      </div>

      {/* Reading Progress Bar */}
      <div
        role="progressbar"
        aria-label="Reading progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(readingProgress)}
        className="w-full h-1 bg-slate-200/80 dark:bg-white/10 overflow-hidden shrink-0"
      >
        <div
          className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-[width] duration-75 ease-out"
          style={{ width: `${readingProgress}%` }}
        />
      </div>

      {/* Scrollable Article */}
      <div
        ref={scrollContainerRef}
        onScroll={updateReadingProgress}
        className="flex-1 overflow-y-auto px-4 sm:px-6 py-6"
      >
        <article className="max-w-3xl mx-auto pb-12">
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-2">
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              {locArticle.category}
            </span>
            <span aria-hidden="true">·</span>
            <time dateTime={effectiveArticle.created_at}>
              {formatPublishedDate(effectiveArticle.created_at, lang)}
            </time>
            {isSavedOffline && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{t.offlineReadyLabel}</span>
                </span>
              </>
            )}
          </div>

          <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-slate-900 dark:text-slate-50 leading-tight mb-5 text-balance">
            {locArticle.title}
          </h1>

          {/* Active Speech Narration Control Strip */}
          {speechState !== 'idle' && (
            <div
              role="status"
              aria-live="polite"
              className="mb-5 rounded-2xl bg-emerald-600/10 border border-emerald-500/35 px-4 py-3 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <Volume2 className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-semibold text-emerald-800 dark:text-emerald-200 truncate">
                    {speechState === 'speaking' ? t.readingAloudLabel : t.speechPausedLabel}
                  </p>
                  {speechProgress.total > 0 && (
                    <p className="text-[11px] font-mono text-emerald-700/80 dark:text-emerald-300/80 tabular-nums">
                      {speechProgress.current} / {speechProgress.total}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleToggleListen}
                  className="min-h-[44px] px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  {speechState === 'speaking' ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      <span>{t.pauseListeningBtn}</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>{t.resumeListeningBtn}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={stopSpeech}
                  aria-label={t.stopListeningBtn}
                  className="min-h-[44px] px-3 rounded-xl border border-emerald-500/35 text-emerald-700 dark:text-emerald-200 hover:bg-emerald-600/15 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>{t.stopListeningBtn}</span>
                </button>
              </div>
            </div>
          )}

          {/* Interactive Image & Video Carousel / Slider */}
          <div
            className="mb-6 rounded-[20px] overflow-hidden bg-black border border-slate-200/85 dark:border-white/10"
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null || slides.length <= 1) return;
              const diff = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
              const nextGesture = isRtl ? diff > 45 : diff < -45;
              const prevGesture = isRtl ? diff < -45 : diff > 45;
              if (nextGesture) setActiveIndex((i) => (i + 1) % slides.length);
              if (prevGesture) setActiveIndex((i) => (i - 1 + slides.length) % slides.length);
              touchStartX.current = null;
            }}
          >
            <div className="relative aspect-video bg-black flex items-center justify-center">
              {currentSlide.type === 'video' ? (
                ytUrl ? (
                  <iframe
                    src={ytUrl}
                    title={currentSlide.caption || locArticle.title}
                    className="w-full h-full"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : safeSlideVideoUrl && !videoError ? (
                  <video
                    key={safeSlideVideoUrl}
                    src={safeSlideVideoUrl}
                    poster={resolveImageSrc(currentSlide.poster_url)}
                    controls
                    playsInline
                    onError={() => setVideoError(true)}
                    className="w-full h-full object-contain bg-black"
                  />
                ) : (
                  <div className="p-6 text-center text-slate-300 space-y-2">
                    <p className="text-sm font-semibold">
                      {pickLangText(
                        lang,
                        'Video playback unavailable on this browser',
                        'ቪዲዮውን በዚህ አሳሽ ማጫወት አልተቻለም',
                        'تعذر تشغيل الفيديو في هذا المتصفح',
                        'Viidiyoon kun biraawzarii kana irratti taphachuu hin dandeenye',
                        'እዚ ቪድዮ ኣብዚ መርበብ ሓበሬታ ክጻወት ኣይከኣለን'
                      )}
                    </p>
                    {safeSlideVideoUrl && (
                      <a
                        href={safeSlideVideoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center px-4 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white"
                      >
                        {pickLangText(
                          lang,
                          'Open Media Link',
                          'በውጫዊ አገናኝ ክፈት',
                          'فتح رابط الوسائط',
                          'Liinkii Miidiyaa Bani',
                          'ሊንክ ሚድያ ክፈት'
                        )}
                      </a>
                    )}
                  </div>
                )
              ) : (
                <MediaThumbnail
                  src={resolveImageSrc(currentSlide.url)}
                  alt={currentSlide.caption || locArticle.title}
                  kind="news"
                  width={1280}
                  height={720}
                  className="w-full h-full object-cover"
                />
              )}

              {slides.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex((i) => (i - 1 + slides.length) % slides.length)
                    }
                    aria-label={t.heroPrevSlide}
                    className="absolute start-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5 rtl:rotate-180" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveIndex((i) => (i + 1) % slides.length)}
                    aria-label={t.heroNextSlide}
                    className="absolute end-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5 rtl:rotate-180" />
                  </button>
                  <div className="absolute bottom-3 end-3 px-2.5 py-1 rounded-lg bg-black/65 text-white font-mono text-xs tabular-nums">
                    {activeIndex + 1} / {slides.length}
                  </div>
                </>
              )}
            </div>

            {currentSlide.caption && (
              <div className="px-4 py-2.5 bg-white dark:bg-[#121826] border-t border-slate-200/80 dark:border-white/10 text-xs text-slate-600 dark:text-slate-400">
                {currentSlide.caption}
              </div>
            )}

            {slides.length > 1 && (
              <div className="px-4 py-3 bg-slate-50 dark:bg-[#0B0F19] border-t border-slate-200/80 dark:border-white/10 flex items-center gap-2.5 overflow-x-auto no-scrollbar">
                {slides.map((slide, idx) => (
                  <button
                    key={`${slide.url}-${idx}`}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`relative w-20 h-12 rounded-lg overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                      idx === activeIndex
                        ? 'border-emerald-500 opacity-100'
                        : 'border-transparent opacity-60 hover:opacity-90'
                    }`}
                    aria-label={`View slide ${idx + 1}`}
                  >
                    <MediaThumbnail
                      src={
                        slide.type === 'video'
                          ? resolveImageSrc(
                              slide.poster_url || effectiveArticle.thumbnail_url
                            )
                          : resolveImageSrc(slide.url)
                      }
                      alt={slide.caption || `${effectiveArticle.title} slide ${idx + 1}`}
                      kind="news"
                      className="w-full h-full object-cover"
                      width={160}
                      height={96}
                    />
                    {slide.type === 'video' && (
                      <span className="absolute inset-0 bg-black/35 flex items-center justify-center text-white">
                        <Play className="w-4 h-4 fill-current" />
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Article Body */}
          <div className="rounded-[20px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 sm:p-8 space-y-6">
            <div>
              <p className="text-base sm:text-lg font-medium text-slate-800 dark:text-slate-200 leading-relaxed mb-5 pb-5 border-b border-slate-200/80 dark:border-white/10">
                {locArticle.excerpt}
              </p>
              <div className="space-y-4 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                {renderFormattedArticleContent(locArticle.content)}
              </div>
            </div>

            {/* Clickable SEO Keyword Tags */}
            {onSelectTag && (
              <div className="pt-5 border-t border-slate-200/80 dark:border-white/10">
                <SeoTagChips
                  tags={articleTags}
                  lang={lang}
                  onSelectTag={(tag) => {
                    stopSpeech();
                    onSelectTag(tag);
                  }}
                />
              </div>
            )}
          </div>

          {/* Retention Blocks: Star Rating, Social Share Bar & 4 Related Resources */}
          <div className="mt-6 space-y-5">
            {allowComments && (
              <StarRatingWidget
                kind="news"
                itemId={effectiveArticle.id}
                itemTitle={locArticle.title}
                lang={lang}
                onRated={() => onRatingUpdated?.()}
                onToast={onToast}
              />
            )}

            <SocialShareBar
              title={locArticle.title}
              summary={locArticle.excerpt}
              url={shareUrl}
              lang={lang}
              onOpenQr={() => setShowQrModal(true)}
              onToast={onToast}
            />

            <FaqAccordionSection
              faqs={generateNewsFaqs(effectiveArticle, lang)}
              lang={lang}
            />

            {relatedResources.length > 0 && (
              <RelatedResourcesSection
                resources={relatedResources}
                lang={lang}
                onSelectNews={(item) => onOpenNews?.(item)}
                onSelectApp={(item) => onOpenApp?.(item)}
                onSelectBook={(item) => onOpenBook?.(item)}
              />
            )}

            {/* Community Discussion & Q&A */}
            <CommunityCommentsSection
              resourceId={effectiveArticle.id}
              resourceTitle={locArticle.title}
              resourceType="news"
              lang={lang}
              allowComments={allowComments}
              onToast={onToast}
            />
          </div>
        </article>
      </div>

      <QrCodeShareModal
        isOpen={showQrModal}
        onClose={() => setShowQrModal(false)}
        title={locArticle.title}
        url={shareUrl}
        subtitle={locArticle.category}
        onToast={onToast}
        lang={lang}
      />
    </div>
  );
};
