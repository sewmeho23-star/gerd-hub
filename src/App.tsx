import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  BookOpen,
  Briefcase,
  ChevronRight,
  Cpu,
  Download,
  FileQuestion,
  FlaskConical,
  Globe,
  Headphones,
  Heart,
  Home,
  Layers,
  LayoutGrid,
  Moon,
  Newspaper,
  Palette,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sun,
  Tag,
  WifiOff,
  Wrench,
  X,
} from 'lucide-react';
import { AdminStudioModal } from './components/AdminStudioModal';
import {
  AdFeedBanner,
  AdNativeFeedCard,
  AdStickyBottomBanner,
  AdTopBanner,
  InterstitialAdController,
} from './components/AdSlots';
import { AppDetailModal } from './components/AppDetailModal';
import { BackgroundRemoverCard } from './components/BackgroundRemoverCard';
import { BackgroundRemoverModal } from './components/BackgroundRemoverModal';
import { BookDetailModal } from './components/BookDetailModal';
import { ConsultingModal } from './components/ConsultingModal';
import { ConsultingSpotlightCard } from './components/ConsultingSpotlightCard';
import { ContinueReadingShelf } from './components/ContinueReadingShelf';
import { AppCard, BookCard, MediaCard, NewsCard } from './components/FeedCards';
import { FloatingAppDownloadBadge } from './components/FloatingAppDownloadBadge';
import { FreeToolsHub, FreeToolId } from './components/FreeToolsHub';
import { HeroCarousel } from './components/HeroCarousel';
import { InstallAppModal } from './components/InstallAppModal';
import { LanguageDropdown } from './components/LanguageDropdown';
import {
  AboutContactPage,
  LegalRoutePath,
  parseLegalRoute,
  PrivacyPolicyPage,
  TermsOfServicePage,
} from './components/LegalPages';
import { MediaLightboxModal } from './components/MediaLightboxModal';
import { MediaDownloaderCard } from './components/MediaDownloaderCard';
import { NewsDetailModal } from './components/NewsDetailModal';
import { OfflineLibraryModal } from './components/OfflineLibraryModal';
import { PdfReaderModal } from './components/PdfReaderModal';
import { PersistentMiniPlayer } from './components/PersistentMiniPlayer';
import { ResourceRequestModal } from './components/ResourceRequestModal';
import { SeoTagChips, SmartMobileAppBanner } from './components/RetentionBlocks';
import { SettingsView } from './components/SettingsView';
import { SupportModal } from './components/SupportModal';
import { SupportSpotlightCard } from './components/SupportSpotlightCard';
import { TemplateDownloadPage } from './components/TemplateDownloadPage';
import { AudioPlayerProvider, useAudioPlayer } from './contexts/AudioPlayerContext';
import { usePullToRefresh } from './hooks/usePullToRefresh';
import { usePWAInstall } from './hooks/usePWAInstall';
import { I18N } from './i18n';
import {
  BookmarkedArticle,
  getBookmarkedArticles,
  removeArticleBookmark,
  toggleArticleBookmark,
} from './services/bookmarks';
import {
  fetchConsultingPackages,
  fetchConsultingSettings,
  getCachedConsultingPackages,
  getCachedConsultingSettings,
} from './services/consultingService';
import {
  fetchSupportSettings,
  fetchSupporterPledges,
  getCachedSupportSettings,
  getCachedSupporterPledges,
} from './services/supportService';
import {
  fetchSiteFeatures,
  getCachedSiteFeatures,
  saveSiteFeatures,
} from './services/siteFeaturesService';
import {
  clearContinueReading,
  ContinueReadingEntry,
  getContinueReadingList,
  recordContinueArticle,
  recordContinueBook,
  removeContinueReadingItem,
} from './services/continueReading';
import { listOfflineArticleIds } from './services/offlineArticles';
import { getItemRatingSummary } from './services/ratings';
import {
  clearReadingHistory,
  getReadingHistory,
  HistoryArticleEntry,
  recordArticleView,
  removeHistoryItem,
} from './services/readingHistory';
import {
  fetchAdConfigs,
  fetchHubCatalog,
  getCachedAdConfigs,
  getCachedCatalogSnapshot,
  recordReferralVisit,
  setActiveSessionReferral,
  writeCatalogSnapshot,
} from './services/supabaseClient';
import {
  AdConfig,
  AdPolicySettings,
  AppItem,
  AppLanguage,
  BookItem,
  ConsultingPackage,
  ConsultingSettings,
  FontSizePreference,
  MediaItem,
  NavTab,
  NewsItem,
  SiteFeatures,
  SupportSettings,
  SupporterPledge,
  ToastNotice,
} from './types';
import {
  fetchAdPolicySettings,
  getStoredAdPolicySettings,
  isAndroidWebView,
  saveAdPolicySettings,
} from './utils/adCompliance';
import { applyDocumentSeo } from './utils/domSeo';
import {
  getLocalizedApp,
  getLocalizedBook,
  getLocalizedNews,
  pickLangText,
} from './utils/localize';
import { sanitizePlainText } from './utils/sanitize';
import {
  buildSeoMetadata,
  findAppBySlugOrId,
  findBookBySlugOrId,
  findNewsBySlugOrId,
  getAppPath,
  getAppTags,
  getBookPath,
  getBookTags,
  getNewsTags,
  getPostPath,
  itemMatchesTag,
  slugify,
  tagToSlug,
} from './utils/seo';

export default function App() {
  const initialCache = useMemo(() => getCachedCatalogSnapshot(), []);
  const [loading, setLoading] = useState<boolean>(!initialCache);
  const [news, setNews] = useState<NewsItem[]>(initialCache?.news || []);
  const [apps, setApps] = useState<AppItem[]>(initialCache?.apps || []);
  const [books, setBooks] = useState<BookItem[]>(initialCache?.books || []);
  const [media, setMedia] = useState<MediaItem[]>(initialCache?.media || []);
  const [adConfigs, setAdConfigs] = useState<AdConfig[]>(() => getCachedAdConfigs());
  const [consultingPackages, setConsultingPackages] = useState<ConsultingPackage[]>(() =>
    getCachedConsultingPackages()
  );
  const [consultingSettings, setConsultingSettings] = useState<ConsultingSettings>(() =>
    getCachedConsultingSettings()
  );
  const [supportSettings, setSupportSettings] = useState<SupportSettings>(() =>
    getCachedSupportSettings()
  );
  const [supporterPledges, setSupporterPledges] = useState<SupporterPledge[]>(() =>
    getCachedSupporterPledges()
  );
  const [siteFeatures, setSiteFeatures] = useState<SiteFeatures>(() =>
    getCachedSiteFeatures()
  );
  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  const pushToast = useCallback(
    (message: string, variant: ToastNotice['variant'] = 'info') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, message, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 3000);
    },
    []
  );

  const loadConsultingData = useCallback(async () => {
    const [pkgs, cfg] = await Promise.all([
      fetchConsultingPackages(false),
      fetchConsultingSettings(),
    ]);
    setConsultingPackages(pkgs);
    setConsultingSettings(cfg);
  }, []);

  const loadSupportData = useCallback(async () => {
    const [cfg, plgs] = await Promise.all([
      fetchSupportSettings(),
      fetchSupporterPledges(true),
    ]);
    setSupportSettings(cfg);
    setSupporterPledges(plgs);
  }, []);

  const handleUpdateSiteFeatures = useCallback(
    async (patch: Partial<SiteFeatures>) => {
      const updated = await saveSiteFeatures(patch);
      setSiteFeatures(updated);
      if (patch.support_donations !== undefined) {
        setSupportSettings((prev) => ({ ...prev, is_active: patch.support_donations! }));
      }
      if (patch.premium_consulting !== undefined) {
        setConsultingSettings((prev) => ({ ...prev, is_open: patch.premium_consulting! }));
      }
    },
    []
  );

  const loadCatalog = useCallback(async () => {
    const [catalog, ads, pkgs, cSettings, sSettings, sPledges, features] = await Promise.all([
      fetchHubCatalog((msg) => {
        if (typeof navigator === 'undefined' || navigator.onLine) {
          pushToast(msg, 'warning');
        }
      }),
      fetchAdConfigs(),
      fetchConsultingPackages(false),
      fetchConsultingSettings(),
      fetchSupportSettings(),
      fetchSupporterPledges(true),
      fetchSiteFeatures(),
    ]);
    setNews(catalog.news);
    setApps(catalog.apps);
    setBooks(catalog.books);
    setMedia(catalog.media);
    setAdConfigs(ads);
    setConsultingPackages(pkgs);
    setConsultingSettings(cSettings);
    setSupportSettings(sSettings);
    setSupporterPledges(sPledges);
    setSiteFeatures(features);
    setLoading(false);
  }, [pushToast]);

  return (
    <AudioPlayerProvider tracks={media}>
      <GerdHubShell
        loading={loading}
        news={news}
        apps={apps}
        setApps={setApps}
        books={books}
        media={media}
        adConfigs={adConfigs}
        consultingPackages={consultingPackages}
        consultingSettings={consultingSettings}
        loadConsultingData={loadConsultingData}
        supportSettings={supportSettings}
        supporterPledges={supporterPledges}
        loadSupportData={loadSupportData}
        siteFeatures={siteFeatures}
        onUpdateSiteFeatures={handleUpdateSiteFeatures}
        toasts={toasts}
        pushToast={pushToast}
        loadCatalog={loadCatalog}
      />
    </AudioPlayerProvider>
  );
}

interface GerdHubShellProps {
  loading: boolean;
  news: NewsItem[];
  apps: AppItem[];
  setApps: React.Dispatch<React.SetStateAction<AppItem[]>>;
  books: BookItem[];
  media: MediaItem[];
  adConfigs: AdConfig[];
  consultingPackages: ConsultingPackage[];
  consultingSettings: ConsultingSettings;
  loadConsultingData: () => Promise<void>;
  supportSettings: SupportSettings;
  supporterPledges: SupporterPledge[];
  loadSupportData: () => Promise<void>;
  siteFeatures: SiteFeatures;
  onUpdateSiteFeatures: (patch: Partial<SiteFeatures>) => Promise<void>;
  toasts: ToastNotice[];
  pushToast: (message: string, variant?: ToastNotice['variant']) => void;
  loadCatalog: () => Promise<void>;
}

function safeDecodeSlugParam(raw: string): string {
  try {
    return sanitizePlainText(decodeURIComponent(raw), 120);
  } catch {
    return sanitizePlainText(raw, 120);
  }
}

function parseToolSubRoute(pathname: string): FreeToolId {
  const p = pathname.replace(/\/+$/, '') || '/';
  if (p === '/tools/ai-prompt-generator') return 'ai-prompt-generator';
  if (p === '/tools/study-timer') return 'study-timer';
  if (p === '/tools/word-counter') return 'word-counter';
  if (p === '/tools/text-summarizer' || p === '/tools/notes-summarizer') return 'text-summarizer';
  if (p === '/tools/ai-background-remover') return 'ai-background-remover';
  return 'ai-prompt-generator';
}

function getTabBasePath(
  tab: NavTab,
  blogCategory = 'ALL',
  tag: string | null = null,
  legal: LegalRoutePath | null = null
): string {
  if (legal) return legal;
  if (tag) return `/tag/${tagToSlug(tag)}`;
  if (tab === NavTab.News) {
    if (blogCategory && blogCategory !== 'ALL') {
      return `/category/${slugify(blogCategory)}`;
    }
    return '/blog';
  }
  if (tab === NavTab.Apps) return '/apps';
  if (tab === NavTab.Books) return '/books';
  if (tab === NavTab.Tools) return '/tools';
  if (tab === NavTab.Settings) return '/settings';
  return '/';
}

