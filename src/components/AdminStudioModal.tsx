import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Briefcase,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileCode2,
  FileQuestion,
  FileText,
  Heart,
  History,
  Loader2,
  Megaphone,
  MessageCircle,
  Pencil,
  Plus,
  RefreshCw,
  Send,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import { I18N } from '../i18n';
import {
  fetchResourceRequests,
  updateResourceRequestStatus,
  deleteResourceRequest,
  ResourceRequestItem,
} from '../services/resourceRequestService';
import { TelegramBroadcastModal } from './TelegramBroadcastModal';
import {
  appendSocialShareLog,
  disconnectSocialPlatform,
  fetchSocialStatus,
  loadSocialShareLogs,
  publishArticleToSocials,
  requestSocialAuthUrl,
} from '../services/socialApi';
import {
  buildReferralLeaderboard,
  DEFAULT_AD_CONFIGS,
  deleteHubRecord,
  deleteTemplateItem,
  fetchReferralVisits,
  fetchTemplates,
  getAdminReferralCode,
  getAdminSession,
  isDemoMode,
  saveAdConfig,
  saveAppPost,
  saveBookPost,
  saveMediaPost,
  saveNewsPost,
  saveTemplateItem,
  signInAdmin,
  signOutAdmin,
  uploadAssetFile,
} from '../services/supabaseClient';
import {
  AdConfig,
  AdPolicySettings,
  AdSlotId,
  AdminStudioTab,
  AppItem,
  AppLanguage,
  AppVersionHistory,
  BookItem,
  ConsultingPackage,
  ConsultingSettings,
  MediaItem,
  NewsItem,
  NewsMediaSlide,
  ReferralVisit,
  SocialPlatformId,
  SocialPlatformStatus,
  SocialShareRecord,
  SupportSettings,
  SupporterPledge,
  SiteFeatures,
  TemplateItem,
  DEFAULT_SITE_FEATURES,
} from '../types';
import {
  getCachedSiteFeatures,
  saveSiteFeatures,
} from '../services/siteFeaturesService';
import {
  isAndroidWebView,
  normalizeAdsTxt,
  getStoredAdPolicySettings,
  saveAdPolicySettings,
  DEFAULT_ADS_TXT_CONTENT,
} from '../utils/adCompliance';
import { formatPublishedDate } from '../utils/formatters';
import { generatePromoPost, PromoResourceInput } from '../utils/promoPost';
import { sanitizePlainText, sanitizeRichText, sanitizeUrl } from '../utils/sanitize';
import { optimizeImageToWebpSub130KB } from '../utils/imageCompressor';
import { AdminConsultingTab } from './AdminConsultingTab';
import { AdminSupportTab } from './AdminSupportTab';
import { SocialShareTab } from './SocialShareTab';

interface AdminStudioModalProps {
  news: NewsItem[];
  apps: AppItem[];
  books: BookItem[];
  media: MediaItem[];
  adConfigs: AdConfig[];
  consultingPackages: ConsultingPackage[];
  consultingSettings: ConsultingSettings;
  onConsultingDataChanged: () => Promise<void>;
  supportSettings: SupportSettings;
  supporterPledges: SupporterPledge[];
  onSupportDataChanged: () => Promise<void>;
  onClose: () => void;
  onRefresh: () => Promise<void>;
  onToast: (message: string, variant?: 'info' | 'success' | 'warning' | 'error') => void;
  lang?: AppLanguage;
  adPolicySettings?: AdPolicySettings;
  onUpdateAdPolicySettings?: (settings: AdPolicySettings) => Promise<void>;
  siteFeatures?: SiteFeatures;
  onUpdateSiteFeatures?: (features: Partial<SiteFeatures>) => Promise<void>;
}