function GerdHubShell({
  loading,
  news,
  apps,
  setApps,
  books,
  media,
  adConfigs,
  consultingPackages,
  consultingSettings,
  loadConsultingData,
  supportSettings,
  supporterPledges,
  loadSupportData,
  siteFeatures,
  onUpdateSiteFeatures,
  toasts,
  pushToast,
  loadCatalog,
}: GerdHubShellProps) {
  const [activeTab, setActiveTab] = useState<NavTab>(() => {
    if (typeof window === 'undefined') return NavTab.Home;
    const p = window.location.pathname.replace(/\/+$/, '') || '/';
    if (p === '/blog' || p.startsWith('/category/')) return NavTab.News;
    if (p === '/apps') return NavTab.Apps;
    if (p === '/books') return NavTab.Books;
    if (p === '/tools' || p.startsWith('/tools/')) return NavTab.Tools;
    if (p === '/settings') return NavTab.Settings;
    return NavTab.Home;
  });
  const [activeToolId, setActiveToolId] = useState<FreeToolId>(() =>
    typeof window !== 'undefined' ? parseToolSubRoute(window.location.pathname) : 'ai-prompt-generator'
  );
  const [legalRoute, setLegalRoute] = useState<LegalRoutePath | null>(() =>
    typeof window !== 'undefined' ? parseLegalRoute(window.location.pathname) : null
  );
  const [downloadSlug, setDownloadSlug] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const p = window.location.pathname;
    if (p.startsWith('/download/')) {
      return p.slice('/download/'.length).replace(/\/+$/, '') || null;
    }
    return null;
  });
  const [searchQuery, setSearchQuery] = useState(() => {
    if (typeof window === 'undefined') return '';
    return sanitizePlainText(new URLSearchParams(window.location.search).get('q') || '', 160);
  });
  const [activeTag, setActiveTag] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const p = window.location.pathname;
    if (p.startsWith('/tag/')) {
      return safeDecodeSlugParam(p.slice('/tag/'.length)).replace(/-/g, ' ') || null;
    }
    const qTag = new URLSearchParams(window.location.search).get('tag');
    return qTag ? sanitizePlainText(qTag, 120) : null;
  });
  const [ratingRevision, setRatingRevision] = useState(0);
  const [isDark, setIsDark] = useState<boolean>(() =>
    document.documentElement.classList.contains('dark')
  );
  const [fontSize, setFontSize] = useState<FontSizePreference>(() => {
    const saved = localStorage.getItem('gerd_font_size');
    if (saved === FontSizePreference.Small || saved === FontSizePreference.Large) {
      return saved;
    }
    return FontSizePreference.Medium;
  });
  const [lang, setLang] = useState<AppLanguage>(() => {
    const saved = localStorage.getItem('gerd_lang');
    return saved === 'am' || saved === 'ar' || saved === 'om' || saved === 'ti' ? saved : 'en';
  });
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [stickyAdDismissed, setStickyAdDismissed] = useState(false);
  // Google AdSense & AdMob Policy Compliance state (Strict mode enabled by default)
  const [adPolicySettings, setAdPolicySettings] = useState<AdPolicySettings>(() =>
    getStoredAdPolicySettings()
  );

  useEffect(() => {
    let isMounted = true;
    fetchAdPolicySettings()
      .then((settings) => {
        if (isMounted) setAdPolicySettings(settings);
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, []);

  const handleUpdateAdPolicySettings = async (settings: AdPolicySettings) => {
    const saved = await saveAdPolicySettings(settings);
    setAdPolicySettings(saved);
  };

  const t = I18N[lang];
  const initialLangRef = useRef(lang);
  initialLangRef.current = lang;
  const { canNativeInstall, isInstalled, isIOS, promptInstall } = usePWAInstall();
  const [showInstallModal, setShowInstallModal] = useState(false);
  const { currentTrack, isPlaying, playTrack } = useAudioPlayer();

  const topAdConfig = useMemo(
    () => adConfigs.find((c) => c.slot === 'top_banner'),
    [adConfigs]
  );
  const feedAdConfig = useMemo(
    () => adConfigs.find((c) => c.slot === 'feed_banner'),
    [adConfigs]
  );
  const stickyAdConfig = useMemo(
    () => adConfigs.find((c) => c.slot === 'sticky_bottom'),
    [adConfigs]
  );
  const hasVisibleStickyAd = Boolean(
    !adPolicySettings.strictMode &&
      !isAndroidWebView() &&
      !stickyAdDismissed &&
      stickyAdConfig &&
      stickyAdConfig.enabled &&
      (stickyAdConfig.image_url?.trim() || stickyAdConfig.snippet_html?.trim())
  );

  // Modals & viewers
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);
  const [selectedApp, setSelectedApp] = useState<AppItem | null>(null);
  const [selectedBook, setSelectedBook] = useState<BookItem | null>(null);
  const [activePdfReader, setActivePdfReader] = useState<{
    book: BookItem;
    initialPage: number;
  } | null>(null);
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);
  const [showAdminStudio, setShowAdminStudio] = useState(false);
  const [showConsultingModal, setShowConsultingModal] = useState<boolean>(() =>
    typeof window !== 'undefined' &&
    window.location.pathname.replace(/\/+$/, '') === '/consulting'
  );
  const [consultingPreselectPkgId, setConsultingPreselectPkgId] = useState<
    string | undefined
  >(undefined);
  const [showSupportModal, setShowSupportModal] = useState<boolean>(() =>
    typeof window !== 'undefined' &&
    ['/support', '/donate'].includes(window.location.pathname.replace(/\/+$/, ''))
  );
  const [supportPresetAmount, setSupportPresetAmount] = useState<number | undefined>(undefined);
  const [supportPresetCurrency, setSupportPresetCurrency] = useState<'ETB' | 'USD' | undefined>(undefined);
  const [showOfflineLibraryModal, setShowOfflineLibraryModal] = useState(false);
  const [showResourceRequestModal, setShowResourceRequestModal] = useState(false);
  const [showBgRemoverModal, setShowBgRemoverModal] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [selectedBlogCategory, setSelectedBlogCategory] = useState<string>(() => {
    if (typeof window !== 'undefined' && window.location.pathname.startsWith('/category/')) {
      return safeDecodeSlugParam(window.location.pathname.slice('/category/'.length)) || 'ALL';
    }
    return 'ALL';
  });
  const [offlineArticleIds, setOfflineArticleIds] = useState<Set<string>>(() => new Set());
  const [bookmarks, setBookmarks] = useState<BookmarkedArticle[]>(() =>
    getBookmarkedArticles()
  );
  const [readingHistory, setReadingHistory] = useState<HistoryArticleEntry[]>(() =>
    getReadingHistory()
  );
  const [continueReading, setContinueReading] = useState<ContinueReadingEntry[]>(() =>
    getContinueReadingList()
  );
  const lastArticleProgressRef = useRef<{ id: string; pct: number }>({ id: '', pct: 0 });

  const bookmarkedIdSet = useMemo(
    () => new Set(bookmarks.map((b) => b.article.id)),
    [bookmarks]
  );

  const handleOpenNewsArticle = useCallback((article: NewsItem, syncUrl = true) => {
    setSelectedApp(null);
    setSelectedBook(null);
    setActivePdfReader(null);
    setSelectedNews(article);
    setReadingHistory(recordArticleView(article));
    setContinueReading(recordContinueArticle(article));
    if (syncUrl) {
      const targetPath = getPostPath(article);
      if (window.location.pathname !== targetPath) {
        window.history.pushState(null, '', targetPath);
      }
    }
  }, []);

  const handleArticleReadingProgress = useCallback((article: NewsItem, pct: number) => {
    const rounded = Math.round(pct);
    const prev = lastArticleProgressRef.current;
    if (prev.id === article.id && Math.abs(rounded - prev.pct) < 8) {
      return;
    }
    lastArticleProgressRef.current = { id: article.id, pct: rounded };
    setContinueReading(recordContinueArticle(article, rounded));
  }, []);

  const handleOpenAppDetail = useCallback((app: AppItem, syncUrl = true) => {
    setSelectedNews(null);
    setSelectedBook(null);
    setActivePdfReader(null);
    setSelectedApp(app);
    if (syncUrl) {
      const targetPath = getAppPath(app);
      if (window.location.pathname !== targetPath) {
        window.history.pushState(null, '', targetPath);
      }
    }
  }, []);

  const handleOpenBookDetail = useCallback((book: BookItem, syncUrl = true) => {
    setSelectedNews(null);
    setSelectedApp(null);
    setActivePdfReader(null);
    setSelectedBook(book);
    if (syncUrl) {
      const targetPath = getBookPath(book);
      if (window.location.pathname !== targetPath) {
        window.history.pushState(null, '', targetPath);
      }
    }
  }, []);

  const handleStartPdfReader = useCallback((book: BookItem, initialPage = 1, syncUrl = true) => {
    setSelectedNews(null);
    setSelectedApp(null);
    setSelectedBook(null);
    setActivePdfReader({ book, initialPage });
    setContinueReading(recordContinueBook(book, initialPage, book.page_count));
    if (syncUrl) {
      const targetPath = getBookPath(book);
      if (window.location.pathname !== targetPath) {
        window.history.pushState(null, '', targetPath);
      }
    }
  }, []);

  const handleResumeContinueEntry = useCallback(
    (entry: ContinueReadingEntry) => {
      if (entry.kind === 'news') {
        const liveArticle = news.find((n) => n.id === entry.id) || entry.article;
        if (liveArticle) {
          handleOpenNewsArticle(liveArticle);
        }
        return;
      }
      const liveBook = books.find((b) => b.id === entry.id) || entry.book;
      if (liveBook) {
        handleStartPdfReader(liveBook, entry.currentPage || 1);
      }
    },
    [news, books, handleOpenNewsArticle, handleStartPdfReader]
  );

  const handleRemoveContinueEntry = useCallback((kind: 'book' | 'news', id: string) => {
    setContinueReading(removeContinueReadingItem(kind, id));
  }, []);

  const handleToggleBookmark = useCallback(
    (article: NewsItem) => {
      const { bookmarked, items } = toggleArticleBookmark(article);
      setBookmarks(items);
      pushToast(
        bookmarked ? I18N[lang].bookmarkAddedToast : I18N[lang].bookmarkRemovedToast,
        bookmarked ? 'success' : 'info'
      );
    },
    [lang, pushToast]
  );

  const handleRemoveBookmark = useCallback(
    (articleId: string) => {
      const next = removeArticleBookmark(articleId);
      setBookmarks(next);
      pushToast(I18N[lang].bookmarkRemovedToast, 'info');
    },
    [lang, pushToast]
  );

  const handleRemoveHistoryItem = useCallback((articleId: string) => {
    setReadingHistory(removeHistoryItem(articleId));
  }, []);

  const handleClearHistory = useCallback(() => {
    clearReadingHistory();
    setReadingHistory([]);
    pushToast(I18N[lang].historyClearedToast, 'info');
  }, [lang, pushToast]);

  useEffect(() => {
    let mounted = true;
    listOfflineArticleIds().then((ids) => {
      if (mounted) {
        setOfflineArticleIds(new Set(ids));
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  // 5-tap logo trigger ref
  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<number | null>(null);
  const deepLinkHandledRef = useRef(false);

  const handleRefreshAll = useCallback(async () => {
    await loadCatalog();
    setStickyAdDismissed(false);
  }, [loadCatalog]);

  const anyModalOpen = Boolean(
    selectedNews ||
      selectedApp ||
      selectedBook ||
      activePdfReader ||
      selectedMedia ||
      showAdminStudio ||
      showInstallModal ||
      showConsultingModal ||
      showBgRemoverModal
  );

  useEffect(() => {
    const onScroll = () => {
      const scrolled = window.scrollY > 360;
      setShowBackToTop((prev) => (prev !== scrolled ? scrolled : prev));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const { pullDistance, isRefreshing, isThresholdReached, touchHandlers } =
    usePullToRefresh({
      disabled: anyModalOpen,
      onRefresh: async () => {
        await handleRefreshAll();
        pushToast(I18N[lang].contentSynced, 'success');
      },
    });

  // Startup sequence: Service Worker registration, referral visit tracking, and background catalog sync
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    const params = new URLSearchParams(window.location.search);
    const refParam = params.get('ref');
    if (refParam && refParam.trim()) {
      const cleanRef = refParam.trim().toUpperCase();
      setActiveSessionReferral(cleanRef);
      const sessionKey = `gerd_ref_tracked_${cleanRef}`;
      try {
        if (!sessionStorage.getItem(sessionKey)) {
          sessionStorage.setItem(sessionKey, '1');
          void recordReferralVisit(cleanRef);
          pushToast(I18N[initialLangRef.current].referralWelcomeToast, 'success');
        }
      } catch {
        void recordReferralVisit(cleanRef);
        pushToast(I18N[initialLangRef.current].referralWelcomeToast, 'success');
      }
    }

    void loadCatalog();
  }, [loadCatalog, pushToast]);

  // Open clean slug routes (/post/:slug, /app/:slug, /book/:slug, /pdf/:slug) & legacy ?blog=/?news=/?article=/?app=/?book= deep-links
  useEffect(() => {
    if (deepLinkHandledRef.current || loading) return;

    const pathname = window.location.pathname;
    if (pathname.startsWith('/post/')) {
      const match = findNewsBySlugOrId(news, pathname.slice('/post/'.length));
      if (match) {
        handleOpenNewsArticle(match, false);
        deepLinkHandledRef.current = true;
        return;
      }
    } else if (pathname.startsWith('/app/')) {
      const match = findAppBySlugOrId(apps, pathname.slice('/app/'.length));
      if (match) {
        handleOpenAppDetail(match, false);
        deepLinkHandledRef.current = true;
        return;
      }
    } else if (pathname.startsWith('/book/') || pathname.startsWith('/pdf/')) {
      const slugPart = pathname.startsWith('/book/')
        ? pathname.slice('/book/'.length)
        : pathname.slice('/pdf/'.length);
      const match = findBookBySlugOrId(books, slugPart);
      if (match) {
        handleOpenBookDetail(match, false);
        deepLinkHandledRef.current = true;
        return;
      }
    } else if (pathname === '/tools' || pathname.startsWith('/tools/')) {
      setActiveTab(NavTab.Tools);
      setActiveToolId(parseToolSubRoute(pathname));
      deepLinkHandledRef.current = true;
      return;
    } else if (pathname.startsWith('/download/')) {
      const slug = pathname.slice('/download/'.length).replace(/\/+$/, '') || null;
      setDownloadSlug(slug);
      deepLinkHandledRef.current = true;
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const blogId = params.get('blog') || params.get('news') || params.get('article');
    const appId = params.get('app');
    const bookId = params.get('book') || params.get('pdf');
    if (blogId && news.length > 0) {
      const match = findNewsBySlugOrId(news, blogId);
      if (match) {
        handleOpenNewsArticle(match, false);
        window.history.replaceState(null, '', getPostPath(match));
        deepLinkHandledRef.current = true;
      }
    } else if (appId && apps.length > 0) {
      const match = findAppBySlugOrId(apps, appId);
      if (match) {
        handleOpenAppDetail(match, false);
        window.history.replaceState(null, '', getAppPath(match));
        deepLinkHandledRef.current = true;
      }
    } else if (bookId && books.length > 0) {
      const match = findBookBySlugOrId(books, bookId);
      if (match) {
        handleOpenBookDetail(match, false);
        window.history.replaceState(null, '', getBookPath(match));
        deepLinkHandledRef.current = true;
      }
    } else if (news.length > 0 || apps.length > 0 || books.length > 0) {
      deepLinkHandledRef.current = true;
    }
  }, [loading, news, apps, books, handleOpenNewsArticle, handleOpenAppDetail, handleOpenBookDetail]);

  // Online/offline listeners
  useEffect(() => {
    const goOnline = () => {
      setIsOnline(true);
      pushToast(I18N[lang].connectionRestored, 'success');
    };
    const goOffline = () => setIsOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, [lang, pushToast]);

  // Hash #admin listener
  useEffect(() => {
    const checkHash = () => {
      if (window.location.hash === '#admin') {
        setShowAdminStudio(true);
      }
    };
    checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => window.removeEventListener('hashchange', checkHash);
  }, []);

  // Browser back/forward route sync across clean URLs
  useEffect(() => {
    const handlePopState = () => {
      const p = window.location.pathname.replace(/\/+$/, '') || '/';
      const legal = parseLegalRoute(p);
      setLegalRoute(legal);

      if (p.startsWith('/post/')) {
        const match = findNewsBySlugOrId(news, p.slice('/post/'.length));
        setSelectedNews(match);
        setSelectedApp(null);
        setSelectedBook(null);
        setActivePdfReader(null);
        return;
      }
      if (p.startsWith('/app/')) {
        const match = findAppBySlugOrId(apps, p.slice('/app/'.length));
        setSelectedApp(match);
        setSelectedNews(null);
        setSelectedBook(null);
        setActivePdfReader(null);
        return;
      }
      if (p.startsWith('/book/') || p.startsWith('/pdf/')) {
        const slugPart = p.startsWith('/book/')
          ? p.slice('/book/'.length)
          : p.slice('/pdf/'.length);
        const match = findBookBySlugOrId(books, slugPart);
        setSelectedBook(match);
        setSelectedNews(null);
        setSelectedApp(null);
        setActivePdfReader(null);
        return;
      }

      if (p === '/consulting') {
        setSelectedNews(null);
        setSelectedApp(null);
        setSelectedBook(null);
        setActivePdfReader(null);
        setShowSupportModal(false);
        setShowConsultingModal(true);
        return;
      }

      if (['/support', '/donate'].includes(p)) {
        setSelectedNews(null);
        setSelectedApp(null);
        setSelectedBook(null);
        setActivePdfReader(null);
        setShowConsultingModal(false);
        setShowSupportModal(true);
        return;
      }

      setShowConsultingModal(false);
      setShowSupportModal(false);
      setSelectedNews(null);
      setSelectedApp(null);
      setSelectedBook(null);
      setActivePdfReader(null);

      if (p.startsWith('/download/')) {
        const slug = p.slice('/download/'.length).replace(/\/+$/, '').trim() || null;
        setDownloadSlug(slug);
        return;
      }
      setDownloadSlug(null);

      if (p.startsWith('/tag/')) {
        setActiveTag(safeDecodeSlugParam(p.slice('/tag/'.length)).replace(/-/g, ' ') || null);
        return;
      }
      setActiveTag(null);

      if (!legal) {
        if (p.startsWith('/category/')) {
          setActiveTab(NavTab.News);
          setSelectedBlogCategory(safeDecodeSlugParam(p.slice('/category/'.length)) || 'ALL');
        } else if (p === '/blog') {
          setActiveTab(NavTab.News);
          setSelectedBlogCategory('ALL');
        } else if (p === '/apps') {
          setActiveTab(NavTab.Apps);
        } else if (p === '/books') {
          setActiveTab(NavTab.Books);
        } else if (p === '/tools' || p.startsWith('/tools/')) {
          setActiveTab(NavTab.Tools);
          setActiveToolId(parseToolSubRoute(p));
        } else if (p === '/settings') {
          setActiveTab(NavTab.Settings);
        } else {
          setActiveTab(NavTab.Home);
        }
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [news, apps, books]);

  const navigateToPath = useCallback((path: LegalRoutePath | '/') => {
    const nextRoute = path === '/' ? null : path;
    if (window.location.pathname !== path) {
      window.history.pushState(null, '', path);
    }
    setSearchQuery('');
    setActiveTag(null);
    setSelectedNews(null);
    setSelectedApp(null);
    setSelectedBook(null);
    setActivePdfReader(null);
    setDownloadSlug(null);
    setLegalRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNavigateInternal = useCallback((targetPath: string) => {
    let path = targetPath;
    try {
      if (path.startsWith('http://') || path.startsWith('https://')) {
        const parsed = new URL(path, window.location.origin);
        path = parsed.pathname + parsed.search + parsed.hash;
      }
    } catch {
      // ignore
    }
    if (window.location.pathname !== path) {
      window.history.pushState(null, '', path);
    }
    window.dispatchEvent(new PopStateEvent('popstate'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleToggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    document.documentElement.classList.toggle('dark', nextDark);
    try {
      localStorage.setItem('gerd_theme', nextDark ? 'dark' : 'light');
    } catch {
      // Ignore
    }
    const meta = document.getElementById('meta-theme-color');
    if (meta) {
      meta.setAttribute('content', nextDark ? '#0B0F19' : '#F6F7F9');
    }
  };

  const handleFontSizeChange = (size: FontSizePreference) => {
    setFontSize(size);
    document.documentElement.setAttribute('data-font-size', size);
    try {
      localStorage.setItem('gerd_font_size', size);
    } catch {
      // Ignore
    }
  };

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  const handleLanguageChange = (nextLang: AppLanguage) => {
    setLang(nextLang);
    document.documentElement.lang = nextLang;
    document.documentElement.dir = nextLang === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem('gerd_lang', nextLang);
    } catch {
      // Ignore
    }
  };

  const handleLogoTap = () => {
    tapCountRef.current += 1;
    if (tapTimerRef.current !== null) {
      window.clearTimeout(tapTimerRef.current);
    }
    if (tapCountRef.current >= 5) {
      tapCountRef.current = 0;
      setShowAdminStudio(true);
      return;
    }
    tapTimerRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
    }, 2000);
  };

  const handleSwitchTab = useCallback(
    (tab: NavTab) => {
      setLegalRoute(null);
      setDownloadSlug(null);
      setActiveTag(null);
      setActiveTab(tab);
      const nextPath = getTabBasePath(tab, tab === NavTab.News ? selectedBlogCategory : 'ALL');
      if (window.location.pathname !== nextPath) {
        window.history.pushState(null, '', nextPath);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [selectedBlogCategory]
  );

  const handleNavigateTools = useCallback(
    (toolId?: FreeToolId) => {
      const targetId = toolId || activeToolId || 'ai-prompt-generator';
      setActiveToolId(targetId);
      setActiveTab(NavTab.Tools);
      setSearchQuery('');
      setSelectedNews(null);
      setSelectedApp(null);
      setSelectedBook(null);
      setLegalRoute(null);
      setDownloadSlug(null);
      const targetPath = toolId ? `/tools/${toolId}` : '/tools';
      if (window.location.pathname !== targetPath) {
        window.history.pushState(null, '', targetPath);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activeToolId]
  );

  const handleSelectTool = useCallback((toolId: FreeToolId) => {
    setActiveToolId(toolId);
    const targetPath = `/tools/${toolId}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
  }, []);

  const handleOpenConsulting = useCallback((preselectPackageId?: string) => {
    setConsultingPreselectPkgId(preselectPackageId);
    setSelectedNews(null);
    setSelectedApp(null);
    setSelectedBook(null);
    setActivePdfReader(null);
    setShowConsultingModal(true);
    if (window.location.pathname !== '/consulting') {
      window.history.pushState(null, '', '/consulting');
    }
  }, []);

  const handleCloseConsulting = useCallback(() => {
    setShowConsultingModal(false);
    setConsultingPreselectPkgId(undefined);
    const basePath = getTabBasePath(activeTab, selectedBlogCategory, activeTag, legalRoute);
    if (window.location.pathname !== basePath) {
      window.history.pushState(null, '', basePath);
    }
  }, [activeTab, selectedBlogCategory, activeTag, legalRoute]);

  const handleOpenSupport = useCallback(
    (presetAmount?: number, presetCurrency?: 'ETB' | 'USD') => {
      setSupportPresetAmount(presetAmount);
      setSupportPresetCurrency(presetCurrency);
      setSelectedNews(null);
      setSelectedApp(null);
      setSelectedBook(null);
      setActivePdfReader(null);
      setShowConsultingModal(false);
      setShowSupportModal(true);
      if (window.location.pathname !== '/support') {
        window.history.pushState(null, '', '/support');
      }
    },
    []
  );

  const handleCloseSupport = useCallback(() => {
    setShowSupportModal(false);
    setSupportPresetAmount(undefined);
    setSupportPresetCurrency(undefined);
    const basePath = getTabBasePath(activeTab, selectedBlogCategory, activeTag, legalRoute);
    if (window.location.pathname !== basePath) {
      window.history.pushState(null, '', basePath);
    }
  }, [activeTab, selectedBlogCategory, activeTag, legalRoute]);

  const handleCloseDetailModal = useCallback(() => {
    setSelectedNews(null);
    setSelectedApp(null);
    setSelectedBook(null);
    setActivePdfReader(null);
    const basePath = getTabBasePath(activeTab, selectedBlogCategory, activeTag, legalRoute);
    if (window.location.pathname !== basePath) {
      window.history.pushState(null, '', basePath);
    }
  }, [activeTab, selectedBlogCategory, activeTag, legalRoute]);

  const handleSelectBlogCategory = useCallback((category: string) => {
    setSelectedBlogCategory(category);
    const nextPath = getTabBasePath(NavTab.News, category);
    if (window.location.pathname !== nextPath) {
      window.history.pushState(null, '', nextPath);
    }
  }, []);

  const handleSelectTag = useCallback((tag: string) => {
    setSelectedNews(null);
    setSelectedApp(null);
    setSelectedBook(null);
    setActivePdfReader(null);
    setLegalRoute(null);
    setSearchQuery('');
    setActiveTag(tag);
    const nextPath = `/tag/${tagToSlug(tag)}`;
    if (window.location.pathname !== nextPath) {
      window.history.pushState(null, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleClearTag = useCallback(() => {
    setActiveTag(null);
    const nextPath = getTabBasePath(activeTab, selectedBlogCategory, null, legalRoute);
    if (window.location.pathname !== nextPath) {
      window.history.pushState(null, '', nextPath);
    }
  }, [activeTab, selectedBlogCategory, legalRoute]);

  const q = String(searchQuery ?? '').trim().toLowerCase();
  const filteredNews = useMemo(
    () =>
      news.filter((n) => {
        if (!q) return true;
        if (!n) return false;
        const loc = getLocalizedNews(n, lang);
        const tags = Array.isArray(n.tags) ? n.tags : [];
        return (
          String(n.title ?? '').toLowerCase().includes(q) ||
          String(n.excerpt ?? '').toLowerCase().includes(q) ||
          String(n.category ?? '').toLowerCase().includes(q) ||
          String(n.content ?? '').toLowerCase().includes(q) ||
          String(loc.title ?? '').toLowerCase().includes(q) ||
          String(loc.excerpt ?? '').toLowerCase().includes(q) ||
          String(loc.category ?? '').toLowerCase().includes(q) ||
          tags.some((t) => String(t ?? '').toLowerCase().includes(q))
        );
      }),
    [news, q, lang]
  );

  const filteredApps = useMemo(
    () =>
      apps.filter((a) => {
        if (!q) return true;
        if (!a) return false;
        const loc = getLocalizedApp(a, lang);
        const tags = Array.isArray(a.tags) ? a.tags : [];
        return (
          String(a.title ?? '').toLowerCase().includes(q) ||
          String(a.developer ?? '').toLowerCase().includes(q) ||
          String(a.category ?? '').toLowerCase().includes(q) ||
          String(a.description ?? '').toLowerCase().includes(q) ||
          String(a.package_name ?? '').toLowerCase().includes(q) ||
          String(loc.title ?? '').toLowerCase().includes(q) ||
          String(loc.category ?? '').toLowerCase().includes(q) ||
          String(loc.description ?? '').toLowerCase().includes(q) ||
          tags.some((t) => String(t ?? '').toLowerCase().includes(q))
        );
      }),
    [apps, q, lang]
  );

  const filteredBooks = useMemo(
    () =>
      books.filter((b) => {
        if (!q) return true;
        if (!b) return false;
        const loc = getLocalizedBook(b, lang);
        const tags = Array.isArray(b.tags) ? b.tags : [];
        return (
          String(b.title ?? '').toLowerCase().includes(q) ||
          String(b.author ?? '').toLowerCase().includes(q) ||
          String(b.description ?? '').toLowerCase().includes(q) ||
          String(b.category ?? '').toLowerCase().includes(q) ||
          String(loc.title ?? '').toLowerCase().includes(q) ||
          String(loc.author ?? '').toLowerCase().includes(q) ||
          String(loc.description ?? '').toLowerCase().includes(q) ||
          String(loc.category ?? '').toLowerCase().includes(q) ||
          tags.some((t) => String(t ?? '').toLowerCase().includes(q))
        );
      }),
    [books, q, lang]
  );

  const filteredMedia = useMemo(
    () =>
      media.filter(
        (m) =>
          !q ||
          (Boolean(m) &&
            (String(m.title ?? '').toLowerCase().includes(q) ||
              String(m.caption ?? '').toLowerCase().includes(q) ||
              String(m.type ?? '').toLowerCase().includes(q) ||
              String(m.resolution_or_duration ?? '').toLowerCase().includes(q)))
      ),
    [media, q]
  );

  const audioTracks = useMemo(
    () => media.filter((m) => m?.type === 'audio'),
    [media]
  );

  const visualMedia = useMemo(
    () => media.filter((m) => m?.type !== 'audio'),
    [media]
  );

  const blogCategories = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const item of news) {
      const cat = String(item?.category ?? '').trim();
      if (!cat) continue;
      const key = cat.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        list.push(cat);
      }
    }
    return list;
  }, [news]);

  const activeBlogCategory = useMemo(() => {
    if (selectedBlogCategory === 'ALL') return 'ALL';
    const target = String(selectedBlogCategory ?? '').toLowerCase();
    const targetSlug = slugify(selectedBlogCategory ?? '');
    const match = blogCategories.find(
      (cat) =>
        String(cat ?? '').toLowerCase() === target ||
        slugify(String(cat ?? '')) === targetSlug
    );
    return match || 'ALL';
  }, [selectedBlogCategory, blogCategories]);

  const filteredBlogByCategory = useMemo(() => {
    if (activeBlogCategory === 'ALL') return news;
    const target = String(activeBlogCategory ?? '').toLowerCase();
    return news.filter((item) => String(item?.category ?? '').trim().toLowerCase() === target);
  }, [news, activeBlogCategory]);

  const tagMatchedNews = useMemo(
    () => (activeTag ? news.filter((n) => n && itemMatchesTag(getNewsTags(n), activeTag)) : []),
    [news, activeTag]
  );

  const tagMatchedApps = useMemo(
    () => (activeTag ? apps.filter((a) => a && itemMatchesTag(getAppTags(a), activeTag)) : []),
    [apps, activeTag]
  );

  const tagMatchedBooks = useMemo(
    () => (activeTag ? books.filter((b) => b && itemMatchesTag(getBookTags(b), activeTag)) : []),
    [books, activeTag]
  );

  const allCatalogTags = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const n of news) {
      if (!n) continue;
      for (const tag of getNewsTags(n)) {
        const s = tagToSlug(tag);
        if (s && !seen.has(s)) {
          seen.add(s);
          list.push(tag);
        }
      }
    }
    for (const a of apps) {
      if (!a) continue;
      for (const tag of getAppTags(a)) {
        const s = tagToSlug(tag);
        if (s && !seen.has(s)) {
          seen.add(s);
          list.push(tag);
        }
      }
    }
    for (const b of books) {
      if (!b) continue;
      for (const tag of getBookTags(b)) {
        const s = tagToSlug(tag);
        if (s && !seen.has(s)) {
          seen.add(s);
          list.push(tag);
        }
      }
    }
    return list.slice(0, 14);
  }, [news, apps, books]);

  // Dynamic Document Title, Meta Description, Keywords, Canonical URL, Open Graph, Twitter Card & JSON-LD
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const seo = buildSeoMetadata({
      pathname: window.location.pathname,
      baseUrl: window.location.origin,
      catalog: { news, apps, books },
      searchQuery: q,
      activeTab,
      activeCategory: activeBlogCategory,
      activeTag,
      selectedNews,
      selectedApp,
      selectedBook: selectedBook || activePdfReader?.book || null,
      getRating: getItemRatingSummary,
      lang,
    });
    applyDocumentSeo(seo);
  }, [
    news,
    apps,
    books,
    q,
    activeTab,
    activeBlogCategory,
    activeTag,
    selectedNews,
    selectedApp,
    selectedBook,
    activePdfReader,
    activeToolId,
    downloadSlug,
    legalRoute,
    ratingRevision,
    lang,
  ]);

  const navItems: { id: NavTab; label: string; icon: React.ReactNode }[] = [
    { id: NavTab.Home, label: t.navHome, icon: <Home className="w-5 h-5 shrink-0" /> },
    { id: NavTab.News, label: t.navBlog, icon: <Newspaper className="w-5 h-5 shrink-0" /> },
    { id: NavTab.Apps, label: t.navApps, icon: <LayoutGrid className="w-5 h-5 shrink-0" /> },
    { id: NavTab.Books, label: t.navBooks, icon: <BookOpen className="w-5 h-5 shrink-0" /> },
    {
      id: NavTab.Tools,
      label: pickLangText(lang, 'Free Tools', 'ነጻ መሣሪያዎች', 'أدوات مجانية', 'Meeshaalee', 'መሳርሒታት'),
      icon: <Wrench className="w-5 h-5 shrink-0" />,
    },
    { id: NavTab.Settings, label: t.navSettings, icon: <Settings className="w-5 h-5 shrink-0" /> },
  ];

  const getCategoryIcon = (category: string): React.ReactNode => {
    const key = String(category ?? '').trim().toLowerCase();
    if (key === 'all') return <Layers className="w-3.5 h-3.5 shrink-0" />;
    if (/(tech|software|code|ai|compute|dev)/.test(key)) {
      return <Cpu className="w-3.5 h-3.5 shrink-0" />;
    }
    if (/(science|lab|bio|chem|phys|research)/.test(key)) {
      return <FlaskConical className="w-3.5 h-3.5 shrink-0" />;
    }
    if (/(engineer|system|arch|hardware|infra)/.test(key)) {
      return <Wrench className="w-3.5 h-3.5 shrink-0" />;
    }
    if (/(mobile|android|ios|app|phone)/.test(key)) {
      return <Smartphone className="w-3.5 h-3.5 shrink-0" />;
    }
    if (/(security|privacy|auth|drm|safe|cyber)/.test(key)) {
      return <ShieldCheck className="w-3.5 h-3.5 shrink-0" />;
    }
    if (/(studio|design|ui|ux|art|media|craft)/.test(key)) {
      return <Palette className="w-3.5 h-3.5 shrink-0" />;
    }
    if (/(general|edu|study|guide|news|world)/.test(key)) {
      return <Globe className="w-3.5 h-3.5 shrink-0" />;
    }
    return <Tag className="w-3.5 h-3.5 shrink-0" />;
  };

  const renderSkeleton = () => (
    <div className="space-y-8" aria-busy="true" aria-label="Loading Gerd Hub content">
      {/* Hero Banner Carousel Shimmer */}
      <div className="rounded-[20px] bg-white dark:bg-[#121826] border border-slate-200/80 dark:border-white/10 overflow-hidden min-h-[250px] sm:min-h-[300px] p-6 sm:p-8 flex flex-col justify-end gap-3 brand-shimmer animate-pulse">
        <div className="h-6 w-28 rounded-lg bg-emerald-500/20" />
        <div className="h-7 w-3/4 max-w-md rounded-lg bg-slate-200 dark:bg-white/10" />
        <div className="h-4 w-2/3 max-w-sm rounded-lg bg-slate-200/75 dark:bg-white/[0.07]" />
        <div className="h-10 w-36 rounded-xl bg-emerald-500/25 mt-1" />
      </div>

      {/* Video Downloader Gradient Border Shimmer Card */}
      <div className="p-[1px] rounded-[20px] bg-gradient-to-br from-emerald-500/30 via-slate-200/70 to-teal-500/25 dark:from-emerald-500/30 dark:via-white/10 dark:to-sky-500/25">
        <div className="rounded-[19px] bg-white dark:bg-[#121826] p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 dark:bg-emerald-500/20 brand-shimmer animate-pulse shrink-0" />
            <div className="space-y-2 flex-1 max-w-md">
              <div className="h-4 w-48 rounded-lg bg-slate-200 dark:bg-white/10 brand-shimmer animate-pulse" />
              <div className="h-3 w-64 max-w-full rounded-lg bg-slate-200/80 dark:bg-white/[0.07] brand-shimmer animate-pulse" />
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="h-11 flex-1 rounded-xl bg-slate-200 dark:bg-white/[0.07] brand-shimmer animate-pulse" />
            <div className="h-11 w-full sm:w-28 rounded-xl bg-emerald-600/25 dark:bg-emerald-500/25 brand-shimmer animate-pulse" />
          </div>
        </div>
      </div>

      {/* Section Header + Shimmer Blog Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="h-5 w-44 rounded-lg bg-slate-200 dark:bg-white/10 brand-shimmer animate-pulse" />
            <div className="h-3 w-60 max-w-full rounded-lg bg-slate-200/75 dark:bg-white/[0.07] brand-shimmer animate-pulse" />
          </div>
          <div className="h-4 w-16 rounded-lg bg-emerald-500/20 brand-shimmer animate-pulse shrink-0" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-[20px] bg-white dark:bg-[#121826] border border-slate-200/80 dark:border-white/10 overflow-hidden"
            >
              <div className="aspect-video bg-slate-200 dark:bg-white/[0.06] brand-shimmer animate-pulse" />
              <div className="p-4 space-y-2.5">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-16 rounded bg-emerald-500/25 brand-shimmer animate-pulse" />
                  <div className="h-3 w-20 rounded bg-slate-200 dark:bg-white/10 brand-shimmer animate-pulse" />
                </div>
                <div className="h-4 w-5/6 rounded bg-slate-200 dark:bg-white/10 brand-shimmer animate-pulse" />
                <div className="h-3 w-2/3 rounded bg-slate-200/80 dark:bg-white/[0.07] brand-shimmer animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Shimmer Apps Row */}
      <div className="space-y-4">
        <div className="h-5 w-36 rounded-lg bg-slate-200 dark:bg-white/10 brand-shimmer animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-[20px] bg-white dark:bg-[#121826] border border-slate-200/80 dark:border-white/10 p-4 flex items-start gap-3.5"
            >
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 dark:bg-emerald-500/20 brand-shimmer animate-pulse shrink-0" />
              <div className="flex-1 space-y-2.5 pt-1">
                <div className="h-4 w-3/4 rounded bg-slate-200 dark:bg-white/10 brand-shimmer animate-pulse" />
                <div className="h-3 w-1/2 rounded bg-slate-200/80 dark:bg-white/[0.07] brand-shimmer animate-pulse" />
                <div className="h-3 w-2/3 rounded bg-slate-200/70 dark:bg-white/[0.06] brand-shimmer animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh-safe flex flex-col relative bg-[#F6F7F9] dark:bg-[#0B0F19] bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.06),transparent_55%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.11),transparent_55%)]">
      {/* Offline Banner */}
      {!isOnline && (
        <div className="bg-amber-600 text-white text-xs font-medium px-4 py-2 text-center">
          {t.offlineBanner}
        </div>
      )}

      {/* Top Header: Clean two-row layout on mobile (< 640px), single-row on desktop */}
      <header className="sticky top-0 z-40 h-auto sm:h-16 bg-white/85 dark:bg-[#0B0F19]/85 backdrop-blur-xl border-b border-slate-200/80 dark:border-white/10 transition-colors duration-200">
        {/* Row 1: Brand + Desktop Search + Compact Actions */}
        <div className="max-w-7xl mx-auto h-13 sm:h-16 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4">
          {/* Brand Logo (5x rapid tap opens Admin Studio) */}
          <button
            type="button"
            onClick={handleLogoTap}
            aria-label="Gerd Hub"
            className="flex items-center gap-1.5 sm:gap-2 shrink-0 min-h-[40px] sm:min-h-[44px] pe-0.5 text-start rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 cursor-pointer select-none active:scale-95 transition-transform duration-200"
          >
            <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[#121826] border border-white/10 shadow-sm flex items-center justify-center shrink-0">
              <svg className="w-4 h-4 sm:w-5 sm:h-5" viewBox="0 0 512 512" fill="none" aria-hidden="true">
                <path
                  d="M256 112C176.47 112 112 176.47 112 256C112 335.53 176.47 400 256 400C328.94 400 389.18 345.78 398.67 275.4H256V224H400V256"
                  stroke="#10B981"
                  strokeWidth="44"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="256" cy="256" r="24" fill="#34D399" />
              </svg>
            </span>
            <span className="font-display font-bold text-sm sm:text-lg tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap">
              Gerd Hub
            </span>
          </button>

          {/* Desktop Search Bar (>= 640px) */}
          <div className="hidden sm:block flex-1 max-w-md min-w-0">
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute start-3 w-4 h-4 text-slate-400 dark:text-slate-500" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                aria-label={t.searchAriaLabel}
                className="w-full h-11 ps-9 pe-10 rounded-xl text-sm bg-slate-100/80 dark:bg-[#121826]/90 text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 border border-slate-200/80 dark:border-white/10 focus:outline-none focus:border-emerald-500/70 transition-colors duration-200"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute end-0 min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Right Action Controls: Free Tools, Consulting (Desktop), Support/Donate, Offline (Desktop), Install (Desktop), 5-Language Dropdown, Theme Toggle */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Free Tools Direct Navigation Button */}
            <button
              type="button"
              onClick={() => handleNavigateTools()}
              aria-label="Free Tools Hub"
              className={`min-h-[40px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-xl border text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1 sm:gap-1.5 shadow-sm active:scale-95 transition-all duration-150 cursor-pointer shrink-0 whitespace-nowrap ${
                activeTab === NavTab.Tools && !legalRoute && !downloadSlug && !searchQuery
                  ? 'bg-emerald-600 border-emerald-500 text-white'
                  : 'border-slate-200/85 dark:border-white/10 bg-white/80 dark:bg-[#121826]/90 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span className="hidden sm:inline">
                {pickLangText(lang, 'Free Tools', 'ነጻ መሣሪያዎች', 'أدوات مجانية', 'Meeshaalee', 'መሳርሒታት')}
              </span>
              <span className="sm:hidden">
                {pickLangText(lang, 'Tools', 'መሣሪያዎች', 'أدوات', 'Meeshaalee', 'መሳርሒታት')}
              </span>
            </button>
            {siteFeatures.premium_consulting && consultingSettings.is_open && (
              <button
                type="button"
                onClick={() => handleOpenConsulting()}
                aria-label={t.consultingTitle}
                className="hidden sm:inline-flex min-h-[44px] px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold items-center gap-1.5 shadow-sm active:scale-95 transition-all duration-150 cursor-pointer shrink-0 whitespace-nowrap"
              >
                <Briefcase className="w-3.5 h-3.5 shrink-0" />
                <span>{t.consultingHeaderBtn}</span>
              </button>
            )}

            {siteFeatures.support_donations && supportSettings.is_active && (
              <button
                type="button"
                onClick={() => handleOpenSupport()}
                aria-label={t.supportModalTitle}
                className="min-h-[40px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 text-[11px] sm:text-xs font-bold inline-flex items-center gap-1 sm:gap-1.5 shadow-sm shadow-amber-500/25 active:scale-95 transition-all duration-150 cursor-pointer shrink-0 whitespace-nowrap"
              >
                <Heart className="w-3.5 h-3.5 fill-slate-950 shrink-0" />
                <span className="sm:hidden">
                  {pickLangText(lang, 'Donate', 'ለግሱ', 'تبرع', 'Deeggari', 'ደግፉ')}
                </span>
                <span className="hidden sm:inline">{t.headerSupportBtn}</span>
              </button>
            )}

            {/* Offline Saved Library Quick Link (md+) */}
            <button
              type="button"
              onClick={() => setShowOfflineLibraryModal(true)}
              title={t.offlineLibraryTitle}
              aria-label={t.offlineLibraryTitle}
              className="hidden md:inline-flex min-h-[44px] px-3 rounded-xl border border-slate-200/85 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/[0.06] text-slate-700 dark:text-slate-200 text-xs font-semibold items-center gap-1.5 active:scale-95 transition-all duration-150 cursor-pointer shrink-0 whitespace-nowrap"
            >
              <WifiOff className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span className="hidden lg:inline">
                {pickLangText(
                  lang,
                  'Offline',
                  'ከመስመር ውጭ',
                  'بدون إنترنت',
                  'Intarneeta Malee',
                  'ብዘይ ኢንተርነት'
                )}
              </span>
            </button>

            {!isInstalled && (
              <button
                type="button"
                onClick={() => setShowInstallModal(true)}
                aria-label={t.installDrawerTitle}
                className="hidden md:inline-flex min-h-[44px] px-3 rounded-xl bg-emerald-600/10 hover:bg-emerald-600/20 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold items-center gap-1.5 active:scale-95 transition-all duration-150 cursor-pointer shrink-0 whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t.headerInstallBtn}</span>
              </button>
            )}

            <LanguageDropdown
              lang={lang}
              onChangeLanguage={handleLanguageChange}
              ariaLabel={t.appLanguage}
            />

            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={t.appearanceTheme}
              className="min-h-[40px] min-w-[40px] sm:min-h-[44px] sm:min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#121826]/90 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 active:scale-95 transition-all duration-200 cursor-pointer shrink-0"
            >
              {isDark ? <Sun className="w-4 h-4 sm:w-5 sm:h-5" /> : <Moon className="w-4 h-4 sm:w-5 sm:h-5" />}
            </button>
          </div>
        </div>

        {/* Row 2 (Mobile < 640px): Full-width Search Bar */}
        <div className="sm:hidden px-3 pb-2">
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute start-3 w-4 h-4 text-slate-400 dark:text-slate-500" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchAriaLabel}
              className="w-full h-10 ps-9 pe-10 rounded-xl text-xs bg-slate-100/90 dark:bg-[#121826]/90 text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 border border-slate-200/80 dark:border-white/10 focus:outline-none focus:border-emerald-500/70 transition-colors duration-200"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute end-0 min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Scrollable Content */}
      <main
        {...touchHandlers}
        className={`relative flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-4 overscroll-y-contain ${
          hasVisibleStickyAd && currentTrack
            ? 'pb-56'
            : hasVisibleStickyAd || currentTrack
              ? 'pb-40'
              : 'pb-24'
        }`}
      >
        {/* Pull-to-Refresh Indicator */}
        {(pullDistance > 0 || isRefreshing) && (
          <div
            aria-live="polite"
            style={{
              transform: `translateY(${Math.max(0, pullDistance - 40)}px)`,
              opacity: Math.min(1, pullDistance / 48),
            }}
            className="pointer-events-none flex justify-center mb-2 transition-transform duration-150"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 px-3.5 py-1.5 shadow-sm text-xs font-medium text-slate-700 dark:text-slate-200">
              <RefreshCw
                className={`w-3.5 h-3.5 text-emerald-500 ${
                  isRefreshing ? 'animate-spin' : ''
                }`}
                style={
                  !isRefreshing
                    ? { transform: `rotate(${Math.min(180, pullDistance * 3)}deg)` }
                    : undefined
                }
              />
              <span>
                {isRefreshing
                  ? t.syncingContent
                  : isThresholdReached
                    ? t.releaseToRefresh
                    : t.pullToRefresh}
              </span>
            </div>
          </div>
        )}

        <div
          style={{
            transform: pullDistance > 0 ? `translateY(${Math.round(pullDistance * 0.35)}px)` : undefined,
          }}
          className="transition-transform duration-150"
        >
          {!downloadSlug && <AdTopBanner config={topAdConfig} lang={lang} />}

          {!legalRoute && !downloadSlug && !q && (
            <SmartMobileAppBanner
              lang={lang}
              featuredApp={apps[0] || null}
              onOpenApp={handleOpenAppDetail}
              onNavigateApps={() => handleSwitchTab(NavTab.Apps)}
              onOpenInstallModal={() => setShowInstallModal(true)}
            />
          )}

          {downloadSlug && !q ? (
            <div key={`download-${downloadSlug}`} className="gerd-page-enter">
              <TemplateDownloadPage
                slug={downloadSlug}
                lang={lang}
                topAdConfig={topAdConfig}
                feedAdConfig={feedAdConfig}
                onNavigate={(path) => {
                  setDownloadSlug(null);
                  if (path.startsWith('/tools/')) {
                    handleNavigateTools(path.slice('/tools/'.length) as FreeToolId);
                  } else if (path === '/tools') {
                    handleNavigateTools();
                  } else {
                    navigateToPath(path as LegalRoutePath | '/');
                  }
                }}
                onToast={pushToast}
              />
            </div>
          ) : legalRoute && !q ? (
            <div key={`legal-${legalRoute}`} className="gerd-page-enter">
              {legalRoute === '/privacy-policy' ? (
                <PrivacyPolicyPage
                  lang={lang}
                  onBackHome={() => navigateToPath('/')}
                  onNavigatePath={navigateToPath}
                />
              ) : legalRoute === '/terms-of-service' ? (
                <TermsOfServicePage
                  lang={lang}
                  onBackHome={() => navigateToPath('/')}
                  onNavigatePath={navigateToPath}
                />
              ) : (
                <AboutContactPage
                  lang={lang}
                  onBackHome={() => navigateToPath('/')}
                  onNavigatePath={navigateToPath}
                  onToast={pushToast}
                />
              )}
            </div>
          ) : loading ? (
            renderSkeleton()
          ) : activeTag && !q ? (
            <div key={`tag-${activeTag}`} className="space-y-8 gerd-page-enter">
              <div className="rounded-[20px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      {t.tagFilterTitle}
                    </p>
                    <h1 className="font-display font-bold text-xl sm:text-2xl tracking-tight text-slate-900 dark:text-slate-50">
                      #{activeTag}
                    </h1>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {tagMatchedNews.length + tagMatchedApps.length + tagMatchedBooks.length}{' '}
                      {t.matches}
                    </span>
                    <button
                      type="button"
                      onClick={handleClearTag}
                      className="min-h-[44px] px-3.5 rounded-xl border border-slate-200/85 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/[0.06] text-xs font-semibold cursor-pointer"
                    >
                      {t.clearTagFilter}
                    </button>
                  </div>
                </div>
                <SeoTagChips tags={allCatalogTags} lang={lang} onSelectTag={handleSelectTag} />
              </div>

              {tagMatchedNews.length > 0 && (
                <section>
                  <h2 className="font-display font-semibold text-base mb-3">
                    {t.blogPageTitle}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {tagMatchedNews.map((item) => (
                      <NewsCard
                        key={item.id}
                        item={item}
                        onSelect={handleOpenNewsArticle}
                        lang={lang}
                        isOfflineSaved={offlineArticleIds.has(item.id)}
                        isBookmarked={bookmarkedIdSet.has(item.id)}
                        onToggleBookmark={handleToggleBookmark}
                      />
                    ))}
                  </div>
                </section>
              )}

              {tagMatchedApps.length > 0 && (
                <section>
                  <h2 className="font-display font-semibold text-base mb-3">
                    {t.appsPageTitle}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {tagMatchedApps.map((item) => (
                      <AppCard
                        key={item.id}
                        item={item}
                        onSelect={handleOpenAppDetail}
                        lang={lang}
                      />
                    ))}
                  </div>
                </section>
              )}

              {tagMatchedBooks.length > 0 && (
                <section>
                  <h2 className="font-display font-semibold text-base mb-3">
                    {t.digitalBooksTitle}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {tagMatchedBooks.map((item) => (
                      <BookCard
                        key={item.id}
                        item={item}
                        onSelect={handleOpenBookDetail}
                        lang={lang}
                      />
                    ))}
                  </div>
                </section>
              )}

              {tagMatchedNews.length + tagMatchedApps.length + tagMatchedBooks.length === 0 && (
                <div className="my-10 rounded-[20px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-8 text-center max-w-md mx-auto">
                  <p className="font-display font-semibold text-base mb-1">
                    {t.noResultsTitle}
                  </p>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                    {t.noResultsDesc}
                  </p>
                  <button
                    type="button"
                    onClick={handleClearTag}
                    className="min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold cursor-pointer"
                  >
                    {t.clearTagFilter}
                  </button>
                </div>
              )}
            </div>
          ) : q ? (
            /* Global Search Results Across All Categories */
            <div className="space-y-8">
              <div className="flex items-baseline justify-between gap-4">
                <h1 className="font-display font-bold text-xl sm:text-2xl tracking-tight">
                  {t.resultsFor} &ldquo;{searchQuery}&rdquo;
                </h1>
                <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                  {filteredNews.length +
                    filteredApps.length +
                    filteredBooks.length +
                    filteredMedia.length}{' '}
                  {t.matches}
                </span>
              </div>

              {filteredNews.length > 0 && (
                <section>
                  <h2 className="font-display font-semibold text-base mb-3">
                    {t.blogPageTitle}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredNews.map((item) => (
                      <NewsCard
                        key={item.id}
                        item={item}
                        onSelect={handleOpenNewsArticle}
                        lang={lang}
                        isOfflineSaved={offlineArticleIds.has(item.id)}
                        isBookmarked={bookmarkedIdSet.has(item.id)}
                        onToggleBookmark={handleToggleBookmark}
                      />
                    ))}
                  </div>
                </section>
              )}

              {filteredApps.length > 0 && (
                <section>
                  <h2 className="font-display font-semibold text-base mb-3">
                    {t.appsPageTitle}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredApps.map((item) => (
                      <AppCard
                        key={item.id}
                        item={item}
                        onSelect={handleOpenAppDetail}
                        lang={lang}
                      />
                    ))}
                  </div>
                </section>
              )}

              {filteredBooks.length > 0 && (
                <section>
                  <h2 className="font-display font-semibold text-base mb-3">
                    {t.digitalBooksTitle}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {filteredBooks.map((item) => (
                      <BookCard
                        key={item.id}
                        item={item}
                        onSelect={handleOpenBookDetail}
                        lang={lang}
                      />
                    ))}
                  </div>
                </section>
              )}

              {filteredMedia.length > 0 && (
                <section>
                  <h2 className="font-display font-semibold text-base mb-3">
                    {t.mediaGalleryTitle}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredMedia.map((item) => (
                      <MediaCard
                        key={item.id}
                        item={item}
                        onSelect={(m) =>
                          m.type === 'audio' ? playTrack(m) : setSelectedMedia(m)
                        }
                        lang={lang}
                        isActiveAudio={
                          item.type === 'audio' && currentTrack?.id === item.id
                        }
                        isPlayingAudio={isPlaying}
                      />
                    ))}
                  </div>
                </section>
              )}

              {filteredNews.length +
                filteredApps.length +
                filteredBooks.length +
                filteredMedia.length ===
                0 && (
                <div className="my-12 rounded-[20px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-8 text-center max-w-md mx-auto">
                  <p className="font-display font-semibold text-base mb-1">
                    {t.noResultsTitle}
                  </p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {t.noResultsDesc}
                  </p>
                </div>
              )}
            </div>
          ) : activeTab === NavTab.Home ? (
            /* Unified Home Discovery Feed */
            <div key="tab-home" className="space-y-8 gerd-page-enter">
              {/* Featured Hero Banner Carousel */}
              <HeroCarousel
                lang={lang}
                news={news}
                apps={apps}
                books={books}
                onOpenNews={handleOpenNewsArticle}
                onOpenApp={handleOpenAppDetail}
                onOpenBook={handleOpenBookDetail}
                onNavigateTab={(kind) =>
                  handleSwitchTab(
                    kind === 'news'
                      ? NavTab.News
                      : kind === 'apps'
                        ? NavTab.Apps
                        : NavTab.Books
                  )
                }
              />

              {/* Continue Reading & Recent Activity Horizontal Shelf */}
              <ContinueReadingShelf
                entries={continueReading}
                lang={lang}
                onResumeEntry={handleResumeContinueEntry}
                onRemoveEntry={handleRemoveContinueEntry}
              />

              {/* Premium Consulting Floating Action Card */}
              {siteFeatures.premium_consulting && consultingSettings.is_open && (
                <ConsultingSpotlightCard
                  lang={lang}
                  packages={consultingPackages}
                  settings={consultingSettings}
                  onOpenConsulting={handleOpenConsulting}
                />
              )}

              {/* Community Support & Donation Showcase Card */}
              {siteFeatures.support_donations && supportSettings.is_active && (
                <SupportSpotlightCard
                  lang={lang}
                  settings={supportSettings}
                  onOpenSupport={handleOpenSupport}
                />
              )}

              {/* Public Media Link Resolver (Hidden in Strict Policy Mode) & AI Background Remover Studio */}
              {(!adPolicySettings.strictMode || siteFeatures.ai_background_remover) && (
                <div
                  className={
                    !adPolicySettings.strictMode && siteFeatures.ai_background_remover
                      ? 'grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch'
                      : 'w-full'
                  }
                >
                  {!adPolicySettings.strictMode && (
                    <MediaDownloaderCard lang={lang} onToast={pushToast} />
                  )}
                  {siteFeatures.ai_background_remover && (
                    <BackgroundRemoverCard
                      lang={lang}
                      onOpenStudio={() => setShowBgRemoverModal(true)}
                    />
                  )}
                </div>
              )}

              {/* Request an App or Book Showcase Card */}
              {siteFeatures.community_requests && (
                <section className="rounded-[22px] bg-gradient-to-br from-indigo-500/10 via-emerald-500/5 to-transparent dark:from-indigo-500/15 dark:to-[#121826] border border-indigo-500/30 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <span className="w-11 h-11 rounded-2xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30 flex items-center justify-center shrink-0">
                      <FileQuestion className="w-6 h-6" />
                    </span>
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                          {pickLangText(
                            lang,
                            'Community Request',
                            'የማህበረሰብ ጥያቄ',
                            'طلب المجتمع',
                            'Gaaffii Hawaasaa',
                            'ሕቶ ማሕበረሰብ'
                          )}
                        </span>
                      </div>
                      <h2 className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-slate-50">
                        {t.requestResourceTitle}
                      </h2>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {pickLangText(
                          lang,
                          "Can't find an educational book, syllabus, or Android tool? Submit a request and our curators will upload it free.",
                          'በGerd Hub ላይ ያላገኙትን ማንኛውንም የትምህርት መጽሐፍ፣ አንድሮይድ አፕ ወይም መመሪያ ይጠይቁን፤ አዘጋጅተን በነጻ እንጭነዋለን።',
                          'لم تجد كتابًا تعليميًا أو منهجًا أو تطبيق أندرويد؟ أرسل طلبًا وسيقوم فريقنا برفعه مجانًا.',
                          'Kitaaba barnootaa, silabasii ykn appii Android hin argannee? Gaaffii ergaa, gareen keenya bilisaan isiniif fe’a.',
                          'ናይ ትምህርቲ መጽሓፍ፣ ስርዓተ-ትምህርቲ ወይ ናይ ኣንድሮይድ ኣፕ ስኢንኩምዶ? ሕቶ ስደዱልና እሞ ብነጻ ክንጽዕኖ ኢና።'
                        )}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowResourceRequestModal(true)}
                    className="min-h-[44px] px-5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0 whitespace-nowrap shadow-sm active:scale-95"
                  >
                    <span>{t.requestResourceBtn}</span>
                    <ChevronRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
                  </button>
                </section>
              )}

              {/* Latest Education Blog Section */}
              <section>
                <div className="mb-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <h1 className="font-display font-bold text-xl sm:text-2xl tracking-tight text-slate-900 dark:text-slate-50">
                      {t.latestBlogTitle}
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                      {t.latestBlogSubtitle}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSwitchTab(NavTab.News)}
                    className="min-h-[44px] px-2.5 text-xs sm:text-sm font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 whitespace-nowrap active:scale-95 transition-transform cursor-pointer shrink-0"
                  >
                    <span>{t.seeAll}</span>
                    <ChevronRight className="w-4 h-4 rtl:rotate-180" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {news.slice(0, 4).map((item, idx) => (
                    <React.Fragment key={item.id}>
                      <NewsCard
                        item={item}
                        onSelect={handleOpenNewsArticle}
                        lang={lang}
                        isOfflineSaved={offlineArticleIds.has(item.id)}
                        isBookmarked={bookmarkedIdSet.has(item.id)}
                        onToggleBookmark={handleToggleBookmark}
                      />
                      {(idx + 1) % 4 === 0 && (
                        <AdNativeFeedCard
                          config={feedAdConfig}
                          lang={lang}
                          slotIndex={0}
                          className="col-span-full"
                        />
                      )}
                    </React.Fragment>
                  ))}
                  {news.length > 0 && news.length < 4 && (
                    <AdNativeFeedCard
                      config={feedAdConfig}
                      lang={lang}
                      slotIndex={0}
                      className="col-span-full"
                    />
                  )}
                </div>
              </section>

              {/* Featured Apps Section */}
              <section>
                <div className="mb-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <h2 className="font-display font-bold text-lg sm:text-xl tracking-tight text-slate-900 dark:text-slate-50">
                      {t.featuredAppsTitle}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                      {t.featuredAppsSubtitle}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSwitchTab(NavTab.Apps)}
                    className="min-h-[44px] px-2.5 text-xs sm:text-sm font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 whitespace-nowrap active:scale-95 transition-transform cursor-pointer shrink-0"
                  >
                    <span>{t.seeAll}</span>
                    <ChevronRight className="w-4 h-4 rtl:rotate-180" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {apps.slice(0, 4).map((item, idx) => (
                    <React.Fragment key={item.id}>
                      <AppCard
                        item={item}
                        onSelect={handleOpenAppDetail}
                        lang={lang}
                      />
                      {(idx + 1) % 4 === 0 && (
                        <AdNativeFeedCard
                          config={feedAdConfig}
                          lang={lang}
                          slotIndex={1}
                          className="col-span-full"
                        />
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </section>

              <AdFeedBanner config={feedAdConfig} lang={lang} />

              {/* Digital Books Section */}
              <section>
                <div className="mb-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <h2 className="font-display font-bold text-lg sm:text-xl tracking-tight text-slate-900 dark:text-slate-50">
                      {t.digitalBooksTitle}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                      {t.digitalBooksSubtitle}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSwitchTab(NavTab.Books)}
                    className="min-h-[44px] px-2.5 text-xs sm:text-sm font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 whitespace-nowrap active:scale-95 transition-transform cursor-pointer shrink-0"
                  >
                    <span>{t.seeAll}</span>
                    <ChevronRight className="w-4 h-4 rtl:rotate-180" />
                  </button>
                </div>

                <div className="flex gap-4 overflow-x-auto no-scrollbar pb-1 md:grid md:grid-cols-4 md:overflow-visible">
                  {books.slice(0, 4).map((item) => (
                    <div key={item.id} className="w-52 shrink-0 md:w-auto">
                      <BookCard item={item} onSelect={handleOpenBookDetail} lang={lang} />
                    </div>
                  ))}
                </div>
              </section>

              {/* Curated Lo-Fi & Ambient Focus Audio Section */}
              {audioTracks.length > 0 && (
                <section>
                  <div className="mb-3.5 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <h2 className="font-display font-bold text-lg sm:text-xl tracking-tight text-slate-900 dark:text-slate-50 flex items-center gap-2">
                        <Headphones className="w-5 h-5 text-emerald-500 shrink-0" />
                        <span>{t.ambientAudioTitle}</span>
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                        {t.ambientAudioSubtitle}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {audioTracks.map((item) => (
                      <MediaCard
                        key={item.id}
                        item={item}
                        onSelect={playTrack}
                        lang={lang}
                        isActiveAudio={currentTrack?.id === item.id}
                        isPlayingAudio={isPlaying}
                      />
                    ))}
                  </div>
                </section>
              )}

              {/* Media Showcase Section */}
              {visualMedia.length > 0 && (
                <section>
                  <div className="mb-3.5 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <h2 className="font-display font-bold text-lg sm:text-xl tracking-tight text-slate-900 dark:text-slate-50">
                        {t.mediaGalleryTitle}
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                        {t.mediaGallerySubtitle}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {visualMedia.map((item) => (
                      <MediaCard
                        key={item.id}
                        item={item}
                        onSelect={setSelectedMedia}
                        lang={lang}
                      />
                    ))}
                  </div>
                </section>
              )}
            </div>
          ) : activeTab === NavTab.News ? (
            <div key={`tab-news-${activeBlogCategory}`} className="gerd-page-enter">
              <div className="mb-4 flex items-baseline justify-between gap-4">
                <div>
                  <h1 className="font-display font-bold text-xl sm:text-2xl tracking-tight">
                    {t.blogPageTitle}
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                    {t.blogPageSubtitle}
                  </p>
                </div>
                <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                  {filteredBlogByCategory.length} {t.postsUnit}
                </span>
              </div>

              {/* Horizontal Scrolling Category Filter Chip Bar */}
              <div
                role="tablist"
                aria-label={t.blogCategoryFilterLabel}
                className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 mb-5"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeBlogCategory === 'ALL'}
                  onClick={() => handleSelectBlogCategory('ALL')}
                  className={`shrink-0 whitespace-nowrap min-h-[44px] px-3.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all duration-150 active:scale-95 cursor-pointer inline-flex items-center gap-1.5 ${
                    activeBlogCategory === 'ALL'
                      ? 'bg-emerald-600 text-white border-emerald-500 shadow-sm'
                      : 'bg-white dark:bg-[#121826] text-slate-600 dark:text-slate-300 border-slate-200/85 dark:border-white/10 hover:border-emerald-500/50 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <span
                    className={
                      activeBlogCategory === 'ALL'
                        ? 'text-white'
                        : 'text-emerald-600 dark:text-emerald-400'
                    }
                  >
                    {getCategoryIcon('all')}
                  </span>
                  <span>{t.allCategories}</span>
                </button>
                {blogCategories.map((category) => {
                  const isActive =
                    String(activeBlogCategory ?? '').toLowerCase() ===
                    String(category ?? '').toLowerCase();
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleSelectBlogCategory(category)}
                      className={`shrink-0 whitespace-nowrap min-h-[44px] px-3.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all duration-150 active:scale-95 cursor-pointer inline-flex items-center gap-1.5 ${
                        isActive
                          ? 'bg-emerald-600 text-white border-emerald-500 shadow-sm'
                          : 'bg-white dark:bg-[#121826] text-slate-600 dark:text-slate-300 border-slate-200/85 dark:border-white/10 hover:border-emerald-500/50 hover:text-slate-900 dark:hover:text-slate-100'
                      }`}
                    >
                      <span
                        className={
                          isActive
                            ? 'text-white'
                            : 'text-emerald-600 dark:text-emerald-400'
                        }
                      >
                        {getCategoryIcon(category)}
                      </span>
                      <span>{category}</span>
                    </button>
                  );
                })}
              </div>

              {filteredBlogByCategory.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredBlogByCategory.map((item, idx) => (
                    <React.Fragment key={item.id}>
                      <NewsCard
                        item={item}
                        onSelect={handleOpenNewsArticle}
                        lang={lang}
                        isOfflineSaved={offlineArticleIds.has(item.id)}
                        isBookmarked={bookmarkedIdSet.has(item.id)}
                        onToggleBookmark={handleToggleBookmark}
                      />
                      {(idx + 1) % 4 === 0 && (
                        <AdNativeFeedCard
                          config={feedAdConfig}
                          lang={lang}
                          slotIndex={Math.floor(idx / 4)}
                          className="col-span-full"
                        />
                      )}
                    </React.Fragment>
                  ))}
                  {filteredBlogByCategory.length > 0 && filteredBlogByCategory.length < 4 && (
                    <AdNativeFeedCard
                      config={feedAdConfig}
                      lang={lang}
                      slotIndex={0}
                      className="col-span-full"
                    />
                  )}
                </div>
              ) : (
                <div className="my-10 rounded-[20px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-8 text-center max-w-md mx-auto">
                  <p className="font-display font-semibold text-base mb-1">
                    {t.noCategoryPostsTitle}
                  </p>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                    {t.noCategoryPostsDesc}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleSelectBlogCategory('ALL')}
                    className="min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold active:scale-95 transition-all cursor-pointer"
                  >
                    {t.showAllCategories}
                  </button>
                </div>
              )}
            </div>
          ) : activeTab === NavTab.Apps ? (
            <div key="tab-apps" className="gerd-page-enter">
              <div className="mb-5 flex items-baseline justify-between gap-4">
                <div>
                  <h1 className="font-display font-bold text-xl sm:text-2xl tracking-tight">
                    {t.appsPageTitle}
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                    {t.appsPageSubtitle}
                  </p>
                </div>
                <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                  {apps.length} {t.appsUnit}
                </span>
              </div>
              {siteFeatures.ai_background_remover && (
                <div className="mb-5">
                  <BackgroundRemoverCard
                    lang={lang}
                    onOpenStudio={() => setShowBgRemoverModal(true)}
                    compact
                  />
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {apps.map((item, idx) => (
                  <React.Fragment key={item.id}>
                    <AppCard
                      item={item}
                      onSelect={handleOpenAppDetail}
                      lang={lang}
                    />
                    {(idx + 1) % 4 === 0 && (
                      <AdNativeFeedCard
                        config={feedAdConfig}
                        lang={lang}
                        slotIndex={Math.floor(idx / 4)}
                        className="col-span-full"
                      />
                    )}
                  </React.Fragment>
                ))}
                {apps.length > 0 && apps.length < 4 && (
                  <AdNativeFeedCard
                    config={feedAdConfig}
                    lang={lang}
                    slotIndex={0}
                    className="col-span-full"
                  />
                )}
              </div>
            </div>
          ) : activeTab === NavTab.Books ? (
            <div key="tab-books" className="gerd-page-enter">
              <div className="mb-5 flex items-baseline justify-between gap-4">
                <div>
                  <h1 className="font-display font-bold text-xl sm:text-2xl tracking-tight">
                    {t.booksPageTitle}
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                    {t.booksPageSubtitle}
                  </p>
                </div>
                <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                  {books.length} {t.booksUnit}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {books.map((item) => (
                  <BookCard
                    key={item.id}
                    item={item}
                    onSelect={handleOpenBookDetail}
                    lang={lang}
                  />
                ))}
              </div>
            </div>
          ) : activeTab === NavTab.Tools ? (
            <div key="tab-tools" className="gerd-page-enter">
              <FreeToolsHub
                lang={lang}
                activeToolId={activeToolId}
                onSelectTool={handleSelectTool}
                onLaunchBgRemover={() => setShowBgRemoverModal(true)}
                onToast={pushToast}
              />
            </div>
          ) : (
            <div key="tab-settings" className="gerd-page-enter">
              <SettingsView
                isDark={isDark}
                onToggleTheme={handleToggleTheme}
                fontSize={fontSize}
                onChangeFontSize={handleFontSizeChange}
                lang={lang}
                onChangeLanguage={handleLanguageChange}
                bookmarks={bookmarks}
                onOpenBookmarkedArticle={handleOpenNewsArticle}
                onRemoveBookmark={handleRemoveBookmark}
                readingHistory={readingHistory}
                onOpenHistoryArticle={handleOpenNewsArticle}
                onRemoveHistoryItem={handleRemoveHistoryItem}
                onClearHistory={handleClearHistory}
                onCacheCleared={() => {
                  setOfflineArticleIds(new Set());
                  setBookmarks([]);
                  setReadingHistory([]);
                  clearContinueReading();
                  setContinueReading([]);
                  void loadCatalog();
                }}
                onNavigatePath={navigateToPath}
                onOpenConsulting={
                  siteFeatures.premium_consulting && consultingSettings.is_open
                    ? () => handleOpenConsulting()
                    : undefined
                }
                onOpenSupport={
                  siteFeatures.support_donations && supportSettings.is_active
                    ? () => handleOpenSupport()
                    : undefined
                }
                onOpenInstallModal={() => setShowInstallModal(true)}
                onOpenOfflineLibrary={() => setShowOfflineLibraryModal(true)}
                onOpenResourceRequest={
                  siteFeatures.community_requests
                    ? () => setShowResourceRequestModal(true)
                    : undefined
                }
                onToast={pushToast}
              />
            </div>
          )}

          {/* Website Footer with Clear Navigation Links */}
          <footer className="mt-12 rounded-[20px] bg-white/85 dark:bg-[#121826]/85 border border-slate-200/85 dark:border-white/10 px-5 sm:px-7 py-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="space-y-1.5 max-w-md">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#121826] border border-white/10 flex items-center justify-center shrink-0">
                    <svg className="w-3.5 h-3.5" viewBox="0 0 512 512" fill="none" aria-hidden="true">
                      <path
                        d="M256 112C176.47 112 112 176.47 112 256C112 335.53 176.47 400 256 400C328.94 400 389.18 345.78 398.67 275.4H256V224H400V256"
                        stroke="#10B981"
                        strokeWidth="44"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <circle cx="256" cy="256" r="24" fill="#34D399" />
                    </svg>
                  </span>
                  <span className="font-display font-bold text-sm text-slate-900 dark:text-slate-100">
                    Gerd Hub
                  </span>
                  <span className="text-slate-300 dark:text-white/20" aria-hidden="true">·</span>
                  <a
                    href="mailto:promptdotai@gmail.com"
                    className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
                  >
                    promptdotai@gmail.com
                  </a>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {t.footerTagline}
                </p>
              </div>

              <nav
                aria-label="Footer legal and company links"
                className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm font-semibold"
              >
                <a
                  href="/privacy-policy"
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    navigateToPath('/privacy-policy');
                  }}
                  className={`min-h-[44px] inline-flex items-center transition-colors hover:text-emerald-600 dark:hover:text-emerald-400 ${
                    legalRoute === '/privacy-policy'
                      ? 'text-emerald-600 dark:text-emerald-400 underline underline-offset-4'
                      : 'text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {t.privacyPolicyNav}
                </a>
                <a
                  href="/terms-of-service"
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    navigateToPath('/terms-of-service');
                  }}
                  className={`min-h-[44px] inline-flex items-center transition-colors hover:text-emerald-600 dark:hover:text-emerald-400 ${
                    legalRoute === '/terms-of-service'
                      ? 'text-emerald-600 dark:text-emerald-400 underline underline-offset-4'
                      : 'text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {t.termsOfServiceNav}
                </a>
                {siteFeatures.premium_consulting && consultingSettings.is_open && (
                  <a
                    href="/consulting"
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      e.preventDefault();
                      handleOpenConsulting();
                    }}
                    className="min-h-[44px] inline-flex items-center transition-colors text-emerald-600 dark:text-emerald-400 hover:underline"
                  >
                    {t.consultingTitle}
                  </a>
                )}
                {siteFeatures.support_donations && supportSettings.is_active && (
                  <a
                    href="/support"
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      e.preventDefault();
                      handleOpenSupport();
                    }}
                    className="min-h-[44px] inline-flex items-center transition-colors text-amber-600 dark:text-amber-400 hover:underline"
                  >
                    {t.supportModalTitle}
                  </a>
                )}
                <a
                  href="/about"
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    navigateToPath('/about');
                  }}
                  className={`min-h-[44px] inline-flex items-center transition-colors hover:text-emerald-600 dark:hover:text-emerald-400 ${
                    legalRoute === '/about'
                      ? 'text-emerald-600 dark:text-emerald-400 underline underline-offset-4'
                      : 'text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {t.aboutContactNav}
                </a>
                <a
                  href="/tools"
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    handleNavigateTools();
                  }}
                  className={`min-h-[44px] inline-flex items-center transition-colors hover:text-emerald-600 dark:hover:text-emerald-400 ${
                    activeTab === NavTab.Tools && !legalRoute && !downloadSlug
                      ? 'text-emerald-600 dark:text-emerald-400 underline underline-offset-4'
                      : 'text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {pickLangText(lang, 'Free Tools', 'ነጻ መሣሪያዎች', 'أدوات مجانية', 'Meeshaalee', 'መሳርሒታት')}
                </a>
              </nav>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-200/80 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <span>© 2026 Gerd Hub. All rights reserved.</span>
              <span className="font-mono">v2.0.0 · Web &amp; Mobile Resource Platform</span>
            </div>
          </footer>
        </div>
      </main>

      {/* Fixed 6-Tab Bottom Navigation Bar */}
      <nav
        aria-label="Primary sections"
        className="fixed bottom-0 left-0 right-0 z-40 bg-white/80 dark:bg-[#0B0F19]/80 backdrop-blur-xl border-t border-slate-200/80 dark:border-white/10 pb-safe transition-colors duration-200"
      >
        <div className="max-w-3xl mx-auto h-16 grid grid-cols-6 items-center px-1">
          {navItems.map((nav) => {
            const active = activeTab === nav.id && !searchQuery && !legalRoute && !downloadSlug;
            return (
              <button
                key={nav.id}
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  handleSwitchTab(nav.id);
                }}
                className={`group h-full min-h-[44px] px-0.5 flex flex-col items-center justify-center gap-0.5 transition-all duration-200 active:scale-95 cursor-pointer ${
                  active
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <span
                  className={`px-3.5 py-1 rounded-full transition-all duration-200 flex items-center justify-center ${
                    active
                      ? 'bg-emerald-500/15 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 scale-110 -translate-y-0.5 shadow-sm'
                      : 'group-hover:bg-slate-100 dark:group-hover:bg-white/[0.06]'
                  }`}
                >
                  {nav.icon}
                </span>
                <span
                  className={`text-[10px] sm:text-[11px] tracking-tight leading-[1.35] text-center line-clamp-1 max-w-full transition-colors duration-200 ${
                    active ? 'font-semibold' : 'font-medium'
                  }`}
                >
                  {nav.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <AdStickyBottomBanner
        config={stickyAdConfig}
        lang={lang}
        dismissed={stickyAdDismissed}
        onDismiss={() => setStickyAdDismissed(true)}
        strictMode={adPolicySettings.strictMode}
      />

      <PersistentMiniPlayer
        lang={lang}
        hasStickyBannerAbove={hasVisibleStickyAd}
      />

      {/* Floating Back to Top Button on Long Scrollable Feeds */}
      {showBackToTop && !anyModalOpen && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label={t.backToTopLabel}
          title={t.backToTopLabel}
          className={`fixed end-4 z-[35] w-11 h-11 rounded-2xl bg-white/90 dark:bg-[#121826]/90 backdrop-blur-xl border border-slate-200/85 dark:border-white/15 text-slate-700 dark:text-slate-100 hover:border-emerald-500/60 hover:text-emerald-600 dark:hover:text-emerald-400 shadow-lg flex items-center justify-center active:scale-95 transition-all duration-150 cursor-pointer ${
            hasVisibleStickyAd && currentTrack
              ? 'bottom-[calc(13rem+env(safe-area-inset-bottom,0px))]'
              : hasVisibleStickyAd || currentTrack
                ? 'bottom-[calc(9rem+env(safe-area-inset-bottom,0px))]'
                : 'bottom-[calc(5rem+env(safe-area-inset-bottom,0px))]'
          }`}
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}

      {/* Detail Modals & Viewers */}
      {selectedNews && (
        <NewsDetailModal
          key={selectedNews.id}
          article={selectedNews}
          allNews={news}
          allApps={apps}
          allBooks={books}
          onClose={handleCloseDetailModal}
          onOpenNews={handleOpenNewsArticle}
          onOpenApp={handleOpenAppDetail}
          onOpenBook={handleOpenBookDetail}
          onNavigate={handleNavigateInternal}
          onSelectTag={handleSelectTag}
          onRatingUpdated={() => setRatingRevision((r) => r + 1)}
          onReadingProgress={handleArticleReadingProgress}
          onToast={pushToast}
          isBookmarked={bookmarkedIdSet.has(selectedNews.id)}
          onToggleBookmark={handleToggleBookmark}
          onOfflineStatusChange={(articleId, saved) => {
            setOfflineArticleIds((prev) => {
              const next = new Set(prev);
              if (saved) next.add(articleId);
              else next.delete(articleId);
              return next;
            });
          }}
          allowComments={siteFeatures.user_comments}
          lang={lang}
        />
      )}

      {selectedApp && (
        <AppDetailModal
          key={selectedApp.id}
          app={selectedApp}
          allNews={news}
          allApps={apps}
          allBooks={books}
          countdownAdConfig={feedAdConfig}
          strictMode={adPolicySettings.strictMode}
          onClose={handleCloseDetailModal}
          onOpenNews={handleOpenNewsArticle}
          onOpenApp={handleOpenAppDetail}
          onOpenBook={handleOpenBookDetail}
          onSelectTag={handleSelectTag}
          onRatingUpdated={() => setRatingRevision((r) => r + 1)}
          onDownloadsUpdated={(appId, nextCount) => {
            setApps((prev) => {
              const nextApps = prev.map((a) =>
                a.id === appId ? { ...a, downloads: nextCount } : a
              );
              writeCatalogSnapshot({ news, apps: nextApps, books, media });
              return nextApps;
            });
          }}
          onToast={pushToast}
          allowComments={siteFeatures.user_comments}
          lang={lang}
        />
      )}

      {selectedBook && (
        <BookDetailModal
          key={selectedBook.id}
          book={selectedBook}
          allNews={news}
          allApps={apps}
          allBooks={books}
          countdownAdConfig={feedAdConfig}
          strictMode={adPolicySettings.strictMode}
          onClose={handleCloseDetailModal}
          onStartReading={(bk, page) => handleStartPdfReader(bk, page)}
          onOpenNews={handleOpenNewsArticle}
          onOpenApp={handleOpenAppDetail}
          onOpenBook={handleOpenBookDetail}
          onSelectTag={handleSelectTag}
          onRatingUpdated={() => setRatingRevision((r) => r + 1)}
          onToast={pushToast}
          allowComments={siteFeatures.user_comments}
          lang={lang}
        />
      )}

      {activePdfReader && (
        <PdfReaderModal
          key={activePdfReader.book.id}
          book={activePdfReader.book}
          initialPage={activePdfReader.initialPage}
          allNews={news}
          allApps={apps}
          allBooks={books}
          onClose={handleCloseDetailModal}
          onPageProgress={(bk, pg, total) =>
            setContinueReading(recordContinueBook(bk, pg, total))
          }
          onOpenNews={handleOpenNewsArticle}
          onOpenApp={handleOpenAppDetail}
          onOpenBook={handleOpenBookDetail}
          onSelectTag={handleSelectTag}
          onRatingUpdated={() => setRatingRevision((r) => r + 1)}
          onToast={pushToast}
          lang={lang}
        />
      )}

      {selectedMedia && (
        <MediaLightboxModal
          item={selectedMedia}
          onClose={() => setSelectedMedia(null)}
          lang={lang}
        />
      )}

      {showAdminStudio && (
        <AdminStudioModal
          news={news}
          apps={apps}
          books={books}
          media={media}
          adConfigs={adConfigs}
          adPolicySettings={adPolicySettings}
          onUpdateAdPolicySettings={handleUpdateAdPolicySettings}
          consultingPackages={consultingPackages}
          consultingSettings={consultingSettings}
          onConsultingDataChanged={loadConsultingData}
          supportSettings={supportSettings}
          supporterPledges={supporterPledges}
          onSupportDataChanged={loadSupportData}
          siteFeatures={siteFeatures}
          onUpdateSiteFeatures={onUpdateSiteFeatures}
          onClose={() => {
            setShowAdminStudio(false);
            if (window.location.hash === '#admin') {
              history.replaceState(null, '', window.location.pathname + window.location.search);
            }
          }}
          onRefresh={loadCatalog}
          onToast={pushToast}
          lang={lang}
        />
      )}

      <ConsultingModal
        isOpen={showConsultingModal && siteFeatures.premium_consulting && consultingSettings.is_open}
        onClose={handleCloseConsulting}
        packages={consultingPackages}
        settings={consultingSettings}
        lang={lang}
        onToast={pushToast}
        initialPackageId={consultingPreselectPkgId}
      />

      <SupportModal
        isOpen={showSupportModal && siteFeatures.support_donations && supportSettings.is_active}
        onClose={handleCloseSupport}
        settings={supportSettings}
        lang={lang}
        onToast={pushToast}
        initialAmount={supportPresetAmount}
        initialCurrency={supportPresetCurrency}
      />

      <InstallAppModal
        isOpen={showInstallModal}
        onClose={() => setShowInstallModal(false)}
        canNativeInstall={canNativeInstall}
        isIOS={isIOS}
        onPromptNativeInstall={promptInstall}
        onInstalledSuccess={() => pushToast('Gerd Hub installed', 'success')}
        lang={lang}
      />

      <OfflineLibraryModal
        isOpen={showOfflineLibraryModal}
        onClose={() => setShowOfflineLibraryModal(false)}
        lang={lang}
        onOpenNews={handleOpenNewsArticle}
        onOpenBook={handleOpenBookDetail}
        onOpenApp={handleOpenAppDetail}
        onToast={pushToast}
      />

      <ResourceRequestModal
        isOpen={showResourceRequestModal && siteFeatures.community_requests}
        onClose={() => setShowResourceRequestModal(false)}
        lang={lang}
        onToast={pushToast}
      />

      <BackgroundRemoverModal
        isOpen={showBgRemoverModal && siteFeatures.ai_background_remover}
        onClose={() => setShowBgRemoverModal(false)}
        lang={lang}
        onToast={pushToast}
      />

      {/* Floating High-Conversion Android App Download Badge */}
      <FloatingAppDownloadBadge
        lang={lang}
        onOpenInstallModal={() => setShowInstallModal(true)}
      />

      {/* Interstitial Ad Bridge Hook */}
      <InterstitialAdController strictMode={adPolicySettings.strictMode} />

      {/* Toast Stack */}
      <div className="fixed top-16 sm:top-20 end-4 z-[95] flex flex-col gap-2 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role={toast.variant === 'error' ? 'alert' : 'status'}
            className={`pointer-events-auto max-w-sm rounded-xl px-4 py-2.5 text-xs sm:text-sm font-medium shadow-lg border ${
              toast.variant === 'success'
                ? 'bg-emerald-600 text-white border-emerald-500'
                : toast.variant === 'warning'
                  ? 'bg-amber-600 text-white border-amber-500'
                  : toast.variant === 'error'
                    ? 'bg-rose-600 text-white border-rose-500'
                    : 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-800 dark:border-slate-200'
            }`}
          >
            {toast.message}
          </div>
        ))}
      </div>
    </div>
  );
}