export const AdminStudioModal: React.FC<AdminStudioModalProps> = ({
  news,
  apps,
  books,
  media,
  adConfigs,
  consultingPackages,
  consultingSettings,
  onConsultingDataChanged,
  supportSettings,
  supporterPledges,
  onSupportDataChanged,
  onClose,
  onRefresh,
  onToast,
  lang = 'en',
  adPolicySettings,
  onUpdateAdPolicySettings,
  siteFeatures,
  onUpdateSiteFeatures,
}) => {
  const t = I18N[lang];
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [isAdminAuthorized, setIsAdminAuthorized] = useState(false);
  const [loginEmail, setLoginEmail] = useState(isDemoMode ? 'admin@gerdhub.app' : '');
  const [loginPassword, setLoginPassword] = useState(isDemoMode ? 'demo-admin' : '');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [tab, setTab] = useState<AdminStudioTab>(AdminStudioTab.News);
  const [manageQuery, setManageQuery] = useState('');
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);

  // Referral analytics state
  const [referralVisits, setReferralVisits] = useState<ReferralVisit[]>([]);
  const [loadingReferrals, setLoadingReferrals] = useState(false);
  const [customRefCode, setCustomRefCode] = useState('');

  // Telegram broadcast & resource request states
  const [broadcastResource, setBroadcastResource] = useState<PromoResourceInput | null>(null);
  const [userRequests, setUserRequests] = useState<ResourceRequestItem[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(false);

  const loadRequests = useCallback(async () => {
    setLoadingRequests(true);
    try {
      const items = await fetchResourceRequests();
      setUserRequests(items);
    } finally {
      setLoadingRequests(false);
    }
  }, []);

  useEffect(() => {
    if (isAdminAuthorized) {
      void loadRequests();
    }
  }, [isAdminAuthorized, loadRequests]);

  // Google AdSense & AdMob Policy Compliance state
  const [adPolicy, setAdPolicy] = useState<AdPolicySettings>(() => {
    return adPolicySettings || getStoredAdPolicySettings();
  });
  const [savingPolicy, setSavingPolicy] = useState(false);
  const [adsTxtDraft, setAdsTxtDraft] = useState(() => (adPolicySettings?.adsTxtContent || adPolicy.adsTxtContent || DEFAULT_ADS_TXT_CONTENT));
  const [savingAdsTxt, setSavingAdsTxt] = useState(false);
  const isWebView = useMemo(() => isAndroidWebView(), []);

  useEffect(() => {
    if (adPolicySettings) {
      setAdPolicy(adPolicySettings);
      setAdsTxtDraft(adPolicySettings.adsTxtContent || DEFAULT_ADS_TXT_CONTENT);
    }
  }, [adPolicySettings]);

  const handleToggleStrictMode = async (newVal: boolean) => {
    setSavingPolicy(true);
    const updated: AdPolicySettings = {
      ...adPolicy,
      strictMode: newVal,
      updated_at: new Date().toISOString(),
    };
    setAdPolicy(updated);
    try {
      if (onUpdateAdPolicySettings) {
        await onUpdateAdPolicySettings(updated);
      } else {
        await saveAdPolicySettings(updated);
      }
      onToast(
        newVal ? t.strictPolicyBadgeActive : t.strictPolicyBadgeDisabled,
        'success'
      );
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to update policy settings', 'error');
    } finally {
      setSavingPolicy(false);
    }
  };

  const handleSaveAdsTxt = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAdsTxt(true);
    const cleaned = normalizeAdsTxt(adsTxtDraft);
    const updated: AdPolicySettings = {
      ...adPolicy,
      adsTxtContent: cleaned,
      updated_at: new Date().toISOString(),
    };
    setAdPolicy(updated);
    setAdsTxtDraft(cleaned);
    try {
      if (onUpdateAdPolicySettings) {
        await onUpdateAdPolicySettings(updated);
      } else {
        await saveAdPolicySettings(updated);
      }
      onToast(t.adsTxtSavedToast, 'success');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to save ads.txt', 'error');
    } finally {
      setSavingAdsTxt(false);
    }
  };

  // Site Feature Visibility Toggles state
  const [siteFeaturesState, setSiteFeaturesState] = useState<SiteFeatures>(() => {
    return siteFeatures || getCachedSiteFeatures();
  });

  useEffect(() => {
    if (siteFeatures) {
      setSiteFeaturesState(siteFeatures);
    }
  }, [siteFeatures]);

  const handleToggleFeature = async (key: keyof SiteFeatures, newVal: boolean) => {
    const updated: SiteFeatures = {
      ...siteFeaturesState,
      [key]: newVal,
      updated_at: new Date().toISOString(),
    };
    setSiteFeaturesState(updated);
    try {
      if (onUpdateSiteFeatures) {
        await onUpdateSiteFeatures(updated);
      } else {
        await saveSiteFeatures(updated);
      }
      onToast(`Feature "${String(key).replace(/_/g, ' ')}" set to ${newVal ? 'ON' : 'OFF'}`, 'success');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to update feature', 'error');
    }
  };

  // JSON Templates state
  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [loadingTemplates, setLoadingTemplates] = useState(false);
  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(null);
  const [templateTitle, setTemplateTitle] = useState('');
  const [templateSlug, setTemplateSlug] = useState('');
  const [templateFileName, setTemplateFileName] = useState('');
  const [templateSizeKb, setTemplateSizeKb] = useState<number>(24);
  const [templateDescription, setTemplateDescription] = useState('');
  const [templateJsonContent, setTemplateJsonContent] = useState('');
  const [jsonValidationError, setJsonValidationError] = useState<string | null>(null);
  const [savingTemplate, setSavingTemplate] = useState(false);
  const [copiedTemplateSlug, setCopiedTemplateSlug] = useState<string | null>(null);

  const slugify = (text: string) =>
    text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');

  const loadTemplates = useCallback(async () => {
    setLoadingTemplates(true);
    try {
      const items = await fetchTemplates();
      setTemplates(items);
    } catch (err) {
      console.error('Failed to load templates:', err);
    } finally {
      setLoadingTemplates(false);
    }
  }, []);

  useEffect(() => {
    if (isAdminAuthorized && tab === AdminStudioTab.Templates) {
      void loadTemplates();
    }
  }, [isAdminAuthorized, tab, loadTemplates]);

  const handleResetTemplateForm = () => {
    setEditingTemplateId(null);
    setTemplateTitle('');
    setTemplateSlug('');
    setTemplateFileName('');
    setTemplateSizeKb(24);
    setTemplateDescription('');
    setTemplateJsonContent('');
    setJsonValidationError(null);
  };

  const handleEditTemplate = (tpl: TemplateItem) => {
    setEditingTemplateId(tpl.id);
    setTemplateTitle(tpl.title);
    setTemplateSlug(tpl.slug);
    setTemplateFileName(tpl.file_name);
    setTemplateSizeKb(tpl.size_kb || 24);
    setTemplateDescription(tpl.description || '');
    setTemplateJsonContent(tpl.json_content || '');
    setJsonValidationError(null);
  };

  const handleJsonFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileName = file.name;
    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    setTemplateFileName(fileName);
    setTemplateSizeKb(sizeKb);

    if (!templateTitle) {
      const inferredTitle = fileName.replace(/\.json$/i, '').replace(/[-_]+/g, ' ');
      setTemplateTitle(inferredTitle);
      if (!templateSlug) {
        setTemplateSlug(slugify(inferredTitle));
      }
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = String(event.target?.result ?? '');
      setTemplateJsonContent(content);
      try {
        JSON.parse(content);
        setJsonValidationError(null);
        onToast(`Loaded ${fileName} (${sizeKb} KB)`, 'success');
      } catch (err) {
        setJsonValidationError(err instanceof Error ? err.message : 'Invalid JSON syntax');
        onToast('File loaded with JSON syntax errors', 'error');
      }
    };
    reader.onerror = () => {
      onToast('Failed to read file', 'error');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleSubmitTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!templateTitle.trim()) {
      onToast('Template title is required', 'error');
      return;
    }
    const slug = slugify(templateSlug || templateTitle);
    if (!slug) {
      onToast('Valid template slug is required', 'error');
      return;
    }
    const fileName = templateFileName.trim() || `${slug}.json`;

    // Validate JSON syntax
    try {
      JSON.parse(templateJsonContent || '{}');
      setJsonValidationError(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Invalid JSON syntax';
      setJsonValidationError(msg);
      onToast(`JSON Syntax Error: ${msg}`, 'error');
      return;
    }

    setSavingTemplate(true);
    try {
      const payload: Omit<TemplateItem, 'id' | 'created_at'> & { id?: string } = {
        title: templateTitle.trim(),
        slug,
        file_name: fileName,
        size_kb: templateSizeKb || 24,
        description: templateDescription.trim(),
        json_content: templateJsonContent.trim() || '{}',
      };
      if (editingTemplateId) {
        payload.id = editingTemplateId;
      }

      await saveTemplateItem(payload);
      onToast(
        editingTemplateId ? 'Template updated successfully' : 'New template published',
        'success'
      );
      handleResetTemplateForm();
      await loadTemplates();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to save template', 'error');
    } finally {
      setSavingTemplate(false);
    }
  };

  const handleDeleteTemplate = async (id: string, title: string) => {
    if (!window.confirm(`Delete template "${title}"? This cannot be undone.`)) return;
    try {
      await deleteTemplateItem(id);
      onToast(`Deleted template "${title}"`, 'success');
      await loadTemplates();
      if (editingTemplateId === id) {
        handleResetTemplateForm();
      }
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to delete template', 'error');
    }
  };

  const handleCopyDownloadUrl = (slug: string) => {
    const url = `${window.location.origin}/download/${slug}`;
    void navigator.clipboard.writeText(url);
    setCopiedTemplateSlug(slug);
    onToast(`Copied download URL: /download/${slug}`, 'success');
    setTimeout(() => setCopiedTemplateSlug(null), 2500);
  };

  // Ad Manager drafts state
  const [adDrafts, setAdDrafts] = useState<Record<AdSlotId, AdConfig>>(() => {
    const map = {} as Record<AdSlotId, AdConfig>;
    for (const def of DEFAULT_AD_CONFIGS) map[def.slot] = def;
    for (const cfg of adConfigs) map[cfg.slot] = cfg;
    return map;
  });
  const [savingAdSlot, setSavingAdSlot] = useState<AdSlotId | null>(null);
  const [adPreviewFailed, setAdPreviewFailed] = useState<Record<string, boolean>>({});
  const [apiOverlayLabel, setApiOverlayLabel] = useState<string | null>(null);

  // Social Media OAuth & one-click share state
  const [socialCallbackUrl, setSocialCallbackUrl] = useState(
    `${window.location.origin}/auth/callback`
  );
  const [socialPlatforms, setSocialPlatforms] = useState<SocialPlatformStatus[]>([
    {
      platform: 'x',
      label: 'X (Twitter)',
      configured: false,
      requiredEnvVars: ['X_CLIENT_ID', 'X_CLIENT_SECRET'],
      connected: false,
      account: null,
    },
    {
      platform: 'linkedin',
      label: 'LinkedIn',
      configured: false,
      requiredEnvVars: ['LINKEDIN_CLIENT_ID', 'LINKEDIN_CLIENT_SECRET'],
      connected: false,
      account: null,
    },
    {
      platform: 'facebook',
      label: 'Facebook Pages',
      configured: false,
      requiredEnvVars: ['META_APP_ID', 'META_APP_SECRET'],
      connected: false,
      account: null,
    },
  ]);
  const [loadingSocialStatus, setLoadingSocialStatus] = useState(false);
  const [socialShareLogs, setSocialShareLogs] = useState<SocialShareRecord[]>(() =>
    loadSocialShareLogs()
  );
  const [autoShareOnPublish, setAutoShareOnPublish] = useState(true);

  const runApiOperation = useCallback(
    async <T,>(label: string, task: () => Promise<T>): Promise<T> => {
      setApiOverlayLabel(label);
      try {
        return await task();
      } finally {
        setApiOverlayLabel(null);
      }
    },
    []
  );

  useEffect(() => {
    setAdDrafts((prev) => {
      const next = { ...prev };
      for (const cfg of adConfigs) {
        next[cfg.slot] = cfg;
      }
      return next;
    });
  }, [adConfigs]);

  // Edit targets
  const [editingNews, setEditingNews] = useState<NewsItem | null>(null);
  const [editingApp, setEditingApp] = useState<AppItem | null>(null);
  const [editingBook, setEditingBook] = useState<BookItem | null>(null);
  const [editingMedia, setEditingMedia] = useState<MediaItem | null>(null);

  // Education Blog Form State
  const [newsTitle, setNewsTitle] = useState('');
  const [newsTitleAr, setNewsTitleAr] = useState('');
  const [newsTitleOm, setNewsTitleOm] = useState('');
  const [newsTitleTi, setNewsTitleTi] = useState('');
  const [newsCategory, setNewsCategory] = useState('Engineering');
  const [newsCategoryAr, setNewsCategoryAr] = useState('');
  const [newsCategoryOm, setNewsCategoryOm] = useState('');
  const [newsCategoryTi, setNewsCategoryTi] = useState('');
  const [newsExcerpt, setNewsExcerpt] = useState('');
  const [newsExcerptAr, setNewsExcerptAr] = useState('');
  const [newsExcerptOm, setNewsExcerptOm] = useState('');
  const [newsExcerptTi, setNewsExcerptTi] = useState('');
  const [newsContent, setNewsContent] = useState('');
  const [newsContentAr, setNewsContentAr] = useState('');
  const [newsContentOm, setNewsContentOm] = useState('');
  const [newsContentTi, setNewsContentTi] = useState('');
  const [newsThumb, setNewsThumb] = useState('/assets/news-edge.svg');
  const [newsSlides, setNewsSlides] = useState<NewsMediaSlide[]>([
    { type: 'image', url: '/assets/news-edge.svg', caption: '' },
  ]);

  const connectedSocialPlatforms = useMemo(
    () => socialPlatforms.filter((p) => p.connected).map((p) => p.platform),
    [socialPlatforms]
  );

  // App Form State
  const [appTitle, setAppTitle] = useState('');
  const [appTitleAr, setAppTitleAr] = useState('');
  const [appTitleOm, setAppTitleOm] = useState('');
  const [appTitleTi, setAppTitleTi] = useState('');
  const [appDev, setAppDev] = useState('Gerd Labs');
  const [appVer, setAppVer] = useState('1.0.0');
  const [appSize, setAppSize] = useState('12.4');
  const [appCategory, setAppCategory] = useState('Utilities');
  const [appCategoryAr, setAppCategoryAr] = useState('');
  const [appCategoryOm, setAppCategoryOm] = useState('');
  const [appCategoryTi, setAppCategoryTi] = useState('');
  const [appDesc, setAppDesc] = useState('');
  const [appDescAr, setAppDescAr] = useState('');
  const [appDescOm, setAppDescOm] = useState('');
  const [appDescTi, setAppDescTi] = useState('');
  const [appIcon, setAppIcon] = useState('/assets/app-pulse.svg');
  const [appApk, setAppApk] = useState('/assets/kinetix-demo.apk');
  const [appShots, setAppShots] = useState('/assets/shot-1.svg, /assets/shot-2.svg');
  const [appPackageName, setAppPackageName] = useState('');
  const [appMinAndroid, setAppMinAndroid] = useState('Android 8.0+');
  const [appSha256, setAppSha256] = useState('');
  const [appVirusTotal, setAppVirusTotal] = useState('');
  const [appOldVersions, setAppOldVersions] = useState<AppVersionHistory[]>([]);
  const [newOldVerTag, setNewOldVerTag] = useState('');
  const [newOldVerSize, setNewOldVerSize] = useState('');
  const [newOldVerUrl, setNewOldVerUrl] = useState('');

  // Book Form State
  const [bookTitle, setBookTitle] = useState('');
  const [bookTitleAr, setBookTitleAr] = useState('');
  const [bookTitleOm, setBookTitleOm] = useState('');
  const [bookTitleTi, setBookTitleTi] = useState('');
  const [bookAuthor, setBookAuthor] = useState('');
  const [bookAuthorAr, setBookAuthorAr] = useState('');
  const [bookAuthorOm, setBookAuthorOm] = useState('');
  const [bookAuthorTi, setBookAuthorTi] = useState('');
  const [bookCategoryAr, setBookCategoryAr] = useState('');
  const [bookCategoryOm, setBookCategoryOm] = useState('');
  const [bookCategoryTi, setBookCategoryTi] = useState('');
  const [bookPages, setBookPages] = useState('4');
  const [bookDesc, setBookDesc] = useState('');
  const [bookDescAr, setBookDescAr] = useState('');
  const [bookDescOm, setBookDescOm] = useState('');
  const [bookDescTi, setBookDescTi] = useState('');
  const [bookCover, setBookCover] = useState('/assets/cover-systems.svg');
  const [bookPdf, setBookPdf] = useState('/books/distributed-systems.pdf');

  // Media Form State
  const [mediaType, setMediaType] = useState<'photo' | 'video' | 'audio'>('photo');
  const [mediaTitle, setMediaTitle] = useState('');
  const [mediaRes, setMediaRes] = useState('1920 × 1080');
  const [mediaCaption, setMediaCaption] = useState('');
  const [mediaFileUrl, setMediaFileUrl] = useState('/assets/media-desk.svg');
  const [mediaThumbUrl, setMediaThumbUrl] = useState('/assets/media-desk.svg');

  // Auto-Image Compressor & WebP Optimizer badge states
  const [newsImgBadge, setNewsImgBadge] = useState<string | null>(null);
  const [appImgBadge, setAppImgBadge] = useState<string | null>(null);
  const [appShotsBadge, setAppShotsBadge] = useState<string | null>(null);
  const [bookImgBadge, setBookImgBadge] = useState<string | null>(null);
  const [mediaImgBadge, setMediaImgBadge] = useState<string | null>(null);
  const [mediaThumbBadge, setMediaThumbBadge] = useState<string | null>(null);
  const [adImgBadge, setAdImgBadge] = useState<Record<string, string | null>>({});

  // Auto-sync blog thumbnail with article slider:
  // When the admin uploads or enters a Thumbnail URL, automatically populate/update
  // the first Article Slider entry with that exact image URL (replacing the default placeholder).
  const handleUpdateNewsThumb = (url: string) => {
    setNewsThumb(url);
    setNewsSlides((prev) => {
      if (!prev || prev.length === 0) {
        return [{ type: 'image', url, caption: '' }];
      }
      return [{ ...prev[0], type: 'image', url }, ...prev.slice(1)];
    });
  };

  const loadReferrals = useCallback(
    async (showOverlay = false) => {
      setLoadingReferrals(true);
      const execute = async () => {
        const visits = await fetchReferralVisits();
        setReferralVisits(visits);
      };
      try {
        if (showOverlay) {
          await runApiOperation(t.adminSyncingAnalytics, execute);
        } else {
          await execute();
        }
      } finally {
        setLoadingReferrals(false);
      }
    },
    [runApiOperation, t.adminSyncingAnalytics]
  );

  const loadSocialStatus = useCallback(async (showOverlay = false) => {
    setLoadingSocialStatus(true);
    const task = async () => {
      try {
        const res = await fetchSocialStatus();
        setSocialCallbackUrl(res.callbackUrl);
        setSocialPlatforms(res.platforms);
      } catch {
        // Keep default status if backend endpoint unavailable
      }
    };
    try {
      if (showOverlay) {
        await runApiOperation(t.adminProcessingRequest, task);
      } else {
        await task();
      }
    } finally {
      setLoadingSocialStatus(false);
    }
  }, [runApiOperation, t.adminProcessingRequest]);

  useEffect(() => {
    let mounted = true;
    getAdminSession()
      .then((session) => {
        if (!mounted) return;
        if (session.active && session.authorized) {
          const email = session.email || 'admin@gerdhub.app';
          setAdminEmail(email);
          setIsAdminAuthorized(true);
          setCustomRefCode(getAdminReferralCode(email));
          void loadReferrals();
          void loadSocialStatus();
        } else {
          setAdminEmail(null);
          setIsAdminAuthorized(false);
        }
        setCheckingAuth(false);
      })
      .catch(() => {
        if (!mounted) return;
        setAdminEmail(null);
        setIsAdminAuthorized(false);
        setCheckingAuth(false);
      });
    return () => {
      mounted = false;
    };
  }, [loadReferrals, loadSocialStatus]);

  useEffect(() => {
    if (adminEmail && isAdminAuthorized && tab === AdminStudioTab.Referrals) {
      void loadReferrals();
    }
    if (adminEmail && isAdminAuthorized && tab === AdminStudioTab.Social) {
      void loadSocialStatus();
    }
  }, [adminEmail, isAdminAuthorized, tab, loadReferrals, loadSocialStatus]);

  useEffect(() => {
    const handleOAuthMessage = (event: MessageEvent) => {
      const origin = event.origin;
      if (
        origin !== window.location.origin &&
        !origin.endsWith('.run.app') &&
        !origin.includes('localhost')
      ) {
        return;
      }
      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        void loadSocialStatus();
        onToast(t.socialConnectedToast, 'success');
      } else if (event.data?.type === 'OAUTH_AUTH_ERROR') {
        onToast(
          typeof event.data?.error === 'string'
            ? event.data.error
            : 'OAuth connection failed',
          'error'
        );
      }
    };
    window.addEventListener('message', handleOAuthMessage);
    return () => window.removeEventListener('message', handleOAuthMessage);
  }, [loadSocialStatus, onToast, t.socialConnectedToast]);

  const handleConnectSocial = async (platform: SocialPlatformId) => {
    try {
      const auth = await runApiOperation(t.adminProcessingRequest, () =>
        requestSocialAuthUrl(platform)
      );
      if (auth.error || !auth.url) {
        onToast(auth.error || 'OAuth server configuration missing', 'warning');
        return;
      }
      const popup = window.open(auth.url, 'oauth_popup', 'width=600,height=700');
      if (!popup) {
        onToast(t.socialPopupBlockedToast, 'warning');
      }
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to start OAuth flow', 'error');
    }
  };

  const handleDisconnectSocial = async (platform: SocialPlatformId) => {
    try {
      await runApiOperation(t.adminProcessingRequest, async () => {
        await disconnectSocialPlatform(platform);
        await loadSocialStatus();
      });
      onToast(t.socialDisconnectedToast, 'info');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to disconnect account', 'error');
    }
  };

  const handleOneClickShareArticle = async (
    article: NewsItem,
    targets: SocialPlatformId[],
    customNote?: string
  ) => {
    if (targets.length === 0) {
      onToast(t.socialNoConnectedWarning, 'warning');
      return;
    }
    try {
      const results = await runApiOperation(t.adminProcessingRequest, () =>
        publishArticleToSocials({ article, platforms: targets, customNote })
      );
      const record: SocialShareRecord = {
        id: `share-${Date.now()}`,
        articleId: article.id,
        articleTitle: article.title,
        sharedAt: new Date().toISOString(),
        results,
      };
      setSocialShareLogs(appendSocialShareLog(record));
      const allOk = results.every((r) => r.ok);
      onToast(
        allOk ? t.socialShareSuccessToast : t.socialSharePartialToast,
        allOk ? 'success' : 'warning'
      );
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to share article', 'error');
    }
  };

  const activeRefCode = useMemo(() => {
    if (customRefCode.trim()) {
      return customRefCode
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9_-]/g, '');
    }
    return adminEmail ? getAdminReferralCode(adminEmail) : 'ADMIN-GERD';
  }, [adminEmail, customRefCode]);

  const referralUrl = useMemo(() => {
    return `${window.location.origin}/?ref=${encodeURIComponent(activeRefCode)}`;
  }, [activeRefCode]);

  const referralStats = useMemo(() => {
    const countsByCode = new Map<string, number>();
    for (const visit of referralVisits) {
      const code = (visit.ref_code || 'UNKNOWN').toUpperCase();
      countsByCode.set(code, (countsByCode.get(code) || 0) + 1);
    }
    const sortedBreakdown = Array.from(countsByCode.entries()).sort((a, b) => b[1] - a[1]);
    return {
      total: referralVisits.length,
      ownClicks: countsByCode.get(activeRefCode) || 0,
      uniqueCodes: countsByCode.size,
      breakdown: sortedBreakdown,
    };
  }, [referralVisits, activeRefCode]);

  const leaderboard = useMemo(
    () => buildReferralLeaderboard(referralVisits),
    [referralVisits]
  );

  const handleCopyReferral = async () => {
    try {
      await navigator.clipboard.writeText(referralUrl);
      onToast(t.linkCopied, 'success');
    } catch {
      onToast(referralUrl, 'info');
    }
  };

  const handleCopyPromo = async (resource: PromoResourceInput) => {
    const promoText = generatePromoPost(resource, window.location.origin, activeRefCode);
    try {
      await navigator.clipboard.writeText(promoText);
      onToast(t.promoCopiedToast, 'success');
    } catch {
      onToast(promoText, 'info');
    }
  };

  const handleAuthRevokedIfNeeded = (err: unknown) => {
    const msg = err instanceof Error ? err.message : '';
    if (msg.startsWith('Unauthorized:') || msg.startsWith('Forbidden:')) {
      setAdminEmail(null);
      setIsAdminAuthorized(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setLoginError(null);
    const res = await runApiOperation(t.adminVerifying, () =>
      signInAdmin(loginEmail, loginPassword)
    );
    setSubmitting(false);
    if (!res.ok) {
      setIsAdminAuthorized(false);
      setLoginError(res.error || 'Login failed');
      return;
    }
    const email = res.email || loginEmail;
    setAdminEmail(email);
    setIsAdminAuthorized(true);
    if (!isDemoMode) {
      setLoginPassword('');
    }
    setCustomRefCode(getAdminReferralCode(email));
    onToast(t.adminUnlockedToast, 'success');
    void loadReferrals();
    void loadSocialStatus();
  };

  const handleSignOut = async () => {
    await runApiOperation(t.adminProcessingRequest, () => signOutAdmin());
    setAdminEmail(null);
    setIsAdminAuthorized(false);
    if (!isDemoMode) {
      setLoginPassword('');
    }
    onToast(t.adminSignedOutToast, 'info');
    onClose();
  };

  const resetNewsForm = () => {
    setEditingNews(null);
    setNewsTitle('');
    setNewsTitleAr('');
    setNewsTitleOm('');
    setNewsTitleTi('');
    setNewsCategory('Engineering');
    setNewsCategoryAr('');
    setNewsCategoryOm('');
    setNewsCategoryTi('');
    setNewsExcerpt('');
    setNewsExcerptAr('');
    setNewsExcerptOm('');
    setNewsExcerptTi('');
    setNewsContent('');
    setNewsContentAr('');
    setNewsContentOm('');
    setNewsContentTi('');
    setNewsThumb('/assets/news-edge.svg');
    setNewsSlides([{ type: 'image', url: '/assets/news-edge.svg', caption: '' }]);
    setNewsImgBadge(null);
  };

  const loadNewsForEdit = (item: NewsItem) => {
    setEditingNews(item);
    setNewsTitle(item.title);
    setNewsTitleAr(item.title_ar || '');
    setNewsTitleOm(item.title_om || '');
    setNewsTitleTi(item.title_ti || '');
    setNewsCategory(item.category);
    setNewsCategoryAr(item.category_ar || '');
    setNewsCategoryOm(item.category_om || '');
    setNewsCategoryTi(item.category_ti || '');
    setNewsExcerpt(item.excerpt);
    setNewsExcerptAr(item.excerpt_ar || '');
    setNewsExcerptOm(item.excerpt_om || '');
    setNewsExcerptTi(item.excerpt_ti || '');
    setNewsContent(item.content);
    setNewsContentAr(item.content_ar || '');
    setNewsContentOm(item.content_om || '');
    setNewsContentTi(item.content_ti || '');
    setNewsThumb(item.thumbnail_url);
    setNewsSlides(
      item.media_gallery?.length
        ? item.media_gallery
        : [{ type: 'image', url: item.thumbnail_url, caption: '' }]
    );
    setTab(AdminStudioTab.News);
  };

  const loadAppForEdit = (item: AppItem) => {
    setEditingApp(item);
    setAppTitle(item.title);
    setAppTitleAr(item.title_ar || '');
    setAppTitleOm(item.title_om || '');
    setAppTitleTi(item.title_ti || '');
    setAppDev(item.developer);
    setAppVer(item.version);
    setAppSize(String(item.size_mb));
    setAppCategory(item.category);
    setAppCategoryAr(item.category_ar || '');
    setAppCategoryOm(item.category_om || '');
    setAppCategoryTi(item.category_ti || '');
    setAppDesc(item.description);
    setAppDescAr(item.description_ar || '');
    setAppDescOm(item.description_om || '');
    setAppDescTi(item.description_ti || '');
    setAppIcon(item.icon_url);
    setAppApk(item.apk_url);
    setAppShots((item.screenshots || []).join(', '));
    setAppPackageName(item.package_name || '');
    setAppMinAndroid(item.min_android || 'Android 8.0+');
    setAppSha256(item.sha256_hash || '');
    setAppVirusTotal(item.virustotal_url || '');
    setAppOldVersions(Array.isArray(item.old_versions) ? [...item.old_versions] : []);
    setNewOldVerTag('');
    setNewOldVerSize('');
    setNewOldVerUrl('');
    setTab(AdminStudioTab.Apps);
  };

  const loadBookForEdit = (item: BookItem) => {
    setEditingBook(item);
    setBookTitle(item.title);
    setBookTitleAr(item.title_ar || '');
    setBookTitleOm(item.title_om || '');
    setBookTitleTi(item.title_ti || '');
    setBookAuthor(item.author);
    setBookAuthorAr(item.author_ar || '');
    setBookAuthorOm(item.author_om || '');
    setBookAuthorTi(item.author_ti || '');
    setBookCategoryAr(item.category_ar || '');
    setBookCategoryOm(item.category_om || '');
    setBookCategoryTi(item.category_ti || '');
    setBookPages(String(item.page_count));
    setBookDesc(item.description);
    setBookDescAr(item.description_ar || '');
    setBookDescOm(item.description_om || '');
    setBookDescTi(item.description_ti || '');
    setBookCover(item.cover_url);
    setBookPdf(item.pdf_url);
    setTab(AdminStudioTab.Books);
  };

  const loadMediaForEdit = (item: MediaItem) => {
    setEditingMedia(item);
    setMediaType(item.type);
    setMediaTitle(item.title);
    setMediaRes(item.resolution_or_duration);
    setMediaCaption(item.caption);
    setMediaFileUrl(item.file_url);
    setMediaThumbUrl(item.thumbnail_url || item.poster_url || item.file_url);
    setTab(AdminStudioTab.Media);
  };

  const handleSaveNews = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const cleanThumb = sanitizeUrl(newsThumb) || '/assets/news-edge.svg';
      let cleanSlides = newsSlides
        .map((s) => ({
          type: s.type,
          url: sanitizeUrl(s.url),
          caption: sanitizePlainText(s.caption || '', 240),
        }))
        .filter((s) => s.url.length > 0);

      // Guarantee the Education Blog thumbnail automatically populates the first slide of the carousel
      if (cleanSlides.length === 0) {
        cleanSlides = [{ type: 'image', url: cleanThumb, caption: '' }];
      } else if (cleanThumb && cleanThumb !== '/assets/news-edge.svg') {
        cleanSlides[0] = { ...cleanSlides[0], type: 'image', url: cleanThumb };
      }

      const savedArticle = await runApiOperation(t.savingLabel, async () => {
        const saved = await saveNewsPost({
          id: editingNews?.id || `news-${Date.now()}`,
          title: sanitizePlainText(newsTitle, 220),
          title_ar: newsTitleAr.trim() ? sanitizePlainText(newsTitleAr, 220) : undefined,
          title_om: newsTitleOm.trim() ? sanitizePlainText(newsTitleOm, 220) : undefined,
          title_ti: newsTitleTi.trim() ? sanitizePlainText(newsTitleTi, 220) : undefined,
          category: sanitizePlainText(newsCategory, 60) || 'General',
          category_ar: newsCategoryAr.trim() ? sanitizePlainText(newsCategoryAr, 60) : undefined,
          category_om: newsCategoryOm.trim() ? sanitizePlainText(newsCategoryOm, 60) : undefined,
          category_ti: newsCategoryTi.trim() ? sanitizePlainText(newsCategoryTi, 60) : undefined,
          excerpt: sanitizePlainText(newsExcerpt, 500),
          excerpt_ar: newsExcerptAr.trim() ? sanitizePlainText(newsExcerptAr, 500) : undefined,
          excerpt_om: newsExcerptOm.trim() ? sanitizePlainText(newsExcerptOm, 500) : undefined,
          excerpt_ti: newsExcerptTi.trim() ? sanitizePlainText(newsExcerptTi, 500) : undefined,
          content: sanitizeRichText(newsContent, 50_000),
          content_ar: newsContentAr.trim() ? sanitizeRichText(newsContentAr, 50_000) : undefined,
          content_om: newsContentOm.trim() ? sanitizeRichText(newsContentOm, 50_000) : undefined,
          content_ti: newsContentTi.trim() ? sanitizeRichText(newsContentTi, 50_000) : undefined,
          thumbnail_url: cleanThumb,
          media_gallery: cleanSlides,
          created_at: editingNews?.created_at,
        });
        await onRefresh();
        return saved;
      });
      onToast(editingNews ? 'Article updated' : 'Article published', 'success');

      if (!editingNews && autoShareOnPublish && connectedSocialPlatforms.length > 0) {
        await handleOneClickShareArticle(savedArticle, connectedSocialPlatforms);
      }

      resetNewsForm();
      setTab(AdminStudioTab.Manage);
    } catch (err) {
      handleAuthRevokedIfNeeded(err);
      onToast(err instanceof Error ? err.message : 'Failed to publish article', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveApp = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const cleanIcon = sanitizeUrl(appIcon) || '/assets/app-pulse.svg';
      const cleanApk = sanitizeUrl(appApk);
      if (!cleanApk) {
        throw new Error('Please provide a valid HTTP(S) or relative APK/Package URL.');
      }
      const cleanVirusTotal = appVirusTotal.trim() ? sanitizeUrl(appVirusTotal) : undefined;
      const cleanOldVersions: AppVersionHistory[] = appOldVersions
        .map((v) => ({
          version: sanitizePlainText(v.version, 40),
          size_mb: Number(v.size_mb) || 0,
          download_url: sanitizeUrl(v.download_url),
          release_date: v.release_date,
        }))
        .filter((v) => v.version.length > 0 && v.download_url.length > 0);

      await runApiOperation(t.savingLabel, async () => {
        await saveAppPost({
          id: editingApp?.id || `app-${Date.now()}`,
          title: sanitizePlainText(appTitle, 180),
          title_ar: appTitleAr.trim() ? sanitizePlainText(appTitleAr, 180) : undefined,
          title_om: appTitleOm.trim() ? sanitizePlainText(appTitleOm, 180) : undefined,
          title_ti: appTitleTi.trim() ? sanitizePlainText(appTitleTi, 180) : undefined,
          developer: sanitizePlainText(appDev, 120) || 'Gerd Labs',
          version: sanitizePlainText(appVer, 40) || '1.0.0',
          size_mb: Number(appSize) || 10,
          downloads: editingApp?.downloads ?? 0,
          category: sanitizePlainText(appCategory, 60) || 'Utilities',
          category_ar: appCategoryAr.trim() ? sanitizePlainText(appCategoryAr, 60) : undefined,
          category_om: appCategoryOm.trim() ? sanitizePlainText(appCategoryOm, 60) : undefined,
          category_ti: appCategoryTi.trim() ? sanitizePlainText(appCategoryTi, 60) : undefined,
          description: sanitizeRichText(appDesc, 20_000),
          description_ar: appDescAr.trim() ? sanitizeRichText(appDescAr, 20_000) : undefined,
          description_om: appDescOm.trim() ? sanitizeRichText(appDescOm, 20_000) : undefined,
          description_ti: appDescTi.trim() ? sanitizeRichText(appDescTi, 20_000) : undefined,
          icon_url: cleanIcon,
          thumbnail_url: cleanIcon,
          screenshots: appShots
            .split(/[,\n]/)
            .map((s) => sanitizeUrl(s))
            .filter(Boolean),
          apk_url: cleanApk,
          package_name: appPackageName.trim() ? sanitizePlainText(appPackageName, 120) : undefined,
          min_android: appMinAndroid.trim() ? sanitizePlainText(appMinAndroid, 80) : undefined,
          sha256_hash: appSha256.trim() ? sanitizePlainText(appSha256, 128) : undefined,
          virustotal_url: cleanVirusTotal,
          old_versions: cleanOldVersions.length > 0 ? cleanOldVersions : undefined,
          created_at: editingApp?.created_at,
        });
        await onRefresh();
      });
      onToast(editingApp ? 'App updated' : 'App published', 'success');
      setEditingApp(null);
      setAppTitle('');
      setAppTitleAr('');
      setAppTitleOm('');
      setAppTitleTi('');
      setAppCategoryAr('');
      setAppCategoryOm('');
      setAppCategoryTi('');
      setAppDesc('');
      setAppDescAr('');
      setAppDescOm('');
      setAppDescTi('');
      setAppPackageName('');
      setAppMinAndroid('Android 8.0+');
      setAppSha256('');
      setAppVirusTotal('');
      setAppOldVersions([]);
      setNewOldVerTag('');
      setNewOldVerSize('');
      setNewOldVerUrl('');
      setTab(AdminStudioTab.Manage);
    } catch (err) {
      handleAuthRevokedIfNeeded(err);
      onToast(err instanceof Error ? err.message : 'Failed to save app', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const cleanCover = sanitizeUrl(bookCover) || '/assets/cover-systems.svg';
      const cleanPdf = sanitizeUrl(bookPdf);
      if (!cleanPdf) {
        throw new Error('Please provide a valid HTTP(S) or relative PDF URL.');
      }
      await runApiOperation(t.savingLabel, async () => {
        await saveBookPost({
          id: editingBook?.id || `book-${Date.now()}`,
          title: sanitizePlainText(bookTitle, 200),
          title_ar: bookTitleAr.trim() ? sanitizePlainText(bookTitleAr, 200) : undefined,
          title_om: bookTitleOm.trim() ? sanitizePlainText(bookTitleOm, 200) : undefined,
          title_ti: bookTitleTi.trim() ? sanitizePlainText(bookTitleTi, 200) : undefined,
          author: sanitizePlainText(bookAuthor, 120) || 'Gerd Hub',
          author_ar: bookAuthorAr.trim() ? sanitizePlainText(bookAuthorAr, 120) : undefined,
          author_om: bookAuthorOm.trim() ? sanitizePlainText(bookAuthorOm, 120) : undefined,
          author_ti: bookAuthorTi.trim() ? sanitizePlainText(bookAuthorTi, 120) : undefined,
          category_ar: bookCategoryAr.trim() ? sanitizePlainText(bookCategoryAr, 60) : undefined,
          category_om: bookCategoryOm.trim() ? sanitizePlainText(bookCategoryOm, 60) : undefined,
          category_ti: bookCategoryTi.trim() ? sanitizePlainText(bookCategoryTi, 60) : undefined,
          page_count: Number(bookPages) || 1,
          description: sanitizeRichText(bookDesc, 20_000),
          description_ar: bookDescAr.trim() ? sanitizeRichText(bookDescAr, 20_000) : undefined,
          description_om: bookDescOm.trim() ? sanitizeRichText(bookDescOm, 20_000) : undefined,
          description_ti: bookDescTi.trim() ? sanitizeRichText(bookDescTi, 20_000) : undefined,
          cover_url: cleanCover,
          pdf_url: cleanPdf,
          reads_count: editingBook?.reads_count ?? 0,
          created_at: editingBook?.created_at,
        });
        await onRefresh();
      });
      onToast(editingBook ? 'Book updated' : 'Book published', 'success');
      setEditingBook(null);
      setBookTitle('');
      setBookTitleAr('');
      setBookTitleOm('');
      setBookTitleTi('');
      setBookAuthor('');
      setBookAuthorAr('');
      setBookAuthorOm('');
      setBookAuthorTi('');
      setBookCategoryAr('');
      setBookCategoryOm('');
      setBookCategoryTi('');
      setBookDesc('');
      setBookDescAr('');
      setBookDescOm('');
      setBookDescTi('');
      setTab(AdminStudioTab.Manage);
    } catch (err) {
      handleAuthRevokedIfNeeded(err);
      onToast(err instanceof Error ? err.message : 'Failed to save book', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const cleanFile = sanitizeUrl(mediaFileUrl);
      if (!cleanFile) {
        throw new Error('Please provide a valid HTTP(S) or relative media URL.');
      }
      const cleanThumb = sanitizeUrl(mediaThumbUrl) || cleanFile;
      await runApiOperation(t.savingLabel, async () => {
        await saveMediaPost({
          id: editingMedia?.id || `media-${Date.now()}`,
          type: mediaType,
          title: sanitizePlainText(mediaTitle, 180),
          resolution_or_duration: sanitizePlainText(mediaRes, 60),
          caption: sanitizeRichText(mediaCaption, 5000),
          file_url: cleanFile,
          thumbnail_url: cleanThumb,
          poster_url: mediaType === 'video' ? cleanThumb : undefined,
          views_count: editingMedia?.views_count ?? 0,
          created_at: editingMedia?.created_at,
        });
        await onRefresh();
      });
      onToast(editingMedia ? 'Media updated' : 'Media published', 'success');
      setEditingMedia(null);
      setMediaTitle('');
      setMediaCaption('');
      setTab(AdminStudioTab.Manage);
    } catch (err) {
      handleAuthRevokedIfNeeded(err);
      onToast(err instanceof Error ? err.message : 'Failed to save media', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const renderLoadingOverlay = () =>
    apiOverlayLabel ? (
      <div
        role="status"
        aria-live="assertive"
        aria-busy="true"
        className="fixed inset-0 z-[95] bg-slate-950/55 dark:bg-[#0B0F19]/75 backdrop-blur-sm flex items-center justify-center p-4"
      >
        <div className="w-full max-w-xs rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 shadow-2xl overflow-hidden">
          <div className="h-1 w-full bg-emerald-500/20 brand-shimmer" />
          <div className="px-6 py-5 flex flex-col items-center text-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <Loader2 className="w-5 h-5 animate-spin" />
            </div>
            <div className="space-y-1">
              <p className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100">
                {apiOverlayLabel}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.adminPleaseWait}
              </p>
            </div>
          </div>
        </div>
      </div>
    ) : null;

  if (checkingAuth) {
    return (
      <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 backdrop-blur-sm">
        <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Login Modal (enforces both authenticated session and public.admin_users authorization)
  if (!adminEmail || !isAdminAuthorized) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.adminSignInHeading}
        className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 pt-safe pb-safe"
        onClick={onClose}
      >
        <div
          className="w-full max-w-md max-h-dvh-modal overflow-y-auto rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-6 shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-display font-bold text-lg text-slate-900 dark:text-slate-100">
                {t.adminSignInHeading}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isDemoMode
                  ? 'Demo Mode active (Supabase env keys not set)'
                  : 'Supabase Auth · public.admin_users verified'}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.close}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {isDemoMode && (
            <div className="mb-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 px-3.5 py-2.5 text-xs text-emerald-700 dark:text-emerald-300">
              {t.adminDemoHint}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {t.adminLoginEmail}
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@gerdhub.app"
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {t.adminLoginPassword}
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>
            {loginError && <p className="text-xs text-rose-500 font-medium">{loginError}</p>}
            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold cursor-pointer"
            >
              {submitting ? t.adminVerifying : t.adminSignInBtn}
            </button>
          </form>
        </div>
        {renderLoadingOverlay()}
      </div>
    );
  }

  // Manage All Combined List
  const q = manageQuery.toLowerCase();
  const manageItems: {
    table: 'news' | 'apps' | 'books' | 'media';
    id: string;
    title: string;
    meta: string;
    promoPayload?: PromoResourceInput;
    onEdit: () => void;
  }[] = [
    ...news.map((n) => ({
      table: 'news' as const,
      id: n.id,
      title: n.title,
      meta: `${t.adminTabBlog} · ${n.category} · ${formatPublishedDate(n.created_at, lang)}`,
      promoPayload: { kind: 'news' as const, item: n },
      onEdit: () => loadNewsForEdit(n),
    })),
    ...apps.map((a) => ({
      table: 'apps' as const,
      id: a.id,
      title: a.title,
      meta: `${t.adminTabApps} · v${a.version} · ${formatPublishedDate(a.created_at, lang)}`,
      promoPayload: { kind: 'app' as const, item: a },
      onEdit: () => loadAppForEdit(a),
    })),
    ...books.map((b) => ({
      table: 'books' as const,
      id: b.id,
      title: b.title,
      meta: `${t.adminTabBooks} · ${b.author} · ${formatPublishedDate(b.created_at, lang)}`,
      promoPayload: { kind: 'book' as const, item: b },
      onEdit: () => loadBookForEdit(b),
    })),
    ...media.map((m) => ({
      table: 'media' as const,
      id: m.id,
      title: m.title,
      meta: `${
        m.type === 'audio'
          ? t.audioLabel
          : m.type === 'video'
            ? t.videoLabel
            : t.photoLabel
      } · ${formatPublishedDate(m.created_at, lang)}`,
      onEdit: () => loadMediaForEdit(m),
    })),
  ].filter((item) => !q || String(item?.title ?? '').toLowerCase().includes(q) || String(item?.meta ?? '').toLowerCase().includes(q));

  const tabs: { id: AdminStudioTab; label: string }[] = [
    {
      id: AdminStudioTab.News,
      label: editingNews ? t.adminTabEditBlog : t.adminTabBlog,
    },
    {
      id: AdminStudioTab.Apps,
      label: editingApp ? t.adminTabEditApp : t.adminTabApps,
    },
    {
      id: AdminStudioTab.Books,
      label: editingBook ? t.adminTabEditBook : t.adminTabBooks,
    },
    {
      id: AdminStudioTab.Media,
      label: editingMedia ? t.adminTabEditMedia : t.adminTabMedia,
    },
    {
      id: AdminStudioTab.Manage,
      label: `${t.adminTabManage} (${manageItems.length})`,
    },
    {
      id: AdminStudioTab.Referrals,
      label: t.adminTabReferrals,
    },
    {
      id: AdminStudioTab.Social,
      label: t.adminTabSocial,
    },
    {
      id: AdminStudioTab.Consulting,
      label: t.adminTabConsulting,
    },
    {
      id: AdminStudioTab.Support,
      label: t.adminTabSupport,
    },
    {
      id: AdminStudioTab.Requests,
      label: `Requests (${userRequests.length})`,
    },
    {
      id: AdminStudioTab.Ads,
      label: t.adminTabAds,
    },
    {
      id: AdminStudioTab.Templates,
      label: `Templates (${templates.length})`,
    },
    {
      id: AdminStudioTab.Features,
      label: 'Site Features',
    },
  ];

  const telegramShareHref = `https://t.me/share/url?url=${encodeURIComponent(
    referralUrl
  )}&text=${encodeURIComponent('Explore Gerd Hub — Education Blog, Apps & Digital Books')}`;

  const whatsappShareHref = `https://wa.me/?text=${encodeURIComponent(
    `Explore Gerd Hub — Education Blog, Apps & Digital Books: ${referralUrl}`
  )}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.adminStudioTitle}
      className="fixed inset-0 z-[80] flex flex-col bg-[#F6F7F9] dark:bg-[#0B0F19] text-slate-900 dark:text-slate-100 pt-safe pb-safe"
    >
      {/* Top Bar */}
      <div className="h-16 px-4 sm:px-6 bg-white dark:bg-[#121826] border-b border-slate-200/85 dark:border-white/10 flex items-center justify-between gap-4 shrink-0">
        <div className="min-w-0">
          <h2 className="font-display font-bold text-base sm:text-lg truncate">
            {t.adminStudioTitle}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
            {adminEmail} · {isDemoMode ? 'Demo Mode' : 'Supabase Live'}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleSignOut}
            className="min-h-[44px] px-3 rounded-xl border border-slate-200/85 dark:border-white/10 text-xs font-medium hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer whitespace-nowrap"
          >
            {t.adminSignOut}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-3.5 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            {t.close}
          </button>
        </div>
      </div>

      {/* Studio Tabs */}
      <div className="bg-white dark:bg-[#121826] border-b border-slate-200/85 dark:border-white/10 px-4 sm:px-6 overflow-x-auto no-scrollbar shrink-0">
        <div className="flex items-center gap-1 py-2 max-w-5xl mx-auto">
          {tabs.map((tabItem) => (
            <button
              key={tabItem.id}
              type="button"
              onClick={() => setTab(tabItem.id)}
              className={`min-h-[44px] px-3.5 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer flex items-center gap-1.5 ${
                tab === tabItem.id
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.06]'
              }`}
            >
              {tabItem.id === AdminStudioTab.Referrals && (
                <BarChart3 className="w-3.5 h-3.5" />
              )}
              {tabItem.id === AdminStudioTab.Social && (
                <Share2 className="w-3.5 h-3.5" />
              )}
              {tabItem.id === AdminStudioTab.Consulting && (
                <Briefcase className="w-3.5 h-3.5" />
              )}
              {tabItem.id === AdminStudioTab.Support && (
                <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
              )}
              {tabItem.id === AdminStudioTab.Requests && (
                <FileQuestion className="w-3.5 h-3.5 text-emerald-500" />
              )}
              {tabItem.id === AdminStudioTab.Ads && (
                <Megaphone className="w-3.5 h-3.5" />
              )}
              {tabItem.id === AdminStudioTab.Features && (
                <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-500" />
              )}
              <span>{tabItem.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Studio Body */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="max-w-5xl mx-auto">
          {tab === AdminStudioTab.News && (
            <form
              onSubmit={handleSaveNews}
              className="max-w-2xl rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-6 space-y-4"
            >
              <h3 className="font-display font-semibold text-base">
                {editingNews ? t.editBlogHeading : t.publishBlogHeading}
              </h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1.5">Headline Title</label>
                  <input
                    required
                    value={newsTitle}
                    onChange={(e) => setNewsTitle(e.target.value)}
                    placeholder="Study notes & educational guide"
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5">Category</label>
                  <input
                    required
                    list="blog-category-suggestions"
                    value={newsCategory}
                    onChange={(e) => setNewsCategory(e.target.value)}
                    placeholder="Tech, Science, General..."
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
                  />
                  <datalist id="blog-category-suggestions">
                    <option value="Tech" />
                    <option value="Science" />
                    <option value="General" />
                    <option value="Engineering" />
                    <option value="Mobile" />
                    <option value="Security" />
                    <option value="Studio" />
                  </datalist>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1.5">Excerpt</label>
                <input
                  required
                  value={newsExcerpt}
                  onChange={(e) => setNewsExcerpt(e.target.value)}
                  placeholder="Short summary displayed on cards..."
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1.5">Article Body Content</label>
                <textarea
                  required
                  rows={5}
                  value={newsContent}
                  onChange={(e) => setNewsContent(e.target.value)}
                  placeholder="Write the full article text..."
                  className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
                />
              </div>

              <div className="space-y-2.5">
                <details className="rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 p-4">
                  <summary className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 cursor-pointer select-none">
                    Optional Arabic Translation (العربية - اختياري)
                  </summary>
                  <div className="mt-3 space-y-3">
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-medium mb-1">Title (Arabic)</label>
                        <input
                          dir="rtl"
                          value={newsTitleAr}
                          onChange={(e) => setNewsTitleAr(e.target.value)}
                          placeholder="عنوان المقال بالعربية..."
                          className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium mb-1">Category (Arabic)</label>
                        <input
                          dir="rtl"
                          value={newsCategoryAr}
                          onChange={(e) => setNewsCategoryAr(e.target.value)}
                          placeholder="التقنية، التعليم..."
                          className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium mb-1">Excerpt (Arabic)</label>
                      <input
                        dir="rtl"
                        value={newsExcerptAr}
                        onChange={(e) => setNewsExcerptAr(e.target.value)}
                        placeholder="ملخص قصير للمقال بالعربية..."
                        className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium mb-1">Article Content (Arabic)</label>
                      <textarea
                        dir="rtl"
                        rows={3}
                        value={newsContentAr}
                        onChange={(e) => setNewsContentAr(e.target.value)}
                        placeholder="محتوى المقال الكامل بالعربية..."
                        className="w-full p-3 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                      />
                    </div>
                  </div>
                </details>

                <details className="rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 p-4">
                  <summary className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 cursor-pointer select-none">
                    Optional Afaan Oromoo Translation (Dirqama miti)
                  </summary>
                  <div className="mt-3 space-y-3">
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-medium mb-1">Title (Afaan Oromoo · title_om)</label>
                        <input
                          value={newsTitleOm}
                          onChange={(e) => setNewsTitleOm(e.target.value)}
                          placeholder="Mata duree barreeffamaa..."
                          className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium mb-1">Category (Afaan Oromoo)</label>
                        <input
                          value={newsCategoryOm}
                          onChange={(e) => setNewsCategoryOm(e.target.value)}
                          placeholder="Barnoota, Teeknooloojii..."
                          className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium mb-1">Excerpt (Afaan Oromoo)</label>
                      <input
                        value={newsExcerptOm}
                        onChange={(e) => setNewsExcerptOm(e.target.value)}
                        placeholder="Cuunfaa gabaabaa Afaan Oromootiin..."
                        className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium mb-1">Article Content (Afaan Oromoo · description/content_om)</label>
                      <textarea
                        rows={3}
                        value={newsContentOm}
                        onChange={(e) => setNewsContentOm(e.target.value)}
                        placeholder="Qabiyyee barreeffamaa guutuu..."
                        className="w-full p-3 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                      />
                    </div>
                  </div>
                </details>

                <details className="rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 p-4">
                  <summary className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 cursor-pointer select-none">
                    Optional Tigrinya Translation (ትግርኛ - ኣማራጺ)
                  </summary>
                  <div className="mt-3 space-y-3">
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-medium mb-1">Title (Tigrinya · title_ti)</label>
                        <input
                          value={newsTitleTi}
                          onChange={(e) => setNewsTitleTi(e.target.value)}
                          placeholder="ኣርእስቲ ጽሑፍ ብትግርኛ..."
                          className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium mb-1">Category (Tigrinya)</label>
                        <input
                          value={newsCategoryTi}
                          onChange={(e) => setNewsCategoryTi(e.target.value)}
                          placeholder="ትምህርቲ፣ ቴክኖሎጂ..."
                          className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium mb-1">Excerpt (Tigrinya)</label>
                      <input
                        value={newsExcerptTi}
                        onChange={(e) => setNewsExcerptTi(e.target.value)}
                        placeholder="ሓጺር መግለጺ ብትግርኛ..."
                        className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium mb-1">Article Content (Tigrinya · content_ti)</label>
                      <textarea
                        rows={3}
                        value={newsContentTi}
                        onChange={(e) => setNewsContentTi(e.target.value)}
                        placeholder="ምሉእ ትሕዝቶ ጽሑፍ ብትግርኛ..."
                        className="w-full p-3 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                      />
                    </div>
                  </div>
                </details>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1.5">Thumbnail URL / Upload</label>
                <input
                  value={newsThumb}
                  onChange={(e) => handleUpdateNewsThumb(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
                />
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setNewsImgBadge('Optimizing to WebP < 130 KB...');
                        try {
                          const result = await optimizeImageToWebpSub130KB(file);
                          setNewsImgBadge(result.badgeText);
                          const url = await runApiOperation(t.adminUploadingAsset, () =>
                            uploadAssetFile('media-assets', result.file)
                          );
                          handleUpdateNewsThumb(url);
                        } catch (err) {
                          setNewsImgBadge(null);
                          handleAuthRevokedIfNeeded(err);
                          onToast(err instanceof Error ? err.message : 'Upload failed', 'error');
                        }
                      }
                    }}
                    className="block flex-1 min-w-[200px] text-xs text-slate-500 file:me-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-slate-200 dark:file:bg-white/[0.08] file:text-xs file:font-medium cursor-pointer"
                  />
                  {newsImgBadge && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-medium shrink-0 animate-in fade-in">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>{newsImgBadge}</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Carousel Media Gallery Builder */}
              <div className="pt-2 border-t border-slate-200/85 dark:border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold">
                    Article Slider / Carousel Slides (Images & Videos)
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setNewsSlides((prev) => [
                        ...prev,
                        { type: 'image', url: '', caption: '' },
                      ])
                    }
                    className="min-h-[44px] px-3 rounded-lg bg-slate-100 dark:bg-white/[0.08] text-xs font-medium flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t.addSlideBtn}</span>
                  </button>
                </div>

                {newsSlides.map((slide, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 p-3 space-y-2"
                  >
                    <div className="flex items-center gap-2">
                      <select
                        value={slide.type}
                        onChange={(e) =>
                          setNewsSlides((prev) =>
                            prev.map((s, i) =>
                              i === idx
                                ? { ...s, type: e.target.value as 'image' | 'video' }
                                : s
                            )
                          )
                        }
                        className="h-11 px-2.5 rounded-lg bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-xs"
                      >
                        <option value="image">Image</option>
                        <option value="video">Video</option>
                      </select>
                      <input
                        value={slide.url}
                        onChange={(e) =>
                          setNewsSlides((prev) =>
                            prev.map((s, i) => (i === idx ? { ...s, url: e.target.value } : s))
                          )
                        }
                        placeholder="Image, MP4, or YouTube URL"
                        className="flex-1 h-11 px-3 rounded-lg bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-xs"
                      />
                      {newsSlides.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setNewsSlides((prev) => prev.filter((_, i) => i !== idx))
                          }
                          aria-label="Remove slide"
                          className="min-w-[44px] min-h-[44px] flex items-center justify-center text-rose-500 hover:bg-rose-500/10 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <input
                      value={slide.caption || ''}
                      onChange={(e) =>
                        setNewsSlides((prev) =>
                          prev.map((s, i) =>
                            i === idx ? { ...s, caption: e.target.value } : s
                          )
                        )
                      }
                      placeholder="Slide caption (optional)"
                      className="w-full h-9 px-3 rounded-lg bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-xs"
                    />
                  </div>
                ))}
              </div>

              {!editingNews && connectedSocialPlatforms.length > 0 && (
                <label className="flex items-start gap-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 px-3.5 py-2.5 text-xs text-emerald-800 dark:text-emerald-200 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={autoShareOnPublish}
                    onChange={(e) => setAutoShareOnPublish(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-emerald-600 rounded"
                  />
                  <span>
                    {t.socialAutoShareOnPublish} (
                    {connectedSocialPlatforms.map((p) => p.toUpperCase()).join(', ')})
                  </span>
                </label>
              )}

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[44px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold cursor-pointer"
                >
                  {submitting
                    ? t.savingLabel
                    : editingNews
                      ? t.saveChangesBtn
                      : t.publishBlogBtn}
                </button>
                {editingNews && (
                  <button
                    type="button"
                    onClick={resetNewsForm}
                    className="min-h-[44px] px-4 rounded-xl border border-slate-200/85 dark:border-white/10 text-sm cursor-pointer"
                  >
                    {t.cancelEditBtn}
                  </button>
                )}
              </div>
            </form>
          )}

          {tab === AdminStudioTab.Apps && (
            <form
              onSubmit={handleSaveApp}
              className="max-w-2xl rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-6 space-y-4"
            >
              <h3 className="font-display font-semibold text-base">
                {editingApp ? t.adminTabEditApp : t.adminTabApps}
              </h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1.5">App Title</label>
                  <input
                    required
                    value={appTitle}
                    onChange={(e) => setAppTitle(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5">Developer</label>
                  <input
                    required
                    value={appDev}
                    onChange={(e) => setAppDev(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1.5">Version</label>
                  <input
                    required
                    value={appVer}
                    onChange={(e) => setAppVer(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5">Size (MB)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={appSize}
                    onChange={(e) => setAppSize(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5">Category</label>
                  <input
                    required
                    value={appCategory}
                    onChange={(e) => setAppCategory(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5">Description</label>
                <textarea
                  required
                  rows={3}
                  value={appDesc}
                  onChange={(e) => setAppDesc(e.target.value)}
                  className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
                />
              </div>
              <div className="space-y-2.5">
                <details className="rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 p-4">
                  <summary className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 cursor-pointer select-none">
                    Optional Arabic Translation (العربية - اختياري)
                  </summary>
                  <div className="mt-3 space-y-3">
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-medium mb-1">App Title (Arabic)</label>
                        <input
                          dir="rtl"
                          value={appTitleAr}
                          onChange={(e) => setAppTitleAr(e.target.value)}
                          placeholder="اسم التطبيق بالعربية..."
                          className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium mb-1">Category (Arabic)</label>
                        <input
                          dir="rtl"
                          value={appCategoryAr}
                          onChange={(e) => setAppCategoryAr(e.target.value)}
                          placeholder="الأدوات، الإنتاجية..."
                          className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium mb-1">Description (Arabic)</label>
                      <textarea
                        dir="rtl"
                        rows={2}
                        value={appDescAr}
                        onChange={(e) => setAppDescAr(e.target.value)}
                        placeholder="وصف التطبيق بالعربية..."
                        className="w-full p-3 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                      />
                    </div>
                  </div>
                </details>

                <details className="rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 p-4">
                  <summary className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 cursor-pointer select-none">
                    Optional Afaan Oromoo Translation (Dirqama miti)
                  </summary>
                  <div className="mt-3 space-y-3">
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-medium mb-1">App Title (title_om)</label>
                        <input
                          value={appTitleOm}
                          onChange={(e) => setAppTitleOm(e.target.value)}
                          placeholder="Maqaa appii..."
                          className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium mb-1">Category (Afaan Oromoo)</label>
                        <input
                          value={appCategoryOm}
                          onChange={(e) => setAppCategoryOm(e.target.value)}
                          placeholder="Meeshaalee, Barnoota..."
                          className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium mb-1">Description (description_om)</label>
                      <textarea
                        rows={2}
                        value={appDescOm}
                        onChange={(e) => setAppDescOm(e.target.value)}
                        placeholder="Ibsa appii Afaan Oromootiin..."
                        className="w-full p-3 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                      />
                    </div>
                  </div>
                </details>

                <details className="rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 p-4">
                  <summary className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 cursor-pointer select-none">
                    Optional Tigrinya Translation (ትግርኛ - ኣማራጺ)
                  </summary>
                  <div className="mt-3 space-y-3">
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-medium mb-1">App Title (title_ti)</label>
                        <input
                          value={appTitleTi}
                          onChange={(e) => setAppTitleTi(e.target.value)}
                          placeholder="ስም ኣፕ ብትግርኛ..."
                          className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium mb-1">Category (Tigrinya)</label>
                        <input
                          value={appCategoryTi}
                          onChange={(e) => setAppCategoryTi(e.target.value)}
                          placeholder="መሳርሒታት፣ ትምህርቲ..."
                          className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium mb-1">Description (description_ti)</label>
                      <textarea
                        rows={2}
                        value={appDescTi}
                        onChange={(e) => setAppDescTi(e.target.value)}
                        placeholder="መግለጺ ኣፕ ብትግርኛ..."
                        className="w-full p-3 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                      />
                    </div>
                  </div>
                </details>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1.5">Icon / Thumbnail URL</label>
                  <input
                    value={appIcon}
                    onChange={(e) => setAppIcon(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
                  />
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          setAppImgBadge('Optimizing to WebP < 130 KB...');
                          try {
                            const result = await optimizeImageToWebpSub130KB(f);
                            setAppImgBadge(result.badgeText);
                            const url = await runApiOperation(t.adminUploadingAsset, () =>
                              uploadAssetFile('media-assets', result.file)
                            );
                            setAppIcon(url);
                          } catch (err) {
                            setAppImgBadge(null);
                            handleAuthRevokedIfNeeded(err);
                            onToast(err instanceof Error ? err.message : 'Upload failed', 'error');
                          }
                        }
                      }}
                      className="block flex-1 min-w-[200px] text-xs text-slate-500 file:me-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-slate-200 dark:file:bg-white/[0.08] file:text-xs cursor-pointer"
                    />
                    {appImgBadge && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-medium shrink-0 animate-in fade-in">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span>{appImgBadge}</span>
                      </span>
                    )}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5">APK / Package URL</label>
                  <input
                    value={appApk}
                    onChange={(e) => setAppApk(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
                  />
                  <input
                    type="file"
                    accept=".apk"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        try {
                          const url = await runApiOperation(t.adminUploadingAsset, () =>
                            uploadAssetFile('apk-files', f)
                          );
                          setAppApk(url);
                        } catch (err) {
                          handleAuthRevokedIfNeeded(err);
                          onToast(err instanceof Error ? err.message : 'Upload failed', 'error');
                        }
                      }
                    }}
                    className="mt-2 block w-full text-xs text-slate-500 file:me-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-slate-200 dark:file:bg-white/[0.08] file:text-xs cursor-pointer"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5">
                  Screenshots URLs (comma-separated)
                </label>
                <input
                  value={appShots}
                  onChange={(e) => setAppShots(e.target.value)}
                  placeholder="https://.../shot1.webp, https://.../shot2.webp"
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm font-mono"
                />
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        setAppShotsBadge('Optimizing to WebP < 130 KB...');
                        try {
                          const result = await optimizeImageToWebpSub130KB(f);
                          setAppShotsBadge(result.badgeText);
                          const url = await runApiOperation(t.adminUploadingAsset, () =>
                            uploadAssetFile('media-assets', result.file)
                          );
                          setAppShots((prev) => (prev.trim() ? `${prev.trim()}, ${url}` : url));
                        } catch (err) {
                          setAppShotsBadge(null);
                          handleAuthRevokedIfNeeded(err);
                          onToast(err instanceof Error ? err.message : 'Upload failed', 'error');
                        }
                      }
                    }}
                    className="block flex-1 min-w-[200px] text-xs text-slate-500 file:me-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-slate-200 dark:file:bg-white/[0.08] file:text-xs cursor-pointer"
                  />
                  {appShotsBadge && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-medium shrink-0 animate-in fade-in">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>{appShotsBadge}</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Technical Specifications & Security Fields */}
              <div className="rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <h4 className="font-display font-semibold text-xs text-slate-900 dark:text-slate-100 uppercase tracking-wide">
                    Technical Specifications & Security
                  </h4>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      Android Package Name (package_name)
                    </label>
                    <input
                      value={appPackageName}
                      onChange={(e) => setAppPackageName(e.target.value)}
                      placeholder="e.g. com.gerdlabs.pulse"
                      className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      Minimum Android Version (min_android)
                    </label>
                    <input
                      value={appMinAndroid}
                      onChange={(e) => setAppMinAndroid(e.target.value)}
                      placeholder="e.g. Android 8.0+ (API 26)"
                      className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm font-mono"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      SHA-256 Checksum (sha256_hash)
                    </label>
                    <input
                      value={appSha256}
                      onChange={(e) => setAppSha256(e.target.value)}
                      placeholder="e.g. e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
                      className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      VirusTotal Report URL (virustotal_url)
                    </label>
                    <input
                      value={appVirusTotal}
                      onChange={(e) => setAppVirusTotal(e.target.value)}
                      placeholder="https://www.virustotal.com/gui/file/..."
                      className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Dynamic List Builder: Old Versions & Changelog History */}
              <div className="rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <History className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <h4 className="font-display font-semibold text-xs text-slate-900 dark:text-slate-100 uppercase tracking-wide">
                      Older Versions & Archive ({appOldVersions.length})
                    </h4>
                  </div>
                </div>

                {appOldVersions.length > 0 ? (
                  <div className="space-y-2">
                    {appOldVersions.map((ver, idx) => (
                      <div
                        key={`${ver.version}-${idx}`}
                        className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-xs"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-md bg-emerald-500/10 shrink-0">
                            v{ver.version}
                          </span>
                          {ver.size_mb ? (
                            <span className="text-slate-500 dark:text-slate-400 font-mono shrink-0">
                              {ver.size_mb} MB
                            </span>
                          ) : null}
                          <span className="truncate text-slate-600 dark:text-slate-300 font-mono text-[11px]">
                            {ver.download_url}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setAppOldVersions((prev) => prev.filter((_, i) => i !== idx))
                          }
                          aria-label={`Remove version ${ver.version}`}
                          className="p-1 rounded-lg hover:bg-rose-500/10 text-slate-400 hover:text-rose-500 transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    No older versions added yet. Use the form below to attach previous APK releases.
                  </p>
                )}

                {/* Inline Add Old Version Row */}
                <div className="pt-2 border-t border-slate-200/80 dark:border-white/10 space-y-2">
                  <span className="block text-[11px] font-medium text-slate-700 dark:text-slate-300">
                    Add Previous Version
                  </span>
                  <div className="grid sm:grid-cols-4 gap-2">
                    <input
                      value={newOldVerTag}
                      onChange={(e) => setNewOldVerTag(e.target.value)}
                      placeholder="Version (e.g. 1.2.0)"
                      className="h-9 px-3 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-xs font-mono"
                    />
                    <input
                      type="number"
                      step="0.1"
                      value={newOldVerSize}
                      onChange={(e) => setNewOldVerSize(e.target.value)}
                      placeholder="Size MB (e.g. 11.8)"
                      className="h-9 px-3 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-xs font-mono"
                    />
                    <input
                      value={newOldVerUrl}
                      onChange={(e) => setNewOldVerUrl(e.target.value)}
                      placeholder="Download URL (/assets/... or https://...)"
                      className="h-9 px-3 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-xs font-mono"
                    />
                    <button
                      type="button"
                      disabled={!newOldVerTag.trim() || !newOldVerUrl.trim()}
                      onClick={() => {
                        if (newOldVerTag.trim() && newOldVerUrl.trim()) {
                          setAppOldVersions((prev) => [
                            ...prev,
                            {
                              version: newOldVerTag.trim(),
                              size_mb: Number(newOldVerSize) || undefined,
                              download_url: newOldVerUrl.trim(),
                              release_date: new Date().toISOString(),
                            },
                          ]);
                          setNewOldVerTag('');
                          setNewOldVerSize('');
                          setNewOldVerUrl('');
                        }
                      }}
                      className="h-9 px-3 rounded-xl bg-slate-200 dark:bg-white/[0.08] hover:bg-emerald-600 hover:text-white dark:hover:bg-emerald-600 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Version</span>
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="min-h-[44px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold cursor-pointer"
              >
                {submitting ? t.savingLabel : t.saveChangesBtn}
              </button>
            </form>
          )}

          {tab === AdminStudioTab.Books && (
            <form
              onSubmit={handleSaveBook}
              className="max-w-2xl rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-6 space-y-4"
            >
              <h3 className="font-display font-semibold text-base">
                {editingBook ? t.adminTabEditBook : t.adminTabBooks}
              </h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1.5">Title</label>
                  <input
                    required
                    value={bookTitle}
                    onChange={(e) => setBookTitle(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5">Author</label>
                  <input
                    required
                    value={bookAuthor}
                    onChange={(e) => setBookAuthor(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5">Page Count</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={bookPages}
                  onChange={(e) => setBookPages(e.target.value)}
                  className="w-40 h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5">Description</label>
                <textarea
                  required
                  rows={3}
                  value={bookDesc}
                  onChange={(e) => setBookDesc(e.target.value)}
                  className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
                />
              </div>
              <div className="space-y-2.5">
                <details className="rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 p-4">
                  <summary className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 cursor-pointer select-none">
                    Optional Arabic Translation (العربية - اختياري)
                  </summary>
                  <div className="mt-3 space-y-3">
                    <div className="grid sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-medium mb-1">Book Title (Arabic)</label>
                        <input
                          dir="rtl"
                          value={bookTitleAr}
                          onChange={(e) => setBookTitleAr(e.target.value)}
                          placeholder="عنوان الكتاب بالعربية..."
                          className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium mb-1">Author (Arabic)</label>
                        <input
                          dir="rtl"
                          value={bookAuthorAr}
                          onChange={(e) => setBookAuthorAr(e.target.value)}
                          placeholder="اسم المؤلف بالعربية..."
                          className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium mb-1">Category (Arabic)</label>
                        <input
                          dir="rtl"
                          value={bookCategoryAr}
                          onChange={(e) => setBookCategoryAr(e.target.value)}
                          placeholder="التعليم، البرمجة..."
                          className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium mb-1">Description (Arabic)</label>
                      <textarea
                        dir="rtl"
                        rows={2}
                        value={bookDescAr}
                        onChange={(e) => setBookDescAr(e.target.value)}
                        placeholder="وصف الكتاب بالعربية..."
                        className="w-full p-3 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                      />
                    </div>
                  </div>
                </details>

                <details className="rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 p-4">
                  <summary className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 cursor-pointer select-none">
                    Optional Afaan Oromoo Translation (Dirqama miti)
                  </summary>
                  <div className="mt-3 space-y-3">
                    <div className="grid sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-medium mb-1">Book Title (title_om)</label>
                        <input
                          value={bookTitleOm}
                          onChange={(e) => setBookTitleOm(e.target.value)}
                          placeholder="Mata duree kitaabaa..."
                          className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium mb-1">Author (Afaan Oromoo)</label>
                        <input
                          value={bookAuthorOm}
                          onChange={(e) => setBookAuthorOm(e.target.value)}
                          placeholder="Barreessaa..."
                          className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium mb-1">Category (Afaan Oromoo)</label>
                        <input
                          value={bookCategoryOm}
                          onChange={(e) => setBookCategoryOm(e.target.value)}
                          placeholder="Barnoota, Saayinsii..."
                          className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium mb-1">Description (description_om)</label>
                      <textarea
                        rows={2}
                        value={bookDescOm}
                        onChange={(e) => setBookDescOm(e.target.value)}
                        placeholder="Ibsa kitaabaa Afaan Oromootiin..."
                        className="w-full p-3 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                      />
                    </div>
                  </div>
                </details>

                <details className="rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 p-4">
                  <summary className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 cursor-pointer select-none">
                    Optional Tigrinya Translation (ትግርኛ - ኣማራጺ)
                  </summary>
                  <div className="mt-3 space-y-3">
                    <div className="grid sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-medium mb-1">Book Title (title_ti)</label>
                        <input
                          value={bookTitleTi}
                          onChange={(e) => setBookTitleTi(e.target.value)}
                          placeholder="ኣርእስቲ መጽሓፍ ብትግርኛ..."
                          className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium mb-1">Author (Tigrinya)</label>
                        <input
                          value={bookAuthorTi}
                          onChange={(e) => setBookAuthorTi(e.target.value)}
                          placeholder="ደራሲ..."
                          className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium mb-1">Category (Tigrinya)</label>
                        <input
                          value={bookCategoryTi}
                          onChange={(e) => setBookCategoryTi(e.target.value)}
                          placeholder="ትምህርቲ፣ ፕሮግራሚንግ..."
                          className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium mb-1">Description (description_ti)</label>
                      <textarea
                        rows={2}
                        value={bookDescTi}
                        onChange={(e) => setBookDescTi(e.target.value)}
                        placeholder="መግለጺ መጽሓፍ ብትግርኛ..."
                        className="w-full p-3 rounded-xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 text-sm"
                      />
                    </div>
                  </div>
                </details>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1.5">Cover Thumbnail URL</label>
                  <input
                    value={bookCover}
                    onChange={(e) => setBookCover(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
                  />
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          setBookImgBadge('Optimizing to WebP < 130 KB...');
                          try {
                            const result = await optimizeImageToWebpSub130KB(f);
                            setBookImgBadge(result.badgeText);
                            const url = await runApiOperation(t.adminUploadingAsset, () =>
                              uploadAssetFile('media-assets', result.file)
                            );
                            setBookCover(url);
                          } catch (err) {
                            setBookImgBadge(null);
                            handleAuthRevokedIfNeeded(err);
                            onToast(err instanceof Error ? err.message : 'Upload failed', 'error');
                          }
                        }
                      }}
                      className="block flex-1 min-w-[200px] text-xs text-slate-500 file:me-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-slate-200 dark:file:bg-white/[0.08] file:text-xs cursor-pointer"
                    />
                    {bookImgBadge && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-medium shrink-0 animate-in fade-in">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span>{bookImgBadge}</span>
                      </span>
                    )}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5">PDF Document URL</label>
                  <input
                    value={bookPdf}
                    onChange={(e) => setBookPdf(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
                  />
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        try {
                          const url = await runApiOperation(t.adminUploadingAsset, () =>
                            uploadAssetFile('pdf-books', f)
                          );
                          setBookPdf(url);
                        } catch (err) {
                          handleAuthRevokedIfNeeded(err);
                          onToast(err instanceof Error ? err.message : 'Upload failed', 'error');
                        }
                      }
                    }}
                    className="mt-2 block w-full text-xs text-slate-500 file:me-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-slate-200 dark:file:bg-white/[0.08] file:text-xs cursor-pointer"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="min-h-[44px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold cursor-pointer"
              >
                {submitting ? t.savingLabel : t.saveChangesBtn}
              </button>
            </form>
          )}

          {tab === AdminStudioTab.Media && (
            <form
              onSubmit={handleSaveMedia}
              className="max-w-2xl rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-6 space-y-4"
            >
              <h3 className="font-display font-semibold text-base">
                {editingMedia ? t.adminTabEditMedia : t.adminTabMedia}
              </h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1.5">Type</label>
                  <select
                    value={mediaType}
                    onChange={(e) =>
                      setMediaType(e.target.value as 'photo' | 'video' | 'audio')
                    }
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
                  >
                    <option value="photo">{t.photoLabel}</option>
                    <option value="video">{t.videoLabel}</option>
                    <option value="audio">{t.audioLabel}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5">
                    Resolution / Duration
                  </label>
                  <input
                    required
                    value={mediaRes}
                    onChange={(e) => setMediaRes(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5">Title</label>
                <input
                  required
                  value={mediaTitle}
                  onChange={(e) => setMediaTitle(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5">Caption</label>
                <textarea
                  required
                  rows={2}
                  value={mediaCaption}
                  onChange={(e) => setMediaCaption(e.target.value)}
                  className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1.5">Media / YouTube URL</label>
                  <input
                    value={mediaFileUrl}
                    onChange={(e) => setMediaFileUrl(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
                  />
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <input
                      type="file"
                      accept="image/*,video/*,audio/*"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          try {
                            let fileToUpload = f;
                            if (f.type.startsWith('image/')) {
                              setMediaImgBadge('Optimizing to WebP < 130 KB...');
                              const result = await optimizeImageToWebpSub130KB(f);
                              setMediaImgBadge(result.badgeText);
                              fileToUpload = result.file;
                            } else {
                              setMediaImgBadge(null);
                            }
                            const url = await runApiOperation(t.adminUploadingAsset, () =>
                              uploadAssetFile('media-assets', fileToUpload)
                            );
                            setMediaFileUrl(url);
                            if (f.type.startsWith('image/') && (!mediaThumbUrl || mediaThumbUrl.includes('media-desk.svg'))) {
                              setMediaThumbUrl(url);
                            }
                          } catch (err) {
                            setMediaImgBadge(null);
                            handleAuthRevokedIfNeeded(err);
                            onToast(err instanceof Error ? err.message : 'Upload failed', 'error');
                          }
                        }
                      }}
                      className="block flex-1 min-w-[200px] text-xs text-slate-500 file:me-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-slate-200 dark:file:bg-white/[0.08] file:text-xs cursor-pointer"
                    />
                    {mediaImgBadge && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-medium shrink-0 animate-in fade-in">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span>{mediaImgBadge}</span>
                      </span>
                    )}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5">Thumbnail URL</label>
                  <input
                    value={mediaThumbUrl}
                    onChange={(e) => setMediaThumbUrl(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
                  />
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          setMediaThumbBadge('Optimizing to WebP < 130 KB...');
                          try {
                            const result = await optimizeImageToWebpSub130KB(f);
                            setMediaThumbBadge(result.badgeText);
                            const url = await runApiOperation(t.adminUploadingAsset, () =>
                              uploadAssetFile('media-assets', result.file)
                            );
                            setMediaThumbUrl(url);
                          } catch (err) {
                            setMediaThumbBadge(null);
                            handleAuthRevokedIfNeeded(err);
                            onToast(err instanceof Error ? err.message : 'Upload failed', 'error');
                          }
                        }
                      }}
                      className="block flex-1 min-w-[200px] text-xs text-slate-500 file:me-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-slate-200 dark:file:bg-white/[0.08] file:text-xs cursor-pointer"
                    />
                    {mediaThumbBadge && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-medium shrink-0 animate-in fade-in">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span>{mediaThumbBadge}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="min-h-[44px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold cursor-pointer"
              >
                {submitting ? t.savingLabel : t.saveChangesBtn}
              </button>
            </form>
          )}

          {tab === AdminStudioTab.Manage && (
            <div className="rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <h3 className="font-display font-semibold text-base">{t.manageAllTitle}</h3>
                <input
                  type="search"
                  value={manageQuery}
                  onChange={(e) => setManageQuery(e.target.value)}
                  placeholder={t.filterPostsPlaceholder}
                  className="w-full sm:w-64 h-10 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
                />
              </div>

              <div className="divide-y divide-slate-200/80 dark:divide-white/10">
                {manageItems.map((row) => {
                  const key = `${row.table}:${row.id}`;
                  const confirming = confirmDeleteKey === key;
                  return (
                    <div
                      key={key}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-sm text-slate-900 dark:text-slate-100 truncate">
                          {row.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {row.meta}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {row.promoPayload && (
                          <>
                            <button
                              type="button"
                              onClick={() => setBroadcastResource(row.promoPayload!)}
                              title="Generate Rich Telegram Channel Broadcast"
                              className="min-h-[44px] px-3.5 rounded-lg bg-[#229ED9]/15 border border-[#229ED9]/35 text-[#1787BD] dark:text-[#4BB8EC] hover:bg-[#229ED9]/25 text-xs font-semibold flex items-center gap-1.5 transition-colors active:scale-95 cursor-pointer whitespace-nowrap"
                            >
                              <Send className="w-3.5 h-3.5 text-[#229ED9]" />
                              <span>Telegram Post</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => void handleCopyPromo(row.promoPayload!)}
                              title={t.copyPromoBtn}
                              className="min-h-[44px] px-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 text-xs font-semibold flex items-center gap-1.5 transition-colors active:scale-95 cursor-pointer whitespace-nowrap"
                            >
                              <Copy className="w-3.5 h-3.5" />
                              <span>{t.copyPromoBtn}</span>
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={row.onEdit}
                          className="min-h-[44px] px-3 rounded-lg border border-slate-200/85 dark:border-white/10 text-xs font-medium flex items-center gap-1.5 hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>{t.editBtn}</span>
                        </button>
                        {confirming ? (
                          <>
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await runApiOperation(t.adminDeletingPost, async () => {
                                    await deleteHubRecord(row.table, row.id);
                                    setConfirmDeleteKey(null);
                                    await onRefresh();
                                  });
                                  onToast('Post deleted', 'info');
                                } catch (err) {
                                  handleAuthRevokedIfNeeded(err);
                                  onToast(
                                    err instanceof Error ? err.message : 'Failed to delete post',
                                    'error'
                                  );
                                }
                              }}
                              className="min-h-[44px] px-3 rounded-lg bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                            >
                              {t.confirmBtn}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteKey(null)}
                              className="min-h-[44px] px-3 rounded-lg border border-slate-200/85 dark:border-white/10 text-xs cursor-pointer"
                            >
                              {t.cancelBtn}
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteKey(key)}
                            className="min-h-[44px] px-3 rounded-lg border border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{t.deleteBtn}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === AdminStudioTab.Referrals && (
            <div className="space-y-6">
              {/* Referral Share Card */}
              <section className="rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 sm:p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-slate-100">
                      {t.referralHeader}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                      {t.referralSubheader}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void loadReferrals(true)}
                    disabled={loadingReferrals}
                    className="min-h-[40px] px-3.5 rounded-xl border border-slate-200/85 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/[0.06] text-xs font-semibold flex items-center gap-2 self-start sm:self-auto cursor-pointer whitespace-nowrap"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${loadingReferrals ? 'animate-spin' : ''}`}
                    />
                    <span>{t.refreshAnalytics}</span>
                  </button>
                </div>

                <div className="grid sm:grid-cols-3 gap-4 items-end">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                      {t.referralCodeLabel}
                    </label>
                    <input
                      value={customRefCode}
                      onChange={(e) => setCustomRefCode(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm font-mono uppercase tracking-wide"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                      {t.yourReferralLink}
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        readOnly
                        value={referralUrl}
                        onClick={(e) => (e.target as HTMLInputElement).select()}
                        className="flex-1 min-w-0 h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs sm:text-sm font-mono text-emerald-600 dark:text-emerald-400"
                      />
                      <button
                        type="button"
                        onClick={handleCopyReferral}
                        className="h-11 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 shrink-0 cursor-pointer whitespace-nowrap"
                      >
                        <Copy className="w-4 h-4" />
                        <span>{t.copyLink}</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <a
                    href={telegramShareHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[42px] px-4 rounded-xl bg-[#229ED9]/15 border border-[#229ED9]/35 text-[#1787BD] dark:text-[#4BB8EC] hover:bg-[#229ED9]/25 text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap"
                  >
                    <Send className="w-4 h-4" />
                    <span>{t.shareTelegram}</span>
                  </a>
                  <a
                    href={whatsappShareHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[42px] px-4 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25 text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>{t.shareWhatsApp}</span>
                  </a>
                </div>
              </section>

              {/* KPI Metrics */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {t.totalClicks}
                  </p>
                  <p className="font-mono font-bold text-2xl sm:text-3xl text-slate-900 dark:text-slate-50 mt-1 tabular-nums">
                    {referralStats.total}
                  </p>
                </div>
                <div className="rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {t.yourClicks} ({activeRefCode})
                  </p>
                  <p className="font-mono font-bold text-2xl sm:text-3xl text-emerald-600 dark:text-emerald-400 mt-1 tabular-nums">
                    {referralStats.ownClicks}
                  </p>
                </div>
                <div className="rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {t.uniqueCodes}
                  </p>
                  <p className="font-mono font-bold text-2xl sm:text-3xl text-slate-900 dark:text-slate-50 mt-1 tabular-nums">
                    {referralStats.uniqueCodes}
                  </p>
                </div>
              </div>

              {/* Top Contributors & Campaign Leaderboard */}
              {leaderboard.length > 0 && (
                <section className="rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-200/85 dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-500 flex items-center justify-center shrink-0">
                        <Trophy className="w-4 h-4" />
                      </span>
                      <div>
                        <h4 className="font-display font-bold text-sm sm:text-base text-slate-900 dark:text-slate-100">
                          {t.leaderboardTitle}
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {t.leaderboardSubtitle}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-start border-collapse text-xs sm:text-sm">
                      <thead>
                        <tr className="border-b border-slate-200/85 dark:border-white/10 text-slate-500 dark:text-slate-400">
                          <th className="py-3 px-4 font-medium">{t.colRank}</th>
                          <th className="py-3 px-4 font-medium">{t.colCampaign}</th>
                          <th className="py-3 px-4 font-medium text-end">{t.totalClicks}</th>
                          <th className="py-3 px-4 font-medium text-end">{t.colConversions}</th>
                          <th className="py-3 px-4 font-medium">{t.colConvRate}</th>
                          <th className="py-3 px-4 font-medium hidden md:table-cell">{t.colTopTarget}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/80 dark:divide-white/10">
                        {leaderboard.map((entry, idx) => {
                          const rank = idx + 1;
                          const ratePct = Math.min(100, Math.max(0, entry.conversionRate));
                          return (
                            <tr
                              key={entry.code}
                              className="hover:bg-slate-50/70 dark:hover:bg-white/[0.04]"
                            >
                              <td className="py-3 px-4 whitespace-nowrap">
                                <span
                                  className={`inline-flex items-center justify-center min-w-[28px] h-7 px-1.5 rounded-lg font-mono text-xs font-bold tabular-nums ${
                                    rank === 1
                                      ? 'bg-amber-500/20 text-amber-600 dark:text-amber-300 border border-amber-500/35'
                                      : rank === 2
                                        ? 'bg-slate-400/20 text-slate-700 dark:text-slate-200 border border-slate-400/35'
                                        : rank === 3
                                          ? 'bg-orange-500/20 text-orange-600 dark:text-orange-300 border border-orange-500/35'
                                          : 'bg-slate-100 dark:bg-white/[0.06] text-slate-500 dark:text-slate-400'
                                  }`}
                                >
                                  #{rank}
                                </span>
                              </td>
                              <td className="py-3 px-4 whitespace-nowrap">
                                <div className="flex items-center gap-2">
                                  <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                                    {entry.code}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      const url = `${window.location.origin}/?ref=${encodeURIComponent(entry.code)}`;
                                      try {
                                        await navigator.clipboard.writeText(url);
                                        onToast(t.linkCopied, 'success');
                                      } catch {
                                        onToast(url, 'info');
                                      }
                                    }}
                                    aria-label={`${t.copyLink} (${entry.code})`}
                                    className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-md text-slate-400 hover:text-emerald-500 hover:bg-emerald-500/10 cursor-pointer"
                                  >
                                    <Copy className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                              <td className="py-3 px-4 text-end font-mono font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                                {entry.clicks}
                              </td>
                              <td className="py-3 px-4 text-end font-mono font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                                {entry.conversions}
                              </td>
                              <td className="py-3 px-4 min-w-[130px]">
                                <div className="flex items-center gap-2">
                                  <div className="flex-1 h-2 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                                    <div
                                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400"
                                      style={{ width: `${ratePct}%` }}
                                    />
                                  </div>
                                  <span className="font-mono text-xs font-bold tabular-nums text-slate-700 dark:text-slate-200 w-12 text-end">
                                    {entry.conversionRate.toFixed(1)}%
                                  </span>
                                </div>
                              </td>
                              <td className="py-3 px-4 font-mono text-xs text-slate-500 dark:text-slate-400 max-w-[200px] truncate hidden md:table-cell">
                                {entry.topLandingPath}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {/* Per-Code Breakdown */}
              {referralStats.breakdown.length > 0 && (
                <section className="rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5">
                  <h4 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100 mb-3">
                    {t.codeBreakdown}
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {referralStats.breakdown.map(([code, count]) => (
                      <div
                        key={code}
                        className="rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 px-4 py-3 flex items-center justify-between gap-2"
                      >
                        <span className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                          {code}
                        </span>
                        <span className="font-mono text-sm font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                          {count}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Recent Visits Table */}
              <section className="rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200/85 dark:border-white/10 flex items-center justify-between">
                  <h4 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100">
                    {t.recentVisits}
                  </h4>
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {referralVisits.length}
                  </span>
                </div>

                {referralVisits.length === 0 ? (
                  <p className="p-6 text-sm text-slate-500 dark:text-slate-400 text-center">
                    {t.noVisitsYet}
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-start border-collapse text-xs sm:text-sm">
                      <thead>
                        <tr className="border-b border-slate-200/85 dark:border-white/10 text-slate-500 dark:text-slate-400">
                          <th className="py-3 px-4 font-medium">{t.colCode}</th>
                          <th className="py-3 px-4 font-medium">{t.colLanding}</th>
                          <th className="py-3 px-4 font-medium hidden sm:table-cell">
                            {t.colSource}
                          </th>
                          <th className="py-3 px-4 font-medium text-end">{t.colTime}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/80 dark:divide-white/10">
                        {referralVisits.slice(0, 25).map((visit) => (
                          <tr
                            key={visit.id}
                            className="hover:bg-slate-50/70 dark:hover:bg-white/[0.04]"
                          >
                            <td className="py-3 px-4 font-mono font-semibold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                              {visit.ref_code}
                            </td>
                            <td className="py-3 px-4 font-mono text-xs text-slate-600 dark:text-slate-300 max-w-[180px] truncate">
                              {visit.landing_path}
                            </td>
                            <td className="py-3 px-4 text-xs text-slate-500 dark:text-slate-400 max-w-[220px] truncate hidden sm:table-cell">
                              {visit.user_agent}
                            </td>
                            <td className="py-3 px-4 text-xs text-slate-500 dark:text-slate-400 text-end whitespace-nowrap tabular-nums">
                              {formatPublishedDate(visit.created_at, lang)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </div>
          )}

          {tab === AdminStudioTab.Ads && (
            <div className="space-y-6">
              <div className="rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-slate-100">
                      {t.adManagerTitle}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                      {t.adManagerSubtitle}
                    </p>
                  </div>
                  {isWebView && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400 text-xs font-medium">
                      {t.webViewDetectedBadge}
                    </span>
                  )}
                </div>
              </div>

              {/* Master Google AdSense / AdMob Strict Policy Mode Toggle */}
              <div className="rounded-2xl bg-white dark:bg-[#121826] border border-emerald-500/30 dark:border-emerald-500/30 p-5 sm:p-6 space-y-4 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <span className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-5 h-5" />
                    </span>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-display font-bold text-base text-slate-900 dark:text-slate-100">
                          {t.strictPolicyModeTitle}
                        </h4>
                        <span
                          className={`inline-flex items-center text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                            adPolicy.strictMode
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                              : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                          }`}
                        >
                          {adPolicy.strictMode
                            ? t.strictPolicyBadgeActive
                            : t.strictPolicyBadgeDisabled}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                        {t.strictPolicyModeSubtitle}
                      </p>
                    </div>
                  </div>

                  <label className="inline-flex items-center gap-2.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/85 dark:border-white/10 cursor-pointer select-none shrink-0 self-start">
                    <input
                      type="checkbox"
                      checked={adPolicy.strictMode}
                      disabled={savingPolicy}
                      onChange={(e) => handleToggleStrictMode(e.target.checked)}
                      className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
                    />
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {adPolicy.strictMode ? 'Enabled' : 'Disabled'}
                    </span>
                  </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pt-2 border-t border-slate-100 dark:border-white/5 text-[11px] text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span>Video downloader suppressed</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span>Countdown timers bypassed</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span>24px margin + label enforced</span>
                  </div>
                </div>
              </div>

              {/* Google AdSense Authorized Digital Sellers (ads.txt) Configuration */}
              <form
                onSubmit={handleSaveAdsTxt}
                className="rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5">
                    <span className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20 flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5" />
                    </span>
                    <div className="space-y-0.5">
                      <h4 className="font-display font-semibold text-base text-slate-900 dark:text-slate-100">
                        {t.adsTxtTitle}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xl">
                        {t.adsTxtSubtitle}
                      </p>
                    </div>
                  </div>

                  <a
                    href="/ads.txt"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-lg text-xs font-mono font-medium text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 transition-colors shrink-0"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    /ads.txt
                  </a>
                </div>

                <div>
                  <textarea
                    rows={4}
                    value={adsTxtDraft}
                    onChange={(e) => setAdsTxtDraft(e.target.value)}
                    placeholder={t.adsTxtPlaceholder}
                    className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs font-mono text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                  />
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setAdsTxtDraft(DEFAULT_ADS_TXT_CONTENT)}
                    className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 underline cursor-pointer"
                  >
                    Reset to default template
                  </button>

                  <button
                    type="submit"
                    disabled={savingAdsTxt}
                    className="min-h-[44px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap inline-flex items-center gap-2"
                  >
                    {savingAdsTxt && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>{t.adsTxtSaveBtn}</span>
                  </button>
                </div>
              </form>

              {(
                [
                  { slot: 'top_banner', title: t.adSlotTop },
                  { slot: 'feed_banner', title: t.adSlotFeed },
                  { slot: 'sticky_bottom', title: t.adSlotSticky },
                ] as { slot: AdSlotId; title: string }[]
              ).map(({ slot, title }) => {
                const draft = adDrafts[slot];
                const isSavingSlot = savingAdSlot === slot;

                const updateDraft = (patch: Partial<AdConfig>) => {
                  setAdDrafts((prev) => ({
                    ...prev,
                    [slot]: { ...prev[slot], ...patch },
                  }));
                };

                return (
                  <form
                    key={slot}
                    onSubmit={async (e) => {
                      e.preventDefault();
                      setSavingAdSlot(slot);
                      try {
                        await runApiOperation(t.savingLabel, async () => {
                          await saveAdConfig(draft);
                          await onRefresh();
                        });
                        onToast(t.adSavedToast, 'success');
                      } catch (err) {
                        handleAuthRevokedIfNeeded(err);
                        onToast(
                          err instanceof Error ? err.message : 'Failed to save ad config',
                          'error'
                        );
                      } finally {
                        setSavingAdSlot(null);
                      }
                    }}
                    className="rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <h4 className="font-display font-semibold text-base text-slate-900 dark:text-slate-100">
                        {title}
                      </h4>
                      <label className="inline-flex items-center gap-2 min-h-[44px] cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={draft.enabled}
                          onChange={(e) => updateDraft({ enabled: e.target.checked })}
                          className="w-4 h-4 accent-emerald-600 rounded"
                        />
                        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                          {t.adEnabledLabel}
                        </span>
                      </label>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium mb-1.5">
                          {t.adImageUrlLabel}
                        </label>
                        <input
                          value={draft.image_url}
                          onChange={(e) => {
                            setAdPreviewFailed((prev) => ({ ...prev, [slot]: false }));
                            updateDraft({ image_url: e.target.value });
                          }}
                          placeholder="https://.../banner.png or /assets/..."
                          className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
                        />
                        <div className="flex flex-wrap items-center gap-2 mt-2">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={async (e) => {
                              const f = e.target.files?.[0];
                              if (f) {
                                try {
                                  const result = await optimizeImageToWebpSub130KB(f);
                                  setAdImgBadge((prev) => ({ ...prev, [slot]: result.badgeText }));
                                  const url = await runApiOperation(t.adminUploadingAsset, () =>
                                    uploadAssetFile('media-assets', result.file)
                                  );
                                  setAdPreviewFailed((prev) => ({ ...prev, [slot]: false }));
                                  updateDraft({ image_url: url, enabled: true });
                                } catch (err) {
                                  handleAuthRevokedIfNeeded(err);
                                  onToast(err instanceof Error ? err.message : 'Upload failed', 'error');
                                }
                              }
                            }}
                            className="block flex-1 min-w-[200px] text-xs text-slate-500 file:me-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-slate-200 dark:file:bg-white/[0.08] file:text-xs cursor-pointer"
                          />
                          {adImgBadge[slot] && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-medium shrink-0 animate-in fade-in">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                              <span>{adImgBadge[slot]}</span>
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <label className="block text-xs font-medium mb-1.5">
                            {t.adTargetUrlLabel}
                          </label>
                          <input
                            value={draft.target_url}
                            onChange={(e) => updateDraft({ target_url: e.target.value })}
                            placeholder="https://partner.example.com"
                            className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium mb-1.5">
                            {t.adAltTextLabel}
                          </label>
                          <input
                            value={draft.alt_text}
                            onChange={(e) => updateDraft({ alt_text: e.target.value })}
                            className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-sm"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium mb-1.5">
                        {t.adSnippetLabel}
                      </label>
                      <textarea
                        rows={3}
                        value={draft.snippet_html}
                        onChange={(e) => updateDraft({ snippet_html: e.target.value })}
                        placeholder={t.adSnippetPlaceholder}
                        className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 text-xs font-mono"
                      />
                    </div>

                    {sanitizeUrl(draft.image_url) && !adPreviewFailed[slot] && (
                      <div className="rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/85 dark:border-white/10 p-3">
                        <p className="text-[11px] font-mono text-slate-400 mb-2">
                          {t.adLivePreview}
                        </p>
                        <img
                          src={sanitizeUrl(draft.image_url)}
                          alt={draft.alt_text || title}
                          width={728}
                          height={90}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setAdPreviewFailed((prev) => ({ ...prev, [slot]: true }))
                          }
                          className="w-full max-h-24 object-cover rounded-lg"
                        />
                      </div>
                    )}

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={isSavingSlot}
                        className="min-h-[44px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap"
                      >
                        {isSavingSlot ? t.savingLabel : t.adSaveBtn}
                      </button>
                    </div>
                  </form>
                );
              })}
            </div>
          )}

          {tab === AdminStudioTab.Social && (
            <SocialShareTab
              lang={lang}
              news={news}
              callbackUrl={socialCallbackUrl}
              platforms={socialPlatforms}
              loadingStatus={loadingSocialStatus}
              shareLogs={socialShareLogs}
              onRefreshStatus={() => loadSocialStatus(true)}
              onConnectPlatform={handleConnectSocial}
              onDisconnectPlatform={handleDisconnectSocial}
              onShareArticle={handleOneClickShareArticle}
              onToast={onToast}
            />
          )}

          {tab === AdminStudioTab.Consulting && (
            <AdminConsultingTab
              lang={lang}
              packages={consultingPackages}
              settings={consultingSettings}
              onConsultingDataChanged={onConsultingDataChanged}
              onToast={onToast}
              onAuthError={handleAuthRevokedIfNeeded}
            />
          )}

          {tab === AdminStudioTab.Support && (
            <AdminSupportTab
              settings={supportSettings}
              pledges={supporterPledges}
              lang={lang}
              onToast={onToast}
              onSettingsUpdated={async () => {
                await onSupportDataChanged();
              }}
              onPledgesUpdated={async () => {
                await onSupportDataChanged();
              }}
            />
          )}

          {tab === AdminStudioTab.Requests && (
            <div className="rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <FileQuestion className="w-5 h-5 text-emerald-500" />
                    <span>User Resource Requests ({userRequests.length})</span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Requests submitted by visitors from the front page "Request an App or Book" widget.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void loadRequests()}
                  className="min-h-[38px] px-3.5 rounded-xl border border-slate-200/85 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/[0.06] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer self-start sm:self-auto"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingRequests ? 'animate-spin' : ''}`} />
                  <span>Refresh</span>
                </button>
              </div>

              {userRequests.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500">
                  No user resource requests submitted yet.
                </div>
              ) : (
                <div className="divide-y divide-slate-200/80 dark:divide-white/10">
                  {userRequests.map((req) => (
                    <div
                      key={req.id}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/[0.08] text-slate-600 dark:text-slate-300">
                            {req.category}
                          </span>
                          <span className="font-medium text-sm text-slate-900 dark:text-slate-100">
                            {req.title}
                          </span>
                        </div>
                        {req.details && (
                          <p className="text-xs text-slate-600 dark:text-slate-300">
                            {req.details}
                          </p>
                        )}
                        <p className="text-[11px] text-slate-400">
                          By <strong>{req.requester_name}</strong>
                          {req.requester_contact ? ` (${req.requester_contact})` : ''} ·{' '}
                          {formatPublishedDate(req.created_at, lang)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <select
                          value={req.status}
                          onChange={async (e) => {
                            const newStatus = e.target.value as 'Pending' | 'In Progress' | 'Fulfilled';
                            try {
                              await updateResourceRequestStatus(req.id, newStatus);
                              setUserRequests((prev) =>
                                prev.map((r) => (r.id === req.id ? { ...r, status: newStatus } : r))
                              );
                              onToast(`Status updated to ${newStatus}`, 'success');
                            } catch (err) {
                              handleAuthRevokedIfNeeded(err);
                              onToast(
                                err instanceof Error ? err.message : 'Failed to update status',
                                'error'
                              );
                            }
                          }}
                          className="h-9 px-2.5 rounded-lg border border-slate-200/85 dark:border-white/10 bg-slate-50 dark:bg-[#0B0F19] text-xs font-semibold cursor-pointer"
                        >
                          <option value="Pending">Pending</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Fulfilled">Fulfilled</option>
                        </select>

                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await deleteResourceRequest(req.id);
                              setUserRequests((prev) => prev.filter((r) => r.id !== req.id));
                              onToast('Request deleted', 'info');
                            } catch (err) {
                              handleAuthRevokedIfNeeded(err);
                              onToast(
                                err instanceof Error ? err.message : 'Failed to delete request',
                                'error'
                              );
                            }
                          }}
                          title="Delete request"
                          className="w-9 h-9 rounded-lg border border-slate-200/85 dark:border-white/10 hover:bg-rose-500/10 text-slate-400 hover:text-rose-600 flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === AdminStudioTab.Features && (
            <div className="space-y-6">
              <div className="rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 sm:p-6 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                      <SlidersHorizontal className="w-5 h-5" />
                    </span>
                    <div>
                      <h3 className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-slate-100">
                        Site Feature Visibility Toggles
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                        Turn major sections ON or OFF with a single switch. Changes persist in database and apply instantly across all visitor devices.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                {/* 1. Donations / Support Section */}
                <div className="rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
                  <div className="flex items-start gap-3.5">
                    <span className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 flex items-center justify-center shrink-0">
                      <Heart className="w-5 h-5 fill-amber-500/20" />
                    </span>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-display font-semibold text-base text-slate-900 dark:text-slate-100">
                          Donations / Support Section
                        </h4>
                        <span
                          className={`text-[10px] font-mono font-semibold px-2.5 py-0.5 rounded-full ${
                            siteFeaturesState.support_donations
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                              : 'bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {siteFeaturesState.support_donations ? 'VISIBLE' : 'HIDDEN'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-xl">
                        When OFF, completely hides the Top Header "Donate" button and the Support/Donate banner on the main site.
                      </p>
                    </div>
                  </div>
                  <label className="inline-flex items-center gap-2.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/85 dark:border-white/10 cursor-pointer select-none shrink-0 self-start sm:self-center">
                    <input
                      type="checkbox"
                      checked={siteFeaturesState.support_donations}
                      onChange={(e) => handleToggleFeature('support_donations', e.target.checked)}
                      className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
                    />
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {siteFeaturesState.support_donations ? 'Enabled' : 'Disabled'}
                    </span>
                  </label>
                </div>

                {/* 2. Premium Consulting Section */}
                <div className="rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
                  <div className="flex items-start gap-3.5">
                    <span className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center shrink-0">
                      <Briefcase className="w-5 h-5" />
                    </span>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-display font-semibold text-base text-slate-900 dark:text-slate-100">
                          Premium Consulting Section
                        </h4>
                        <span
                          className={`text-[10px] font-mono font-semibold px-2.5 py-0.5 rounded-full ${
                            siteFeaturesState.premium_consulting
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                              : 'bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {siteFeaturesState.premium_consulting ? 'VISIBLE' : 'HIDDEN'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-xl">
                        When OFF, completely hides the "Premium Consulting" section and booking buttons on the main site.
                      </p>
                    </div>
                  </div>
                  <label className="inline-flex items-center gap-2.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/85 dark:border-white/10 cursor-pointer select-none shrink-0 self-start sm:self-center">
                    <input
                      type="checkbox"
                      checked={siteFeaturesState.premium_consulting}
                      onChange={(e) => handleToggleFeature('premium_consulting', e.target.checked)}
                      className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
                    />
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {siteFeaturesState.premium_consulting ? 'Enabled' : 'Disabled'}
                    </span>
                  </label>
                </div>

                {/* 3. AI Background Remover Tool */}
                <div className="rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
                  <div className="flex items-start gap-3.5">
                    <span className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 flex items-center justify-center shrink-0">
                      <Sparkles className="w-5 h-5" />
                    </span>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-display font-semibold text-base text-slate-900 dark:text-slate-100">
                          AI Background Remover Tool
                        </h4>
                        <span
                          className={`text-[10px] font-mono font-semibold px-2.5 py-0.5 rounded-full ${
                            siteFeaturesState.ai_background_remover
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                              : 'bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {siteFeaturesState.ai_background_remover ? 'VISIBLE' : 'HIDDEN'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-xl">
                        When OFF, hides the client-side AI Background Remover tool card from the Home screen.
                      </p>
                    </div>
                  </div>
                  <label className="inline-flex items-center gap-2.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/85 dark:border-white/10 cursor-pointer select-none shrink-0 self-start sm:self-center">
                    <input
                      type="checkbox"
                      checked={siteFeaturesState.ai_background_remover}
                      onChange={(e) => handleToggleFeature('ai_background_remover', e.target.checked)}
                      className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
                    />
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {siteFeaturesState.ai_background_remover ? 'Enabled' : 'Disabled'}
                    </span>
                  </label>
                </div>

                {/* 4. Community Resource Requests */}
                <div className="rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
                  <div className="flex items-start gap-3.5">
                    <span className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 flex items-center justify-center shrink-0">
                      <FileQuestion className="w-5 h-5" />
                    </span>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-display font-semibold text-base text-slate-900 dark:text-slate-100">
                          Community Resource Requests
                        </h4>
                        <span
                          className={`text-[10px] font-mono font-semibold px-2.5 py-0.5 rounded-full ${
                            siteFeaturesState.community_requests
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                              : 'bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {siteFeaturesState.community_requests ? 'VISIBLE' : 'HIDDEN'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-xl">
                        When OFF, hides the "Request an App or Book" section from the main site.
                      </p>
                    </div>
                  </div>
                  <label className="inline-flex items-center gap-2.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/85 dark:border-white/10 cursor-pointer select-none shrink-0 self-start sm:self-center">
                    <input
                      type="checkbox"
                      checked={siteFeaturesState.community_requests}
                      onChange={(e) => handleToggleFeature('community_requests', e.target.checked)}
                      className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
                    />
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {siteFeaturesState.community_requests ? 'Enabled' : 'Disabled'}
                    </span>
                  </label>
                </div>

                {/* 5. User Comments & Ratings */}
                <div className="rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
                  <div className="flex items-start gap-3.5">
                    <span className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20 flex items-center justify-center shrink-0">
                      <MessageCircle className="w-5 h-5" />
                    </span>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-display font-semibold text-base text-slate-900 dark:text-slate-100">
                          User Comments & Ratings
                        </h4>
                        <span
                          className={`text-[10px] font-mono font-semibold px-2.5 py-0.5 rounded-full ${
                            siteFeaturesState.user_comments
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                              : 'bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {siteFeaturesState.user_comments ? 'VISIBLE' : 'HIDDEN'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-xl">
                        When OFF, hides the comment submission box inside App, Book, and Blog detail modals.
                      </p>
                    </div>
                  </div>
                  <label className="inline-flex items-center gap-2.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/85 dark:border-white/10 cursor-pointer select-none shrink-0 self-start sm:self-center">
                    <input
                      type="checkbox"
                      checked={siteFeaturesState.user_comments}
                      onChange={(e) => handleToggleFeature('user_comments', e.target.checked)}
                      className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
                    />
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {siteFeaturesState.user_comments ? 'Enabled' : 'Disabled'}
                    </span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {tab === AdminStudioTab.Templates && (
            <div className="space-y-6">
              {/* Header card */}
              <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/10 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0 text-emerald-600 dark:text-emerald-400">
                    <FileCode2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      JSON Workflow & Agent Templates
                      <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold border border-emerald-500/20">
                        {templates.length} Active
                      </span>
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xl leading-relaxed">
                      Publish downloadable n8n, LangChain, or AI automation JSON workflows. Each template automatically gets an AdSense-safe 10-second countdown landing page at <code className="text-emerald-600 dark:text-emerald-400 font-mono">/download/:slug</code>.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void loadTemplates()}
                  disabled={loadingTemplates}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10 transition-colors shrink-0 self-start sm:self-center"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingTemplates ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
              </div>

              {/* Template Editor Form */}
              <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/10 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/5 pb-3">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    {editingTemplateId ? (
                      <>
                        <Pencil className="w-4 h-4 text-amber-500" />
                        Edit Template
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 text-emerald-500" />
                        Publish New JSON Template
                      </>
                    )}
                  </h4>
                  {editingTemplateId && (
                    <button
                      type="button"
                      onClick={handleResetTemplateForm}
                      className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <form onSubmit={handleSubmitTemplate} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        Template Title <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={templateTitle}
                        onChange={(e) => {
                          const val = e.target.value;
                          setTemplateTitle(val);
                          if (!editingTemplateId && !templateSlug) {
                            setTemplateSlug(slugify(val));
                          }
                        }}
                        placeholder="e.g. Telegram AI Summarizer Bot"
                        className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        URL Slug <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={templateSlug}
                        onChange={(e) => setTemplateSlug(slugify(e.target.value))}
                        placeholder="e.g. telegram-ai-summarizer-bot"
                        className="w-full px-3.5 py-2.5 rounded-xl text-xs font-mono bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                      />
                      <p className="text-[11px] text-slate-400 mt-1">
                        Download URL: <code className="text-emerald-600 dark:text-emerald-400">/download/{templateSlug || 'slug'}</code>
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        Download File Name (.json)
                      </label>
                      <input
                        type="text"
                        value={templateFileName}
                        onChange={(e) => setTemplateFileName(e.target.value)}
                        placeholder="e.g. GerdHub-Telegram-AI-Summarizer-v1.json"
                        className="w-full px-3.5 py-2.5 rounded-xl text-xs font-mono bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        Estimated File Size (KB)
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={templateSizeKb}
                        onChange={(e) => setTemplateSizeKb(parseInt(e.target.value, 10) || 1)}
                        className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Template Description & Features
                    </label>
                    <textarea
                      rows={2}
                      value={templateDescription}
                      onChange={(e) => setTemplateDescription(e.target.value)}
                      placeholder="Briefly describe what this workflow accomplishes, prerequisites, and integration keys needed..."
                      className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                    />
                  </div>

                  {/* File Upload / Import JSON */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/5">
                    <div>
                      <span className="text-xs font-bold text-slate-900 dark:text-white block">
                        Import From File
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        Upload any existing .json workflow file to auto-populate filename, size, and code.
                      </span>
                    </div>
                    <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-500 hover:bg-emerald-600 text-white cursor-pointer transition-colors shrink-0">
                      <FileCode2 className="w-3.5 h-3.5" />
                      Browse .json
                      <input
                        type="file"
                        accept=".json,application/json"
                        onChange={handleJsonFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {/* Raw JSON Editor */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Raw JSON Workflow Content <span className="text-rose-500">*</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          try {
                            const parsed = JSON.parse(templateJsonContent || '{}');
                            setTemplateJsonContent(JSON.stringify(parsed, null, 2));
                            setJsonValidationError(null);
                            onToast('JSON formatted successfully', 'success');
                          } catch (err) {
                            onToast('Cannot format invalid JSON', 'error');
                          }
                        }}
                        className="text-[11px] text-emerald-600 dark:text-emerald-400 hover:underline font-medium"
                      >
                        Format / Prettify
                      </button>
                    </div>
                    <textarea
                      rows={8}
                      required
                      value={templateJsonContent}
                      onChange={(e) => {
                        const val = e.target.value;
                        setTemplateJsonContent(val);
                        if (!val.trim()) {
                          setJsonValidationError(null);
                          return;
                        }
                        try {
                          JSON.parse(val);
                          setJsonValidationError(null);
                        } catch (err) {
                          setJsonValidationError(err instanceof Error ? err.message : 'Invalid JSON');
                        }
                      }}
                      placeholder='{ "name": "My Workflow", "nodes": [...] }'
                      className="w-full px-3.5 py-2.5 rounded-xl text-xs font-mono bg-slate-900 text-emerald-300 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 leading-relaxed"
                    />
                    {jsonValidationError && (
                      <div className="mt-1.5 p-2 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs">
                        ⚠️ JSON Syntax Error: {jsonValidationError}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-2">
                    {editingTemplateId && (
                      <button
                        type="button"
                        onClick={handleResetTemplateForm}
                        className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
                      >
                        Cancel
                      </button>
                    )}
                    <button
                      type="submit"
                      disabled={savingTemplate || Boolean(jsonValidationError)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 active:scale-95 disabled:opacity-50 transition-all shadow-md shadow-emerald-600/20"
                    >
                      {savingTemplate ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {editingTemplateId ? 'Update Template' : 'Publish Template'}
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>

              {/* Published Templates List */}
              <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/10 shadow-sm space-y-3">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center justify-between">
                  <span>Available Templates ({templates.length})</span>
                  <span className="text-[11px] text-slate-400 font-normal">
                    Direct landing links for articles & external sharing
                  </span>
                </h4>

                {templates.length === 0 ? (
                  <div className="text-center py-8 text-xs text-slate-400">
                    No templates published yet. Fill out the form above to add your first JSON workflow!
                  </div>
                ) : (
                  <div className="space-y-3 pt-1">
                    {templates.map((tpl) => (
                      <div
                        key={tpl.id}
                        className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200/70 dark:border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-emerald-500/30 transition-colors"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h5 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                              {tpl.title}
                            </h5>
                            <span className="text-[10px] px-2 py-0.5 rounded-full font-mono bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-semibold">
                              /download/{tpl.slug}
                            </span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-300 font-mono">
                              {tpl.size_kb} KB
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono truncate">
                            File: {tpl.file_name}
                          </p>
                          {tpl.description && (
                            <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-1">
                              {tpl.description}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                          <button
                            type="button"
                            onClick={() => handleCopyDownloadUrl(tpl.slug)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                            title="Copy Landing Page URL"
                          >
                            {copiedTemplateSlug === tpl.slug ? (
                              <>
                                <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                                <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>Copy Link</span>
                              </>
                            )}
                          </button>

                          <a
                            href={`/download/${tpl.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:text-cyan-500 dark:hover:text-cyan-400 transition-colors"
                            title="Preview Landing Page"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>Preview</span>
                          </a>

                          <button
                            type="button"
                            onClick={() => handleEditTemplate(tpl)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-amber-500 dark:hover:text-amber-400 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
                            title="Edit Template"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => void handleDeleteTemplate(tpl.id, tpl.title)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
                            title="Delete Template"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Telegram Channel Broadcast Modal */}
      <TelegramBroadcastModal
        isOpen={Boolean(broadcastResource)}
        onClose={() => setBroadcastResource(null)}
        resource={broadcastResource}
        refCode={activeRefCode}
        lang={lang}
        onToast={onToast}
      />

      {/* Admin Studio API Loading Overlay */}
      {renderLoadingOverlay()}
    </div>
  );
};
