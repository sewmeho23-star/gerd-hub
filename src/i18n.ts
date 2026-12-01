import { AppLanguage } from './types';

export interface Translations {
  offlineBanner: string;
  connectionRestored: string;
  searchPlaceholder: string;
  searchAriaLabel: string;
  navHome: string;
  navBlog: string;
  navApps: string;
  navBooks: string;
  navSettings: string;
  pullToRefresh: string;
  releaseToRefresh: string;
  syncingContent: string;
  contentSynced: string;
  resultsFor: string;
  matches: string;
  noResultsTitle: string;
  noResultsDesc: string;
  seeAll: string;
  latestBlogTitle: string;
  latestBlogSubtitle: string;
  featuredAppsTitle: string;
  featuredAppsSubtitle: string;
  digitalBooksTitle: string;
  digitalBooksSubtitle: string;
  mediaGalleryTitle: string;
  mediaGallerySubtitle: string;
  blogPageTitle: string;
  blogPageSubtitle: string;
  appsPageTitle: string;
  appsPageSubtitle: string;
  booksPageTitle: string;
  booksPageSubtitle: string;
  postsUnit: string;
  appsUnit: string;
  booksUnit: string;
  downloadsLabel: string;
  pagesLabel: string;
  readPdf: string;
  photoLabel: string;
  videoLabel: string;
  back: string;
  share: string;
  shareQrCode: string;
  articleCopiedToast: string;
  appCopiedToast: string;
  shareReadyPrefix: string;
  downloadingPrefix: string;
  download: string;
  screenshots: string;
  aboutThisApp: string;
  readOnlyCanvas: string;
  previousPage: string;
  nextPage: string;
  pageLabel: string;
  renderingPdf: string;
  unableToLoadPdf: string;
  settingsTitle: string;
  settingsSubtitle: string;
  generalSection: string;
  appearanceTheme: string;
  darkModeActive: string;
  lightModeActive: string;
  switchToLight: string;
  switchToDark: string;
  fontSizePref: string;
  fontSizeDesc: string;
  fontSmall: string;
  fontMedium: string;
  fontLarge: string;
  appLanguage: string;
  appLanguageDesc: string;
  storageCacheSection: string;
  localCacheTitle: string;
  currentUsage: string;
  clearAppCache: string;
  cacheClearedToast: string;
  privacySection: string;
  privacyTitle: string;
  privacyDesc: string;
  viewPolicy: string;
  privacyModalTitle: string;
  privacyItem1Title: string;
  privacyItem1Body: string;
  privacyItem2Title: string;
  privacyItem2Body: string;
  privacyItem3Title: string;
  privacyItem3Body: string;
  close: string;
  aboutSection: string;
  aboutDevInfo: string;
  installApp: string;
  installedStandalone: string;
  installModalTitle: string;
  installGuideIos: string;
  installGuideOther: string;
  gotIt: string;
  adminStudioTitle: string;
  adminSignOut: string;
  adminSignInHeading: string;
  adminLoginEmail: string;
  adminLoginPassword: string;
  adminSignInBtn: string;
  adminVerifying: string;
  adminDemoHint: string;
  adminUnlockedToast: string;
  adminSignedOutToast: string;
  adminTabBlog: string;
  adminTabEditBlog: string;
  adminTabApps: string;
  adminTabEditApp: string;
  adminTabBooks: string;
  adminTabEditBook: string;
  adminTabMedia: string;
  adminTabEditMedia: string;
  adminTabManage: string;
  adminTabReferrals: string;
  manageAllTitle: string;
  filterPostsPlaceholder: string;
  editBtn: string;
  deleteBtn: string;
  confirmBtn: string;
  cancelBtn: string;
  savingLabel: string;
  publishBlogHeading: string;
  editBlogHeading: string;
  publishBlogBtn: string;
  saveChangesBtn: string;
  cancelEditBtn: string;
  addSlideBtn: string;
  referralHeader: string;
  referralSubheader: string;
  yourReferralLink: string;
  referralCodeLabel: string;
  shareTelegram: string;
  shareWhatsApp: string;
  copyLink: string;
  linkCopied: string;
  totalClicks: string;
  yourClicks: string;
  uniqueCodes: string;
  refreshAnalytics: string;
  codeBreakdown: string;
  recentVisits: string;
  noVisitsYet: string;
  colCode: string;
  colLanding: string;
  colSource: string;
  colTime: string;
  mediaSaverTitle: string;
  mediaSaverSubtitle: string;
  mediaSaverPlaceholder: string;
  resolveBtn: string;
  resolvingBtn: string;
  saveMediaBtn: string;
  savingMediaBtn: string;
  openSourceBtn: string;
  trySampleBtn: string;
  invalidMediaUrl: string;
  mediaResolvedToast: string;
  mediaSavedToast: string;
  mediaFallbackNote: string;
  mediaApiLiveNote: string;
  adminTabAds: string;
  adManagerTitle: string;
  adManagerSubtitle: string;
  adSlotTop: string;
  adSlotFeed: string;
  adSlotSticky: string;
  adEnabledLabel: string;
  adImageUrlLabel: string;
  adTargetUrlLabel: string;
  adAltTextLabel: string;
  adSnippetLabel: string;
  adSnippetPlaceholder: string;
  adSaveBtn: string;
  adSavedToast: string;
  adLivePreview: string;
  dismissAd: string;
  sponsoredLabel: string;
  advertisementLabel: string;
  strictPolicyModeTitle: string;
  strictPolicyModeSubtitle: string;
  strictPolicyBadgeActive: string;
  strictPolicyBadgeDisabled: string;
  adsTxtTitle: string;
  adsTxtSubtitle: string;
  adsTxtPlaceholder: string;
  adsTxtSaveBtn: string;
  adsTxtSavedToast: string;
  webViewDetectedBadge: string;

  audioLabel: string;
  ambientAudioTitle: string;
  ambientAudioSubtitle: string;
  playingNow: string;
  pausedLabel: string;
  playTrack: string;
  pauseTrack: string;
  previousTrack: string;
  nextTrack: string;
  loopTrack: string;
  queueLabel: string;
  closePlayer: string;
  allCategories: string;
  blogCategoryFilterLabel: string;
  noCategoryPostsTitle: string;
  noCategoryPostsDesc: string;
  showAllCategories: string;
  downloadOffline: string;
  savingOffline: string;
  savedOffline: string;
  offlineReadyLabel: string;
  savedOfflineToast: string;
  savedOfflinePartialToast: string;
  offlineSaveErrorToast: string;
  removedOfflineToast: string;
  listenBtn: string;
  pauseListeningBtn: string;
  resumeListeningBtn: string;
  stopListeningBtn: string;
  readingAloudLabel: string;
  speechPausedLabel: string;
  speechUnsupportedToast: string;
  speechErrorToast: string;
  bookmarkBtn: string;
  bookmarkedBtn: string;
  bookmarkAddedToast: string;
  bookmarkRemovedToast: string;
  myReadingListTitle: string;
  readingListSubtitle: string;
  readingListEmpty: string;
  removeFromReadingList: string;
  recentHistoryTitle: string;
  recentHistorySubtitle: string;
  recentHistoryEmpty: string;
  clearHistoryBtn: string;
  historyClearedToast: string;
  removeFromHistory: string;
  adminProcessingRequest: string;
  adminPleaseWait: string;
  adminUploadingAsset: string;
  adminDeletingPost: string;
  adminSyncingAnalytics: string;
  adminTabSocial: string;
  socialHeader: string;
  socialSubheader: string;
  socialAccountsTitle: string;
  socialCallbackLabel: string;
  socialCopyCallback: string;
  socialCallbackCopied: string;
  socialConnectBtn: string;
  socialDisconnectBtn: string;
  socialConnectedBadge: string;
  socialNotConnectedBadge: string;
  socialSetupRequiredBadge: string;
  socialEnvHintPrefix: string;
  socialOneClickTitle: string;
  socialOneClickSubtitle: string;
  socialCustomNoteLabel: string;
  socialCustomNotePlaceholder: string;
  socialTargetPlatformsLabel: string;
  socialShareNowBtn: string;
  socialNoConnectedWarning: string;
  socialWebIntentFallback: string;
  socialAutoShareOnPublish: string;
  socialRecentSharesTitle: string;
  socialNoSharesYet: string;
  socialLatestBadge: string;
  socialShareSuccessToast: string;
  socialSharePartialToast: string;
  socialDisconnectedToast: string;
  socialConnectedToast: string;
  socialPopupBlockedToast: string;
  pdfSearchBtn: string;
  pdfSearchPlaceholder: string;
  pdfSearchPrev: string;
  pdfSearchNext: string;
  pdfSearchClear: string;
  pdfSearchIndexing: string;
  pdfSearchNoMatches: string;
  pdfSearchMatchesList: string;
  heroCarouselLabel: string;
  heroFeaturedStoryBadge: string;
  heroFeaturedStoryCta: string;
  heroFeaturedAppBadge: string;
  heroFeaturedAppCta: string;
  heroFeaturedBookBadge: string;
  heroFeaturedBookCta: string;
  heroPrevSlide: string;
  heroNextSlide: string;
  legalSectionTitle: string;
  privacyPolicyNav: string;
  privacyPolicyDesc: string;
  termsOfServiceNav: string;
  termsOfServiceDesc: string;
  aboutContactNav: string;
  aboutContactDesc: string;
  backToHome: string;
  footerTagline: string;
  contactFormTitle: string;
  contactFormSubtitle: string;
  contactNameLabel: string;
  contactNamePlaceholder: string;
  contactEmailLabel: string;
  contactEmailPlaceholder: string;
  contactSubjectLabel: string;
  contactSubjectPlaceholder: string;
  contactMessageLabel: string;
  contactMessagePlaceholder: string;
  contactSubmitBtn: string;
  contactSendingBtn: string;
  contactSuccessToast: string;
  contactSentTitle: string;
  contactSentBody: string;
  contactSendAnother: string;
  contactOpenEmailApp: string;
  rateThisTitle: string;
  ratingSummaryLabel: string;
  ratingThanksToast: string;
  relatedResourcesTitle: string;
  relatedResourcesSubtitle: string;
  tagsLabel: string;
  tagFilterTitle: string;
  clearTagFilter: string;
  shareOnLabel: string;
  smartBannerHeadline: string;
  smartBannerSubtext: string;
  smartBannerCta: string;
  dismissBannerLabel: string;
  pdfDetailsBtn: string;
  typeArticleBadge: string;
  typeAppBadge: string;
  typeBookBadge: string;
  badgeVerified: string;
  badgeTrending: string;
  badgeNew: string;
  viewsLabel: string;
  readsLabel: string;
  continueReadingTitle: string;
  continueReadingSubtitle: string;
  resumeBtn: string;
  pageProgressLabel: string;
  percentReadLabel: string;
  readNowBtn: string;
  aboutThisBook: string;
  preparingResourceTitle: string;
  preparingResourceSubtitle: string;
  downloadStartingNow: string;
  openingReaderNow: string;
  secondsLeftSuffix: string;
  downloadReadyTitle: string;
  downloadAgainBtn: string;
  cancelPrepBtn: string;
  backToTopLabel: string;
  pdfTocBtn: string;
  pdfTocTitle: string;
  pdfJumpPlaceholder: string;
  pdfJumpGoBtn: string;
  pdfNoOutlineHint: string;
  pdfReadPercentLabel: string;
  faqTitle: string;
  faqSubtitle: string;
  leaderboardTitle: string;
  leaderboardSubtitle: string;
  colRank: string;
  colCampaign: string;
  colConversions: string;
  colConvRate: string;
  colTopTarget: string;
  copyPromoBtn: string;
  promoCopiedToast: string;
  referralWelcomeToast: string;
  installDrawerBadge: string;
  installDrawerTitle: string;
  installDrawerSubtitle: string;
  installNowBtn: string;
  installFeatureOffline: string;
  installFeatureFast: string;
  installFeatureZeroStore: string;
  installTabAndroid: string;
  installTabIos: string;
  androidStep1Title: string;
  androidStep1Desc: string;
  androidStep2Title: string;
  androidStep2Desc: string;
  androidStep3Title: string;
  androidStep3Desc: string;
  iosStep1Title: string;
  iosStep1Desc: string;
  iosStep2Title: string;
  iosStep2Desc: string;
  iosStep3Title: string;
  iosStep3Desc: string;
  installChromeMenuLabel: string;
  installChromeOptionLabel: string;
  installModalFooterNote: string;
  headerInstallBtn: string;
  consultingTitle: string;
  consultingShortTitle: string;
  consultingHeaderBtn: string;
  consultingSpotlightDesc: string;
  consultingStartingFrom: string;
  consultingExploreCta: string;
  consultingBookSessionBtn: string;
  consultingTrustGuidance: string;
  consultingTrustVerified: string;
  consultingTrustResponse: string;
  consultingStatusOpen: string;
  consultingStatusClosed: string;
  consultingClosedNotice: string;
  consultingPopularLabel: string;
  consultingPackagesHeading: string;
  consultingPackagesSubheading: string;
  consultingBookingTitle: string;
  consultingBookingSubtitle: string;
  consultingChangePkgBtn: string;
  consultingFullNameLabel: string;
  consultingPhoneLabel: string;
  consultingPhoneHint: string;
  consultingEmailLabel: string;
  consultingHandleLabel: string;
  consultingDateTimeLabel: string;
  consultingTopicLabel: string;
  consultingTopicPlaceholder: string;
  consultingPaymentMethodLabel: string;
  consultingMethodTelebirr: string;
  consultingMethodCbeBirr: string;
  consultingMethodBank: string;
  consultingMethodInternational: string;
  consultingAccountInstructionsTitle: string;
  consultingCopyAccountBtn: string;
  consultingAccountCopiedToast: string;
  consultingTxRefLabel: string;
  consultingTxRefPlaceholder: string;
  consultingReceiptUploadLabel: string;
  consultingReceiptUploadHint: string;
  consultingUploadingReceipt: string;
  consultingReceiptUploadedToast: string;
  consultingRemoveReceiptBtn: string;
  consultingProofRequiredHint: string;
  consultingSubmitBookingBtn: string;
  consultingSubmittingBooking: string;
  consultingConfirmHeading: string;
  consultingConfirmSubheading: string;
  consultingBookingRefLabel: string;
  consultingStatusPendingLabel: string;
  consultingConfirmViaBtn: string;
  consultingOpenTelegramBtn: string;
  consultingOpenWhatsAppBtn: string;
  consultingBackToPackagesBtn: string;
  consultingDoneBtn: string;
  adminTabConsulting: string;
  adminConsultingBookingsTab: string;
  adminConsultingPackagesTab: string;
  adminConsultingSettingsTab: string;
  adminConsultingBookingsEmpty: string;
  adminConsultingStatusPending: string;
  adminConsultingStatusConfirmed: string;
  adminConsultingStatusCompleted: string;
  adminConsultingStatusCancelled: string;
  adminConsultingInspectReceipt: string;
  adminConsultingStatusUpdated: string;
  adminConsultingSettingsSaved: string;
  adminConsultingPackageSaved: string;
  adminConsultingPackageDeleted: string;
  consultingTestimonialsTitle: string;
  consultingTestimonialsSubtitle: string;
  verifiedClientBadge: string;
  prevTestimonialBtn: string;
  nextTestimonialBtn: string;
  headerSupportBtn: string;
  supportSpotlightTitle: string;
  supportSpotlightSubtitle: string;
  supportDonateNowBtn: string;
  supportMonthlyGoalLabel: string;
  supportFundedLabel: string;
  supportGoalRemainingLabel: string;
  supportModalTitle: string;
  supportModalSubtitle: string;
  supportTabTelebirr: string;
  supportTabCbe: string;
  supportTabPaypal: string;
  supportSelectAmountLabel: string;
  supportCustomAmountPlaceholder: string;
  supportAccountHolderLabel: string;
  supportTelebirrNumberLabel: string;
  supportCopyTelebirrBtn: string;
  supportTelebirrCopiedToast: string;
  supportDialTelebirrUssd: string;
  supportCbeAccountLabel: string;
  supportCopyCbeBtn: string;
  supportCbeCopiedToast: string;
  supportDialCbeUssd: string;
  supportPaypalDonateBtn: string;
  supportCopyPaypalBtn: string;
  supportPaypalCopiedToast: string;
  supportQrCodeLabel: string;
  supportScanQrHint: string;
  supportWallTitle: string;
  supportWallSubtitle: string;
  supportWallEmpty: string;
  supportLeavePledgeBtn: string;
  supportPledgeNameLabel: string;
  supportPledgeAnonymousCheckbox: string;
  supportPledgeAmountLabel: string;
  supportPledgeCurrencyLabel: string;
  supportPledgeMethodLabel: string;
  supportPledgeTxRefLabel: string;
  supportPledgeNoteLabel: string;
  supportPledgeNotePlaceholder: string;
  supportPledgeReceiptLabel: string;
  supportSubmitPledgeBtn: string;
  supportSubmittingPledge: string;
  supportPledgeSuccessToast: string;
  adminTabSupport: string;
  adminSupportSettingsTitle: string;
  adminSupportSettingsDesc: string;
  adminSupportTelebirrPhone: string;
  adminSupportTelebirrName: string;
  adminSupportQrImage: string;
  adminSupportCbeAccount: string;
  adminSupportCbeName: string;
  adminSupportPaypalUrl: string;
  adminSupportGoalPercent: string;
  adminSupportGoalTargetEtb: string;
  adminSupportGoalRaisedEtb: string;
  adminSupportSaveSettingsBtn: string;
  adminSupportSettingsSaved: string;
  adminSupportPledgesTitle: string;
  adminSupportPledgesDesc: string;
  adminSupportStatusApproved: string;
  adminSupportStatusPending: string;
  adminSupportStatusRejected: string;
  adminSupportApproveBtn: string;
  adminSupportRejectBtn: string;
  adminSupportDeleteBtn: string;
  adminSupportNoPledges: string;
  adminSupportPledgeUpdated: string;
  adminSupportPledgeDeleted: string;
  supportTabBinance: string;
  supportTabBybit: string;
  supportTabOther: string;
  supportCopyPaypalEmailBtn: string;
  supportPaypalEmailCopiedToast: string;
  cryptoNetworkWarning: string;
  cryptoSelectedNetworkLabel: string;
  binancePayIdLabel: string;
  bybitUidLabel: string;
  usdtDepositAddressLabel: string;
  copyPayIdBtn: string;
  copyUidBtn: string;
  copyAddressBtn: string;
  copiedPayIdToast: string;
  copiedUidToast: string;
  copiedAddressToast: string;
  scanCryptoQrLabel: string;
  otherMethodsEmptyHint: string;
  openPaymentLinkBtn: string;
  copyDetailsBtn: string;
  copiedDetailsToast: string;
  consultingMethodPaypal: string;
  consultingMethodBinance: string;
  consultingMethodBybit: string;
  consultingMethodCustom: string;
  customPaymentMethodsTitle: string;
  customPaymentMethodsDesc: string;
  addCustomMethodBtn: string;
  customMethodNameLabel: string;
  customMethodAccountLabel: string;
  customMethodInstructionsLabel: string;
  customMethodActiveLabel: string;
  customMethodActiveBadge: string;
  customMethodInactiveBadge: string;
  quickAddPresetLabel: string;
  duplicateBtn: string;
  moveUpBtn: string;
  moveDownBtn: string;
  previewDonorView: string;
  noCustomMethodsHint: string;
  adminQrUrlPlaceholder: string;
  cryptoTickerTitle: string;
  cryptoTickerSubtitle: string;
  cryptoLiveBadge: string;
  cryptoDataSource: string;
  cryptoUsdtPeg: string;
  cryptoRefreshTooltip: string;
  cryptoConverterTitle: string;
  cryptoConverterDesc: string;
  cryptoEnterAmountLabel: string;
  cryptoEquivalentValue: string;
  cryptoApplyToPledgeBtn: string;
  cryptoQuickPresets: string;
  cryptoUpdatedJustNow: string;
  dataSaverTitle: string;
  dataSaverDesc: string;
  dataSaverActive: string;
  dataSaverDisabled: string;
  offlineLibraryTitle: string;
  offlineLibrarySubtitle: string;
  offlineSaveBtn: string;
  offlineSavedBadge: string;
  requestResourceTitle: string;
  requestResourceBtn: string;
  telegramBroadcastBtn: string;
  downloadApkDirectBtn: string;
}

export const I18N: Record<AppLanguage, Translations> = {
  en: {
    offlineBanner: 'Offline Mode — Viewing locally cached Gerd Hub content',
    connectionRestored: 'Connection restored',
    searchPlaceholder: 'Search education blog, apps, books, media...',
    searchAriaLabel: 'Search across Education Blog, Apps, Books, and Media',
    navHome: 'Home',
    navBlog: 'Education Blog',
    navApps: 'Apps',
    navBooks: 'Books',
    navSettings: 'Settings',
    pullToRefresh: 'Pull down to refresh',
    releaseToRefresh: 'Release to refresh',
    syncingContent: 'Syncing fresh content...',
    contentSynced: 'Content synced',
    resultsFor: 'Results for',
    matches: 'matches',
    noResultsTitle: 'No results found',
    noResultsDesc: 'Try another keyword across Education Blog, Apps, Books, or Media.',
    seeAll: 'See All',
    latestBlogTitle: 'Latest Education Blog',
    latestBlogSubtitle: 'Educational articles, study guides, and interactive media lessons',
    featuredAppsTitle: 'Featured Apps',
    featuredAppsSubtitle: 'Mobile utilities and field-ready tools',
    digitalBooksTitle: 'Digital Books',
    digitalBooksSubtitle: 'In-app canvas PDF handbooks and technical guides',
    mediaGalleryTitle: 'Media Gallery',
    mediaGallerySubtitle: 'Studio photography and educational demo clips',
    blogPageTitle: 'Education Blog',
    blogPageSubtitle: 'Articles with interactive image & video carousels',
    appsPageTitle: 'Apps & Mobile Tools',
    appsPageSubtitle: 'Verified mobile packages and utilities',
    booksPageTitle: 'Digital Books & PDF Library',
    booksPageSubtitle: 'Canvas-rendered PDF manuals with page and zoom controls',
    postsUnit: 'posts',
    appsUnit: 'apps',
    booksUnit: 'books',
    downloadsLabel: 'downloads',
    pagesLabel: 'pages',
    readPdf: 'Read PDF',
    photoLabel: 'Photo',
    videoLabel: 'Video',
    back: 'Back',
    share: 'Share',
    shareQrCode: 'QR Code',
    articleCopiedToast: 'Article link copied to clipboard',
    appCopiedToast: 'App link copied to clipboard',
    shareReadyPrefix: 'Share ready:',
    downloadingPrefix: 'Downloading',
    download: 'Download',
    screenshots: 'Screenshots',
    aboutThisApp: 'About this app',
    readOnlyCanvas: 'Read-Only Canvas',
    previousPage: 'Previous',
    nextPage: 'Next',
    pageLabel: 'Page',
    renderingPdf: 'Rendering document canvas...',
    unableToLoadPdf: 'Unable to load PDF',
    settingsTitle: 'Settings',
    settingsSubtitle: 'Display preferences, language, offline storage, and app installation',
    generalSection: 'General',
    appearanceTheme: 'Appearance Theme',
    darkModeActive: 'Dark Mode active',
    lightModeActive: 'Light Mode active',
    switchToLight: 'Switch to Light',
    switchToDark: 'Switch to Dark',
    fontSizePref: 'Font Size Preference',
    fontSizeDesc: 'Adjusts reading scale across articles and lists',
    fontSmall: 'Small',
    fontMedium: 'Medium',
    fontLarge: 'Large',
    appLanguage: 'App Language',
    appLanguageDesc: 'Switch between English, Amharic, Arabic, Afaan Oromoo & Tigrinya',
    storageCacheSection: 'Storage & Cache',
    localCacheTitle: 'Local Cache & Offline Data',
    currentUsage: 'Current storage usage',
    clearAppCache: 'Clear App Cache',
    cacheClearedToast: 'App cache and local bookmarks cleared',
    privacySection: 'Privacy & Security',
    privacyTitle: 'Privacy Policy & Data Usage',
    privacyDesc: 'Read how offline storage and referral analytics are handled',
    viewPolicy: 'View Policy',
    privacyModalTitle: 'Privacy Policy & Data Usage',
    privacyItem1Title: 'Local Preferences:',
    privacyItem1Body:
      'Theme mode, language, font scale, and offline catalog caches are stored strictly on your device via browser LocalStorage and Service Worker caches.',
    privacyItem2Title: 'No Personal Tracking:',
    privacyItem2Body:
      'Gerd Hub does not collect personal tracking profiles or sell browsing history. Referral visit counters and download totals store non-identifying aggregate metrics only.',
    privacyItem3Title: 'Document Viewing:',
    privacyItem3Body:
      'Digital PDF manuals render inside an isolated in-browser canvas without storing unencrypted document copies in external folders.',
    close: 'Close',
    aboutSection: 'About Gerd Hub',
    aboutDevInfo: 'Published by Gerd Labs · Mobile-First Content Publishing Hub',
    installApp: 'Install App',
    installedStandalone: 'Installed (Standalone)',
    installModalTitle: 'Install Gerd Hub',
    installGuideIos:
      'Tap the Share button in Safari, scroll down, and tap Add to Home Screen to launch Gerd Hub as a standalone app.',
    installGuideOther:
      'Open your browser menu and select Install App or Add to Home Screen for standalone offline access.',
    gotIt: 'Got it',
    adminStudioTitle: 'Gerd Hub Content Studio',
    adminSignOut: 'Sign Out',
    adminSignInHeading: 'Gerd Hub Admin Studio',
    adminLoginEmail: 'Email Address',
    adminLoginPassword: 'Password',
    adminSignInBtn: 'Sign In to Studio',
    adminVerifying: 'Verifying...',
    adminDemoHint:
      'Demo Mode: Sign in with pre-filled credentials or any email & password to manage posts and referral links locally.',
    adminUnlockedToast: 'Admin Studio unlocked',
    adminSignedOutToast: 'Signed out of Admin Studio',
    adminTabBlog: 'Education Blog',
    adminTabEditBlog: 'Edit Blog',
    adminTabApps: 'Apps',
    adminTabEditApp: 'Edit App',
    adminTabBooks: 'Books',
    adminTabEditBook: 'Edit Book',
    adminTabMedia: 'Media',
    adminTabEditMedia: 'Edit Media',
    adminTabManage: 'Manage All',
    adminTabReferrals: 'Referral & Analytics',
    manageAllTitle: 'Manage All Posts',
    filterPostsPlaceholder: 'Filter posts...',
    editBtn: 'Edit',
    deleteBtn: 'Delete',
    confirmBtn: 'Confirm',
    cancelBtn: 'Cancel',
    savingLabel: 'Saving...',
    publishBlogHeading: 'Publish Education Blog Article',
    editBlogHeading: 'Edit Education Blog Article',
    publishBlogBtn: 'Publish Article',
    saveChangesBtn: 'Save Changes',
    cancelEditBtn: 'Cancel Edit',
    addSlideBtn: 'Add Slide',
    referralHeader: 'Admin Referral Links & Traffic Analytics',
    referralSubheader:
      'Share your unique referral link and monitor visitor clicks in real time.',
    yourReferralLink: 'Your Shareable Referral Link',
    referralCodeLabel: 'Referral Code',
    shareTelegram: 'Telegram',
    shareWhatsApp: 'WhatsApp',
    copyLink: 'Copy Link',
    linkCopied: 'Referral link copied to clipboard',
    totalClicks: 'Total Referral Clicks',
    yourClicks: 'Your Link Clicks',
    uniqueCodes: 'Active Referral Codes',
    refreshAnalytics: 'Refresh Analytics',
    codeBreakdown: 'Clicks by Referral Code',
    recentVisits: 'Recent Referral Visits',
    noVisitsYet:
      'No referral visits recorded yet. Share your link to begin tracking.',
    colCode: 'Code',
    colLanding: 'Landing Path',
    colSource: 'Device / Agent',
    colTime: 'Visited At',
    mediaSaverTitle: 'Public Media Link Resolver & Saver',
    mediaSaverSubtitle:
      'Paste a public social or direct video URL to preview and save offline',
    mediaSaverPlaceholder: 'https://example.com/video.mp4 or YouTube / public social URL',
    resolveBtn: 'Resolve',
    resolvingBtn: 'Resolving...',
    saveMediaBtn: 'Save Media',
    savingMediaBtn: 'Saving...',
    openSourceBtn: 'Open Source',
    trySampleBtn: 'Try Demo Clip',
    invalidMediaUrl: 'Please enter a valid http(s) or local media URL',
    mediaResolvedToast: 'Media link resolved and ready for preview',
    mediaSavedToast: 'Media download started',
    mediaFallbackNote:
      'Previewing in client fallback mode (set VITE_MEDIA_API_URL for server-side social stream extraction).',
    mediaApiLiveNote: 'Resolved via configured media API endpoint.',
    adminTabAds: 'Ad Manager',
    adManagerTitle: 'Dynamic Ad Placement Manager',
    adManagerSubtitle:
      'Configure banner images, target links, or ad network snippets for every slot.',
    adSlotTop: 'Top Banner (#ad-top-banner)',
    adSlotFeed: 'In-Feed Banner (#ad-feed-banner)',
    adSlotSticky: 'Sticky Bottom Banner (#ad-sticky-banner)',
    adEnabledLabel: 'Slot Active',
    adImageUrlLabel: 'Banner Image URL (or Upload)',
    adTargetUrlLabel: 'Target Destination URL',
    adAltTextLabel: 'Caption / Alt Text',
    adSnippetLabel: 'Ad Network Snippet (HTML / Script)',
    adSnippetPlaceholder: '<div class="ad-unit">...</div> or ad network script tag',
    adSaveBtn: 'Save Slot Config',
    adSavedToast: 'Ad slot configuration saved',
    adLivePreview: 'Live Slot Preview',
    sponsoredLabel: 'Sponsored',
    advertisementLabel: 'Advertisement',
    strictPolicyModeTitle: 'Google AdSense / AdMob Strict Policy Mode',
    strictPolicyModeSubtitle:
      'Enforces 100% AdSense/AdMob compliance: hides video downloaders, disables intrusive countdown popups, and enforces safe ad margins',
    strictPolicyBadgeActive: 'Policy Safe · Enabled',
    strictPolicyBadgeDisabled: 'Unrestricted · Dev Only',
    adsTxtTitle: 'Google AdSense ads.txt Configuration',
    adsTxtSubtitle: 'Paste your Google AdSense pub-XXXXXXXXXXXXXXXX line. Served publicly at /ads.txt',
    adsTxtPlaceholder: 'google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0',
    adsTxtSaveBtn: 'Save ads.txt',
    adsTxtSavedToast: 'ads.txt file updated and deployed successfully',
    webViewDetectedBadge: 'Android WebView Detected · Web ad scripts suppressed',
    dismissAd: 'Dismiss banner',
    audioLabel: 'Audio',
    ambientAudioTitle: 'Curated Lo-Fi & Ambient Focus',
    ambientAudioSubtitle: 'Background tracks that continue playing across all tabs',
    playingNow: 'Playing',
    pausedLabel: 'Paused',
    playTrack: 'Play',
    pauseTrack: 'Pause',
    previousTrack: 'Previous track',
    nextTrack: 'Next track',
    loopTrack: 'Loop track',
    queueLabel: 'Ambient Queue',
    closePlayer: 'Stop & close player',
    allCategories: 'All',
    blogCategoryFilterLabel: 'Filter articles by category',
    noCategoryPostsTitle: 'No articles in this category yet',
    noCategoryPostsDesc: 'Select All to browse every Education Blog post.',
    showAllCategories: 'Show All',
    downloadOffline: 'Download for Offline',
    savingOffline: 'Saving...',
    savedOffline: 'Saved Offline',
    offlineReadyLabel: 'Offline Ready',
    savedOfflineToast: 'Article and images saved to IndexedDB for offline reading',
    savedOfflinePartialToast: 'Article saved offline (some external images were skipped)',
    offlineSaveErrorToast: 'Unable to save article for offline reading',
    removedOfflineToast: 'Removed article from offline storage',
    listenBtn: 'Listen',
    pauseListeningBtn: 'Pause',
    resumeListeningBtn: 'Resume',
    stopListeningBtn: 'Stop',
    readingAloudLabel: 'Reading aloud',
    speechPausedLabel: 'Narration paused',
    speechUnsupportedToast: 'Read aloud is not supported in this browser',
    speechErrorToast: 'Unable to play voice narration on this device',
    bookmarkBtn: 'Bookmark',
    bookmarkedBtn: 'Bookmarked',
    bookmarkAddedToast: 'Added to My Reading List',
    bookmarkRemovedToast: 'Removed from My Reading List',
    myReadingListTitle: 'My Reading List',
    readingListSubtitle: 'Bookmarked Education Blog articles saved locally',
    readingListEmpty: 'No bookmarked articles yet. Tap the bookmark icon on any Education Blog post to save it here.',
    removeFromReadingList: 'Remove bookmark',
    recentHistoryTitle: 'Recent History',
    recentHistorySubtitle: 'Last 10 Education Blog articles you viewed',
    recentHistoryEmpty: 'No recently viewed articles yet. Open any Education Blog post to track your reading history.',
    clearHistoryBtn: 'Clear',
    historyClearedToast: 'Recent reading history cleared',
    removeFromHistory: 'Remove from history',
    adminProcessingRequest: 'Syncing with Gerd Hub...',
    adminPleaseWait: 'Please wait while the API operation completes',
    adminUploadingAsset: 'Uploading asset file...',
    adminDeletingPost: 'Removing post & updating catalog...',
    adminSyncingAnalytics: 'Syncing referral analytics...',
    adminTabSocial: 'Social Media',
    socialHeader: 'Social Media API Connections & Auto-Share',
    socialSubheader:
      'Connect X, LinkedIn, and Facebook Pages via OAuth 2.0 to share Education Blog articles in one click.',
    socialAccountsTitle: 'Connected Accounts',
    socialCallbackLabel: 'OAuth Callback URL',
    socialCopyCallback: 'Copy Callback URL',
    socialCallbackCopied: 'OAuth callback URL copied',
    socialConnectBtn: 'Connect Account',
    socialDisconnectBtn: 'Disconnect',
    socialConnectedBadge: 'Connected',
    socialNotConnectedBadge: 'Not Connected',
    socialSetupRequiredBadge: 'Server OAuth Keys Needed',
    socialEnvHintPrefix: 'Set server env vars:',
    socialOneClickTitle: 'One-Click Share Education Blog Articles',
    socialOneClickSubtitle:
      'Dispatch any published or newly created Education Blog article directly to your selected connected platforms.',
    socialCustomNoteLabel: 'Optional Post Intro / Hashtag Note',
    socialCustomNotePlaceholder: 'New study guide now live on Gerd Hub! #Education #STEM',
    socialTargetPlatformsLabel: 'Publish Targets',
    socialShareNowBtn: 'One-Click Share',
    socialNoConnectedWarning:
      'Connect at least one social account above for direct API publishing, or use the quick web composer buttons.',
    socialWebIntentFallback: 'Open Composer',
    socialAutoShareOnPublish: 'One-click share to connected social accounts immediately after publishing',
    socialRecentSharesTitle: 'Recent Social Dispatch History',
    socialNoSharesYet: 'No Education Blog articles shared via API yet.',
    socialLatestBadge: 'Newest',
    socialShareSuccessToast: 'Article shared to connected social accounts',
    socialSharePartialToast: 'Shared with some platform errors — check dispatch log below',
    socialDisconnectedToast: 'Social account disconnected',
    socialConnectedToast: 'Social account connected via OAuth',
    socialPopupBlockedToast: 'Allow popups for Gerd Hub to open the OAuth sign-in window',
    pdfSearchBtn: 'Search inside PDF',
    pdfSearchPlaceholder: 'Find term or phrase in PDF...',
    pdfSearchPrev: 'Previous match',
    pdfSearchNext: 'Next match',
    pdfSearchClear: 'Clear search',
    pdfSearchIndexing: 'Indexing pages...',
    pdfSearchNoMatches: 'No matches',
    pdfSearchMatchesList: 'All matches',
    heroCarouselLabel: 'Featured Highlights',
    heroFeaturedStoryBadge: 'Featured Story',
    heroFeaturedStoryCta: 'Read Article',
    heroFeaturedAppBadge: 'Featured App',
    heroFeaturedAppCta: 'View App',
    heroFeaturedBookBadge: 'Digital Handbook',
    heroFeaturedBookCta: 'Open Reader',
    heroPrevSlide: 'Previous highlight',
    heroNextSlide: 'Next highlight',
    legalSectionTitle: 'Legal, About & Support',
    privacyPolicyNav: 'Privacy Policy',
    privacyPolicyDesc: 'Cookies, advertising IDs, Supabase storage, and your data rights',
    termsOfServiceNav: 'Terms of Service',
    termsOfServiceDesc: 'Acceptable use, DMCA/copyright policy, and platform terms',
    aboutContactNav: 'About Us & Contact',
    aboutContactDesc: 'Mission, platform offerings, and direct contact form',
    backToHome: 'Back to Gerd Hub',
    footerTagline:
      'Accessible educational articles, digital PDFs, curated apps, and multimedia learning resources.',
    contactFormTitle: 'Send Us a Message',
    contactFormSubtitle:
      'Questions, feedback, or copyright/DMCA notices — reach us directly below or email promptdotai@gmail.com.',
    contactNameLabel: 'Name',
    contactNamePlaceholder: 'Your full name',
    contactEmailLabel: 'Email',
    contactEmailPlaceholder: 'you@example.com',
    contactSubjectLabel: 'Subject',
    contactSubjectPlaceholder: 'Feedback, inquiry, or DMCA notice',
    contactMessageLabel: 'Message',
    contactMessagePlaceholder: 'Write your message here...',
    contactSubmitBtn: 'Send Message',
    contactSendingBtn: 'Sending...',
    contactSuccessToast: 'Your message has been sent to Gerd Hub',
    contactSentTitle: 'Message Received',
    contactSentBody:
      'Thank you for reaching out to Gerd Hub. Our team will respond via email as soon as possible.',
    contactSendAnother: 'Send Another Message',
    contactOpenEmailApp: 'Open Email App',
    rateThisTitle: 'Rate this resource',
    ratingSummaryLabel: 'votes',
    ratingThanksToast: 'Thanks for rating',
    relatedResourcesTitle: 'Related Resources',
    relatedResourcesSubtitle: 'More free guides, apps, and PDFs in this topic',
    tagsLabel: 'Topics & Tags',
    tagFilterTitle: 'Topic:',
    clearTagFilter: 'Clear topic',
    shareOnLabel: 'Share this page',
    smartBannerHeadline: 'Get the Gerd Hub Android App for Faster Access & Offline Reading',
    smartBannerSubtext: 'Free APK & instant home-screen install for offline PDFs and guides.',
    smartBannerCta: 'Get App',
    dismissBannerLabel: 'Dismiss app banner',
    pdfDetailsBtn: 'Info & Related',
    typeArticleBadge: 'Article',
    typeAppBadge: 'Android App',
    typeBookBadge: 'PDF Handbook',
    badgeVerified: 'Verified ✓',
    badgeTrending: 'Trending 🔥',
    badgeNew: 'New',
    viewsLabel: 'views',
    readsLabel: 'reads',
    continueReadingTitle: 'Continue Reading & Activity',
    continueReadingSubtitle: 'Pick up right where you left off across PDFs and articles',
    resumeBtn: 'Resume',
    pageProgressLabel: 'Page',
    percentReadLabel: 'read',
    readNowBtn: 'Read Now',
    aboutThisBook: 'About this book',
    preparingResourceTitle: 'Preparing your secure resource...',
    preparingResourceSubtitle: 'Verifying integrity and optimizing stream delivery',
    downloadStartingNow: 'Starting verified APK download...',
    openingReaderNow: 'Launching protected PDF canvas...',
    secondsLeftSuffix: 's remaining',
    downloadReadyTitle: 'Download Started',
    downloadAgainBtn: 'Download Again',
    cancelPrepBtn: 'Cancel',
    backToTopLabel: 'Back to top',
    pdfTocBtn: 'Contents',
    pdfTocTitle: 'Table of Contents & Quick Jump',
    pdfJumpPlaceholder: 'Page #',
    pdfJumpGoBtn: 'Go',
    pdfNoOutlineHint: 'Quick section jumps generated for this document',
    pdfReadPercentLabel: 'read',
    faqTitle: 'Frequently Asked Questions (FAQ)',
    faqSubtitle: 'Quick answers about compatibility, verification, and offline access',
    leaderboardTitle: 'Top Contributors & Campaign Leaderboard',
    leaderboardSubtitle: 'Ranked by visitor conversions, click-through efficiency, and top landing paths',
    colRank: 'Rank',
    colCampaign: 'Contributor / Code',
    colConversions: 'Conversions',
    colConvRate: 'Conv. Rate',
    colTopTarget: 'Top Destination',
    copyPromoBtn: 'Copy Promo',
    promoCopiedToast: 'Formatted Telegram/WhatsApp promo post copied with your referral link!',
    referralWelcomeToast: 'Welcome via verified partner link — enjoy free offline-ready resources!',
    installDrawerBadge: 'PWA · Web App',
    installDrawerTitle: 'Install Gerd Hub App',
    installDrawerSubtitle: 'Launch from your Home Screen like a native app with instant 3G caching',
    installNowBtn: 'Install Gerd Hub Now',
    installFeatureOffline: 'Offline PDFs & Guides',
    installFeatureFast: 'Instant 3G Load',
    installFeatureZeroStore: 'Zero Store Wait',
    installTabAndroid: 'Android Chrome',
    installTabIos: 'iPhone / iPad Safari',
    androidStep1Title: 'Tap the Chrome Menu (⋮)',
    androidStep1Desc: 'Look at the top-right corner of Chrome next to the address bar and tap the three-dot menu icon.',
    androidStep2Title: 'Select "Install app" or "Add to Home screen"',
    androidStep2Desc: 'Scroll the Chrome menu and tap Install app (or Add to Home screen) with the Gerd Hub icon.',
    androidStep3Title: 'Tap Install & Launch',
    androidStep3Desc: 'Confirm Install in the popup. Gerd Hub is added to your Android app drawer for instant offline opening.',
    iosStep1Title: 'Tap the Safari Share Button',
    iosStep1Desc: 'Tap the square-with-arrow Share icon at the bottom of Safari.',
    iosStep2Title: 'Scroll & Tap "Add to Home Screen"',
    iosStep2Desc: 'Scroll down the share sheet options and select Add to Home Screen.',
    iosStep3Title: 'Tap "Add" to Confirm',
    iosStep3Desc: 'Tap Add in the top-right corner to place Gerd Hub right on your Home Screen.',
    installChromeMenuLabel: 'Chrome Menu',
    installChromeOptionLabel: 'Install app',
    installModalFooterNote: 'Works offline via Service Worker & smart local caching.',
    headerInstallBtn: 'Install',
    consultingTitle: 'Premium Consulting',
    consultingShortTitle: 'Consulting',
    consultingHeaderBtn: 'Consulting',
    consultingSpotlightDesc:
      'Get 1-on-1 architecture reviews, Play Store & web monetization roadmaps, and tailored technical guidance.',
    consultingStartingFrom: 'From',
    consultingExploreCta: 'View Packages',
    consultingBookSessionBtn: 'Book Session',
    consultingTrustGuidance: '1-on-1 Expert Guidance',
    consultingTrustVerified: 'Verified Consultant',
    consultingTrustResponse: 'Fast Response',
    consultingStatusOpen: 'Bookings Open',
    consultingStatusClosed: 'Bookings Paused',
    consultingClosedNotice:
      'Consultations are temporarily closed. You can review packages below and check back shortly.',
    consultingPopularLabel: 'Most Popular',
    consultingPackagesHeading: 'Choose Your Consultation Package',
    consultingPackagesSubheading:
      'Transparent pricing in ETB & USD with direct Telebirr, CBE Birr, bank transfer, and international payment support.',
    consultingBookingTitle: 'Book Your Consultation',
    consultingBookingSubtitle:
      'Complete your details, transfer via your preferred method, and attach your transaction reference or receipt.',
    consultingChangePkgBtn: 'Change Package',
    consultingFullNameLabel: 'Full Name',
    consultingPhoneLabel: 'Phone Number (+251)',
    consultingPhoneHint: 'Supports Ethiopian +251 / 09X or international numbers',
    consultingEmailLabel: 'Email Address',
    consultingHandleLabel: 'Preferred Telegram / WhatsApp Handle',
    consultingDateTimeLabel: 'Preferred Date & Time',
    consultingTopicLabel: 'Topic / Question',
    consultingTopicPlaceholder:
      'Describe your project, goals, or specific questions so we prepare ahead of the call...',
    consultingPaymentMethodLabel: 'Payment Method',
    consultingMethodTelebirr: 'Telebirr',
    consultingMethodCbeBirr: 'CBE Birr',
    consultingMethodBank: 'Bank Transfer',
    consultingMethodInternational: 'International',
    consultingAccountInstructionsTitle: 'Admin Payment Account Details',
    consultingCopyAccountBtn: 'Copy',
    consultingAccountCopiedToast: 'Payment account copied to clipboard',
    consultingTxRefLabel: 'Transaction Reference ID',
    consultingTxRefPlaceholder: 'e.g. TB-9842107 or FT26328...',
    consultingReceiptUploadLabel: 'Upload Payment Receipt Screenshot',
    consultingReceiptUploadHint: 'PNG, JPG, WebP, or PDF (max 5 MB)',
    consultingUploadingReceipt: 'Uploading receipt...',
    consultingReceiptUploadedToast: 'Payment receipt uploaded',
    consultingRemoveReceiptBtn: 'Remove',
    consultingProofRequiredHint:
      'Provide a Transaction Reference ID or upload a Payment Receipt screenshot to confirm your booking.',
    consultingSubmitBookingBtn: 'Submit Booking & Proof',
    consultingSubmittingBooking: 'Submitting Booking...',
    consultingConfirmHeading: 'Booking Submitted!',
    consultingConfirmSubheading:
      'Your consultation request and payment proof are recorded. Tap below to notify the consultant directly for instant confirmation.',
    consultingBookingRefLabel: 'Booking ID',
    consultingStatusPendingLabel: 'Pending Verification',
    consultingConfirmViaBtn: 'Confirm via Telegram / WhatsApp',
    consultingOpenTelegramBtn: 'Telegram',
    consultingOpenWhatsAppBtn: 'WhatsApp',
    consultingBackToPackagesBtn: 'View Packages',
    consultingDoneBtn: 'Return to Gerd Hub',
    adminTabConsulting: 'Consulting',
    adminConsultingBookingsTab: 'Client Bookings',
    adminConsultingPackagesTab: 'Packages',
    adminConsultingSettingsTab: 'Payment & Settings',
    adminConsultingBookingsEmpty: 'No consultation bookings match this filter yet.',
    adminConsultingStatusPending: 'Pending',
    adminConsultingStatusConfirmed: 'Confirmed',
    adminConsultingStatusCompleted: 'Completed',
    adminConsultingStatusCancelled: 'Cancelled',
    adminConsultingInspectReceipt: 'Inspect Receipt',
    adminConsultingStatusUpdated: 'Booking status updated',
    adminConsultingSettingsSaved: 'Consulting payment & availability settings saved',
    adminConsultingPackageSaved: 'Consulting package saved',
    adminConsultingPackageDeleted: 'Consulting package removed',
    consultingTestimonialsTitle: 'Client Testimonials & Reviews',
    consultingTestimonialsSubtitle:
      'Verified experiences from developers, founders, and digital creators who partnered with Gerd Hub.',
    verifiedClientBadge: 'Verified Client',
    prevTestimonialBtn: 'Previous review',
    nextTestimonialBtn: 'Next review',
    headerSupportBtn: 'Support Gerd Hub',
    supportSpotlightTitle: 'Support Our Free Mission',
    supportSpotlightSubtitle:
      'Gerd Hub provides 100% free apps, curated books, and educational guides without paywalls. Your contribution helps us cover server, database, and content costs.',
    supportDonateNowBtn: 'Donate Now',
    supportMonthlyGoalLabel: 'Monthly Server & Free Apps Goal',
    supportFundedLabel: 'Funded',
    supportGoalRemainingLabel: 'Remaining to goal',
    supportModalTitle: 'Support Gerd Hub',
    supportModalSubtitle:
      'Choose your preferred local, international, or crypto payment gateway to keep our educational resources free for everyone.',
    supportTabTelebirr: 'Telebirr (ቴሌብር)',
    supportTabCbe: 'CBE (የኢትዮጵያ ንግድ ባንክ)',
    supportTabPaypal: 'PayPal (ፔፓል)',
    supportSelectAmountLabel: 'Select or Enter Support Amount',
    supportCustomAmountPlaceholder: 'Custom Amount (e.g. 250)',
    supportAccountHolderLabel: 'Account Holder',
    supportTelebirrNumberLabel: 'Telebirr Mobile Number',
    supportCopyTelebirrBtn: 'Copy Number',
    supportTelebirrCopiedToast: 'Telebirr number copied to clipboard',
    supportDialTelebirrUssd: 'Dial *127# to Pay',
    supportCbeAccountLabel: 'CBE Account Number (13 Digits)',
    supportCopyCbeBtn: 'Copy Account',
    supportCbeCopiedToast: 'CBE account number copied to clipboard',
    supportDialCbeUssd: 'Dial *889# to Pay',
    supportPaypalDonateBtn: 'Donate with PayPal',
    supportCopyPaypalBtn: 'Copy PayPal Link',
    supportPaypalCopiedToast: 'PayPal link copied to clipboard',
    supportQrCodeLabel: 'Scan to Pay with Telebirr App',
    supportScanQrHint: 'Open your Telebirr app, tap "Scan QR", and scan the code below',
    supportWallTitle: 'Community Wall of Fame',
    supportWallSubtitle:
      'Heartfelt thanks to everyone empowering free education and technology in Ethiopia.',
    supportWallEmpty: 'Be the very first community supporter on our Wall of Fame!',
    supportLeavePledgeBtn: 'Record Your Contribution & Leave a Note',
    supportPledgeNameLabel: 'Your Name or Pseudonym',
    supportPledgeAnonymousCheckbox: 'Keep my contribution anonymous',
    supportPledgeAmountLabel: 'Amount Contributed',
    supportPledgeCurrencyLabel: 'Currency',
    supportPledgeMethodLabel: 'Payment Gateway',
    supportPledgeTxRefLabel: 'Transaction Reference / Receipt ID (Optional)',
    supportPledgeNoteLabel: 'Public Encouragement / Thank You Note',
    supportPledgeNotePlaceholder: 'e.g. Keep up the amazing work providing free books & software!',
    supportPledgeReceiptLabel: 'Attach Receipt Screenshot (Optional)',
    supportSubmitPledgeBtn: 'Submit to Wall of Fame',
    supportSubmittingPledge: 'Submitting contribution...',
    supportPledgeSuccessToast:
      'Thank you! Your contribution has been recorded for our Wall of Fame',
    adminTabSupport: 'Donations & Support',
    adminSupportSettingsTitle: 'Payment Gateway & Goal Settings',
    adminSupportSettingsDesc:
      'Configure Telebirr, CBE Bank, PayPal, Binance, Bybit, custom gateways, and the monthly goal.',
    adminSupportTelebirrPhone: 'Telebirr Phone Number',
    adminSupportTelebirrName: 'Telebirr Account Name',
    adminSupportQrImage: 'Telebirr QR Code Image',
    adminSupportCbeAccount: 'CBE Account Number',
    adminSupportCbeName: 'CBE Account Name',
    adminSupportPaypalUrl: 'PayPal.me URL',
    adminSupportGoalPercent: 'Monthly Goal Progress (%)',
    adminSupportGoalTargetEtb: 'Target Amount (ETB)',
    adminSupportGoalRaisedEtb: 'Raised Amount (ETB)',
    adminSupportSaveSettingsBtn: 'Save Support Settings',
    adminSupportSettingsSaved: 'Support & donation settings updated successfully',
    adminSupportPledgesTitle: 'Supporter Wall Pledges',
    adminSupportPledgesDesc: 'Moderate community contributions displayed on the public Wall of Fame.',
    adminSupportStatusApproved: 'Approved',
    adminSupportStatusPending: 'Pending',
    adminSupportStatusRejected: 'Rejected',
    adminSupportApproveBtn: 'Approve',
    adminSupportRejectBtn: 'Reject',
    adminSupportDeleteBtn: 'Delete',
    adminSupportNoPledges: 'No supporter pledges submitted yet.',
    adminSupportPledgeUpdated: 'Supporter pledge status updated',
    adminSupportPledgeDeleted: 'Supporter pledge removed',
    supportTabBinance: 'Binance (ባይናንስ)',
    supportTabBybit: 'Bybit (ባይቢት)',
    supportTabOther: 'Other Methods',
    supportCopyPaypalEmailBtn: 'Copy PayPal Email',
    supportPaypalEmailCopiedToast: 'PayPal email copied to clipboard',
    cryptoNetworkWarning: 'Send only USDT on the selected network to avoid permanent loss.',
    cryptoSelectedNetworkLabel: 'Supported Network',
    binancePayIdLabel: 'Binance Pay ID',
    bybitUidLabel: 'Bybit UID',
    usdtDepositAddressLabel: 'USDT Deposit Wallet Address',
    copyPayIdBtn: 'Copy Pay ID',
    copyUidBtn: 'Copy UID',
    copyAddressBtn: 'Copy Address',
    copiedPayIdToast: 'Pay ID copied to clipboard',
    copiedUidToast: 'UID copied to clipboard',
    copiedAddressToast: 'USDT wallet address copied to clipboard',
    scanCryptoQrLabel: 'Scan Crypto Deposit QR Code',
    otherMethodsEmptyHint: 'No additional payment methods are currently active.',
    openPaymentLinkBtn: 'Open Payment Link',
    copyDetailsBtn: 'Copy Details',
    copiedDetailsToast: 'Payment details copied to clipboard',
    consultingMethodPaypal: 'PayPal',
    consultingMethodBinance: 'Binance',
    consultingMethodBybit: 'Bybit',
    consultingMethodCustom: 'Other Methods',
    customPaymentMethodsTitle: 'Custom Payment Methods',
    customPaymentMethodsDesc:
      'Add extra local banks, wallets, or payment links (e.g. Bank of Abyssinia, AwashBirr, Chapa, Wise).',
    addCustomMethodBtn: 'Add Custom Payment Method',
    customMethodNameLabel: 'Method Name',
    customMethodAccountLabel: 'Account / Address / Payment Link',
    customMethodInstructionsLabel: 'Instructions (Optional)',
    customMethodActiveLabel: 'Active',
    customMethodActiveBadge: 'Active (Visible to Donors)',
    customMethodInactiveBadge: 'Hidden (Inactive)',
    quickAddPresetLabel: 'Quick Add Preset:',
    duplicateBtn: 'Duplicate',
    moveUpBtn: 'Move Up',
    moveDownBtn: 'Move Down',
    previewDonorView: 'Supporter Modal Preview',
    noCustomMethodsHint: 'No custom payment methods added yet. Use the button above to create one.',
    adminQrUrlPlaceholder: 'https://... or upload QR image',
    cryptoTickerTitle: 'Real-Time Crypto Market Ticker',
    cryptoTickerSubtitle: 'Live USDT exchange rate & multi-currency value comparison',
    cryptoLiveBadge: 'Live Market',
    cryptoDataSource: 'CoinGecko & Binance Public Feed',
    cryptoUsdtPeg: 'USDT Stablecoin Peg',
    cryptoRefreshTooltip: 'Refresh live rates',
    cryptoConverterTitle: 'Live Value Calculator',
    cryptoConverterDesc: 'Compare how much USDT equals in Ethiopian Birr (ETB) and USD before sending support.',
    cryptoEnterAmountLabel: 'USDT Contribution Amount',
    cryptoEquivalentValue: 'Estimated Real-Time Value',
    cryptoApplyToPledgeBtn: 'Use this amount in contribution form',
    cryptoQuickPresets: 'Quick USDT amounts:',
    cryptoUpdatedJustNow: 'Updated just now',
    dataSaverTitle: 'Data Saver Mode',
    dataSaverDesc: 'Prevents auto-loading of heavy images and videos to save mobile data. Tap any media to load manually.',
    dataSaverActive: 'Active (Saving ~85% mobile data)',
    dataSaverDisabled: 'Disabled (High-res media auto-loads)',
    offlineLibraryTitle: 'Offline Saved Library',
    offlineLibrarySubtitle: 'Saved educational resources accessible 100% offline',
    offlineSaveBtn: 'Save for Offline',
    offlineSavedBadge: 'Saved Offline ✓',
    requestResourceTitle: 'Request an App or Book',
    requestResourceBtn: 'Request Resource',
    telegramBroadcastBtn: 'Telegram Broadcast',
    downloadApkDirectBtn: 'Download Android APK Directly',
  },
  am: {
    offlineBanner: 'ከመስመር ውጭ — በመሣሪያዎ ላይ የተቀመጠውን የGerd Hub ይዘት እየተመለከቱ ነው',
    connectionRestored: 'የበይነመረብ ግንኙነት ተመልሷል',
    searchPlaceholder: 'የትምህርት ብሎግ፣ መተግበሪያ፣ መጻሕፍት እና ሚዲያ ይፈልጉ...',
    searchAriaLabel: 'በትምህርት ብሎግ፣ መተግበሪያዎች፣ መጻሕፍት እና ሚዲያ ውስጥ ይፈልጉ',
    navHome: 'መነሻ',
    navBlog: 'የትምህርት ብሎግ',
    navApps: 'መተግበሪያዎች',
    navBooks: 'መጻሕፍት',
    navSettings: 'ቅንብሮች',
    pullToRefresh: 'ለማደስ ወደ ታች ይጎትቱ',
    releaseToRefresh: 'ለማደስ ይልቀቁ',
    syncingContent: 'አዲስ ይዘት በማምጣት ላይ...',
    contentSynced: 'ይዘቱ ታድሷል',
    resultsFor: 'የፍለጋ ውጤቶች ለ',
    matches: 'ውጤቶች',
    noResultsTitle: 'ምንም ውጤት አልተገኘም',
    noResultsDesc: 'በትምህርት ብሎግ፣ መተግበሪያዎች፣ መጻሕፍት ወይም ሚዲያ ውስጥ ሌላ ቃል ይሞክሩ።',
    seeAll: 'ሁሉንም ይመልከቱ',
    latestBlogTitle: 'የቅርብ ጊዜ የትምህርት ብሎግ',
    latestBlogSubtitle: 'ትምህርታዊ ጽሑፎች፣ መመሪያዎች እና በምስልና ቪዲዮ የታገዙ ትምህርቶች',
    featuredAppsTitle: 'ተመራጭ መተግበሪያዎች',
    featuredAppsSubtitle: 'የሞባይል መገልገያዎች እና ጠቃሚ መተግበሪያዎች',
    digitalBooksTitle: 'ዲጂታል መጻሕፍት',
    digitalBooksSubtitle: 'በመተግበሪያው ውስጥ የሚነበቡ የPDF መመሪያ መጻሕፍት',
    mediaGalleryTitle: 'የሚዲያ ማዕከል',
    mediaGallerySubtitle: 'የስቱዲዮ ፎቶዎች እና የማሳያ ቪዲዮዎች',
    blogPageTitle: 'የትምህርት ብሎግ',
    blogPageSubtitle: 'በምስልና ቪዲዮ ተንሸራታች የታገዙ ትምህርታዊ ጽሑፎች',
    appsPageTitle: 'መተግበሪያዎች እና የሞባይል መገልገያዎች',
    appsPageSubtitle: 'የተረጋገጡ የሞባይል መተግበሪያዎች እና መሳሪያዎች',
    booksPageTitle: 'የዲጂታል መጻሕፍት እና የPDF ቤተ-መጻሕፍት',
    booksPageSubtitle: 'የገጽ መቀየሪያና ማጉያ ያለው ደህንነቱ የተጠበቀ የPDF ማንበቢያ',
    postsUnit: 'ጽሑፎች',
    appsUnit: 'መተግበሪያዎች',
    booksUnit: 'መጻሕፍት',
    downloadsLabel: 'ማውረዶች',
    pagesLabel: 'ገጾች',
    readPdf: 'PDF ያንብቡ',
    photoLabel: 'ፎቶ',
    videoLabel: 'ቪዲዮ',
    back: 'ተመለስ',
    share: 'አጋራ',
    shareQrCode: 'QR ኮድ',
    articleCopiedToast: 'የጽሑፉ አገናኝ ተቀድቷል',
    appCopiedToast: 'የመተግበሪያው አገናኝ ተቀድቷል',
    shareReadyPrefix: 'ለማጋራት ዝግጁ ነው፦',
    downloadingPrefix: 'በማውረድ ላይ፦',
    download: 'አውርድ',
    screenshots: 'ቅጽበታዊ ገጽ እይታዎች',
    aboutThisApp: 'ስለዚህ መተግበሪያ',
    readOnlyCanvas: 'ለንባብ ብቻ የተዘጋጀ ገጽ',
    previousPage: 'ቀዳሚ',
    nextPage: 'ቀጣይ',
    pageLabel: 'ገጽ',
    renderingPdf: 'ሰነዱን በማዘጋጀት ላይ...',
    unableToLoadPdf: 'PDF ሰነዱን መክፈት አልተቻለም',
    settingsTitle: 'ቅንብሮች',
    settingsSubtitle: 'የእይታ ምርጫዎች፣ ቋንቋ፣ ከመስመር ውጭ ማከማቻ እና የመተግበሪያ ጭነት',
    generalSection: 'አጠቃላይ',
    appearanceTheme: 'የመልክ ገጽታ',
    darkModeActive: 'ጨለማ ገጽታ ነቅቷል',
    lightModeActive: 'ብሩህ ገጽታ ነቅቷል',
    switchToLight: 'ወደ ብሩህ ቀይር',
    switchToDark: 'ወደ ጨለማ ቀይር',
    fontSizePref: 'የጽሑፍ መጠን ምርጫ',
    fontSizeDesc: 'በጽሑፎች እና ዝርዝሮች ውስጥ የፊደል መጠንን ያስተካክላል',
    fontSmall: 'ትንሽ',
    fontMedium: 'መካከለኛ',
    fontLarge: 'ትልቅ',
    appLanguage: 'የመተግበሪያ ቋንቋ',
    appLanguageDesc: 'የመተግበሪያውን ቋንቋ በእንግሊዝኛ እና በአማርኛ መካከል ይቀይሩ',
    storageCacheSection: 'ማከማቻ እና ካሽ',
    localCacheTitle: 'የአካባቢ ካሽ እና ከመስመር ውጭ ውሂብ',
    currentUsage: 'አሁን የተያዘ የማከማቻ መጠን',
    clearAppCache: 'የመተግበሪያ ካሽ አጽዳ',
    cacheClearedToast: 'የመተግበሪያው ካሽ እና የተቀመጡ ምልክቶች ጸድተዋል',
    privacySection: 'ግላዊነት እና ደህንነት',
    privacyTitle: 'የግላዊነት ፖሊሲ እና የውሂብ አጠቃቀም',
    privacyDesc: 'ከመስመር ውጭ ማከማቻ እና የሪፈራል ትንታኔ እንዴት እንደሚሰሩ ያንብቡ',
    viewPolicy: 'ፖሊሲ ይመልከቱ',
    privacyModalTitle: 'የግላዊነት ፖሊሲ እና የውሂብ አጠቃቀም',
    privacyItem1Title: 'የአካባቢ ምርጫዎች፦',
    privacyItem1Body:
      'የገጽታ ቀለም፣ ቋንቋ፣ የፊደል መጠን እና ከመስመር ውጭ የተቀመጡ ይዘቶች በመሣሪያዎ LocalStorage እና Service Worker ውስጥ ብቻ ይቀመጣሉ።',
    privacyItem2Title: 'የግል ክትትል የለም፦',
    privacyItem2Body:
      'Gerd Hub የግል የአሰሳ ታሪክን አይሰበስብም ወይም አይሸጥም። የሪፈራል ጉብኝቶችና የማውረጃ ቁጥሮች አጠቃላይ የቁጥር መረጃ ብቻ ይመዘግባሉ።',
    privacyItem3Title: 'የሰነድ እይታ፦',
    privacyItem3Body:
      'ዲጂታል የPDF መጻሕፍት ያልተመሰጠሩ ቅጂዎችን ውጫዊ አቃፊዎች ላይ ሳያስቀምጡ በመተግበሪያው የንባብ ገጽ ውስጥ ይከፈታሉ።',
    close: 'ዝጋ',
    aboutSection: 'ስለ Gerd Hub',
    aboutDevInfo: 'በGerd Labs የተዘጋጀ · የሞባይል ይዘት ማተሚያ ማዕከል',
    installApp: 'መተግበሪያውን ጫን',
    installedStandalone: 'ተጭኗል (ራሱን የቻለ)',
    installModalTitle: 'Gerd Hubን ይጫኑ',
    installGuideIos:
      'በSafari ውስጥ የማጋሪያ (Share) አዝራሩን ይንኩ፣ ወደ ታች ይውረዱ እና "Add to Home Screen" የሚለውን ይምረጡ።',
    installGuideOther:
      'የአሳሽዎን ምናሌ ይክፈቱ እና ከመስመር ውጭ ለመጠቀም "Install App" ወይም "Add to Home Screen" የሚለውን ይምረጡ።',
    gotIt: 'ተረድቻለሁ',
    adminStudioTitle: 'የGerd Hub ይዘት ስቱዲዮ',
    adminSignOut: 'ውጣ',
    adminSignInHeading: 'የGerd Hub አስተዳዳሪ ስቱዲዮ',
    adminLoginEmail: 'የኢሜይል አድራሻ',
    adminLoginPassword: 'የይለፍ ቃል',
    adminSignInBtn: 'ወደ ስቱዲዮ ግባ',
    adminVerifying: 'በማረጋገጥ ላይ...',
    adminDemoHint:
      'የሙከራ ሁነታ፦ ይዘቶችንና የሪፈራል አገናኞችን ለማስተዳደር በተዘጋጀው ወይም በማንኛውም ኢሜይልና የይለፍ ቃል ይግቡ።',
    adminUnlockedToast: 'የአስተዳዳሪ ስቱዲዮ ተከፍቷል',
    adminSignedOutToast: 'ከአስተዳዳሪ ስቱዲዮ ወጥተዋል',
    adminTabBlog: 'የትምህርት ብሎግ',
    adminTabEditBlog: 'ብሎግ አርትዕ',
    adminTabApps: 'መተግበሪያዎች',
    adminTabEditApp: 'መተግበሪያ አርትዕ',
    adminTabBooks: 'መጻሕፍት',
    adminTabEditBook: 'መጽሐፍ አርትዕ',
    adminTabMedia: 'ሚዲያ',
    adminTabEditMedia: 'ሚዲያ አርትዕ',
    adminTabManage: 'ሁሉንም ያስተዳድሩ',
    adminTabReferrals: 'ሪፈራል እና ትንታኔ',
    manageAllTitle: 'ሁሉንም ይዘቶች ያስተዳድሩ',
    filterPostsPlaceholder: 'ይዘቶችን ያጣሩ...',
    editBtn: 'አርትዕ',
    deleteBtn: 'ሰርዝ',
    confirmBtn: 'አረጋግጥ',
    cancelBtn: 'ሰርዝ',
    savingLabel: 'በማስቀመጥ ላይ...',
    publishBlogHeading: 'አዲስ የትምህርት ብሎግ ጽሑፍ ያትሙ',
    editBlogHeading: 'የትምህርት ብሎግ ጽሑፍ ያርትዑ',
    publishBlogBtn: 'ጽሑፉን አትም',
    saveChangesBtn: 'ለውጦችን አስቀምጥ',
    cancelEditBtn: 'አርትዖት ተው',
    addSlideBtn: 'ስላይድ ጨምር',
    referralHeader: 'የአስተዳዳሪ ሪፈራል አገናኞች እና የትራፊክ ትንታኔ',
    referralSubheader: 'ልዩ የሪፈራል አገናኝዎን ያጋሩ እና የጎብኚዎችን ጠቅታ በቀጥታ ይከታተሉ።',
    yourReferralLink: 'የእርስዎ ሊጋራ የሚችል የሪፈራል አገናኝ',
    referralCodeLabel: 'የሪፈራል ኮድ',
    shareTelegram: 'ቴሌግራም',
    shareWhatsApp: 'ዋትስአፕ',
    copyLink: 'አገናኝ ቅዳ',
    linkCopied: 'የሪፈራል አገናኙ ተቀድቷል',
    totalClicks: 'ጠቅላላ የሪፈራል ጠቅታዎች',
    yourClicks: 'የእርስዎ አገናኝ ጠቅታዎች',
    uniqueCodes: 'ንቁ የሪፈራል ኮዶች',
    refreshAnalytics: 'ትንታኔውን አድስ',
    codeBreakdown: 'በሪፈራል ኮድ የተገኙ ጠቅታዎች',
    recentVisits: 'የቅርብ ጊዜ የሪፈራል ጉብኝቶች',
    noVisitsYet: 'እስካሁን የተመዘገበ የሪፈራል ጉብኝት የለም። መከታተል ለመጀመር አገናኝዎን ያጋሩ።',
    colCode: 'ኮድ',
    colLanding: 'የመግቢያ ገጽ',
    colSource: 'መሣሪያ / አሳሽ',
    colTime: 'የጉብኝት ሰዓት',
    mediaSaverTitle: 'የቪዲዮ ማውረጃ',
    mediaSaverSubtitle:
      'የህዝብ ማህበራዊ ሚዲያ ወይም ቀጥተኛ የቪዲዮ አገናኝ ለጥፈው ቅድመ እይታ ያድርጉ እና ያውርዱ',
    mediaSaverPlaceholder: 'https://... (.mp4፣ YouTube ወይም የህዝብ የሚዲያ አገናኝ)',
    resolveBtn: 'ፈልግ',
    resolvingBtn: 'በመፈለግ ላይ...',
    saveMediaBtn: 'ሚዲያ አውርድ',
    savingMediaBtn: 'በማውረድ ላይ...',
    openSourceBtn: 'ምንጩን ክፈት',
    trySampleBtn: 'የሙከራ ቪዲዮ',
    invalidMediaUrl: 'እባክዎ ትክክለኛ የhttp(s) ወይም የሚዲያ አገናኝ ያስገቡ',
    mediaResolvedToast: 'የሚዲያው አገናኝ ተገኝቶ ለቅድመ እይታ ዝግጁ ሆኗል',
    mediaSavedToast: 'የሚዲያው ማውረድ ተጀምሯል',
    mediaFallbackNote:
      'በመሣሪያው ላይ የቅድመ እይታ ሁነታ እየሰራ ነው (ለማህበራዊ ሚዲያ ቀጥተኛ ማውረድ VITE_MEDIA_API_URL ያዋቅሩ)።',
    mediaApiLiveNote: 'በተዋቀረው የሚዲያ API በኩል ተገኝቷል።',
    adminTabAds: 'የማስታወቂያ መቆጣጠሪያ',
    adManagerTitle: 'ተለዋዋጭ የማስታወቂያ መቆጣጠሪያ',
    adManagerSubtitle:
      'ለላይኛው፣ ለውስጣዊ እና ለታችኛው ቋሚ የማስታወቂያ ቦታዎች ምስል፣ አገናኝ ወይም ኮድ ያስተካክሉ።',
    adSlotTop: 'የላይኛው ባነር (#ad-top-banner)',
    adSlotFeed: 'በምግብ መካከል ባነር (#ad-feed-banner)',
    adSlotSticky: 'ከታች የሚለጠፍ ባነር (#ad-sticky-banner)',
    adEnabledLabel: 'ቦታው ንቁ ነው',
    adImageUrlLabel: 'የባነር ምስል አገናኝ (ወይም ይጫኑ)',
    adTargetUrlLabel: 'የመድረሻ አገናኝ (Target URL)',
    adAltTextLabel: 'መግለጫ / Alt ጽሑፍ',
    adSnippetLabel: 'የማስታወቂያ አውታረ መረብ ኮድ (HTML / Script)',
    adSnippetPlaceholder: '<div class="ad-unit">...</div> ወይም የማስታወቂያ ስክሪፕት',
    adSaveBtn: 'ቅንብሩን አስቀምጥ',
    adSavedToast: 'የማስታወቂያው ቦታ ቅንብር ተቀምጧል',
    adLivePreview: 'የቀጥታ ቅድመ እይታ',
    sponsoredLabel: 'ማስታወቂያ',
    advertisementLabel: 'ማስታወቂያ (Advertisement)',
    strictPolicyModeTitle: 'የጉግል አድሴንስ / አድሞብ ጥብቅ የፖሊሲ ሁኔታ',
    strictPolicyModeSubtitle:
      'የአድሴንስ/አድሞብ ደንቦችን 100% ያስከብራል፡ የቪዲዮ አውራጅን ይደብቃል፣ የማያቋርጡ ቆጣሪዎችን ያጠፋል',
    strictPolicyBadgeActive: 'ደንብ አክባሪ · በርቷል',
    strictPolicyBadgeDisabled: 'ያልተገደበ',
    adsTxtTitle: 'የጉግል አድሴንስ ads.txt ማስተካከያ',
    adsTxtSubtitle: 'የአድሴንስ pub-XXXXXXXXXXXXXXXX መስመርዎን እዚህ ያስገቡ። በ /ads.txt በይፋ ይቀርባል',
    adsTxtPlaceholder: 'google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0',
    adsTxtSaveBtn: 'ads.txt አስቀምጥ',
    adsTxtSavedToast: 'ads.txt በተሳካ ሁኔታ ተዘምኗል',
    webViewDetectedBadge: 'አንድሮይድ ዌብቪው ተገኝቷል · የድር ማስታወቂያዎች ታግደዋል',
    dismissAd: 'ባነሩን ዝጋ',
    audioLabel: 'ድምፅ',
    ambientAudioTitle: 'የትኩረት ሎ-ፋይ እና ረጋ ያሉ ድምፆች',
    ambientAudioSubtitle: 'በሁሉም ገጾች ላይ ሳይቋረጡ የሚጫወቱ የትኩረት ድምፆች',
    playingNow: 'በመጫወት ላይ',
    pausedLabel: 'ቆሟል',
    playTrack: 'አጫውት',
    pauseTrack: 'አቁም',
    previousTrack: 'ቀዳሚ ትራክ',
    nextTrack: 'ቀጣይ ትራክ',
    loopTrack: 'ድገም',
    queueLabel: 'የድምፅ ዝርዝር',
    closePlayer: 'አቁም እና ዝጋ',
    allCategories: 'ሁሉም',
    blogCategoryFilterLabel: 'ጽሑፎችን በምድብ ያጣሩ',
    noCategoryPostsTitle: 'በዚህ ምድብ ውስጥ እስካሁን ጽሑፎች የሉም',
    noCategoryPostsDesc: 'ሁሉንም የትምህርት ብሎግ ጽሑፎች ለማየት "ሁሉም" የሚለውን ይምረጡ።',
    showAllCategories: 'ሁሉንም አሳይ',
    downloadOffline: 'ከመስመር ውጭ አስቀምጥ',
    savingOffline: 'በማስቀመጥ ላይ...',
    savedOffline: 'ከመስመር ውጭ ተቀምጧል',
    offlineReadyLabel: 'ከመስመር ውጭ ዝግጁ',
    savedOfflineToast: 'ጽሑፉ እና ምስሎቹ ከመስመር ውጭ ለንባብ ተቀምጠዋል',
    savedOfflinePartialToast: 'ጽሑፉ ከመስመር ውጭ ተቀምጧል (አንዳንድ የውጭ ምስሎች ታልፈዋል)',
    offlineSaveErrorToast: 'ጽሑፉን ከመስመር ውጭ ማስቀመጥ አልተቻለም',
    removedOfflineToast: 'ጽሑፉ ከመስመር ውጭ ማከማቻ ተወግዷል',
    listenBtn: 'አድምጥ',
    pauseListeningBtn: 'አቁም',
    resumeListeningBtn: 'ቀጥል',
    stopListeningBtn: 'ዝጋ',
    readingAloudLabel: 'በንባብ ላይ',
    speechPausedLabel: 'ንባቡ ቆሟል',
    speechUnsupportedToast: 'ይህ አሳሽ ጽሑፍን በድምፅ ማንበብን አይደግፍም',
    speechErrorToast: 'በዚህ መሣሪያ ላይ የድምፅ ንባብ መጀመር አልተቻለም',
    bookmarkBtn: 'ምልክት አድርግ',
    bookmarkedBtn: 'ተቀምጧል',
    bookmarkAddedToast: 'ወደ የንባብ ዝርዝሬ ታክሏል',
    bookmarkRemovedToast: 'ከየንባብ ዝርዝሬ ተወግዷል',
    myReadingListTitle: 'የንባብ ዝርዝሬ',
    readingListSubtitle: 'በመሣሪያዎ ላይ የተቀመጡ የትምህርት ብሎግ ጽሑፎች',
    readingListEmpty: 'እስካሁን ምልክት የተደረገበት ጽሑፍ የለም። እዚህ ለማስቀመጥ በማንኛውም የትምህርት ብሎግ ጽሑፍ ላይ የምልክት (Bookmark) አዝራሩን ይንኩ።',
    removeFromReadingList: 'ከዝርዝሩ አስወግድ',
    recentHistoryTitle: 'የቅርብ ጊዜ ታሪክ',
    recentHistorySubtitle: 'በቅርቡ የተመለከቷቸው 10 የትምህርት ብሎግ ጽሑፎች',
    recentHistoryEmpty: 'እስካሁን የታዩ ጽሑፎች የሉም። የንባብ ታሪክዎን ለመመዝገብ ማንኛውንም የትምህርት ብሎግ ጽሑፍ ይክፈቱ።',
    clearHistoryBtn: 'አጽዳ',
    historyClearedToast: 'የቅርብ ጊዜ የንባብ ታሪክ ጸድቷል',
    removeFromHistory: 'ከታሪክ አስወግድ',
    adminProcessingRequest: 'ከGerd Hub ጋር በማገናኘት ላይ...',
    adminPleaseWait: 'እባክዎ የAPI ሂደቱ እስኪጠናቀቅ ይጠብቁ',
    adminUploadingAsset: 'ፋይሉን በመጫን ላይ...',
    adminDeletingPost: 'ይዘቱን በመሰረዝ ላይ...',
    adminSyncingAnalytics: 'የሪፈራል ትንታኔን በማደስ ላይ...',
    adminTabSocial: 'ማህበራዊ ሚዲያ',
    socialHeader: 'የማህበራዊ ሚዲያ API ግንኙነቶች እና ፈጣን ማጋራት',
    socialSubheader:
      'የትምህርት ብሎግ ጽሑፎችን በአንድ ጠቅታ ለማጋራት X፣ LinkedIn እና Facebook ገጾችን በOAuth 2.0 ያገናኙ።',
    socialAccountsTitle: 'የተገናኙ መለያዎች',
    socialCallbackLabel: 'የOAuth መመለሻ አገናኝ (Callback URL)',
    socialCopyCallback: 'አገናኝ ቅዳ',
    socialCallbackCopied: 'የOAuth መመለሻ አገናኝ ተቀድቷል',
    socialConnectBtn: 'መለያ አገናኝ',
    socialDisconnectBtn: 'ግንኙነት አቋርጥ',
    socialConnectedBadge: 'ተገናኝቷል',
    socialNotConnectedBadge: 'አልተገናኘም',
    socialSetupRequiredBadge: 'የአገልጋይ OAuth ቁልፎች ያስፈልጋሉ',
    socialEnvHintPrefix: 'የአገልጋይ env ተለዋዋጮችን ያዘጋጁ፦',
    socialOneClickTitle: 'የትምህርት ብሎግ ጽሑፎችን በአንድ ጠቅታ ያጋሩ',
    socialOneClickSubtitle:
      'ማንኛውንም የታተመ ወይም አዲስ የትምህርት ብሎግ ጽሑፍ በቀጥታ ወደ ተመረጡት የተገናኙ መድረኮች ያጋሩ።',
    socialCustomNoteLabel: 'አማራጭ መግቢያ ጽሑፍ / ሃሽታግ',
    socialCustomNotePlaceholder: 'አዲስ የትምህርት መመሪያ በGerd Hub ላይ ወጥቷል! #Education',
    socialTargetPlatformsLabel: 'የማጋሪያ መድረኮች',
    socialShareNowBtn: 'በአንድ ጠቅታ አጋራ',
    socialNoConnectedWarning:
      'በቀጥታ በAPI ለማተም ከላይ ቢያንስ አንድ ማህበራዊ መለያ ያገናኙ፣ ወይም የድር ማጋሪያ አዝራሮችን ይጠቀሙ።',
    socialWebIntentFallback: 'በድር አጋራ',
    socialAutoShareOnPublish: 'ጽሑፉ እንደታተመ ወዲያውኑ ወደ ተገናኙ ማህበራዊ መለያዎች አጋራ',
    socialRecentSharesTitle: 'የቅርብ ጊዜ የማህበራዊ ሚዲያ ስርጭት ታሪክ',
    socialNoSharesYet: 'እስካሁን በAPI የተጋራ የትምህርት ብሎግ ጽሑፍ የለም።',
    socialLatestBadge: 'አዲስ',
    socialShareSuccessToast: 'ጽሑፉ ወደ ተገናኙ ማህበራዊ መለያዎች ተጋርቷል',
    socialSharePartialToast: 'በከፊል ተጋርቷል — የስርጭት ዝርዝሩን ከታች ይመልከቱ',
    socialDisconnectedToast: 'የማህበራዊ ሚዲያ ግንኙነት ተቋርጧል',
    socialConnectedToast: 'የማህበራዊ ሚዲያ መለያ በOAuth ተገናኝቷል',
    socialPopupBlockedToast: 'የOAuth መግቢያ መስኮት ለመክፈት እባክዎ ፖፕ-አፕ ይፍቀዱ',
    pdfSearchBtn: 'በPDF ውስጥ ይፈልጉ',
    pdfSearchPlaceholder: 'በPDF ውስጥ ቃል ወይም ሐረግ ይፈልጉ...',
    pdfSearchPrev: 'ቀዳሚ ውጤት',
    pdfSearchNext: 'ቀጣይ ውጤት',
    pdfSearchClear: 'ፍለጋ አጽዳ',
    pdfSearchIndexing: 'ገጾችን በመፈተሽ ላይ...',
    pdfSearchNoMatches: 'ምንም ውጤት የለም',
    pdfSearchMatchesList: 'ሁሉም ውጤቶች',
    heroCarouselLabel: 'ተመራጭ ድምቀቶች',
    heroFeaturedStoryBadge: 'ተመራጭ ጽሑፍ',
    heroFeaturedStoryCta: 'ጽሑፉን ያንብቡ',
    heroFeaturedAppBadge: 'ተመራጭ መተግበሪያ',
    heroFeaturedAppCta: 'መተግበሪያውን ይመልከቱ',
    heroFeaturedBookBadge: 'ዲጂታል መመሪያ',
    heroFeaturedBookCta: 'ማንበቢያውን ይክፈቱ',
    heroPrevSlide: 'ቀዳሚ',
    heroNextSlide: 'ቀጣይ',
    legalSectionTitle: 'ሕጋዊ መረጃ፣ ስለ እኛ እና ድጋፍ',
    privacyPolicyNav: 'የግላዊነት ፖሊሲ',
    privacyPolicyDesc: 'ኩኪዎች፣ የማስታወቂያ መለያዎች፣ የSupabase ማከማቻ እና የውሂብ መብቶች',
    termsOfServiceNav: 'የአገልግሎት ውሎች',
    termsOfServiceDesc: 'የአጠቃቀም ደንቦች፣ የDMCA/ቅጂ መብት ፖሊሲ እና የመድረኩ ውሎች',
    aboutContactNav: 'ስለ እኛ እና መገኛ',
    aboutContactDesc: 'ተልዕኳችን፣ የምንሰጣቸው አገልግሎቶች እና የመልዕክት መላኪያ ቅጽ',
    backToHome: 'ወደ መነሻ ገጽ ተመለስ',
    footerTagline:
      'ነፃ የትምህርት ጽሑፎች፣ ዲጂታል PDF መጻሕፍት፣ የተመረጡ መተግበሪያዎች እና የሚዲያ መማሪያ ግብዓቶች።',
    contactFormTitle: 'መልዕክት ይላኩልን',
    contactFormSubtitle:
      'ጥያቄዎች፣ አስተያየቶች ወይም የቅጂ መብት/DMCA ማሳወቂያዎች ካሉዎት ከታች ይላኩ ወይም በ promptdotai@gmail.com ያግኙን።',
    contactNameLabel: 'ስም',
    contactNamePlaceholder: 'ሙሉ ስምዎ',
    contactEmailLabel: 'ኢሜይል',
    contactEmailPlaceholder: 'you@example.com',
    contactSubjectLabel: 'ርዕስ',
    contactSubjectPlaceholder: 'አስተያየት፣ ጥያቄ ወይም የDMCA ማሳወቂያ',
    contactMessageLabel: 'መልዕክት',
    contactMessagePlaceholder: 'መልዕክትዎን እዚህ ይጻፉ...',
    contactSubmitBtn: 'መልዕክት ላክ',
    contactSendingBtn: 'በመላክ ላይ...',
    contactSuccessToast: 'መልዕክትዎ ወደ Gerd Hub ተልኳል',
    contactSentTitle: 'መልዕክትዎ ደርሷል',
    contactSentBody:
      'Gerd Hubን ስላገኙ እናመሰግናለን። ቡድናችን በተቻለ ፍጥነት በኢሜይል ምላሽ ይሰጥዎታል።',
    contactSendAnother: 'ሌላ መልዕክት ላክ',
    contactOpenEmailApp: 'የኢሜይል መተግበሪያ ክፈት',
    rateThisTitle: 'ይህን ግብዓት ደረጃ ይስጡት',
    ratingSummaryLabel: 'ድምጾች',
    ratingThanksToast: 'ደረጃ ስለሰጡ እናመሰግናለን',
    relatedResourcesTitle: 'ተዛማጅ ግብዓቶች',
    relatedResourcesSubtitle: 'በዚህ ርዕስ ውስጥ ያሉ ተጨማሪ ጽሑፎች፣ መተግበሪያዎች እና PDF መጻሕፍት',
    tagsLabel: 'ርዕሶች እና መለያዎች',
    tagFilterTitle: 'ርዕስ፦',
    clearTagFilter: 'አጣሪ አጽዳ',
    shareOnLabel: 'ይህን ገጽ ያጋሩ',
    smartBannerHeadline: 'ለፈጣን መዳረሻ እና ከመስመር ውጭ ንባብ የGerd Hub Android መተግበሪያን ያግኙ',
    smartBannerSubtext: 'ነፃ APK እና ከመስመር ውጭ PDF ለማንበብ ፈጣን ጭነት።',
    smartBannerCta: 'መተግበሪያ አግኝ',
    dismissBannerLabel: 'ማስታወቂያውን ዝጋ',
    pdfDetailsBtn: 'ዝርዝር እና ተዛማጅ',
    typeArticleBadge: 'ጽሑፍ',
    typeAppBadge: 'Android መተግበሪያ',
    typeBookBadge: 'PDF መመሪያ',
    badgeVerified: 'የተረጋገጠ ✓',
    badgeTrending: 'ተወዳጅ 🔥',
    badgeNew: 'አዲስ',
    viewsLabel: 'እይታዎች',
    readsLabel: 'ንባቦች',
    continueReadingTitle: 'ንባብዎን ይቀጥሉ',
    continueReadingSubtitle: 'ከአቆሙበት ቦታ የPDF መጻሕፍትን እና ጽሑፎችን ወዲያውኑ ይቀጥሉ',
    resumeBtn: 'ቀጥል',
    pageProgressLabel: 'ገጽ',
    percentReadLabel: 'ተነቧል',
    readNowBtn: 'አሁን ያንብቡ',
    aboutThisBook: 'ስለዚህ መጽሐፍ',
    preparingResourceTitle: 'ደህንነቱ የተጠበቀ ግብዓት በመዘጋጀት ላይ...',
    preparingResourceSubtitle: 'ትክክለኛነትን በማረጋገጥ እና አገናኙን በማመቻቸት ላይ',
    downloadStartingNow: 'የተረጋገጠው የAPK ማውረድ እየተጀመረ ነው...',
    openingReaderNow: 'የተጠበቀው የPDF ማንበቢያ እየተከፈተ ነው...',
    secondsLeftSuffix: 'ሰከንድ ይቀራል',
    downloadReadyTitle: 'ማውረድ ተጀምሯል',
    downloadAgainBtn: 'እንደገና አውርድ',
    cancelPrepBtn: 'ሰርዝ',
    backToTopLabel: 'ወደ ላይ ተመለስ',
    pdfTocBtn: 'ማውጫ',
    pdfTocTitle: 'ማውጫ እና ፈጣን የገጽ መዝለያ',
    pdfJumpPlaceholder: 'ገጽ #',
    pdfJumpGoBtn: 'ሂድ',
    pdfNoOutlineHint: 'ለዚህ ሰነድ የተዘጋጁ ፈጣን የክፍል መዝለያዎች',
    pdfReadPercentLabel: 'ተነቧል',
    faqTitle: 'በተደጋጋሚ የሚጠየቁ ጥያቄዎች (FAQ)',
    faqSubtitle: 'ስለ ተኳሃኝነት፣ ደህንነት እና ከመስመር ውጭ አጠቃቀም ፈጣን መልሶች',
    leaderboardTitle: 'ከፍተኛ አጋሮች እና የዘመቻ ደረጃ ሰንጠረዥ',
    leaderboardSubtitle: 'በልወጣ (Conversions)፣ በልወጣ መጠን (%) እና በዋና መዳረሻ ገጾች የተደረደረ',
    colRank: 'ደረጃ',
    colCampaign: 'አጋር / ኮድ',
    colConversions: 'ልወጣዎች',
    colConvRate: 'የልወጣ መጠን',
    colTopTarget: 'ዋና መዳረሻ',
    copyPromoBtn: 'ማስታወቂያ ቅዳ',
    promoCopiedToast: 'የቴሌግራም/ዋትስአፕ ማስታወቂያ ከሪፈራል አገናኝዎ ጋር ተቀድቷል!',
    referralWelcomeToast: 'በተረጋገጠ የአጋር አገናኝ እንኳን ደህና መጡ — ነፃ ግብዓቶችን ይጠቀሙ!',
    installDrawerBadge: 'PWA · የድር መተግበሪያ',
    installDrawerTitle: 'የGerd Hub መተግበሪያን ይጫኑ',
    installDrawerSubtitle: 'ፈጣን ከመስመር ውጭ መዳረሻ ለማግኘት ከመነሻ ማያ ገጽዎ በቀጥታ ይክፈቱ',
    installNowBtn: 'Gerd Hubን አሁን ጫን',
    installFeatureOffline: 'ከመስመር ውጭ PDF እና ጽሑፎች',
    installFeatureFast: 'ፈጣን የ3G አፈጻጸም',
    installFeatureZeroStore: 'ያለ Store ጥበቃ',
    installTabAndroid: 'Android Chrome',
    installTabIos: 'iPhone / iPad Safari',
    androidStep1Title: 'የChrome ምናሌን (⋮) ይንኩ',
    androidStep1Desc: 'በChrome የላይኛው ቀኝ ጥግ ላይ የሚገኘውን ባለ ሦስት ነጥብ (⋮) ምልክት ይንኩ።',
    androidStep2Title: '"Install app" ወይም "Add to Home screen" ይምረጡ',
    androidStep2Desc: 'በምናሌው ውስጥ "Install app" (ወይም "Add to Home screen") የሚለውን አማራጭ ይንኩ።',
    androidStep3Title: '"Install"ን ያረጋግጡ እና ይክፈቱ',
    androidStep3Desc: 'በሚመጣው መልዕክት ላይ Installን ይንኩ። Gerd Hub በስልክዎ መተግበሪያዎች ዝርዝር ላይ ይጨመራል።',
    iosStep1Title: 'በSafari የማጋሪያ (Share) አዝራሩን ይንኩ',
    iosStep1Desc: 'ከSafari ግርጌ የሚገኘውን የማጋሪያ ምልክት ይንኩ።',
    iosStep2Title: '"Add to Home Screen" የሚለውን ይንኩ',
    iosStep2Desc: 'ወደ ታች ይውረዱ እና Add to Home Screen የሚለውን ይምረጡ።',
    iosStep3Title: '"Add" የሚለውን ይንኩ',
    iosStep3Desc: 'በላይኛው ቀኝ ጥግ ላይ Addን በመንካት ወደ መነሻ ማያ ገጽ ያክሉ።',
    installChromeMenuLabel: 'Chrome ምናሌ',
    installChromeOptionLabel: 'Install app',
    installModalFooterNote: 'በService Worker እና በስልክ ካሽ ከመስመር ውጭ ይሰራል።',
    headerInstallBtn: 'ጫን',
    consultingTitle: 'ልዩ የማማከር አገልግሎት',
    consultingShortTitle: 'ፕሪሚየም ምክር',
    consultingHeaderBtn: 'ምክር',
    consultingSpotlightDesc:
      'የ1-ለ-1 የባለሙያ የሶፍትዌር አርክቴክቸር ምክር፣ የገቢ ማመንጫ ዕቅድ እና ለፕሮጀክትዎ የተዘጋጀ ሙያዊ ድጋፍ ያግኙ።',
    consultingStartingFrom: 'መነሻ ዋጋ',
    consultingExploreCta: 'ጥቅሎችን ይመልከቱ',
    consultingBookSessionBtn: 'ቀጠሮ ይያዙ',
    consultingTrustGuidance: 'የ1-ለ-1 የባለሙያ ምክር',
    consultingTrustVerified: 'የተረጋገጠ አማካሪ',
    consultingTrustResponse: 'ፈጣን ምላሽ',
    consultingStatusOpen: 'ቀጠሮ ክፍት ነው',
    consultingStatusClosed: 'ቀጠሮ ለጊዜው ተዘግቷል',
    consultingClosedNotice:
      'የማማከር አገልግሎቱ ለጊዜው ተዘግቷል። ጥቅሎችን ከታች መመልከት እና በቅርቡ መመለስ ይችላሉ።',
    consultingPopularLabel: 'በብዛት ተመራጭ',
    consultingPackagesHeading: 'የማማከር ጥቅል ይምረጡ',
    consultingPackagesSubheading:
      'በብር (ETB) እና በዶላር (USD) ግልጽ ዋጋ — በቴሌብር፣ CBE ብር፣ በባንክ ዝውውር እና በዓለም አቀፍ ክፍያ።',
    consultingBookingTitle: 'የማማከር ቀጠሮ ይያዙ',
    consultingBookingSubtitle:
      'መረጃዎን ይሙሉ፣ በመረጡት መንገድ ክፍያ ይፈጽሙ እና የግብይት መለያ ቁጥር ወይም ደረሰኝ ያያይዙ።',
    consultingChangePkgBtn: 'ጥቅል ቀይር',
    consultingFullNameLabel: 'ሙሉ ስም',
    consultingPhoneLabel: 'ስልክ ቁጥር (+251)',
    consultingPhoneHint: 'የኢትዮጵያ (+251 / 09X) ወይም ዓለም አቀፍ ስልክ ቁጥር ይቀበላል',
    consultingEmailLabel: 'የኢሜይል አድራሻ',
    consultingHandleLabel: 'ተመራጭ የቴሌግራም / ዋትስአፕ መለያ',
    consultingDateTimeLabel: 'የተመረጠ ቀን እና ሰዓት',
    consultingTopicLabel: 'የውይይት ርዕስ / ጥያቄ',
    consultingTopicPlaceholder:
      'ለቀጠሮው አስቀድመን እንድንዘጋጅ ስለ ፕሮጀክትዎ፣ ዓላማዎ ወይም ጥያቄዎ በአጭሩ ይግለጹ...',
    consultingPaymentMethodLabel: 'የክፍያ መንገድ',
    consultingMethodTelebirr: 'ቴሌብር',
    consultingMethodCbeBirr: 'CBE ብር',
    consultingMethodBank: 'የባንክ ዝውውር',
    consultingMethodInternational: 'ዓለም አቀፍ ክፍያ',
    consultingAccountInstructionsTitle: 'የአስተዳዳሪው የክፍያ ሂሳብ ዝርዝር',
    consultingCopyAccountBtn: 'ቅዳ',
    consultingAccountCopiedToast: 'የክፍያ ቁጥሩ ተቀድቷል',
    consultingTxRefLabel: 'የግብይት መለያ ቁጥር (Transaction Reference ID)',
    consultingTxRefPlaceholder: 'ምሳሌ፦ TB-9842107 ወይም FT26328...',
    consultingReceiptUploadLabel: 'የክፍያ ደረሰኝ ቅጽበታዊ ገጽ እይታ (Screenshot) ይጫኑ',
    consultingReceiptUploadHint: 'PNG, JPG, WebP ወይም PDF (እስከ 5 MB)',
    consultingUploadingReceipt: 'ደረሰኙ በመጫን ላይ...',
    consultingReceiptUploadedToast: 'የክፍያ ደረሰኙ ተጭኗል',
    consultingRemoveReceiptBtn: 'አስወግድ',
    consultingProofRequiredHint:
      'ቀጠሮዎን ለማስመዝገብ የግብይት መለያ ቁጥር ያስገቡ ወይም የክፍያ ደረሰኝ ምስል ይጫኑ።',
    consultingSubmitBookingBtn: 'ቀጠሮ እና የክፍያ ማረጋገጫ ላክ',
    consultingSubmittingBooking: 'ቀጠሮው በመላክ ላይ...',
    consultingConfirmHeading: 'ቀጠሮዎ በተሳካ ሁኔታ ተመዝግቧል!',
    consultingConfirmSubheading:
      'የቀጠሮ ጥያቄዎ እና የክፍያ ማረጋገጫዎ ተቀምጠዋል። ፈጣን ማረጋገጫ ለማግኘት ከታች ያለውን አዝራር በመንካት በቀጥታ ያሳውቁ።',
    consultingBookingRefLabel: 'የቀጠሮ መለያ',
    consultingStatusPendingLabel: 'ማረጋገጫ በመጠበቅ ላይ',
    consultingConfirmViaBtn: 'በቴሌግራም / ዋትስአፕ ያረጋግጡ',
    consultingOpenTelegramBtn: 'ቴሌግራም',
    consultingOpenWhatsAppBtn: 'ዋትስአፕ',
    consultingBackToPackagesBtn: 'ጥቅሎችን ይመልከቱ',
    consultingDoneBtn: 'ወደ Gerd Hub ተመለስ',
    adminTabConsulting: 'የማማከር አገልግሎት',
    adminConsultingBookingsTab: 'የደንበኞች ቀጠሮ',
    adminConsultingPackagesTab: 'የምክር ጥቅሎች',
    adminConsultingSettingsTab: 'ክፍያ እና ቅንብሮች',
    adminConsultingBookingsEmpty: 'በዚህ ማጣሪያ ውስጥ እስካሁን የተመዘገበ ቀጠሮ የለም።',
    adminConsultingStatusPending: 'በመጠባበቅ ላይ',
    adminConsultingStatusConfirmed: 'የተረጋገጠ',
    adminConsultingStatusCompleted: 'የተጠናቀቀ',
    adminConsultingStatusCancelled: 'የተሰረዘ',
    adminConsultingInspectReceipt: 'ደረሰኝ ተመልከት',
    adminConsultingStatusUpdated: 'የቀጠሮው ሁኔታ ተዘምኗል',
    adminConsultingSettingsSaved: 'የማማከር ክፍያ እና የአገልግሎት ቅንብሮች ተቀምጠዋል',
    adminConsultingPackageSaved: 'የማማከር ጥቅሉ ተቀምጧል',
    adminConsultingPackageDeleted: 'የማማከር ጥቅሉ ተሰርዟል',
    consultingTestimonialsTitle: 'የደንበኞቻችን ምስክርነት እና አስተያየት',
    consultingTestimonialsSubtitle:
      'ከGerd Hub ጋር በጋራ የሰሩ ባለሙያዎች፣ መስራቾች እና ፈጣሪዎች የተረጋገጡ አስተያየቶች።',
    verifiedClientBadge: 'የተረጋገጠ ደንበኛ',
    prevTestimonialBtn: 'ቀዳሚ አስተያየት',
    nextTestimonialBtn: 'ቀጣይ አስተያየት',
    headerSupportBtn: 'Gerd Hubን ይደግፉ',
    supportSpotlightTitle: 'ነጻ አገልግሎታችንን ይደግፉ',
    supportSpotlightSubtitle:
      'Gerd Hub 100% ነጻ መተግበሪያዎችን፣ መጻሕፍትን እና የትምህርት መመሪያዎችን ያለ ምንም ክፍያ ያቀርባል። ድጋፍዎ የሰርቨር፣ ዳታቤዝ እና የይዘት ወጪዎቻችንን ለመሸፈን ይረዳናል።',
    supportDonateNowBtn: 'አሁን ይደግፉ',
    supportMonthlyGoalLabel: 'የወርሃዊ ሰርቨር እና ነጻ መተግበሪያዎች ግብ',
    supportFundedLabel: 'ተሟልቷል',
    supportGoalRemainingLabel: 'እስከ ግቡ የሚቀረው',
    supportModalTitle: 'Gerd Hubን ይደግፉ',
    supportModalSubtitle:
      'የትምህርት ግብአቶቻችን ለሁሉም ነጻ ሆነው እንዲቀጥሉ የሚመርጡትን የሀገር ውስጥ፣ ዓለም አቀፍ ወይም የክሪፕቶ የክፍያ አማራጭ ይምረጡ።',
    supportTabTelebirr: 'ቴሌብር (Telebirr)',
    supportTabCbe: 'የኢትዮጵያ ንግድ ባንክ (CBE)',
    supportTabPaypal: 'ፔፓል (PayPal)',
    supportSelectAmountLabel: 'የድጋፍ መጠን ይምረጡ ወይም ያስገቡ',
    supportCustomAmountPlaceholder: 'ሌላ መጠን (ምሳሌ፦ 250)',
    supportAccountHolderLabel: 'የሂሳብ ባለቤት',
    supportTelebirrNumberLabel: 'የቴሌብር ስልክ ቁጥር',
    supportCopyTelebirrBtn: 'ቁጥሩን ቅዳ',
    supportTelebirrCopiedToast: 'የቴሌብር ቁጥሩ ተቀድቷል',
    supportDialTelebirrUssd: 'በ *127# በቀጥታ ይክፈሉ',
    supportCbeAccountLabel: 'የንግድ ባንክ ሂሳብ ቁጥር (13 ዲጂት)',
    supportCopyCbeBtn: 'አካውንቱን ቅዳ',
    supportCbeCopiedToast: 'የንግድ ባንክ ሂሳብ ቁጥሩ ተቀድቷል',
    supportDialCbeUssd: 'በ *889# በቀጥታ ይክፈሉ',
    supportPaypalDonateBtn: 'በ PayPal ይደግፉ',
    supportCopyPaypalBtn: 'የ PayPal ሊንክ ቅዳ',
    supportPaypalCopiedToast: 'የ PayPal ሊንክ ተቀድቷል',
    supportQrCodeLabel: 'በቴሌብር መተግበሪያ ስካን አድርገው ይክፈሉ',
    supportScanQrHint: 'የቴሌብር መተግበሪያዎን ይክፈቱ፣ "Scan QR" የሚለውን ይጫኑ እና ከታች ያለውን ኮድ ስካን ያድርጉ',
    supportWallTitle: 'የደጋፊዎቻችን ምስጋና',
    supportWallSubtitle:
      'በኢትዮጵያ ነጻ ትምህርትን እና ቴክኖሎጂን ለሚያበረታቱ ውድ ደጋፊዎቻችን ልባዊ ምስጋና።',
    supportWallEmpty: 'በደጋፊዎቻችን ሰሌዳ ላይ የመጀመሪያው ደጋፊ ይሁኑ!',
    supportLeavePledgeBtn: 'ድጋፍዎን ይመዝግቡ እና መልእክት ያስቀምጡ',
    supportPledgeNameLabel: 'ስምዎ ወይም መጠሪያዎ',
    supportPledgeAnonymousCheckbox: 'ስሜ እንዳይታይ (ስም-አልባ ሁን)',
    supportPledgeAmountLabel: 'የተደገፈው መጠን',
    supportPledgeCurrencyLabel: 'የገንዘብ አይነት',
    supportPledgeMethodLabel: 'የክፍያ መንገድ',
    supportPledgeTxRefLabel: 'የግብይት መለያ ቁጥር (አስፈላጊ ከሆነ)',
    supportPledgeNoteLabel: 'የማበረታቻ ወይም የምስጋና መልእክት',
    supportPledgeNotePlaceholder: 'ምሳሌ፦ ነጻ መጻሕፍት እና መተግበሪያዎችን በማቅረብ የምታደርጉትን ድንቅ ስራ ቀጥሉበት!',
    supportPledgeReceiptLabel: 'የደረሰኝ ምስል ያያይዙ (አስፈላጊ ከሆነ)',
    supportSubmitPledgeBtn: 'ወደ ደጋፊዎች ሰሌዳ ላክ',
    supportSubmittingPledge: 'ድጋፍዎ በመመዝገብ ላይ...',
    supportPledgeSuccessToast: 'እናመሰግናለን! ድጋፍዎ በደጋፊዎች ሰሌዳ ላይ ተመዝግቧል',
    adminTabSupport: 'ድጋፍ እና እርዳታ',
    adminSupportSettingsTitle: 'የክፍያ መንገዶች እና የግቦች ቅንብር',
    adminSupportSettingsDesc:
      'የቴሌብር፣ የንግድ ባንክ፣ PayPal፣ Binance፣ Bybit፣ ተጨማሪ ባንኮች እና የወርሃዊ ግብ መቶኛን ያቀናብሩ።',
    adminSupportTelebirrPhone: 'የቴሌብር ስልክ ቁጥር',
    adminSupportTelebirrName: 'የቴሌብር ሂሳብ ስም',
    adminSupportQrImage: 'የቴሌብር QR ኮድ ምስል',
    adminSupportCbeAccount: 'የንግድ ባንክ ሂሳብ ቁጥር',
    adminSupportCbeName: 'የንግድ ባንክ ሂሳብ ስም',
    adminSupportPaypalUrl: 'የ PayPal.me ሊንክ',
    adminSupportGoalPercent: 'የወርሃዊ ግብ ሂደት (%)',
    adminSupportGoalTargetEtb: 'የታለመው መጠን (ETB)',
    adminSupportGoalRaisedEtb: 'የተሰበሰበው መጠን (ETB)',
    adminSupportSaveSettingsBtn: 'የድጋፍ ቅንብሮችን አስቀምጥ',
    adminSupportSettingsSaved: 'የድጋፍ እና የእርዳታ ቅንብሮች በተሳካ ሁኔታ ተቀምጠዋል',
    adminSupportPledgesTitle: 'የደጋፊዎች የተመዘገቡ ድጋፎች',
    adminSupportPledgesDesc: 'በደጋፊዎች ሰሌዳ ላይ የሚታዩ የህዝብ ድጋፎችን ይቆጣጠሩ እና ያረጋግጡ።',
    adminSupportStatusApproved: 'የተፈቀደ',
    adminSupportStatusPending: 'በመጠባበቅ ላይ',
    adminSupportStatusRejected: 'ውድቅ የተደረገ',
    adminSupportApproveBtn: 'ፍቀድ',
    adminSupportRejectBtn: 'ውድቅ አድርግ',
    adminSupportDeleteBtn: 'አስወግድ',
    adminSupportNoPledges: 'እስካሁን የቀረበ የደጋፊ ድጋፍ የለም።',
    adminSupportPledgeUpdated: 'የደጋፊው ሁኔታ ተዘምኗል',
    adminSupportPledgeDeleted: 'የደጋፊው መረጃ ተሰርዟል',
    supportTabBinance: 'ባይናንስ (Binance)',
    supportTabBybit: 'ባይቢት (Bybit)',
    supportTabOther: 'ሌሎች አማራጮች',
    supportCopyPaypalEmailBtn: 'የ PayPal ኢሜይል ቅዳ',
    supportPaypalEmailCopiedToast: 'የ PayPal ኢሜይል ተቀድቷል',
    cryptoNetworkWarning: 'ቋሚ የገንዘብ መጥፋትን ለማስወገድ USDTን በተመረጠው ኔትወርክ ብቻ ይላኩ።',
    cryptoSelectedNetworkLabel: 'የተመረጠው ኔትወርክ',
    binancePayIdLabel: 'የ Binance Pay ID',
    bybitUidLabel: 'የ Bybit UID',
    usdtDepositAddressLabel: 'የ USDT ማስገቢያ አድራሻ (Wallet Address)',
    copyPayIdBtn: 'Pay ID ቅዳ',
    copyUidBtn: 'UID ቅዳ',
    copyAddressBtn: 'አድራሻውን ቅዳ',
    copiedPayIdToast: 'Pay ID ተቀድቷል',
    copiedUidToast: 'UID ተቀድቷል',
    copiedAddressToast: 'የ USDT አድራሻ ተቀድቷል',
    scanCryptoQrLabel: 'የክሪፕቶ ክፍያ QR ኮድ ስካን ያድርጉ',
    otherMethodsEmptyHint: 'በአሁኑ ጊዜ ንቁ የሆነ ተጨማሪ የክፍያ አማራጭ የለም።',
    openPaymentLinkBtn: 'የክፍያ ሊንክ ክፈት',
    copyDetailsBtn: 'ዝርዝሩን ቅዳ',
    copiedDetailsToast: 'የክፍያ ዝርዝሩ ተቀድቷል',
    consultingMethodPaypal: 'ፔፓል (PayPal)',
    consultingMethodBinance: 'ባይናንስ (Binance)',
    consultingMethodBybit: 'ባይቢት (Bybit)',
    consultingMethodCustom: 'ሌሎች አማራጮች',
    customPaymentMethodsTitle: 'ተጨማሪ ብጁ የክፍያ አማራጮች',
    customPaymentMethodsDesc:
      'ተጨማሪ የሀገር ውስጥ ባንኮችን፣ የሞባይል ዋሌቶችን ወይም የክፍያ ሊንኮችን (ምሳሌ፦ አቢሲኒያ ባንክ፣ አዋሽ ብር፣ ቻፓ፣ Wise) ያክሉ።',
    addCustomMethodBtn: 'ተጨማሪ የክፍያ መንገድ አክል',
    customMethodNameLabel: 'የክፍያ መንገድ ስም',
    customMethodAccountLabel: 'የሂሳብ ቁጥር / አድራሻ / የክፍያ ሊንክ',
    customMethodInstructionsLabel: 'መመሪያ (አማራጭ)',
    customMethodActiveLabel: 'ንቁ',
    customMethodActiveBadge: 'ንቁ (ለደጋፊዎች ይታያል)',
    customMethodInactiveBadge: 'የተደበቀ (ቦዝኗል)',
    quickAddPresetLabel: 'ፈጣን አብነት ያክሉ፦',
    duplicateBtn: 'ቅዳ',
    moveUpBtn: 'ወደ ላይ ውሰድ',
    moveDownBtn: 'ወደ ታች ውሰድ',
    previewDonorView: 'የደጋፊዎች ገጽ ቅድመ-ዕይታ',
    noCustomMethodsHint: 'እስካሁን ተጨማሪ የክፍያ መንገድ አልተጨመረም። ለመፍጠር ከላይ ያለውን አዝራር ይጫኑ።',
    adminQrUrlPlaceholder: 'https://... ወይም የ QR ምስል ይጫኑ',
    cryptoTickerTitle: 'የቀጥታ የክሪፕቶ ገበያ ዋጋ (Real-Time Crypto Ticker)',
    cryptoTickerSubtitle: 'የቀጥታ የ USDT ምንዛሬ እና የገንዘብ ተመጣጣኝ ንጽጽር',
    cryptoLiveBadge: 'የቀጥታ ገበያ',
    cryptoDataSource: 'መረጃ ከ CoinGecko እና Binance',
    cryptoUsdtPeg: 'የ USDT መደበኛ ዋጋ',
    cryptoRefreshTooltip: 'የቀጥታ ዋጋዎችን አድስ',
    cryptoConverterTitle: 'የቀጥታ ዋጋ ማስያ (Value Calculator)',
    cryptoConverterDesc: 'ድጋፍ ወይም ክፍያ ከመላክዎ በፊት USDT በኢትዮጵያ ብር (ETB) እና በዶላር (USD) ምን ያህል እንደሚተመን ያወዳድሩ።',
    cryptoEnterAmountLabel: 'የ USDT መጠን',
    cryptoEquivalentValue: 'ተመጣጣኝ የወቅቱ ዋጋ',
    cryptoApplyToPledgeBtn: 'ይህንን መጠን በድጋፍ ፎርሙ ላይ ሙላ',
    cryptoQuickPresets: 'ፈጣን የ USDT መጠኖች፦',
    cryptoUpdatedJustNow: 'አሁን የተዘመነ',
    dataSaverTitle: 'ዳታ ቆጣቢ ሞድ',
    dataSaverDesc: 'የሞባይል ኢንተርኔት ፍጆታን ለመቀነስ ከባድ ምስሎችን እና ቪዲዮዎችን በራስ-ሰር እንዳይጫኑ ያግዳል፤ ምስሎችን ለመክፈት ይጫኑ።',
    dataSaverActive: 'በርቷል (85% ዳታ ይቆጥባል)',
    dataSaverDisabled: 'ጠፍቷል (ምስሎች ወዲያውኑ ይጫናሉ)',
    offlineLibraryTitle: 'ያለ ኢንተርኔት የተቀመጡ (Offline Library)',
    offlineLibrarySubtitle: 'ያለ ኢንተርኔት እና ዳታ በመሳሪያዎ የሚነበቡ የትምህርት ይዘቶች',
    offlineSaveBtn: 'ያለ ኢንተርኔት አስቀምጥ',
    offlineSavedBadge: 'ከመስመር ውጭ ተቀምጧል ✓',
    requestResourceTitle: 'አፕ ወይም መጽሐፍ ይጠይቁ',
    requestResourceBtn: 'አፕ/መጽሐፍ ይጠይቁ',
    telegramBroadcastBtn: 'የቴሌግራም ፖስት',
    downloadApkDirectBtn: 'APK በቀጥታ ያውርዱ',
  },
  ar: {
    offlineBanner: 'وضع عدم الاتصال — عرض محتوى Gerd Hub المحفوظ محلياً',
    connectionRestored: 'تمت استعادة الاتصال بالإنترنت',
    searchPlaceholder: 'ابحث في مدونة التعليم، التطبيقات، الكتب، الوسائط...',
    searchAriaLabel: 'البحث عبر مدونة التعليم، التطبيقات، الكتب، والوسائط',
    navHome: 'الرئيسية',
    navBlog: 'مدونة التعليم',
    navApps: 'التطبيقات',
    navBooks: 'الكتب',
    navSettings: 'الإعدادات',
    pullToRefresh: 'اسحب للأسفل للتحديث',
    releaseToRefresh: 'أفلت للتحديث',
    syncingContent: 'جارٍ مزامنة المحتوى الجديد...',
    contentSynced: 'تمت مزامنة المحتوى',
    resultsFor: 'نتائج البحث عن',
    matches: 'نتائج',
    noResultsTitle: 'لم يتم العثور على نتائج',
    noResultsDesc: 'جرّب كلمة مفتاحية أخرى في مدونة التعليم أو التطبيقات أو الكتب أو الوسائط.',
    seeAll: 'عرض الكل',
    latestBlogTitle: 'أحدث مقالات مدونة التعليم',
    latestBlogSubtitle: 'مقالات تعليمية، وأدلة دراسية، ودروس وسائط تفاعلية',
    featuredAppsTitle: 'التطبيقات المميزة',
    featuredAppsSubtitle: 'أدوات الجوال والمرافق الجاهزة للاستخدام الميداني',
    digitalBooksTitle: 'الكتب الرقمية',
    digitalBooksSubtitle: 'كتيبات PDF للعرض داخل التطبيق وأدلة تقنية',
    mediaGalleryTitle: 'معرض الوسائط',
    mediaGallerySubtitle: 'صور احترافية ومقاطع فيديو تعليمية قصيرة',
    blogPageTitle: 'مدونة التعليم',
    blogPageSubtitle: 'مقالات تعليمية مع عارض صور وفيديو تفاعلي',
    appsPageTitle: 'التطبيقات والأدوات',
    appsPageSubtitle: 'تطبيقات وأدوات جوال موثوقة ومفحوصة',
    booksPageTitle: 'الكتب الرقمية ومكتبة PDF',
    booksPageSubtitle: 'كتيبات PDF تفاعلية مع أدوات التكبير والبحث والفهرسة',
    postsUnit: 'مقالات',
    appsUnit: 'تطبيقات',
    booksUnit: 'كتب',
    downloadsLabel: 'تنزيلات',
    pagesLabel: 'صفحات',
    readPdf: 'قراءة PDF',
    photoLabel: 'صورة',
    videoLabel: 'فيديو',
    back: 'رجوع',
    share: 'مشاركة',
    shareQrCode: 'رمز QR',
    articleCopiedToast: 'تم نسخ رابط المقال إلى الحافظة',
    appCopiedToast: 'تم نسخ رابط التطبيق إلى الحافظة',
    shareReadyPrefix: 'جاهز للمشاركة:',
    downloadingPrefix: 'جارٍ التنزيل',
    download: 'تنزيل',
    screenshots: 'لقطات الشاشة',
    aboutThisApp: 'حول هذا التطبيق',
    readOnlyCanvas: 'عرض آمن للقراءة فقط',
    previousPage: 'السابق',
    nextPage: 'التالي',
    pageLabel: 'صفحة',
    renderingPdf: 'جارٍ تجهيز صفحات المستند...',
    unableToLoadPdf: 'تعذر تحميل ملف PDF',
    settingsTitle: 'الإعدادات',
    settingsSubtitle: 'تفضيلات العرض، واللغة، والتخزين دون اتصال، وتثبيت التطبيق',
    generalSection: 'عام',
    appearanceTheme: 'مظهر التطبيق',
    darkModeActive: 'الوضع الداكن مفعّل',
    lightModeActive: 'الوضع الفاتح مفعّل',
    switchToLight: 'التبديل إلى الفاتح',
    switchToDark: 'التبديل إلى الداكن',
    fontSizePref: 'حجم الخط المفضل',
    fontSizeDesc: 'يضبط حجم النص في المقالات والقوائم لراحة القراءة',
    fontSmall: 'صغير',
    fontMedium: 'متوسط',
    fontLarge: 'كبير',
    appLanguage: 'لغة التطبيق',
    appLanguageDesc: 'التبديل الفوري بين الإنجليزية والأمهرية والعربية',
    storageCacheSection: 'التخزين والذاكرة المؤقتة',
    localCacheTitle: 'التخزين المحلي وبيانات عدم الاتصال',
    currentUsage: 'المساحة المستخدمة حالياً',
    clearAppCache: 'مسح ذاكرة التطبيق المؤقتة',
    cacheClearedToast: 'تم مسح الذاكرة المؤقتة والإشارات المحلية',
    privacySection: 'الخصوصية والأمان',
    privacyTitle: 'سياسة الخصوصية واستخدام البيانات',
    privacyDesc: 'تعرّف على كيفية التعامل مع التخزين المحلي وإحصاءات الإحالة',
    viewPolicy: 'عرض السياسة',
    privacyModalTitle: 'سياسة الخصوصية واستخدام البيانات',
    privacyItem1Title: 'التفضيلات المحلية:',
    privacyItem1Body:
      'يتم حفظ المظهر واللغة وحجم الخط وذاكرة الكتالوج محلياً على جهازك فقط عبر التخزين الآمن للمتصفح.',
    privacyItem2Title: 'لا تتبع شخصي:',
    privacyItem2Body:
      'لا يجمع Gerd Hub ملفات تتبع شخصية ولا يبيع سجل التصفح. يتم احتساب عدادات الإحالات والتنزيلات بشكل إجمالي غير مُعرِّف للهوية.',
    privacyItem3Title: 'عرض المستندات:',
    privacyItem3Body:
      'تُعرض كتيبات PDF الرقمية داخل إطار آمن في المتصفح دون تخزين نسخ غير مشفرة في مجلدات خارجية.',
    close: 'إغلاق',
    aboutSection: 'حول Gerd Hub',
    aboutDevInfo: 'نشر بواسطة Gerd Labs · منصة نشر رقمية متوافقة مع الجوال',
    installApp: 'تثبيت التطبيق',
    installedStandalone: 'مثبت (تطبيق مستقل)',
    installModalTitle: 'تثبيت Gerd Hub',
    installGuideIos:
      'اضغط على زر المشاركة في متصفح Safari، ثم مرّر للأسفل واختر "إضافة إلى الشاشة الرئيسية" لتشغيل Gerd Hub كتطبيق مستقل.',
    installGuideOther:
      'افتح قائمة المتصفح واختر "تثبيت التطبيق" أو "إضافة إلى الشاشة الرئيسية" للوصول الفوري دون اتصال.',
    gotIt: 'حسناً',
    adminStudioTitle: 'استوديو إدارة Gerd Hub',
    adminSignOut: 'تسجيل الخروج',
    adminSignInHeading: 'لوحة إدارة Gerd Hub',
    adminLoginEmail: 'البريد الإلكتروني',
    adminLoginPassword: 'كلمة المرور',
    adminSignInBtn: 'تسجيل الدخول إلى الاستوديو',
    adminVerifying: 'جارٍ التحقق...',
    adminDemoHint:
      'الوضع التجريبي: سجّل الدخول بالبيانات المعبأة مسبقاً أو بأي بريد إلكتروني وكلمة مرور لإدارة المحتوى وروابط الإحالة محلياً.',
    adminUnlockedToast: 'تم فتح استوديو الإدارة بنجاح',
    adminSignedOutToast: 'تم تسجيل الخروج من استوديو الإدارة',
    adminTabBlog: 'مدونة التعليم',
    adminTabEditBlog: 'تعديل المقال',
    adminTabApps: 'التطبيقات',
    adminTabEditApp: 'تعديل التطبيق',
    adminTabBooks: 'الكتب',
    adminTabEditBook: 'تعديل الكتاب',
    adminTabMedia: 'الوسائط',
    adminTabEditMedia: 'تعديل الوسائط',
    adminTabManage: 'إدارة الكل',
    adminTabReferrals: 'الإحالات والتحليلات',
    manageAllTitle: 'إدارة جميع المنشورات',
    filterPostsPlaceholder: 'تصفية المنشورات...',
    editBtn: 'تعديل',
    deleteBtn: 'حذف',
    confirmBtn: 'تأكيد',
    cancelBtn: 'إلغاء',
    savingLabel: 'جارٍ الحفظ...',
    publishBlogHeading: 'نشر مقال تعليمي جديد',
    editBlogHeading: 'تعديل المقال التعليمي',
    publishBlogBtn: 'نشر المقال',
    saveChangesBtn: 'حفظ التغييرات',
    cancelEditBtn: 'إلغاء التعديل',
    addSlideBtn: 'إضافة شريحة',
    referralHeader: 'روابط الإحالة وتحليلات الزيارات',
    referralSubheader: 'شارك رابط الإحالة الخاص بك وتابع نقرات الزوار لحظياً.',
    yourReferralLink: 'رابط الإحالة القابل للمشاركة',
    referralCodeLabel: 'رمز الإحالة',
    shareTelegram: 'تيليجرام',
    shareWhatsApp: 'واتساب',
    copyLink: 'نسخ الرابط',
    linkCopied: 'تم نسخ رابط الإحالة إلى الحافظة',
    totalClicks: 'إجمالي النقرات',
    yourClicks: 'نقرات رابطك',
    uniqueCodes: 'رموز الإحالة النشطة',
    refreshAnalytics: 'تحديث التحليلات',
    codeBreakdown: 'النقرات حسب رمز الإحالة',
    recentVisits: 'أحدث زيارات الإحالة',
    noVisitsYet: 'لم تُسجّل زيارات إحالة بعد. شارك رابطك لبدء التتبع.',
    colCode: 'الرمز',
    colLanding: 'مسار الهبوط',
    colSource: 'الجهاز / المتصفح',
    colTime: 'وقت الزيارة',
    mediaSaverTitle: 'أداة معاينة وحفظ روابط الوسائط العامة',
    mediaSaverSubtitle: 'الصق رابط فيديو مباشر أو رابطاً اجتماعياً عاماً للمعاينة والحفظ دون اتصال',
    mediaSaverPlaceholder: 'https://example.com/video.mp4 أو رابط YouTube / تواصل عام',
    resolveBtn: 'تحليل الرابط',
    resolvingBtn: 'جارٍ التحليل...',
    saveMediaBtn: 'حفظ الوسائط',
    savingMediaBtn: 'جارٍ الحفظ...',
    openSourceBtn: 'فتح المصدر',
    trySampleBtn: 'تجربة مقطع توضيحي',
    invalidMediaUrl: 'يرجى إدخال رابط وسائط صالح يبدأ بـ http(s)',
    mediaResolvedToast: 'تم تحليل رابط الوسائط وهو جاهز للمعاينة',
    mediaSavedToast: 'بدأ تنزيل الوسائط',
    mediaFallbackNote:
      'معاينة بالوضع المحلي (قم بإعداد VITE_MEDIA_API_URL لاستخراج البث من الخادم).',
    mediaApiLiveNote: 'تم التحليل عبر نقطة واجهة الوسائط المفعّلة.',
    adminTabAds: 'إدارة الإعلانات',
    adManagerTitle: 'إدارة مساحات الإعلانات الديناميكية',
    adManagerSubtitle: 'تحكم بصور اللافتات والروابط المستهدفة وأكواد شبكات الإعلانات.',
    adSlotTop: 'لافتة أعلى الصفحة (#ad-top-banner)',
    adSlotFeed: 'لافتة وسط المحتوى (#ad-feed-banner)',
    adSlotSticky: 'لافتة سفلية ثابتة (#ad-sticky-banner)',
    adEnabledLabel: 'المساحة مفعّلة',
    adImageUrlLabel: 'رابط صورة اللافتة (أو رفع صورة)',
    adTargetUrlLabel: 'الرابط المستهدف عند النقر',
    adAltTextLabel: 'النص البديل / الوصف',
    adSnippetLabel: 'كود شبكة الإعلانات (HTML / Script)',
    adSnippetPlaceholder: '<div class="ad-unit">...</div> أو وسم السكربت الإعلاني',
    adSaveBtn: 'حفظ إعدادات المساحة',
    adSavedToast: 'تم حفظ إعدادات المساحة الإعلانية',
    adLivePreview: 'معاينة مباشرة',
    sponsoredLabel: 'محتوى ممول',
    advertisementLabel: 'إعلان (Advertisement)',
    strictPolicyModeTitle: 'وضع سياسة Google AdSense / AdMob الصارمة',
    strictPolicyModeSubtitle:
      'يضمن الامتثال الكامل لسياسات Google: يخفي أدوات تنزيل الفيديو، ويعطل النوافذ المنبثقة للعد التنازلي',
    strictPolicyBadgeActive: 'متوافق مع السياسات · مفعّل',
    strictPolicyBadgeDisabled: 'غير مقيد',
    adsTxtTitle: 'إعداد ملف ads.txt لـ Google AdSense',
    adsTxtSubtitle: 'الصق سطر pub-XXXXXXXXXXXXXXXX الخاص بك. متاح علناً عبر /ads.txt',
    adsTxtPlaceholder: 'google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0',
    adsTxtSaveBtn: 'حفظ ads.txt',
    adsTxtSavedToast: 'تم تحديث ملف ads.txt بنجاح',
    webViewDetectedBadge: 'تم اكتشاف Android WebView · تم كتم نصوص إعلانات الويب',
    dismissAd: 'إخفاء الإعلان',
    audioLabel: 'صوتيات',
    ambientAudioTitle: 'صوتيات التركيز والدراسة الهادئة',
    ambientAudioSubtitle: 'مقاطع صوتية هادئة تستمر بالتشغيل أثناء تنقلك بين التبويبات',
    playingNow: 'قيد التشغيل',
    pausedLabel: 'متوقف مؤقتاً',
    playTrack: 'تشغيل',
    pauseTrack: 'إيقاف مؤقت',
    previousTrack: 'المقطع السابق',
    nextTrack: 'المقطع التالي',
    loopTrack: 'تكرار المقطع',
    queueLabel: 'قائمة التشغيل',
    closePlayer: 'إيقاف وإغلاق المشغل',
    allCategories: 'الكل',
    blogCategoryFilterLabel: 'تصفية المقالات حسب التصنيف',
    noCategoryPostsTitle: 'لا توجد مقالات في هذا التصنيف بعد',
    noCategoryPostsDesc: 'اختر "الكل" لتصفح جميع مقالات مدونة التعليم.',
    showAllCategories: 'عرض الكل',
    downloadOffline: 'حفظ للقراءة دون اتصال',
    savingOffline: 'جارٍ الحفظ...',
    savedOffline: 'محفوظ دون اتصال',
    offlineReadyLabel: 'جاهز دون اتصال',
    savedOfflineToast: 'تم حفظ المقال والصور محلياً للقراءة بدون إنترنت',
    savedOfflinePartialToast: 'تم حفظ المقال دون اتصال (تم تخطي بعض الصور الخارجية)',
    offlineSaveErrorToast: 'تعذر حفظ المقال للقراءة دون اتصال',
    removedOfflineToast: 'تمت إزالة المقال من التخزين المحلي',
    listenBtn: 'استماع',
    pauseListeningBtn: 'إيقاف مؤقت',
    resumeListeningBtn: 'استئناف',
    stopListeningBtn: 'إيقاف',
    readingAloudLabel: 'جارٍ القراءة الصوتية',
    speechPausedLabel: 'القراءة الصوتية متوقفة مؤقتاً',
    speechUnsupportedToast: 'ميزة القراءة الصوتية غير مدعومة في هذا المتصفح',
    speechErrorToast: 'تعذر تشغيل الصوت على هذا الجهاز',
    bookmarkBtn: 'إشارة مرجعية',
    bookmarkedBtn: 'محفوظ في المفضلة',
    bookmarkAddedToast: 'تمت الإضافة إلى قائمة القراءة',
    bookmarkRemovedToast: 'تمت الإزالة من قائمة القراءة',
    myReadingListTitle: 'قائمة القراءة الخاصة بي',
    readingListSubtitle: 'مقالات مدونة التعليم المحفوظة محلياً',
    readingListEmpty: 'لا توجد مقالات محفوظة بعد. اضغط على أيقونة الإشارة المرجعية في أي مقال لحفظه هنا.',
    removeFromReadingList: 'إزالة الإشارة',
    recentHistoryTitle: 'سجل القراءة الحديث',
    recentHistorySubtitle: 'آخر 10 مقالات تعليمية قمت بتصفحها',
    recentHistoryEmpty: 'لا يوجد سجل قراءة بعد. افتح أي مقال تعليمي لبدء تتبع قراءتك.',
    clearHistoryBtn: 'مسح السجل',
    historyClearedToast: 'تم مسح سجل القراءة الحديث',
    removeFromHistory: 'إزالة من السجل',
    adminProcessingRequest: 'جارٍ المزامنة مع Gerd Hub...',
    adminPleaseWait: 'يرجى الانتظار حتى اكتمال العملية',
    adminUploadingAsset: 'جارٍ رفع الملف...',
    adminDeletingPost: 'جارٍ حذف العنصر وتحديث الفهرس...',
    adminSyncingAnalytics: 'جارٍ مزامنة تحليلات الإحالات...',
    adminTabSocial: 'التواصل الاجتماعي',
    socialHeader: 'ربط شبكات التواصل الاجتماعي والنشر التلقائي',
    socialSubheader:
      'اربط صفحات X و LinkedIn و Facebook عبر OAuth 2.0 لمشاركة مقالات مدونة التعليم بنقرة واحدة.',
    socialAccountsTitle: 'الحسابات المتصلة',
    socialCallbackLabel: 'رابط استدعاء OAuth',
    socialCopyCallback: 'نسخ رابط الاستدعاء',
    socialCallbackCopied: 'تم نسخ رابط الاستدعاء',
    socialConnectBtn: 'ربط الحساب',
    socialDisconnectBtn: 'فصل الحساب',
    socialConnectedBadge: 'متصل',
    socialNotConnectedBadge: 'غير متصل',
    socialSetupRequiredBadge: 'يتطلب مفاتيح OAuth على الخادم',
    socialEnvHintPrefix: 'اضبط متغيرات الخادم:',
    socialOneClickTitle: 'مشاركة مقالات مدونة التعليم بنقرة واحدة',
    socialOneClickSubtitle:
      'انشر أي مقال منشور أو جديد مباشرة إلى منصات التواصل المختارة.',
    socialCustomNoteLabel: 'مقدمة أو وسوم اختيارية للمنشور',
    socialCustomNotePlaceholder: 'دليل دراسي جديد متاح الآن على Gerd Hub! #تعليم #تقنية',
    socialTargetPlatformsLabel: 'منصات النشر المستهدفة',
    socialShareNowBtn: 'مشاركة بنقرة واحدة',
    socialNoConnectedWarning:
      'اربط حساباً اجتماعياً واحداً على الأقل أعلاه للنشر المباشر، أو استخدم أزرار المشاركة السريعة.',
    socialWebIntentFallback: 'فتح المحرر',
    socialAutoShareOnPublish: 'مشاركة فورية على الحسابات المتصلة فور النشر',
    socialRecentSharesTitle: 'سجل النشر الاجتماعي الأخير',
    socialNoSharesYet: 'لم تتم مشاركة أي مقالات عبر الواجهة البرمجية بعد.',
    socialLatestBadge: 'الأحدث',
    socialShareSuccessToast: 'تمت مشاركة المقال على الحسابات المتصلة',
    socialSharePartialToast: 'تمت المشاركة مع بعض الأخطاء — راجع السجل أدناه',
    socialDisconnectedToast: 'تم فصل حساب التواصل الاجتماعي',
    socialConnectedToast: 'تم ربط حساب التواصل الاجتماعي عبر OAuth',
    socialPopupBlockedToast: 'اسمح بالنوافذ المنبثقة لفتح نافذة تسجيل دخول OAuth',
    pdfSearchBtn: 'البحث داخل PDF',
    pdfSearchPlaceholder: 'ابحث عن كلمة أو عبارة في PDF...',
    pdfSearchPrev: 'النتيجة السابقة',
    pdfSearchNext: 'النتيجة التالية',
    pdfSearchClear: 'مسح البحث',
    pdfSearchIndexing: 'جارٍ فهرسة الصفحات...',
    pdfSearchNoMatches: 'لا توجد نتائج',
    pdfSearchMatchesList: 'جميع النتائج',
    heroCarouselLabel: 'أبرز المختارات',
    heroFeaturedStoryBadge: 'مقال مميز',
    heroFeaturedStoryCta: 'قراءة المقال',
    heroFeaturedAppBadge: 'تطبيق مميز',
    heroFeaturedAppCta: 'عرض التطبيق',
    heroFeaturedBookBadge: 'دليل رقمي',
    heroFeaturedBookCta: 'فتح القارئ',
    heroPrevSlide: 'الشريحة السابقة',
    heroNextSlide: 'الشريحة التالية',
    legalSectionTitle: 'القانونية والدعم ومعلومات عنا',
    privacyPolicyNav: 'سياسة الخصوصية',
    privacyPolicyDesc: 'ملفات تعريف الارتباط، ومعرّفات الإعلان، والتخزين السحابي، وحقوق بياناتك',
    termsOfServiceNav: 'شروط الخدمة',
    termsOfServiceDesc: 'الاستخدام المقبول، وسياسة حقوق النشر وDMCA، وشروط المنصة',
    aboutContactNav: 'من نحن واتصل بنا',
    aboutContactDesc: 'رسالتنا، وما نقدمه في المنصة، ونموذج التواصل المباشر',
    backToHome: 'العودة إلى Gerd Hub',
    footerTagline: 'مقالات تعليمية متاحة، وملفات PDF رقمية، وتطبيقات منتقاة، ومصادر تعلم متعددة الوسائط.',
    contactFormTitle: 'أرسل لنا رسالة',
    contactFormSubtitle:
      'للاستفسارات أو الملاحظات أو إشعارات حقوق النشر — تواصل معنا أدناه أو عبر البريد promptdotai@gmail.com.',
    contactNameLabel: 'الاسم',
    contactNamePlaceholder: 'اسمك الكامل',
    contactEmailLabel: 'البريد الإلكتروني',
    contactEmailPlaceholder: 'you@example.com',
    contactSubjectLabel: 'الموضوع',
    contactSubjectPlaceholder: 'استفسار، ملاحظة، أو طلب حقوق نشر',
    contactMessageLabel: 'الرسالة',
    contactMessagePlaceholder: 'اكتب رسالتك هنا...',
    contactSubmitBtn: 'إرسال الرسالة',
    contactSendingBtn: 'جارٍ الإرسال...',
    contactSuccessToast: 'تم إرسال رسالتك إلى فريق Gerd Hub',
    contactSentTitle: 'تم استلام رسالتك',
    contactSentBody: 'شكراً لتواصلك مع Gerd Hub. سيرد عليك فريقنا عبر البريد الإلكتروني في أقرب وقت ممكن.',
    contactSendAnother: 'إرسال رسالة أخرى',
    contactOpenEmailApp: 'فتح تطبيق البريد',
    rateThisTitle: 'قيّم هذا المحتوى',
    ratingSummaryLabel: 'تقييمات',
    ratingThanksToast: 'شكراً على تقييمك',
    relatedResourcesTitle: 'محتوى ذو صلة',
    relatedResourcesSubtitle: 'المزيد من الأدلة والتطبيقات وملفات PDF المجانية في نفس الموضوع',
    tagsLabel: 'المواضيع والوسوم',
    tagFilterTitle: 'الموضوع:',
    clearTagFilter: 'إزالة التصفية',
    shareOnLabel: 'مشاركة هذه الصفحة',
    smartBannerHeadline: 'احصل على تطبيق Gerd Hub للأندرويد لوصول أسرع وقراءة دون إنترنت',
    smartBannerSubtext: 'ملف APK مجاني وتثبيت فوري على الشاشة الرئيسية لقراءة الكتب والأدلة دون إنترنت.',
    smartBannerCta: 'احصل على التطبيق',
    dismissBannerLabel: 'إغلاق الشريط',
    pdfDetailsBtn: 'التفاصيل والمشابهات',
    typeArticleBadge: 'مقال',
    typeAppBadge: 'تطبيق أندرويد',
    typeBookBadge: 'كتاب PDF',
    badgeVerified: 'موثوق ✓',
    badgeTrending: 'رائج 🔥',
    badgeNew: 'جديد',
    viewsLabel: 'مشاهدات',
    readsLabel: 'قراءات',
    continueReadingTitle: 'متابعة القراءة والنشاط',
    continueReadingSubtitle: 'استأنف القراءة من حيث توقفت في الكتب والمقالات',
    resumeBtn: 'استئناف',
    pageProgressLabel: 'صفحة',
    percentReadLabel: 'مقروء',
    readNowBtn: 'اقرأ الآن',
    aboutThisBook: 'حول هذا الكتاب',
    preparingResourceTitle: 'جارٍ تجهيز المورد الآمن...',
    preparingResourceSubtitle: 'التحقق من سلامة الملف وتحسين سرعة التحميل',
    downloadStartingNow: 'جارٍ بدء تنزيل ملف APK الموثوق...',
    openingReaderNow: 'جارٍ تشغيل عارض PDF المحمي...',
    secondsLeftSuffix: 'ث متبقية',
    downloadReadyTitle: 'بدأ التنزيل',
    downloadAgainBtn: 'تنزيل مرة أخرى',
    cancelPrepBtn: 'إلغاء',
    backToTopLabel: 'العودة إلى الأعلى',
    pdfTocBtn: 'الفهرس',
    pdfTocTitle: 'فهرس المحتويات والانتقال السريع',
    pdfJumpPlaceholder: 'رقم الصفحة',
    pdfJumpGoBtn: 'انتقال',
    pdfNoOutlineHint: 'تم إنشاء روابط تنقل سريعة لأقسام هذا المستند',
    pdfReadPercentLabel: 'مقروء',
    faqTitle: 'الأسئلة الشائعة',
    faqSubtitle: 'إجابات سريعة حول التوافق، والتحقق من الأمان، والوصول دون إنترنت',
    leaderboardTitle: 'قائمة المساهمين والحملات الأعلى أداءً',
    leaderboardSubtitle: 'الترتيب حسب التحويلات، ونسبة النقر، وأفضل صفحات الوصول',
    colRank: 'المركز',
    colCampaign: 'المساهم / الرمز',
    colConversions: 'التحويلات',
    colConvRate: 'نسبة التحويل',
    colTopTarget: 'الوجهة الأبرز',
    copyPromoBtn: 'نسخ المنشور الترويجي',
    promoCopiedToast: 'تم نسخ منشور تيليجرام/واتساب الترويجي مع رابط الإحالة الخاص بك!',
    referralWelcomeToast: 'مرحباً بك عبر رابط شريك موثوق — استمتع بموارد مجانية تعمل دون إنترنت!',
    installDrawerBadge: 'PWA · تطبيق ويب',
    installDrawerTitle: 'تثبيت تطبيق Gerd Hub',
    installDrawerSubtitle: 'شغّل المنصة من شاشتك الرئيسية كتطبيق أصلي مع تخزين فوري لشبكات الجيل الثالث',
    installNowBtn: 'تثبيت Gerd Hub الآن',
    installFeatureOffline: 'كتب وأدلة دون إنترنت',
    installFeatureFast: 'تحميل سريع على 3G',
    installFeatureZeroStore: 'دون انتظار المتجر',
    installTabAndroid: 'أندرويد (Chrome)',
    installTabIos: 'آيفون / آيباد (Safari)',
    androidStep1Title: 'اضغط على قائمة كروم (⋮)',
    androidStep1Desc: 'ابحث عن أيقونة النقاط الثلاث في الزاوية العلوية من متصفح كروم بجانب شريط العنوان واضغط عليها.',
    androidStep2Title: 'اختر "تثبيت التطبيق" أو "إضافة إلى الشاشة الرئيسية"',
    androidStep2Desc: 'مرّر في قائمة كروم واضغط على تثبيت التطبيق (أو إضافة إلى الشاشة الرئيسية) مع أيقونة Gerd Hub.',
    androidStep3Title: 'اضغط "تثبيت" ثم افتح التطبيق',
    androidStep3Desc: 'أكّد التثبيت في النافذة المنبثقة. سيُضاف Gerd Hub إلى قائمة تطبيقاتك للفتح الفوري دون إنترنت.',
    iosStep1Title: 'اضغط على زر المشاركة في Safari',
    iosStep1Desc: 'اضغط على أيقونة المربع والسهم أسفل شاشة متصفح Safari.',
    iosStep2Title: 'مرّر واختر "إضافة إلى الشاشة الرئيسية"',
    iosStep2Desc: 'مرّر للأسفل في خيارات المشاركة واختر إضافة إلى الشاشة الرئيسية.',
    iosStep3Title: 'اضغط "إضافة" للتأكيد',
    iosStep3Desc: 'اضغط على زر إضافة في الزاوية العلوية لوضع أيقونة Gerd Hub على شاشتك الرئيسية.',
    installChromeMenuLabel: 'قائمة Chrome',
    installChromeOptionLabel: 'تثبيت التطبيق',
    installModalFooterNote: 'يعمل دون إنترنت عبر Service Worker والتخزين الذكي المحلي.',
    headerInstallBtn: 'تثبيت',
    consultingTitle: 'استشارات الخبراء المميزة',
    consultingShortTitle: 'استشارات',
    consultingHeaderBtn: 'الاستشارات',
    consultingSpotlightDesc:
      'احصل على مراجعات هندسية فردية، وخطط نشر والربح من Google Play والويب، وتوجيه تقني مخصص.',
    consultingStartingFrom: 'ابتداءً من',
    consultingExploreCta: 'عرض الباقات',
    consultingBookSessionBtn: 'احجز جلسة',
    consultingTrustGuidance: 'إرشاد خبير مباشر 1-على-1',
    consultingTrustVerified: 'مستشار معتمد',
    consultingTrustResponse: 'استجابة سريعة',
    consultingStatusOpen: 'الحجوزات متاحة',
    consultingStatusClosed: 'الحجوزات متوقفة مؤقتاً',
    consultingClosedNotice:
      'الاستشارات متوقفة مؤقتاً. يمكنك استعراض الباقات أدناه والعودة لاحقاً.',
    consultingPopularLabel: 'الأكثر طلباً',
    consultingPackagesHeading: 'اختر باقة الاستشارة المناسبة لك',
    consultingPackagesSubheading:
      'أسعار شفافة بالبير الإثيوبي والدولار الأمريكي مع دعم Telebirr و CBE Birr والتحويل البنكي والدفع الدولي.',
    consultingBookingTitle: 'احجز جلستك الاستشارية',
    consultingBookingSubtitle:
      'أكمل بياناتك، وحوّل عبر وسيلة الدفع المفضلة لديك، ثم أرفق مرجع المعاملة أو صورة الإيصال.',
    consultingChangePkgBtn: 'تغيير الباقة',
    consultingFullNameLabel: 'الاسم الكامل',
    consultingPhoneLabel: 'رقم الهاتف (+251)',
    consultingPhoneHint: 'يدعم أرقام إثيوبيا +251 / 09X أو الأرقام الدولية',
    consultingEmailLabel: 'البريد الإلكتروني',
    consultingHandleLabel: 'معرّف تيليجرام أو واتساب المفضل',
    consultingDateTimeLabel: 'التاريخ والوقت المفضل',
    consultingTopicLabel: 'الموضوع / السؤال',
    consultingTopicPlaceholder:
      'صف مشروعك أو أهدافك أو أسئلتك المحددة لنستعد بشكل أمثل قبل الجلسة...',
    consultingPaymentMethodLabel: 'طريقة الدفع',
    consultingMethodTelebirr: 'تيليبر (Telebirr)',
    consultingMethodCbeBirr: 'CBE Birr',
    consultingMethodBank: 'تحويل بنكي',
    consultingMethodInternational: 'دفع دولي',
    consultingAccountInstructionsTitle: 'تفاصيل حساب الدفع للمشرف',
    consultingCopyAccountBtn: 'نسخ',
    consultingAccountCopiedToast: 'تم نسخ بيانات حساب الدفع إلى الحافظة',
    consultingTxRefLabel: 'رقم مرجع المعاملة',
    consultingTxRefPlaceholder: 'مثال: TB-9842107 أو FT26328...',
    consultingReceiptUploadLabel: 'رفع صورة إيصال الدفع',
    consultingReceiptUploadHint: 'PNG أو JPG أو WebP أو PDF (بحد أقصى 5 ميجابايت)',
    consultingUploadingReceipt: 'جارٍ رفع الإيصال...',
    consultingReceiptUploadedToast: 'تم رفع إيصال الدفع',
    consultingRemoveReceiptBtn: 'إزالة',
    consultingProofRequiredHint:
      'يرجى إدخال رقم مرجع المعاملة أو رفع صورة إيصال الدفع لتأكيد الحجز.',
    consultingSubmitBookingBtn: 'إرسال الحجز وإثبات الدفع',
    consultingSubmittingBooking: 'جارٍ إرسال الحجز...',
    consultingConfirmHeading: 'تم إرسال الحجز بنجاح!',
    consultingConfirmSubheading:
      'تم تسجيل طلب الاستشارة وإثبات الدفع. اضغط أدناه لإشعار المستشار مباشرة للتأكيد الفوري.',
    consultingBookingRefLabel: 'رقم الحجز',
    consultingStatusPendingLabel: 'بانتظار التحقق',
    consultingConfirmViaBtn: 'تأكيد عبر تيليجرام / واتساب',
    consultingOpenTelegramBtn: 'تيليجرام',
    consultingOpenWhatsAppBtn: 'واتساب',
    consultingBackToPackagesBtn: 'عرض الباقات',
    consultingDoneBtn: 'العودة إلى Gerd Hub',
    adminTabConsulting: 'الاستشارات',
    adminConsultingBookingsTab: 'حجوزات العملاء',
    adminConsultingPackagesTab: 'الباقات',
    adminConsultingSettingsTab: 'إعدادات الدفع والتوافر',
    adminConsultingBookingsEmpty: 'لا توجد حجوزات مطابقة لهذا الفلتر بعد.',
    adminConsultingStatusPending: 'قيد الانتظار',
    adminConsultingStatusConfirmed: 'مؤكد',
    adminConsultingStatusCompleted: 'مكتمل',
    adminConsultingStatusCancelled: 'ملغي',
    adminConsultingInspectReceipt: 'فحص الإيصال',
    adminConsultingStatusUpdated: 'تم تحديث حالة الحجز',
    adminConsultingSettingsSaved: 'تم حفظ إعدادات الدفع والتوافر للاستشارات',
    adminConsultingPackageSaved: 'تم حفظ باقة الاستشارة',
    adminConsultingPackageDeleted: 'تم حذف باقة الاستشارة',
    consultingTestimonialsTitle: 'آراء العملاء وتجاربهم',
    consultingTestimonialsSubtitle:
      'تجارب موثوقة من مطورين ومؤسسين وصناع محتوى تعاونوا مع Gerd Hub.',
    verifiedClientBadge: 'عميل موثق',
    prevTestimonialBtn: 'التقييم السابق',
    nextTestimonialBtn: 'التقييم التالي',
    headerSupportBtn: 'ادعم Gerd Hub',
    supportSpotlightTitle: 'ادعم رسالتنا التعليمية المجانية',
    supportSpotlightSubtitle:
      'يوفر Gerd Hub تطبيقات مجانية 100% وكتباً منتقاة وأدلة تعليمية دون أي قيود دفع. مساهمتك تساعدنا في تغطية تكاليف الخوادم والمحتوى.',
    supportDonateNowBtn: 'تبرع الآن',
    supportMonthlyGoalLabel: 'الهدف الشهري للخوادم والتطبيقات المجانية',
    supportFundedLabel: 'تم تمويله',
    supportGoalRemainingLabel: 'المتبقي للوصول إلى الهدف',
    supportModalTitle: 'ادعم Gerd Hub',
    supportModalSubtitle:
      'اختر بوابة الدفع المحلية أو الدولية أو العملات الرقمية المفضلة لديك لإبقاء مصادرنا التعليمية مجانية للجميع.',
    supportTabTelebirr: 'تيليبر (Telebirr)',
    supportTabCbe: 'البنك التجاري الإثيوبي (CBE)',
    supportTabPaypal: 'بايبال (PayPal)',
    supportSelectAmountLabel: 'اختر أو أدخل مبلغ الدعم',
    supportCustomAmountPlaceholder: 'مبلغ مخصص (مثال: 250)',
    supportAccountHolderLabel: 'اسم صاحب الحساب',
    supportTelebirrNumberLabel: 'رقم هاتف تيليبر (Telebirr)',
    supportCopyTelebirrBtn: 'نسخ الرقم',
    supportTelebirrCopiedToast: 'تم نسخ رقم Telebirr إلى الحافظة',
    supportDialTelebirrUssd: 'اتصل بـ *127# للدفع',
    supportCbeAccountLabel: 'رقم حساب CBE (13 رقماً)',
    supportCopyCbeBtn: 'نسخ الحساب',
    supportCbeCopiedToast: 'تم نسخ رقم حساب CBE إلى الحافظة',
    supportDialCbeUssd: 'اتصل بـ *889# للدفع',
    supportPaypalDonateBtn: 'التبرع عبر PayPal',
    supportCopyPaypalBtn: 'نسخ رابط PayPal',
    supportPaypalCopiedToast: 'تم نسخ رابط PayPal إلى الحافظة',
    supportQrCodeLabel: 'امسح الرمز للدفع عبر تطبيق Telebirr',
    supportScanQrHint: 'افتح تطبيق Telebirr، واضغط على "Scan QR"، ثم امسح الرمز أدناه',
    supportWallTitle: 'لوحة شرف الداعمين',
    supportWallSubtitle:
      'خالص الشكر لكل من يساهم في تمكين التعليم المجاني والتقنية في مجتمعنا.',
    supportWallEmpty: 'كن أول داعم يظهر اسمه في لوحة شرف المجتمع!',
    supportLeavePledgeBtn: 'سجّل مساهمتك واترك كلمة تشجيع',
    supportPledgeNameLabel: 'اسمك أو اسم مستعار',
    supportPledgeAnonymousCheckbox: 'إبقاء مساهمتي مجهولة الهوية',
    supportPledgeAmountLabel: 'المبلغ المساهم به',
    supportPledgeCurrencyLabel: 'العملة',
    supportPledgeMethodLabel: 'بوابة الدفع',
    supportPledgeTxRefLabel: 'مرجع المعاملة / رقم الإيصال (اختياري)',
    supportPledgeNoteLabel: 'رسالة تشجيع أو شكر عامة',
    supportPledgeNotePlaceholder: 'مثال: استمروا في عملكم الرائع بتوفير الكتب والبرامج مجاناً!',
    supportPledgeReceiptLabel: 'إرفاق صورة الإيصال (اختياري)',
    supportSubmitPledgeBtn: 'إرسال إلى لوحة الشرف',
    supportSubmittingPledge: 'جارٍ إرسال المساهمة...',
    supportPledgeSuccessToast: 'شكراً لك! تم تسجيل مساهمتك بنجاح في لوحة الشرف',
    adminTabSupport: 'التبرعات والدعم',
    adminSupportSettingsTitle: 'إعدادات بوابات الدفع والهدف الشهري',
    adminSupportSettingsDesc:
      'اضبط Telebirr، وحساب CBE، وPayPal، وBinance، وBybit، والبوابات المخصصة، والهدف الشهري.',
    adminSupportTelebirrPhone: 'رقم هاتف Telebirr',
    adminSupportTelebirrName: 'اسم حساب Telebirr',
    adminSupportQrImage: 'صورة رمز QR لـ Telebirr',
    adminSupportCbeAccount: 'رقم حساب CBE',
    adminSupportCbeName: 'اسم حساب CBE',
    adminSupportPaypalUrl: 'رابط PayPal.me',
    adminSupportGoalPercent: 'نسبة إنجاز الهدف الشهري (%)',
    adminSupportGoalTargetEtb: 'المبلغ المستهدف (ETB)',
    adminSupportGoalRaisedEtb: 'المبلغ المجموع (ETB)',
    adminSupportSaveSettingsBtn: 'حفظ إعدادات الدعم',
    adminSupportSettingsSaved: 'تم تحديث إعدادات الدعم والتبرعات بنجاح',
    adminSupportPledgesTitle: 'تعهدات لوحة الداعمين',
    adminSupportPledgesDesc: 'مراجعة وإدارة مساهمات المجتمع المعروضة في لوحة الشرف العامة.',
    adminSupportStatusApproved: 'مقبول',
    adminSupportStatusPending: 'قيد المراجعة',
    adminSupportStatusRejected: 'مرفوض',
    adminSupportApproveBtn: 'قبول',
    adminSupportRejectBtn: 'رفض',
    adminSupportDeleteBtn: 'حذف',
    adminSupportNoPledges: 'لم يتم إرسال أي مساهمات دعم بعد.',
    adminSupportPledgeUpdated: 'تم تحديث حالة مساهمة الداعم',
    adminSupportPledgeDeleted: 'تم حذف مساهمة الداعم',
    supportTabBinance: 'باينانس (Binance)',
    supportTabBybit: 'بايبيت (Bybit)',
    supportTabOther: 'طرق أخرى',
    supportCopyPaypalEmailBtn: 'نسخ بريد PayPal',
    supportPaypalEmailCopiedToast: 'تم نسخ بريد PayPal الإلكتروني إلى الحافظة',
    cryptoNetworkWarning: 'أرسل عملة USDT فقط عبر الشبكة المحددة لتجنب فقدان الأموال نهائياً.',
    cryptoSelectedNetworkLabel: 'الشبكة المدعومة',
    binancePayIdLabel: 'معرّف Binance Pay ID',
    bybitUidLabel: 'معرّف Bybit UID',
    usdtDepositAddressLabel: 'عنوان محفظة إيداع USDT',
    copyPayIdBtn: 'نسخ Pay ID',
    copyUidBtn: 'نسخ UID',
    copyAddressBtn: 'نسخ العنوان',
    copiedPayIdToast: 'تم نسخ Pay ID إلى الحافظة',
    copiedUidToast: 'تم نسخ UID إلى الحافظة',
    copiedAddressToast: 'تم نسخ عنوان محفظة USDT إلى الحافظة',
    scanCryptoQrLabel: 'امسح رمز QR لإيداع العملات الرقمية',
    otherMethodsEmptyHint: 'لا توجد وسائل دفع إضافية مفعّلة حالياً.',
    openPaymentLinkBtn: 'فتح رابط الدفع',
    copyDetailsBtn: 'نسخ التفاصيل',
    copiedDetailsToast: 'تم نسخ تفاصيل الدفع إلى الحافظة',
    consultingMethodPaypal: 'بايبال (PayPal)',
    consultingMethodBinance: 'باينانس (Binance)',
    consultingMethodBybit: 'بايبيت (Bybit)',
    consultingMethodCustom: 'طرق أخرى',
    customPaymentMethodsTitle: 'طرق دفع مخصصة إضافية',
    customPaymentMethodsDesc:
      'أضف بنوكاً محلية أو محافظ أو روابط دفع إضافية (مثل بنك أبيسينيا، AwashBirr، Chapa، Wise).',
    addCustomMethodBtn: 'إضافة وسيلة دفع مخصصة',
    customMethodNameLabel: 'اسم وسيلة الدفع',
    customMethodAccountLabel: 'رقم الحساب / العنوان / رابط الدفع',
    customMethodInstructionsLabel: 'تعليمات (اختياري)',
    customMethodActiveLabel: 'نشط',
    customMethodActiveBadge: 'نشط (ظاهر للداعمين)',
    customMethodInactiveBadge: 'مخفي (غير نشط)',
    quickAddPresetLabel: 'إضافة سريعة جاهزة:',
    duplicateBtn: 'نسخ',
    moveUpBtn: 'تحريك للأعلى',
    moveDownBtn: 'تحريك للأسفل',
    previewDonorView: 'معاينة نافذة الداعمين',
    noCustomMethodsHint: 'لم تتم إضافة طرق دفع مخصصة بعد. استخدم الزر أعلاه لإنشاء واحدة.',
    adminQrUrlPlaceholder: 'https://... أو ارفع صورة QR',
    cryptoTickerTitle: 'مؤشر أسعار العملات الرقمية المباشر',
    cryptoTickerSubtitle: 'سعر صرف USDT المباشر ومقارنة القيمة بعدة عملات',
    cryptoLiveBadge: 'سوق مباشر',
    cryptoDataSource: 'بيانات CoinGecko و Binance العامة',
    cryptoUsdtPeg: 'سعر ربط USDT المستقر',
    cryptoRefreshTooltip: 'تحديث الأسعار المباشرة',
    cryptoConverterTitle: 'حاسبة القيمة المباشرة',
    cryptoConverterDesc: 'قارن قيمة USDT بالبير الإثيوبي (ETB) والدولار الأمريكي قبل إرسال الدعم.',
    cryptoEnterAmountLabel: 'مبلغ المساهمة بعملة USDT',
    cryptoEquivalentValue: 'القيمة التقديرية المباشرة',
    cryptoApplyToPledgeBtn: 'استخدام هذا المبلغ في نموذج المساهمة',
    cryptoQuickPresets: 'مبالغ USDT سريعة:',
    cryptoUpdatedJustNow: 'تم التحديث للتو',
    dataSaverTitle: 'وضع توفير البيانات',
    dataSaverDesc: 'يمنع التحميل التلقائي للصور والفيديوهات الكبيرة لتوفير بيانات الجوال. اضغط على أي وسائط لتحميلها يدوياً.',
    dataSaverActive: 'مفعّل (يوفر ~85% من بيانات الجوال)',
    dataSaverDisabled: 'معطّل (يتم تحميل الوسائط عالية الدقة تلقائياً)',
    offlineLibraryTitle: 'المكتبة المحفوظة دون اتصال',
    offlineLibrarySubtitle: 'موارد تعليمية محفوظة متاحة 100% بدون إنترنت',
    offlineSaveBtn: 'حفظ دون اتصال',
    offlineSavedBadge: 'محفوظ دون اتصال ✓',
    requestResourceTitle: 'اطلب تطبيقاً أو كتاباً',
    requestResourceBtn: 'اطلب مورداً',
    telegramBroadcastBtn: 'بث تيليجرام',
    downloadApkDirectBtn: 'تنزيل Android APK مباشرة',
  },
  om: {
    offlineBanner: 'Haala Interneetii Malee — Qabiyyee Gerd Hub meeshaa kee irratti kuufame ilaalaa jirta',
    connectionRestored: 'Walitti dhufeenyi interneetii deebi’eera',
    searchPlaceholder: 'Blogii barnootaa, appiiwwan, kitaabota, miidiyaa barbaadi...',
    searchAriaLabel: 'Blogii Barnootaa, Appiiwwan, Kitaabotaa fi Miidiyaa keessa barbaadi',
    navHome: 'Mana',
    navBlog: 'Blogii Barnootaa',
    navApps: 'Appiiwwan',
    navBooks: 'Kitaabota',
    navSettings: 'Qindaa’ina',
    pullToRefresh: 'Haaromsudhaaf gadi harkisi',
    releaseToRefresh: 'Haaromsudhaaf gadi dhiisi',
    syncingContent: 'Qabiyyee haaraa fidaa jira...',
    contentSynced: 'Qabiyyeen haaromfameera',
    resultsFor: 'Bu’aa barbaachaa',
    matches: 'walsimannaa',
    noResultsTitle: 'Bu’aan barbaachaa hin argamne',
    noResultsDesc: 'Jecha biraa fayyadamuun Blogii Barnootaa, Appiiwwan, Kitaabota ykn Miidiyaa keessa barbaadi.',
    seeAll: 'Hunda Ilaali',
    latestBlogTitle: 'Blogii Barnootaa Haaraa',
    latestBlogSubtitle: 'Barruulee barnootaa, qajeelfamoota qo’annoo fi barnoota miidiyaa',
    featuredAppsTitle: 'Appiiwwan Filatamoo',
    featuredAppsSubtitle: 'Meeshaalee moobaayilaa fi tajaajiloota bilisaa',
    digitalBooksTitle: 'Kitaabota Dijitaalaa',
    digitalBooksSubtitle: 'Kitaabota PDF fi qajeelfamoota teeknikaa appii keessatti dubbifaman',
    mediaGalleryTitle: 'Kuusaa Miidiyaa',
    mediaGallerySubtitle: 'Suuraalee istuudiyoo fi viidiyoowwan agarsiisaa barnootaa',
    blogPageTitle: 'Blogii Barnootaa',
    blogPageSubtitle: 'Barruulee suuraalee fi viidiyoowwan wal-jijjiiraman qaban',
    appsPageTitle: 'Appiiwwan fi Meeshaalee Moobaayilaa',
    appsPageSubtitle: 'Paakeejiiwwan moobaayilaa mirkaneeffamanii fi meeshaalee fayyadamoo',
    booksPageTitle: 'Kitaabota Dijitaalaa fi Kuusaa PDF',
    booksPageSubtitle: 'Kitaabota PDF fuulaa fi guddina to’achuun dubbifaman',
    postsUnit: 'barruulee',
    appsUnit: 'appiiwwan',
    booksUnit: 'kitaabota',
    downloadsLabel: 'buufannaa',
    pagesLabel: 'fuulota',
    readPdf: 'PDF Dubbisi',
    photoLabel: 'Suuraa',
    videoLabel: 'Viidiyoo',
    back: 'Deebi’i',
    share: 'Qoodi',
    shareQrCode: 'Koodii QR',
    articleCopiedToast: 'Liinkiin barruu gara gabatee qabannaatti waraabameera',
    appCopiedToast: 'Liinkiin appii gara gabatee qabannaatti waraabameera',
    shareReadyPrefix: 'Qooduuf qophaa’eera:',
    downloadingPrefix: 'Buufachaa jira',
    download: 'Buufadhu',
    screenshots: 'Suuraalee Istaatiksii',
    aboutThisApp: 'Waa’ee appii kanaa',
    readOnlyCanvas: 'Dubbisa Qofa',
    previousPage: 'Fuula Duraa',
    nextPage: 'Fuula Itti Aanu',
    pageLabel: 'Fuula',
    renderingPdf: 'Dookimeentii PDF qopheessaa jira...',
    unableToLoadPdf: 'PDF banuun hin danda’amne',
    settingsTitle: 'Qindaa’ina',
    settingsSubtitle: 'Filannoo mul’annaa, afaan, kuusaa interneetii malee fi fe’insa appii',
    generalSection: 'Waliigalaa',
    appearanceTheme: 'Bifa Mul’annaa',
    darkModeActive: 'Haalli Dukkanaa banaadha',
    lightModeActive: 'Haalli Ifaa banaadha',
    switchToLight: 'Gara Ifaatti Jijjiiri',
    switchToDark: 'Gara Dukkanaatti Jijjiiri',
    fontSizePref: 'Guddina Qubeen',
    fontSizeDesc: 'Guddina barreeffama barruulee fi tarreewwanii sirreessa',
    fontSmall: 'Xiqqaa',
    fontMedium: 'Giddugaleessa',
    fontLarge: 'Guddaa',
    appLanguage: 'Afaan Appii',
    appLanguageDesc: 'Ingliffa, Amaariffa, Arabiffa, Afaan Oromoo fi Tigriffa gidduutti jijjiiri',
    storageCacheSection: 'Kuusaa fi Kaashii',
    localCacheTitle: 'Kuusaa Meeshaa fi Daataa Interneetii Malee',
    currentUsage: 'Itti fayyadama kuusaa ammaa',
    clearAppCache: 'Kaashii Appii Qulqulleessi',
    cacheClearedToast: 'Kaashiin appii fi ilaalchi kuufame qulqullaa’aniiru',
    privacySection: 'Iccitii fi Nageenya',
    privacyTitle: 'Imaammata Iccitii fi Itti Fayyadama Daataa',
    privacyDesc: 'Akkaataa kuusaan interneetii malee fi xiinxalli itti hojjetamu dubbisi',
    viewPolicy: 'Imaammata Ilaali',
    privacyModalTitle: 'Imaammata Iccitii fi Itti Fayyadama Daataa',
    privacyItem1Title: 'Filannoo Meeshaa Keessaa:',
    privacyItem1Body:
      'Bifni mul’annaa, afaan, guddinni qubee fi kuusaan interneetii malee meeshaa kee qofa irratti browser LocalStorage fi Service Worker keessatti kuufamu.',
    privacyItem2Title: 'Hordoffiin Dhuunfaa Hin Jiru:',
    privacyItem2Body:
      'Gerd Hub eenyummaa dhuunfaa hin sassaabu, seenaa barbaachaas hin gurguru. Lakkoofsi daawwannaa fi buufannaa waliigalaa qofa kuufama.',
    privacyItem3Title: 'Dubbisa Dookimeentii:',
    privacyItem3Body:
      'Kitaabonni PDF browser keessatti bakka qophaa’e keessatti qofa mul’atu malee kopyiin hin eegamne hin kuufamu.',
    close: 'Cufi',
    aboutSection: 'Waa’ee Gerd Hub',
    aboutDevInfo: 'Kan qophaa’e Gerd Labs · Waltajjii Qabiyyee Moobaayilaa',
    installApp: 'Appii Fe’adhu',
    installedStandalone: 'Fe’ameera (Appii Dhaabbataa)',
    installModalTitle: 'Appii Gerd Hub Fe’adhu',
    installGuideIos:
      'Safari keessatti mallattoo Share tuqii gara gadii bu’uun "Add to Home Screen" filachuun Gerd Hub akka appiitti bani.',
    installGuideOther:
      'Meenuu browser keessaa "Install App" ykn "Add to Home Screen" filachuun interneetii malee fayyadami.',
    gotIt: 'Naaf Galeera',
    adminStudioTitle: 'Istuudiyoo Qabiyyee Gerd Hub',
    adminSignOut: 'Ba’i',
    adminSignInHeading: 'Istuudiyoo Bulchaa Gerd Hub',
    adminLoginEmail: 'Teessoo Iimeelii',
    adminLoginPassword: 'Jecha Iccitii',
    adminSignInBtn: 'Gara Istuudiyootti Seeni',
    adminVerifying: 'Mirkaneessaa jira...',
    adminDemoHint:
      'Haala Yaalii: Iimeelii fi jecha iccitii guutameen seenuun barruulee fi liinkiiwwan to’adhu.',
    adminUnlockedToast: 'Istuudiyoon Bulchaa banameera',
    adminSignedOutToast: 'Istuudiyoo Bulchaa keessaa baateerta',
    adminTabBlog: 'Blogii Barnootaa',
    adminTabEditBlog: 'Blogii Gulaali',
    adminTabApps: 'Appiiwwan',
    adminTabEditApp: 'Appii Gulaali',
    adminTabBooks: 'Kitaabota',
    adminTabEditBook: 'Kitaaba Gulaali',
    adminTabMedia: 'Miidiyaa',
    adminTabEditMedia: 'Miidiyaa Gulaali',
    adminTabManage: 'Hunda To’adhu',
    adminTabReferrals: 'Ergannoo fi Xiinxala',
    manageAllTitle: 'Barruulee Hunda To’adhu',
    filterPostsPlaceholder: 'Barruulee calali...',
    editBtn: 'Gulaali',
    deleteBtn: 'Haqi',
    confirmBtn: 'Mirkaneessi',
    cancelBtn: 'Haqi',
    savingLabel: 'Olkaa’aa jira...',
    publishBlogHeading: 'Barruu Blogii Barnootaa Maxxansi',
    editBlogHeading: 'Barruu Blogii Barnootaa Gulaali',
    publishBlogBtn: 'Barruu Maxxansi',
    saveChangesBtn: 'Jijjiirama Olkaa’i',
    cancelEditBtn: 'Gulaallii Dhiisi',
    addSlideBtn: 'Islaayidii Dabali',
    referralHeader: 'Liinkiiwwan Ergannoo Bulchaa fi Xiinxala Tiraafikii',
    referralSubheader:
      'Liinkii ergannoo kee qoodiitii cuqaasuu daawwattootaa yeroodhaan hordofi.',
    yourReferralLink: 'Liinkii Ergannoo Kee Qoodamu',
    referralCodeLabel: 'Koodii Ergannoo',
    shareTelegram: 'Telegram',
    shareWhatsApp: 'WhatsApp',
    copyLink: 'Liinkii Koppii Godhi',
    linkCopied: 'Liinkiin ergannoo koppii ta’eera',
    totalClicks: 'Cuqaasuu Waliigalaa',
    yourClicks: 'Cuqaasuu Liinkii Keetii',
    uniqueCodes: 'Koodiiwwan Hojii Irra Jiran',
    refreshAnalytics: 'Xiinxala Haaromsi',
    codeBreakdown: 'Cuqaasuu Koodii Ergannootiin',
    recentVisits: 'Daawwannaa Dhihoo',
    noVisitsYet: 'Hanga ammaatti daawwannaan hin galmoofne. Jalqabuuf liinkii kee qoodi.',
    colCode: 'Koodii',
    colLanding: 'Fuula Seensaa',
    colSource: 'Meeshaa / Bakka',
    colTime: 'Yeroo Daawwannaa',
    mediaSaverTitle: 'Furtuu fi Kuusaa Liinkii Miidiyaa Uummataa',
    mediaSaverSubtitle:
      'Liinkii viidiyoo kallattii ykn miidiyaa hawaasaa maxxansuun ilaaliitii olkaa’i',
    mediaSaverPlaceholder: 'https://example.com/video.mp4 ykn liinkii YouTube / miidiyaa',
    resolveBtn: 'Furi',
    resolvingBtn: 'Furaa jira...',
    saveMediaBtn: 'Miidiyaa Olkaa’i',
    savingMediaBtn: 'Olkaa’aa jira...',
    openSourceBtn: 'Madda Bani',
    trySampleBtn: 'Viidiyoo Fakkeenyaa Yaali',
    invalidMediaUrl: 'Maaloo URL http(s) sirrii ykn miidiyaa naannoo galchi',
    mediaResolvedToast: 'Liinkiin miidiyaa furamee ilaaluuf qophaa’eera',
    mediaSavedToast: 'Buufannaan miidiyaa jalqabeera',
    mediaFallbackNote:
      'Haala yaalii maamilaa keessatti agarsiifamaa jira.',
    mediaApiLiveNote: 'Karaa API miidiyaa qindaa’een furameera.',
    adminTabAds: 'To’annoo Beeksisa',
    adManagerTitle: 'To’annoo Iddoo Beeksisa',
    adManagerSubtitle:
      'Suuraalee beeksisa, liinkiiwwan geessan ykn koodii beeksisaa iddoo hundaaf qindeessi.',
    adSlotTop: 'Beeksisa Gubbaa (#ad-top-banner)',
    adSlotFeed: 'Beeksisa Keessaa (#ad-feed-banner)',
    adSlotSticky: 'Beeksisa Jala Dhaabbataa (#ad-sticky-banner)',
    adEnabledLabel: 'Iddoon Banaadha',
    adImageUrlLabel: 'URL Suuraa Beeksisaa (ykn Fe’i)',
    adTargetUrlLabel: 'URL Bakka Ga’umsaa',
    adAltTextLabel: 'Ibsa / Barreeffama',
    adSnippetLabel: 'Koodii Beeksisaa (HTML / Script)',
    adSnippetPlaceholder: '<div class="ad-unit">...</div> ykn koodii beeksisaa',
    adSaveBtn: 'Qindaa’ina Olkaa’i',
    adSavedToast: 'Qindaa’inni beeksisaa olkaa’ameera',
    adLivePreview: 'Ilaalcha Kallattii',
    sponsoredLabel: 'Deeggarameera',
    advertisementLabel: 'Beeksisa (Advertisement)',
    strictPolicyModeTitle: 'Haala Imaammata Google AdSense / AdMob Cimaa',
    strictPolicyModeSubtitle:
      'Imaammata Google 100% eega: buufata viidiyoo dhoksa, yeroo lakkaa\'uu dhowwa',
    strictPolicyBadgeActive: 'Eegamaa · Hojjetaa',
    strictPolicyBadgeDisabled: 'Kan hin daangeffamne',
    adsTxtTitle: 'Qindaa\'ina ads.txt Google AdSense',
    adsTxtSubtitle: 'Sarara pub-XXXXXXXXXXXXXXXX keessan asitti galchaa. /ads.txt irratti argama',
    adsTxtPlaceholder: 'google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0',
    adsTxtSaveBtn: 'ads.txt Olkaayi',
    adsTxtSavedToast: 'ads.txt milkaa\'inaan haaromfameera',
    webViewDetectedBadge: 'Android WebView argameera · Barruun beeksisaa uggurameera',
    dismissAd: 'Beeksisa cufi',
    audioLabel: 'Sagalee',
    ambientAudioTitle: 'Muuziqaa Xiyyeeffannoo Lo-Fi',
    ambientAudioSubtitle: 'Sagaleewwan duubaan taboota hunda keessatti taphataman',
    playingNow: 'Taphachaa jira',
    pausedLabel: 'Dhaabbateera',
    playTrack: 'Taphachiisi',
    pauseTrack: 'Dhaabi',
    previousTrack: 'Kan duraa',
    nextTrack: 'Kan itti aanu',
    loopTrack: 'Irra deebi’i',
    queueLabel: 'Tarree Sagalee',
    closePlayer: 'Dhaabiitii cufi',
    allCategories: 'Hunda',
    blogCategoryFilterLabel: 'Barruulee gosaan calali',
    noCategoryPostsTitle: 'Gosa kana keessa barruun hin jiru',
    noCategoryPostsDesc: 'Barruulee Blogii Barnootaa hunda ilaaluuf Hunda filadhu.',
    showAllCategories: 'Hunda Agarsiisi',
    downloadOffline: 'Interneetii Maleef Buufadhu',
    savingOffline: 'Olkaa’aa jira...',
    savedOffline: 'Interneetii Malee Olkaa’ameera',
    offlineReadyLabel: 'Interneetii Malee Qophaa’eera',
    savedOfflineToast: 'Barruun fi suuraaleen dubbisa interneetii maleef kuufamaniiru',
    savedOfflinePartialToast: 'Barruun olkaa’ameera (suuraaleen alaa tokko tokko darbamaniiru)',
    offlineSaveErrorToast: 'Dubbisa interneetii maleef olkaa’uun hin danda’amne',
    removedOfflineToast: 'Barruun kuusaa interneetii malee keessaa haqameera',
    listenBtn: 'Dhaggeeffadhu',
    pauseListeningBtn: 'Dhaabi',
    resumeListeningBtn: 'Itti Fufi',
    stopListeningBtn: 'Dhaabi',
    readingAloudLabel: 'Sagaleedhaan dubbisaa jira',
    speechPausedLabel: 'Dubbisni dhaabbateera',
    speechUnsupportedToast: 'Sagaleedhaan dubbisuun browser kana keessatti hin deeggaramu',
    speechErrorToast: 'Meeshaa kana irratti sagalee taphachiisuun hin danda’amne',
    bookmarkBtn: 'Mallatteessi',
    bookmarkedBtn: 'Mallatteeffameera',
    bookmarkAddedToast: 'Gara Tarree Dubbisa Kootti dabalameera',
    bookmarkRemovedToast: 'Tarree Dubbisa Koo keessaa haqameera',
    myReadingListTitle: 'Tarree Dubbisa Koo',
    readingListSubtitle: 'Barruulee Blogii Barnootaa mallatteeffamanii meeshaa irratti kuufaman',
    readingListEmpty: 'Hanga ammaatti barruun mallatteeffame hin jiru. Mallattoo bookmark tuquun asitti olkaa’i.',
    removeFromReadingList: 'Mallattoo haqi',
    recentHistoryTitle: 'Seenaa Dhihoo',
    recentHistorySubtitle: 'Barruulee Blogii Barnootaa 10 dhihoo dubbifte',
    recentHistoryEmpty: 'Seenaan dubbisaa hin jiru. Barruu kamuu banuun seenaa kee hordofi.',
    clearHistoryBtn: 'Qulqulleessi',
    historyClearedToast: 'Seenaan dubbisaa qulqullaa’eera',
    removeFromHistory: 'Seenaa keessaa haqi',
    adminProcessingRequest: 'Gerd Hub waliin wal-simsiisaa jira...',
    adminPleaseWait: 'Maaloo hanga hojiin xumuramutti eegi',
    adminUploadingAsset: 'Faayila fe’aa jira...',
    adminDeletingPost: 'Barruu haqaa fi tarree haaromsaa jira...',
    adminSyncingAnalytics: 'Xiinxala ergannoo haaromsaa jira...',
    adminTabSocial: 'Miidiyaa Hawaasaa',
    socialHeader: 'Walitti Hidhamiinsa API Miidiyaa Hawaasaa',
    socialSubheader:
      'Barruulee Blogii Barnootaa cuqaasuu tokkoon qooduuf X, LinkedIn fi Facebook OAuth 2.0n wal-qabsiisi.',
    socialAccountsTitle: 'Herregota Wal-Qabatan',
    socialCallbackLabel: 'URL Deebii OAuth',
    socialCopyCallback: 'URL Deebii Koppii Godhi',
    socialCallbackCopied: 'URL deebii OAuth koppii ta’eera',
    socialConnectBtn: 'Herrega Wal-Qabsiisi',
    socialDisconnectBtn: 'Addaan Kuti',
    socialConnectedBadge: 'Wal-Qabateera',
    socialNotConnectedBadge: 'Hin Wal-Qabanne',
    socialSetupRequiredBadge: 'Furtuun OAuth Sarvara Barbaachisa',
    socialEnvHintPrefix: 'Jijjiiramoota naannoo sarvara kaa’i:',
    socialOneClickTitle: 'Cuqaasuu Tokkoon Barruulee Qoodi',
    socialOneClickSubtitle:
      'Barruu maxxanfame kamiyyuu kallattiin gara waltajjiiwwan wal-qabatanitti ergi.',
    socialCustomNoteLabel: 'Yaada Dabalataa / Hashtag',
    socialCustomNotePlaceholder: 'Qajeelfamni qo’annoo haaraan Gerd Hub irratti baheera! #Barnoota',
    socialTargetPlatformsLabel: 'Bakka Maxxansaa',
    socialShareNowBtn: 'Cuqaasuu Tokkoon Qoodi',
    socialNoConnectedWarning:
      'Kallattiin maxxansuuf yoo xiqqaate herrega miidiyaa hawaasaa tokko wal-qabsiisi.',
    socialWebIntentFallback: 'Qopheessaa Bani',
    socialAutoShareOnPublish: 'Erga maxxanfamee booda battalumatti qoodi',
    socialRecentSharesTitle: 'Seenaa Qoodaminsa Dhihoo',
    socialNoSharesYet: 'Hanga ammaatti barruun API’n qoodame hin jiru.',
    socialLatestBadge: 'Haaraa',
    socialShareSuccessToast: 'Barruun gara herregota wal-qabatanitti qoodameera',
    socialSharePartialToast: 'Dogoggora tokko tokko waliin qoodameera',
    socialDisconnectedToast: 'Herregni miidiyaa hawaasaa addaan citeera',
    socialConnectedToast: 'Herregni karaa OAuth wal-qabateera',
    socialPopupBlockedToast: 'Foddaa OAuth banuuf popup hayyami',
    pdfSearchBtn: 'PDF keessa barbaadi',
    pdfSearchPlaceholder: 'Jecha PDF keessa barbaadi...',
    pdfSearchPrev: 'Kan duraa',
    pdfSearchNext: 'Kan itti aanu',
    pdfSearchClear: 'Barbaacha qulqulleessi',
    pdfSearchIndexing: 'Fuulota tarreessaa jira...',
    pdfSearchNoMatches: 'Wanti walsimu hin jiru',
    pdfSearchMatchesList: 'Walsimannaa hunda',
    heroCarouselLabel: 'Filannoowwan Ijoo',
    heroFeaturedStoryBadge: 'Barruu Filatamaa',
    heroFeaturedStoryCta: 'Barruu Dubbisi',
    heroFeaturedAppBadge: 'Appii Filatamaa',
    heroFeaturedAppCta: 'Appii Ilaali',
    heroFeaturedBookBadge: 'Kitaaba Dijitaalaa',
    heroFeaturedBookCta: 'Dubbisaa Bani',
    heroPrevSlide: 'Kan duraa',
    heroNextSlide: 'Kan itti aanu',
    legalSectionTitle: 'Seera, Waa’ee fi Deeggarsa',
    privacyPolicyNav: 'Imaammata Iccitii',
    privacyPolicyDesc: 'Kuusaa, beeksisa, Supabase fi mirgoota daataa keetii',
    termsOfServiceNav: 'Haalawwan Tajaajilaa',
    termsOfServiceDesc: 'Itti fayyadama sirrii, imaammata mirga abbummaa fi seera waltajjii',
    aboutContactNav: 'Waa’ee Keenyaa fi Nu Quunnamaa',
    aboutContactDesc: 'Ergama keenya, tajaajilootaa fi unka quunnamtii kallattii',
    backToHome: 'Gara Gerd Hubitti Deebi’i',
    footerTagline:
      'Barruulee barnootaa, kitaabota PDF, appiiwwan filatamoo fi qabiyyee barnootaa bilisaa.',
    contactFormTitle: 'Ergaa Nuuf Ergi',
    contactFormSubtitle:
      'Gaaffii, yaada ykn himannaa mirga abbummaa — asumaan nu quunnamaa ykn promptdotai@gmail.com irratti ergaa.',
    contactNameLabel: 'Maqaa',
    contactNamePlaceholder: 'Maqaa guutuu keessan',
    contactEmailLabel: 'Iimeelii',
    contactEmailPlaceholder: 'you@example.com',
    contactSubjectLabel: 'Mataduree',
    contactSubjectPlaceholder: 'Yaada, gaaffii ykn beeksisa DMCA',
    contactMessageLabel: 'Ergaa',
    contactMessagePlaceholder: 'Ergaa keessan asitti barreessaa...',
    contactSubmitBtn: 'Ergaa Ergi',
    contactSendingBtn: 'Ergaa jira...',
    contactSuccessToast: 'Ergaan keessan gara Gerd Hub ergameera',
    contactSentTitle: 'Ergaan Fudhatameera',
    contactSentBody:
      'Gerd Hub quunnamuu keessaniif galatoomaa. Gareen keenya yeroo dhihootti karaa iimeelii deebii isiniif kenna.',
    contactSendAnother: 'Ergaa Biraa Ergi',
    contactOpenEmailApp: 'Appii Iimeelii Bani',
    rateThisTitle: 'Qabiyyee kana madaali',
    ratingSummaryLabel: 'sagalee',
    ratingThanksToast: 'Madaallii keessaniif galatoomaa',
    relatedResourcesTitle: 'Qabiyyeewwan Wal-Fakkaatan',
    relatedResourcesSubtitle: 'Qajeelfamoota, appiiwwanii fi PDF biroo mata-duree kana keessaa',
    tagsLabel: 'Mata-duree fi Mallattoolee',
    tagFilterTitle: 'Mata-duree:',
    clearTagFilter: 'Mata-duree haqi',
    shareOnLabel: 'Fuula kana qoodi',
    smartBannerHeadline: 'Dafanii argachuu fi dubbisa interneetii maleef Appii Gerd Hub buufadhaa',
    smartBannerSubtext: 'APK bilisaa fi fe’insa salphaa PDF fi qajeelfamoota interneetii maleef.',
    smartBannerCta: 'Appii Argadhu',
    dismissBannerLabel: 'Beeksisa appii cufi',
    pdfDetailsBtn: 'Odeeffannoo fi Wal-Fakkaatoo',
    typeArticleBadge: 'Barruu',
    typeAppBadge: 'Appii Android',
    typeBookBadge: 'Kitaaba PDF',
    badgeVerified: 'Mirkaneeffame ✓',
    badgeTrending: 'Beekamaa 🔥',
    badgeNew: 'Haaraa',
    viewsLabel: 'ilaalcha',
    readsLabel: 'dubbisa',
    continueReadingTitle: 'Dubbisa Itti Fufi',
    continueReadingSubtitle: 'PDF fi barruulee bakka dhaabbatterraa itti fufi',
    resumeBtn: 'Itti Fufi',
    pageProgressLabel: 'Fuula',
    percentReadLabel: 'dubbifame',
    readNowBtn: 'Amma Dubbisi',
    aboutThisBook: 'Waa’ee kitaaba kanaa',
    preparingResourceTitle: 'Qabiyyee nageenyi isaa mirkanaa’e qopheessaa jira...',
    preparingResourceSubtitle: 'Qulqullina mirkaneessuu fi tamsaasa saffisiisuu irratti argama',
    downloadStartingNow: 'Buufannaan APK mirkanaa’e jalqabaa jira...',
    openingReaderNow: 'Dubbisaa PDF eegumsa qabu banaa jira...',
    secondsLeftSuffix: 's hafe',
    downloadReadyTitle: 'Buufannaan Jalqabeera',
    downloadAgainBtn: 'Irra Deebi’ii Buufadhu',
    cancelPrepBtn: 'Haqi',
    backToTopLabel: 'Gara gubbaatti deebi’i',
    pdfTocBtn: 'Baafata',
    pdfTocTitle: 'Baafata Qabiyyee fi Utaalcha Saffisaa',
    pdfJumpPlaceholder: 'Fuula #',
    pdfJumpGoBtn: 'Deemi',
    pdfNoOutlineHint: 'Utaalchi kutaalee dookimeentii kanaaf qophaa’eera',
    pdfReadPercentLabel: 'dubbifame',
    faqTitle: 'Gaaffilee Yeroo Baay’ee Gaafataman (FAQ)',
    faqSubtitle: 'Deebii gabaabaa waa’ee wal-simannaa, mirkaneessaa fi interneetii malee argachuu',
    leaderboardTitle: 'Gumaachitootaa fi Duula Ergannoo Olaanoo',
    leaderboardSubtitle: 'Bu’aa daawwattootaa fi gahumsa liinkii ergannootiin kan tartiibeeffame',
    colRank: 'Sadarkaa',
    colCampaign: 'Gumaachaa / Koodii',
    colConversions: 'Gara Fayyadamtootaatti',
    colConvRate: 'Safartuu Jijjiirraa',
    colTopTarget: 'Bakka Ga’umsaa Olaanaa',
    copyPromoBtn: 'Beeksisa Koppii Godhi',
    promoCopiedToast: 'Ergaan Telegram/WhatsApp liinkii ergannoo kee waliin koppii ta’eera!',
    referralWelcomeToast: 'Liinkii michuu mirkanaa’een baga nagaan dhuftan — qabiyyee bilisaa itti fayyadamaa!',
    installDrawerBadge: 'PWA · Appii Webii',
    installDrawerTitle: 'Appii Gerd Hub Fe’adhu',
    installDrawerSubtitle: 'Akka appii dhaabbataatti fuula jalqabaa irraa saffisaan bani',
    installNowBtn: 'Amma Gerd Hub Fe’adhu',
    installFeatureOffline: 'PDF fi Qajeelfamoota Interneetii Malee',
    installFeatureFast: 'Saffisa 3G Battalumaa',
    installFeatureZeroStore: 'Eegumsaa fi Store Malee',
    installTabAndroid: 'Android Chrome',
    installTabIos: 'iPhone / iPad Safari',
    androidStep1Title: 'Meenuu Chrome (⋮) Tuqi',
    androidStep1Desc: 'Gubbaa mirgaa Chrome irratti mallattoo tuqaa sadii tuqi.',
    androidStep2Title: '"Install app" ykn "Add to Home screen" Filadhu',
    androidStep2Desc: 'Meenuu keessaa "Install app" mallattoo Gerd Hub qabu tuqi.',
    androidStep3Title: 'Install Tuqiitii Bani',
    androidStep3Desc: 'Mirkaneessi. Gerd Hub gara tarree appii Android keetiitti ni dabalama.',
    iosStep1Title: 'Mallattoo Share Safari Tuqi',
    iosStep1Desc: 'Gadi Safari irraa mallattoo Share (saanduqa xiyya qabu) tuqi.',
    iosStep2Title: '"Add to Home Screen" Filadhu',
    iosStep2Desc: 'Gara gadii bu’uun "Add to Home Screen" filadhu.',
    iosStep3Title: 'Mirkaneessuuf "Add" Tuqi',
    iosStep3Desc: 'Gubbaa mirgaatti "Add" tuquun Gerd Hub fuula jalqabaa irratti kaa’i.',
    installChromeMenuLabel: 'Meenuu Chrome',
    installChromeOptionLabel: 'Install app',
    installModalFooterNote: 'Service Worker fi kuusaa naannootiin interneetii malee hojjeta.',
    headerInstallBtn: 'Fe’adhu',
    consultingTitle: 'Gorsa Ogeessaa (1-f-1)',
    consultingShortTitle: 'Gorsa',
    consultingHeaderBtn: 'Gorsa',
    consultingSpotlightDesc:
      'Qorannoo ijaarsa appii, karoora Play Store fi weebii, akkasumas gorsa teeknikaa 1-f-1 argadhu.',
    consultingStartingFrom: 'Irraa eegalee',
    consultingExploreCta: 'Paakeejiiwwan Ilaali',
    consultingBookSessionBtn: 'Beellama Qabadhu',
    consultingTrustGuidance: 'Gorsa Ogeessaa 1-f-1',
    consultingTrustVerified: 'Gorsaa Mirkanaa’e',
    consultingTrustResponse: 'Deebii Saffisaa',
    consultingStatusOpen: 'Beellamni Banaadha',
    consultingStatusClosed: 'Beellamni Yeroof Cufameera',
    consultingClosedNotice:
      'Gorsi yeroof cufameera. Paakeejiiwwan armaan gadii ilaaluun yeroo muraasa booda deebi’aa.',
    consultingPopularLabel: 'Filatamaa',
    consultingPackagesHeading: 'Paakeejii Gorsaa Kee Filadhu',
    consultingPackagesSubheading:
      'Gatii ifaa ETB fi USDtiin; Telebirr, CBE Birr, baankii fi kaffaltii idil-addunyaatiin.',
    consultingBookingTitle: 'Beellama Gorsaa Qabadhu',
    consultingBookingSubtitle:
      'Odeeffannoo kee guuti, karaa filatteetti kaffaliitii lakkoofsa ragaa ykn suuraa nagahee galchi.',
    consultingChangePkgBtn: 'Paakeejii Jijjiiri',
    consultingFullNameLabel: 'Maqaa Guutuu',
    consultingPhoneLabel: 'Lakkoofsa Bilbilaa (+251)',
    consultingPhoneHint: 'Lakkoofsa Itoophiyaa +251 / 09X ykn idil-addunyaa ni fudhata',
    consultingEmailLabel: 'Teessoo Iimeelii',
    consultingHandleLabel: 'Maqaa Telegram / WhatsApp',
    consultingDateTimeLabel: 'Guyyaa fi Sa’aatii Filatamu',
    consultingTopicLabel: 'Mata-duree / Gaaffii',
    consultingTopicPlaceholder:
      'Waa’ee pirojektii keetii, galma keetii ykn gaaffiiwwan addaa ibsi...',
    consultingPaymentMethodLabel: 'Karaa Kaffaltii',
    consultingMethodTelebirr: 'Telebirr',
    consultingMethodCbeBirr: 'CBE Birr',
    consultingMethodBank: 'Baankii (Bank Transfer)',
    consultingMethodInternational: 'Idil-addunyaa',
    consultingAccountInstructionsTitle: 'Odeeffannoo Herrega Kaffaltii Bulchaa',
    consultingCopyAccountBtn: 'Koppii Godhi',
    consultingAccountCopiedToast: 'Lakkoofsi herrega kaffaltii koppii ta’eera',
    consultingTxRefLabel: 'Lakkoofsa Ragaa Kaffaltii (Transaction ID)',
    consultingTxRefPlaceholder: 'Fkn. TB-9842107 ykn FT26328...',
    consultingReceiptUploadLabel: 'Suuraa Nagahee Kaffaltii Fe’i',
    consultingReceiptUploadHint: 'PNG, JPG, WebP, ykn PDF (hanga 5 MB)',
    consultingUploadingReceipt: 'Nagahee fe’aa jira...',
    consultingReceiptUploadedToast: 'Nagaheen kaffaltii fe’ameera',
    consultingRemoveReceiptBtn: 'Haqi',
    consultingProofRequiredHint:
      'Beellama mirkaneessuuf Transaction ID galchi ykn suuraa nagahee fe’i.',
    consultingSubmitBookingBtn: 'Beellamaa fi Ragaa Ergi',
    consultingSubmittingBooking: 'Beellama ergaa jira...',
    consultingConfirmHeading: 'Beellamni Ergameera!',
    consultingConfirmSubheading:
      'Gaaffiin gorsaa fi ragaan kaffaltii galmaa’eera. Mirkaneessa saffisaaf gorsaa quunnamaa.',
    consultingBookingRefLabel: 'Lakkoofsa Beellamaa',
    consultingStatusPendingLabel: 'Mirkaneessa Eegaa Jira',
    consultingConfirmViaBtn: 'Telegram / WhatsApp’n Mirkaneessi',
    consultingOpenTelegramBtn: 'Telegram',
    consultingOpenWhatsAppBtn: 'WhatsApp',
    consultingBackToPackagesBtn: 'Paakeejiiwwan Ilaali',
    consultingDoneBtn: 'Gara Gerd Hubitti Deebi’i',
    adminTabConsulting: 'Gorsa',
    adminConsultingBookingsTab: 'Beellamoota Maamilaa',
    adminConsultingPackagesTab: 'Paakeejiiwwan',
    adminConsultingSettingsTab: 'Kaffaltii fi Qindaa’ina',
    adminConsultingBookingsEmpty: 'Beellamni calallii kana wajjin walsimu hin jiru.',
    adminConsultingStatusPending: 'Eegaa Jira',
    adminConsultingStatusConfirmed: 'Mirkanaa’eera',
    adminConsultingStatusCompleted: 'Xumurameera',
    adminConsultingStatusCancelled: 'Haqameera',
    adminConsultingInspectReceipt: 'Nagahee Ilaali',
    adminConsultingStatusUpdated: 'Haalli beellamaa haaromfameera',
    adminConsultingSettingsSaved: 'Qindaa’inni kaffaltii gorsaa olkaa’ameera',
    adminConsultingPackageSaved: 'Paakeejiin gorsaa olkaa’ameera',
    adminConsultingPackageDeleted: 'Paakeejiin gorsaa haqameera',
    consultingTestimonialsTitle: 'Yaada fi Ragaa Maamilootaa',
    consultingTestimonialsSubtitle:
      'Muuxannoo dhugaa ogeeyyii fi hundeessitoota Gerd Hub waliin hojjetanii.',
    verifiedClientBadge: 'Maamila Mirkanaa’e',
    prevTestimonialBtn: 'Yaada duraa',
    nextTestimonialBtn: 'Yaada itti aanu',
    headerSupportBtn: 'Deeggari',
    supportSpotlightTitle: 'Ergama Bilisaa Keenya Deeggari',
    supportSpotlightSubtitle:
      'Gerd Hub appiiwwan, kitaabotaa fi qajeelfamoota barnootaa %100 bilisaan dhiyeessa. Deeggarsi keessan baasii sarvaraa fi qabiyyee uwwisuuf gargaara.',
    supportDonateNowBtn: 'Amma Deeggari',
    supportMonthlyGoalLabel: 'Galma Sarvaraa fi Appiiwwan Bilisaa Ji’aa',
    supportFundedLabel: 'Guutame',
    supportGoalRemainingLabel: 'Hafe',
    supportModalTitle: 'Gerd Hub Deeggari',
    supportModalSubtitle:
      'Qabiyyee barnootaa bilisaa itti fufsiisuuf karaa kaffaltii naannoo, idil-addunyaa ykn kiriptoo filadhu.',
    supportTabTelebirr: 'Telebirr (ቴሌብር)',
    supportTabCbe: 'CBE (Baankii Daldalaa)',
    supportTabPaypal: 'PayPal',
    supportSelectAmountLabel: 'Hanga Deeggarsaa Filadhu ykn Galchi',
    supportCustomAmountPlaceholder: 'Hanga biraa (Fkn. 250)',
    supportAccountHolderLabel: 'Abbaa Herregaa',
    supportTelebirrNumberLabel: 'Lakkoofsa Bilbilaa Telebirr',
    supportCopyTelebirrBtn: 'Lakkoofsa Koppii Godhi',
    supportTelebirrCopiedToast: 'Lakkoofsi Telebirr koppii ta’eera',
    supportDialTelebirrUssd: 'Kaffaluuf *127# Bilbili',
    supportCbeAccountLabel: 'Lakkoofsa Herrega CBE (Dijitii 13)',
    supportCopyCbeBtn: 'Herrega Koppii Godhi',
    supportCbeCopiedToast: 'Lakkoofsi herrega CBE koppii ta’eera',
    supportDialCbeUssd: 'Kaffaluuf *889# Bilbili',
    supportPaypalDonateBtn: 'PayPal’n Deeggari',
    supportCopyPaypalBtn: 'Liinkii PayPal Koppii Godhi',
    supportPaypalCopiedToast: 'Liinkiin PayPal koppii ta’eera',
    supportQrCodeLabel: 'Appii Telebirr’n Iskaan Godhii Kaffali',
    supportScanQrHint: 'Appii Telebirr banuun "Scan QR" tuqii koodii armaan gadii iskaan godhi',
    supportWallTitle: 'Galmee Deeggartoota Hawaasaa',
    supportWallSubtitle:
      'Barnootaa fi teeknooloojii bilisaa Itoophiyaa keessatti jajjabeessitoota hundaaf galata guddaa.',
    supportWallEmpty: 'Galmee deeggartootaa irratti nama jalqabaa ta’i!',
    supportLeavePledgeBtn: 'Deeggarsa Kee Galmeessii Yaada Dhiisi',
    supportPledgeNameLabel: 'Maqaa Kee',
    supportPledgeAnonymousCheckbox: 'Maqaan koo dhokataa haa ta’u',
    supportPledgeAmountLabel: 'Hanga Kaffalame',
    supportPledgeCurrencyLabel: 'Maallaqa',
    supportPledgeMethodLabel: 'Karaa Kaffaltii',
    supportPledgeTxRefLabel: 'Lakkoofsa Nagahee / Transaction ID (Dirqama Miti)',
    supportPledgeNoteLabel: 'Ergaa Jajjabinaa fi Galataa',
    supportPledgeNotePlaceholder: 'Fkn. Kitaabotaa fi appiiwwan bilisaa kennuu itti fufaa!',
    supportPledgeReceiptLabel: 'Suuraa Nagahee Maxxansi (Dirqama Miti)',
    supportSubmitPledgeBtn: 'Gara Galmee Deeggartootaatti Ergi',
    supportSubmittingPledge: 'Deeggarsa ergaa jira...',
    supportPledgeSuccessToast: 'Galatoomaa! Deeggarsi keessan galmee irratti galmaa’eera',
    adminTabSupport: 'Deeggarsaa fi Kaffaltii',
    adminSupportSettingsTitle: 'Qindaa’ina Kaffaltii fi Galma Ji’aa',
    adminSupportSettingsDesc:
      'Telebirr, CBE, PayPal, Binance, Bybit, karaalee dabalataa fi galma ji’aa qindeessi.',
    adminSupportTelebirrPhone: 'Lakkoofsa Bilbilaa Telebirr',
    adminSupportTelebirrName: 'Maqaa Herrega Telebirr',
    adminSupportQrImage: 'Suuraa Koodii QR Telebirr',
    adminSupportCbeAccount: 'Lakkoofsa Herrega CBE',
    adminSupportCbeName: 'Maqaa Herrega CBE',
    adminSupportPaypalUrl: 'URL PayPal.me',
    adminSupportGoalPercent: 'Milkaa’ina Galma Ji’aa (%)',
    adminSupportGoalTargetEtb: 'Galma (ETB)',
    adminSupportGoalRaisedEtb: 'Kan Sassaabame (ETB)',
    adminSupportSaveSettingsBtn: 'Qindaa’ina Deeggarsaa Olkaa’i',
    adminSupportSettingsSaved: 'Qindaa’inni deeggarsaa milkaa’inaan haaromfameera',
    adminSupportPledgesTitle: 'Galmee Deeggartootaa',
    adminSupportPledgesDesc: 'Deeggarsa hawaasaa galmee uummataa irratti mul’atan to’adhu.',
    adminSupportStatusApproved: 'Mirkaneeffameera',
    adminSupportStatusPending: 'Eegaa Jira',
    adminSupportStatusRejected: 'Kufaatii Ta’eera',
    adminSupportApproveBtn: 'Mirkaneessi',
    adminSupportRejectBtn: 'Diduu',
    adminSupportDeleteBtn: 'Haqi',
    adminSupportNoPledges: 'Hanga ammaatti deeggarsi galmaa’e hin jiru.',
    adminSupportPledgeUpdated: 'Haalli deeggarsaa haaromfameera',
    adminSupportPledgeDeleted: 'Deeggarsi haqameera',
    supportTabBinance: 'Binance',
    supportTabBybit: 'Bybit',
    supportTabOther: 'Karaalee Biroo',
    supportCopyPaypalEmailBtn: 'Iimeelii PayPal Koppii Godhi',
    supportPaypalEmailCopiedToast: 'Iimeeliin PayPal koppii ta’eera',
    cryptoNetworkWarning: 'Kasaaraa hambisuuf network filatame irratti USDT qofa ergaa.',
    cryptoSelectedNetworkLabel: 'Network Deeggaramu',
    binancePayIdLabel: 'Binance Pay ID',
    bybitUidLabel: 'Bybit UID',
    usdtDepositAddressLabel: 'Teessoo Waaletii USDT',
    copyPayIdBtn: 'Pay ID Koppii Godhi',
    copyUidBtn: 'UID Koppii Godhi',
    copyAddressBtn: 'Teessoo Koppii Godhi',
    copiedPayIdToast: 'Pay ID koppii ta’eera',
    copiedUidToast: 'UID koppii ta’eera',
    copiedAddressToast: 'Teessoon waaletii USDT koppii ta’eera',
    scanCryptoQrLabel: 'Koodii QR Kiriptoo Iskaan Godhi',
    otherMethodsEmptyHint: 'Karaaleen kaffaltii dabalataa ammaaf banaman hin jiran.',
    openPaymentLinkBtn: 'Liinkii Kaffaltii Bani',
    copyDetailsBtn: 'Odeeffannoo Koppii Godhi',
    copiedDetailsToast: 'Odeeffannoon kaffaltii koppii ta’eera',
    consultingMethodPaypal: 'PayPal',
    consultingMethodBinance: 'Binance',
    consultingMethodBybit: 'Bybit',
    consultingMethodCustom: 'Karaalee Biroo',
    customPaymentMethodsTitle: 'Karaalee Kaffaltii Dabalataa',
    customPaymentMethodsDesc:
      'Baankiiwwan naannoo, waaletii ykn liinkiiwwan biroo dabali (fkn. Baankii Abisiiniyaa, AwashBirr, Chapa, Wise).',
    addCustomMethodBtn: 'Karaa Kaffaltii Haaraa Dabali',
    customMethodNameLabel: 'Maqaa Karaa Kaffaltii',
    customMethodAccountLabel: 'Herrega / Teessoo / Liinkii Kaffaltii',
    customMethodInstructionsLabel: 'Qajeelfama (Dirqama Miti)',
    customMethodActiveLabel: 'Banaa',
    customMethodActiveBadge: 'Banaa (Deeggartootaaf Mul’ata)',
    customMethodInactiveBadge: 'Dhokataa (Cufaa)',
    quickAddPresetLabel: 'Dabalata Saffisaa:',
    duplicateBtn: 'Baay’isi',
    moveUpBtn: 'Ol Siqi',
    moveDownBtn: 'Gadi Siqi',
    previewDonorView: 'Ilaalcha Deeggartootaa',
    noCustomMethodsHint: 'Karaaleen dabalataa hin dabalamne. Uumuuf qabduu olii tuqi.',
    adminQrUrlPlaceholder: 'https://... ykn suuraa QR fe’i',
    cryptoTickerTitle: 'Gatii Gabaa Kiriptoo Kallattii',
    cryptoTickerSubtitle: 'Jijjiirraa USDT kallattii fi madaallii maallaqootaa',
    cryptoLiveBadge: 'Gabaa Kallattii',
    cryptoDataSource: 'CoinGecko fi Binance Public Feed',
    cryptoUsdtPeg: 'Gatii Dhaabbataa USDT',
    cryptoRefreshTooltip: 'Gatii kallattii haaromsi',
    cryptoConverterTitle: 'Herrega Gatii Kallattii',
    cryptoConverterDesc: 'Deeggarsa erguun dura gatiin USDT Birrii (ETB) fi USDtiin meeqa akka ta’e ilaali.',
    cryptoEnterAmountLabel: 'Hanga Deeggarsa USDT',
    cryptoEquivalentValue: 'Tilmaama Gatii Kallattii',
    cryptoApplyToPledgeBtn: 'Hanga kana unka keessatti fayyadami',
    cryptoQuickPresets: 'Hanga USDT saffisaa:',
    cryptoUpdatedJustNow: 'Amma haaromfame',
    dataSaverTitle: 'Haala Daataa Qusatu',
    dataSaverDesc: 'Daataa moobaayilaa qusachuuf suuraalee fi viidiyoowwan guguddoo ofumaan hin fe’u. Ilaaluuf tuqi.',
    dataSaverActive: 'Banaadha (Daataa ~85% qusata)',
    dataSaverDisabled: 'Cufaasha (Miidiyaan qulqullina olaanaa ofumaan fe’ama)',
    offlineLibraryTitle: 'Kuusaa Interneetii Malee',
    offlineLibrarySubtitle: 'Qabiyyee barnootaa %100 interneetii malee argamu',
    offlineSaveBtn: 'Interneetii Maleef Olkaa’i',
    offlineSavedBadge: 'Interneetii Malee Olkaa’ame ✓',
    requestResourceTitle: 'Appii ykn Kitaaba Gaafadhu',
    requestResourceBtn: 'Qabiyyee Gaafadhu',
    telegramBroadcastBtn: 'Tamsaasa Telegram',
    downloadApkDirectBtn: 'Android APK Kallattiin Buufadhu',
  },
  ti: {
    offlineBanner: 'ብዘይ ኢንተርኔት — ኣብ መሳርሒኹም ዝተዓቀበ ትሕዝቶ Gerd Hub ትርእዩ ኣለኹም',
    connectionRestored: 'ምትእስሳር ኢንተርኔት ተመሊሱ ኣሎ',
    searchPlaceholder: 'ትምህርታዊ ብሎግ፣ ኣፕታት፣ መጻሕፍቲ፣ ሚድያ ድለዩ...',
    searchAriaLabel: 'ኣብ ትምህርታዊ ብሎግ፣ ኣፕታት፣ መጻሕፍትን ሚድያን ድለዩ',
    navHome: 'መበገሲ',
    navBlog: 'ትምህርታዊ ብሎግ',
    navApps: 'ኣፕታት',
    navBooks: 'መጻሕፍቲ',
    navSettings: 'ቅጥዕታት',
    pullToRefresh: 'ንምሕዳስ ንታሕቲ ስሓቡ',
    releaseToRefresh: 'ንምሕዳስ ልቐቑ',
    syncingContent: 'ሓድሽ ትሕዝቶ የምጽእ ኣሎ...',
    contentSynced: 'ትሕዝቶ ተሓዲሱ ኣሎ',
    resultsFor: 'ውጽኢት ድሌት ን',
    matches: 'ዝተረኽቡ',
    noResultsTitle: 'ዝተረኽበ ውጽኢት የለን',
    noResultsDesc: 'ካልእ ቃል ብምጥቃም ኣብ ትምህርታዊ ብሎግ፣ ኣፕታት፣ መጻሕፍቲ ወይ ሚድያ ድለዩ።',
    seeAll: 'ኩሉ ርኣዩ',
    latestBlogTitle: 'ሓድሽ ትምህርታዊ ብሎግ',
    latestBlogSubtitle: 'ትምህርታዊ ጽሑፋት፣ መምርሒ መጽናዕትን ናይ ሚድያ ትምህርትታትን',
    featuredAppsTitle: 'ዝተመርጹ ኣፕታት',
    featuredAppsSubtitle: 'ጠቐምቲ ናይ ሞባይል ኣፕሊኬሽናትን ናጻ መሳርሒታትን',
    digitalBooksTitle: 'ዲጂታል መጻሕፍቲ',
    digitalBooksSubtitle: 'ኣብ ውሽጢ ኣፕ ዝንበቡ ናይ PDF መጻሕፍትን ቴክኒካዊ መምርሒታትን',
    mediaGalleryTitle: 'መኽዘን ሚድያ',
    mediaGallerySubtitle: 'ናይ ስቱድዮ ስእልታትን ትምህርታዊ ቪድዮታትን',
    blogPageTitle: 'ትምህርታዊ ብሎግ',
    blogPageSubtitle: 'ስእልታትን ቪድዮታትን ዘለዎም ትምህርታዊ ጽሑፋት',
    appsPageTitle: 'ኣፕታትን ናይ ሞባይል መሳርሒታትን',
    appsPageSubtitle: 'ዝተረጋገጹ ናይ ሞባይል ኣፕሊኬሽናትን መሳርሒታትን',
    booksPageTitle: 'ዲጂታል መጻሕፍትን ቤተ-መጻሕፍቲ PDFን',
    booksPageSubtitle: 'ምቑጽጻር ገጽን ምዕባይን ዘለዎም ናይ PDF መጻሕፍቲ',
    postsUnit: 'ጽሑፋት',
    appsUnit: 'ኣፕታት',
    booksUnit: 'መጻሕፍቲ',
    downloadsLabel: 'ዝወረደ',
    pagesLabel: 'ገጻት',
    readPdf: 'PDF ኣንብብ',
    photoLabel: 'ስእሊ',
    videoLabel: 'ቪድዮ',
    back: 'ተመለስ',
    share: 'ኣካፍል',
    shareQrCode: 'QR ኮድ',
    articleCopiedToast: 'ሊንክ ጽሑፍ ተቐዲሑ ኣሎ',
    appCopiedToast: 'ሊንክ ኣፕ ተቐዲሑ ኣሎ',
    shareReadyPrefix: 'ንምክፋል ድሉው እዩ፦',
    downloadingPrefix: 'ይወርድ ኣሎ',
    download: 'ኣውርድ',
    screenshots: 'ስእልታት ኣፕ',
    aboutThisApp: 'ብዛዕባ እዚ ኣፕ',
    readOnlyCanvas: 'ንንባብ ጥራይ',
    previousPage: 'ዝሓለፈ ገጽ',
    nextPage: 'ዝቕጽል ገጽ',
    pageLabel: 'ገጽ',
    renderingPdf: 'ሰነድ PDF የዳሉ ኣሎ...',
    unableToLoadPdf: 'PDF ክኽፈት ኣይከኣለን',
    settingsTitle: 'ቅጥዕታት',
    settingsSubtitle: 'ቅጥዕታት ምርኢት፣ ቋንቋ፣ መኽዘን ብዘይ ኢንተርኔትን ምጽዓን ኣፕን',
    generalSection: 'ሓፈሻዊ',
    appearanceTheme: 'ቅዲ ገጽ',
    darkModeActive: 'ጸሊም ገጽ ነቒዑ ኣሎ',
    lightModeActive: 'ብሩህ ገጽ ነቒዑ ኣሎ',
    switchToLight: 'ናብ ብሩህ ቀይር',
    switchToDark: 'ናብ ጸሊም ቀይር',
    fontSizePref: 'ዓቐን ፊደላት',
    fontSizeDesc: 'ዓቐን ፊደላት ኣብ ጽሑፋትን ዝርዝራትን የመዓራሪ',
    fontSmall: 'ንእሽቶ',
    fontMedium: 'ማእከላይ',
    fontLarge: 'ዓቢ',
    appLanguage: 'ቋንቋ ኣፕ',
    appLanguageDesc: 'ኣብ መንጎ እንግሊዝኛ፣ ኣምሓርኛ፣ ዓረብኛ፣ ኦሮምኛን ትግርኛን ቀይሩ',
    storageCacheSection: 'መኽዘንን ካሽን',
    localCacheTitle: 'ናይ መሳርሒ መኽዘንን ዳታ ብዘይ ኢንተርኔትን',
    currentUsage: 'ህሉው ኣጠቓቕማ መኽዘን',
    clearAppCache: 'ካሽ ኣፕ ኣጽርዩ',
    cacheClearedToast: 'ካሽ ኣፕን ዕቑባታትን ተጸርዮም ኣለዉ',
    privacySection: 'ብሕትውናን ድሕነትን',
    privacyTitle: 'ፖሊሲ ብሕትውናን ኣጠቓቕማ ዳታን',
    privacyDesc: 'መኽዘን ብዘይ ኢንተርኔትን ስታቲስቲክስን ብኸመይ ከምዝሰርሕ ኣንብቡ',
    viewPolicy: 'ፖሊሲ ርኣዩ',
    privacyModalTitle: 'ፖሊሲ ብሕትውናን ኣጠቓቕማ ዳታን',
    privacyItem1Title: 'ናይ መሳርሒ ምርጫታት፦',
    privacyItem1Body:
      'ቅዲ ገጽ፣ ቋንቋ፣ ዓቐን ፊደላትን መኽዘን ብዘይ ኢንተርኔትን ኣብ መሳርሒኹም ጥራይ ብ LocalStorage እና Service Worker ይዕቀቡ።',
    privacyItem2Title: 'ውልቃዊ ምክትታል የለን፦',
    privacyItem2Body:
      'Gerd Hub ውልቃዊ መንነት ኣይእክብን፣ ታሪኽ ድሌት እውን ኣይሸይጥን። ሓፈሻዊ ቁጽሪ ምብጻሕን ምውራድን ጥራይ ይዕቀብ።',
    privacyItem3Title: 'ምንባብ ሰነዳት፦',
    privacyItem3Body:
      'ዲጂታል መጻሕፍቲ PDF ኣብ ውሽጢ ብራውዘር ብውሑስ መገዲ ይኽፈቱ እምበር ዘይተሓለወ ቅዳሕ ኣብ ግዳም ኣይቅመጥን።',
    close: 'ዕጸው',
    aboutSection: 'ብዛዕባ Gerd Hub',
    aboutDevInfo: 'ብ Gerd Labs ዝተዳለወ · ናይ ሞባይል ትሕዝቶ መድረኽ',
    installApp: 'ኣፕ ጽዓን',
    installedStandalone: 'ተጻዒኑ ኣሎ',
    installModalTitle: 'ኣፕ Gerd Hub ጽዓኑ',
    installGuideIos:
      'ኣብ Safari ምልክት Share ጠዊቕኩም ናብ ታሕቲ ብምውራድ "Add to Home Screen" ምረጹ።',
    installGuideOther:
      'ካብ ዝርዝር ብራውዘር "Install App" ወይ "Add to Home Screen" ብምምራጽ ብዘይ ኢንተርኔት ተጠቐሙ።',
    gotIt: 'ተረዲኡኒ',
    adminStudioTitle: 'ስቱድዮ ትሕዝቶ Gerd Hub',
    adminSignOut: 'ውጻእ',
    adminSignInHeading: 'ስቱድዮ ኣመሓዳሪ Gerd Hub',
    adminLoginEmail: 'ኢመይል ኣድራሻ',
    adminLoginPassword: 'መሕለፊ ቃል',
    adminSignInBtn: 'ናብ ስቱድዮ እቶ',
    adminVerifying: 'የረጋግጽ ኣሎ...',
    adminDemoHint:
      'ናይ ፈተነ ኩነታት፦ ብዝተመልአ ኢመይልን መሕለፊ ቃልን ኣቲኹም ጽሑፋት ኣመሓድሩ።',
    adminUnlockedToast: 'ስቱድዮ ኣመሓዳሪ ተኸፊቱ ኣሎ',
    adminSignedOutToast: 'ካብ ስቱድዮ ኣመሓዳሪ ወጺእኩም ኣለኹም',
    adminTabBlog: 'ትምህርታዊ ብሎግ',
    adminTabEditBlog: 'ብሎግ ኣርም',
    adminTabApps: 'ኣፕታት',
    adminTabEditApp: 'ኣፕ ኣርም',
    adminTabBooks: 'መጻሕፍቲ',
    adminTabEditBook: 'መጽሓፍ ኣርም',
    adminTabMedia: 'ሚድያ',
    adminTabEditMedia: 'ሚድያ ኣርም',
    adminTabManage: 'ኩሉ ኣመሓድር',
    adminTabReferrals: 'ሪፈራልን ትንተናን',
    manageAllTitle: 'ኩሎም ጽሑፋት ኣመሓድር',
    filterPostsPlaceholder: 'ጽሑፋት ፍለዩ...',
    editBtn: 'ኣርም',
    deleteBtn: 'ደምስስ',
    confirmBtn: 'ኣረጋግጽ',
    cancelBtn: 'ስረዝ',
    savingLabel: 'ይዕቅብ ኣሎ...',
    publishBlogHeading: 'ሓድሽ ትምህርታዊ ብሎግ ኣሕትም',
    editBlogHeading: 'ትምህርታዊ ብሎግ ኣርም',
    publishBlogBtn: 'ጽሑፍ ኣሕትም',
    saveChangesBtn: 'ለውጥታት ዕቀብ',
    cancelEditBtn: 'ምእራም ስረዝ',
    addSlideBtn: 'ስላይድ ወስኽ',
    referralHeader: 'ናይ ኣመሓዳሪ ሪፈራል ሊንክታትን ትንተና ትራፊክን',
    referralSubheader: 'ፍሉይ ሊንክኹም ኣካፍሉ፣ ምብጻሕ ተጠቀምቲ ብቐጥታ ተኸታተሉ።',
    yourReferralLink: 'ዝካፈል ናይ ሪፈራል ሊንክኹም',
    referralCodeLabel: 'ኮድ ሪፈራል',
    shareTelegram: 'Telegram',
    shareWhatsApp: 'WhatsApp',
    copyLink: 'ሊንክ ቅዳሕ',
    linkCopied: 'ሊንክ ሪፈራል ተቐዲሑ ኣሎ',
    totalClicks: 'ጠቕላላ ጠውቅታት',
    yourClicks: 'ናይ ሊንክኹም ጠውቅታት',
    uniqueCodes: 'ንጡፋት ኮዳት',
    refreshAnalytics: 'ትንተና ኣሐድስ',
    codeBreakdown: 'ጠውቅታት ብኮድ ሪፈራል',
    recentVisits: 'ናይ ቀረባ ምብጻሓት',
    noVisitsYet: 'ክሳብ ሕጂ ዝተመዝገበ ምብጻሕ የለን። ንምጅማር ሊንክኹም ኣካፍሉ።',
    colCode: 'ኮድ',
    colLanding: 'ገጽ መእተዊ',
    colSource: 'መሳርሒ / ምንጪ',
    colTime: 'ግዜ ምብጻሕ',
    mediaSaverTitle: 'መፍትሕን መዕቀብን ሊንክ ህዝባዊ ሚድያ',
    mediaSaverSubtitle: 'ቀጥታዊ ሊንክ ቪድዮ ወይ ማሕበራዊ ሚድያ ብምልጣፍ ርኣዩን ዕቀቡን',
    mediaSaverPlaceholder: 'https://example.com/video.mp4 ወይ ሊንክ YouTube / ሚድያ',
    resolveBtn: 'ፍታሕ',
    resolvingBtn: 'ይፈትሕ ኣሎ...',
    saveMediaBtn: 'ሚድያ ዕቀብ',
    savingMediaBtn: 'ይዕቅብ ኣሎ...',
    openSourceBtn: 'ምንጪ ክፈት',
    trySampleBtn: 'ናይ ፈተነ ቪድዮ',
    invalidMediaUrl: 'በጃኹም ትኽክለኛ ሊንክ http(s) የእትዉ',
    mediaResolvedToast: 'ሊንክ ሚድያ ተፈቲሑ ንምርኣይ ድሉው ኣሎ',
    mediaSavedToast: 'ምውራድ ሚድያ ተጀሚሩ ኣሎ',
    mediaFallbackNote: 'ብመንገዲ ተጠቃሚ ይርአ ኣሎ።',
    mediaApiLiveNote: 'ብዝተዋደደ API ሚድያ ተፈቲሑ።',
    adminTabAds: 'ኣመሓዳሪ መወዓውዒ',
    adManagerTitle: 'ተለዋዋጢ ኣመሓዳሪ ቦታ መወዓውዒ',
    adManagerSubtitle: 'ስእልታት መወዓውዒ፣ ሊንክታትን ኮዳትን ንኹሉ ቦታ ኣዳልዉ።',
    adSlotTop: 'ላዕለዋይ ባነር (#ad-top-banner)',
    adSlotFeed: 'ውሽጣዊ ባነር (#ad-feed-banner)',
    adSlotSticky: 'ታሕተዋይ ባነር (#ad-sticky-banner)',
    adEnabledLabel: 'ቦታ ንጡፍ እዩ',
    adImageUrlLabel: 'URL ስእሊ መወዓውዒ (ወይ ጽዓን)',
    adTargetUrlLabel: 'መዕለቢ URL',
    adAltTextLabel: 'መግለጺ ጽሑፍ',
    adSnippetLabel: 'ኮድ መወዓውዒ (HTML / Script)',
    adSnippetPlaceholder: '<div class="ad-unit">...</div> ወይ ኮድ መወዓውዒ',
    adSaveBtn: 'ቅጥዒ ዕቀብ',
    adSavedToast: 'ቅጥዒ መወዓውዒ ተዓቂቡ ኣሎ',
    adLivePreview: 'ቀጥታዊ ምርኢት',
    sponsoredLabel: 'መወዓውዒ',
    advertisementLabel: 'መወዓውዒ (Advertisement)',
    strictPolicyModeTitle: 'ናይ ጉግል ኣድሴንስ / ኣድሞብ ጽኑዕ ፖሊሲ',
    strictPolicyModeSubtitle:
      'ናይ ጉግል ሕግታት 100% የኽብር፡ ቪድዮ መውረዲ ይሓብእ፡ ዘየድሊ ቆጻሪታት የጥፍእ',
    strictPolicyBadgeActive: 'ሕጊ ዘኽብር · በርሀ',
    strictPolicyBadgeDisabled: 'ዘይተገደበ',
    adsTxtTitle: 'ናይ ጉግል ኣድሴንስ ads.txt ምምዕርራይ',
    adsTxtSubtitle: 'ናይ ኣድሴንስ pub-XXXXXXXXXXXXXXXX መስመርኩም ኣእትዉ። ኣብ /ads.txt ይርከብ',
    adsTxtPlaceholder: 'google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0',
    adsTxtSaveBtn: 'ads.txt ኣቐምጥ',
    adsTxtSavedToast: 'ads.txt ብዓወት ተዓሪዩ',
    webViewDetectedBadge: 'ኣንድሮይድ ዌብቪው ተረኺቡ · ናይ መርበብ ሓበሬታ መወዓውዒታት ተዓጊቱ',
    dismissAd: 'ባነር ዕጸው',
    audioLabel: 'ድምጺ',
    ambientAudioTitle: 'ዝተመርጸ ናይ ትኹረት Lo-Fi ሙዚቃ',
    ambientAudioSubtitle: 'ኣብ ኩሎም ገጻት ብድሕረ-ባይታ ዝጻወት ድምጺ',
    playingNow: 'ይጻወት ኣሎ',
    pausedLabel: 'ጠጠው ኢሉ',
    playTrack: 'ኣጻውት',
    pauseTrack: 'ኣቋርጽ',
    previousTrack: 'ዝሓለፈ',
    nextTrack: 'ዝቕጽል',
    loopTrack: 'ደጋግም',
    queueLabel: 'መስርዕ ድምጺ',
    closePlayer: 'ኣቋሪጽካ ዕጸው',
    allCategories: 'ኩሉ',
    blogCategoryFilterLabel: 'ጽሑፋት ብምድብ ፍለዩ',
    noCategoryPostsTitle: 'ኣብዚ ምድብ ጽሑፍ የለን',
    noCategoryPostsDesc: 'ኩሎም ጽሑፋት ትምህርታዊ ብሎግ ንምርኣይ ኩሉ ምረጹ።',
    showAllCategories: 'ኩሉ ኣርኢ',
    downloadOffline: 'ንብዘይ ኢንተርኔት ኣውርድ',
    savingOffline: 'ይዕቅብ ኣሎ...',
    savedOffline: 'ብዘይ ኢንተርኔት ተዓቂቡ',
    offlineReadyLabel: 'ብዘይ ኢንተርኔት ድሉው',
    savedOfflineToast: 'ጽሑፍን ስእልታትን ንብዘይ ኢንተርኔት ንባብ ተዓቂቦም ኣለዉ',
    savedOfflinePartialToast: 'ጽሑፍ ተዓቂቡ ኣሎ (ገለ ናይ ደገ ስእልታት ተዘሊሎም)',
    offlineSaveErrorToast: 'ንብዘይ ኢንተርኔት ምዕቃብ ኣይተኻእለን',
    removedOfflineToast: 'ጽሑፍ ካብ መኽዘን ብዘይ ኢንተርኔት ተኣልዩ',
    listenBtn: 'ስማዕ',
    pauseListeningBtn: 'ኣቋርጽ',
    resumeListeningBtn: 'ቀጽል',
    stopListeningBtn: 'ደው ኣብል',
    readingAloudLabel: 'ብድምጺ የንብብ ኣሎ',
    speechPausedLabel: 'ንባብ ጠጠው ኢሉ',
    speechUnsupportedToast: 'ኣብዚ ብራውዘር ብድምጺ ምንባብ ኣይድገፍን',
    speechErrorToast: 'ኣብዚ መሳርሒ ድምጺ ክጻወት ኣይከኣለን',
    bookmarkBtn: 'ዕቀብ',
    bookmarkedBtn: 'ተዓቂቡ',
    bookmarkAddedToast: 'ናብ ዝርዝር ንባበይ ተወሲኹ',
    bookmarkRemovedToast: 'ካብ ዝርዝር ንባበይ ተኣልዩ',
    myReadingListTitle: 'ዝርዝር ንባበይ',
    readingListSubtitle: 'ኣብ መሳርሒ ዝተዓቀቡ ትምህርታዊ ጽሑፋት',
    readingListEmpty: 'ክሳብ ሕጂ ዝተዓቀበ ጽሑፍ የለን። ኣብ ዝኾነ ጽሑፍ ምልክት bookmark ጠውቑ።',
    removeFromReadingList: 'ኣልግስ',
    recentHistoryTitle: 'ናይ ቀረባ ታሪኽ',
    recentHistorySubtitle: 'ናይ መወዳእታ 10 ዘንበብኩምዎም ጽሑፋት',
    recentHistoryEmpty: 'ታሪኽ ንባብ የለን። ዝኾነ ጽሑፍ ብምኽፋት ታሪኽኩም ጀምሩ።',
    clearHistoryBtn: 'ኣጽሪ',
    historyClearedToast: 'ታሪኽ ንባብ ተጸርዩ ኣሎ',
    removeFromHistory: 'ካብ ታሪኽ ኣልግስ',
    adminProcessingRequest: 'ምስ Gerd Hub የወሃህድ ኣሎ...',
    adminPleaseWait: 'በጃኹም ክሳብ ዝውዳእ ተጸበዩ',
    adminUploadingAsset: 'ፋይል ይጽዕን ኣሎ...',
    adminDeletingPost: 'ጽሑፍ ይድምስስ ኣሎ...',
    adminSyncingAnalytics: 'ትንተና የሐድስ ኣሎ...',
    adminTabSocial: 'ማሕበራዊ ሚድያ',
    socialHeader: 'ምትእስሳር API ማሕበራዊ ሚድያ',
    socialSubheader:
      'ትምህርታዊ ጽሑፋት ብሓደ ጠውቂ ንምክፋል X፣ LinkedIn እና Facebook ብ OAuth 2.0 ኣተኣሳስሩ።',
    socialAccountsTitle: 'ዝተኣሳሰሩ ሕሳባት',
    socialCallbackLabel: 'URL ምላሽ OAuth',
    socialCopyCallback: 'URL ቅዳሕ',
    socialCallbackCopied: 'URL ምላሽ OAuth ተቐዲሑ',
    socialConnectBtn: 'ሕሳብ ኣተኣሳስር',
    socialDisconnectBtn: 'ኣቋርጽ',
    socialConnectedBadge: 'ተኣሳሲሩ',
    socialNotConnectedBadge: 'ኣይተኣሳሰረን',
    socialSetupRequiredBadge: 'ናይ ሰርቨር መፍትሕ OAuth የድሊ',
    socialEnvHintPrefix: 'ናይ ሰርቨር ቅጥዕታት ኣእትዉ፦',
    socialOneClickTitle: 'ብሓደ ጠውቂ ጽሑፋት ኣካፍሉ',
    socialOneClickSubtitle: 'ዝተሓትመ ጽሑፍ ብቐጥታ ናብ ዝተኣሳሰሩ መድረኻት ስደዱ።',
    socialCustomNoteLabel: 'ተወሳኺ መእተዊ / Hashtag',
    socialCustomNotePlaceholder: 'ሓድሽ መምርሒ መጽናዕቲ ኣብ Gerd Hub! #ትምህርቲ',
    socialTargetPlatformsLabel: 'ቦታታት ምሕታም',
    socialShareNowBtn: 'ብሓደ ጠውቂ ኣካፍል',
    socialNoConnectedWarning: 'ብቐጥታ ንምሕታም እንተወሓደ ሓደ ማሕበራዊ ሕሳብ ኣተኣሳስሩ።',
    socialWebIntentFallback: 'መዳለዊ ክፈት',
    socialAutoShareOnPublish: 'ምስ ተሓትመ ብኡንብኡ ኣካፍል',
    socialRecentSharesTitle: 'ታሪኽ ናይ ቀረባ ምክፋል',
    socialNoSharesYet: 'ክሳብ ሕጂ ብ API ዝተኻፈለ ጽሑፍ የለን።',
    socialLatestBadge: 'ሓድሽ',
    socialShareSuccessToast: 'ጽሑፍ ናብ ዝተኣሳሰሩ ሕሳባት ተኻፊሉ',
    socialSharePartialToast: 'ብገለ ጌጋታት ተኻፊሉ ኣሎ',
    socialDisconnectedToast: 'ማሕበራዊ ሕሳብ ተቋሪጹ',
    socialConnectedToast: 'ሕሳብ ብ OAuth ተኣሳሲሩ',
    socialPopupBlockedToast: 'መስኮት OAuth ንምኽፋት popup ፍቐዱ',
    pdfSearchBtn: 'ኣብ ውሽጢ PDF ድለዩ',
    pdfSearchPlaceholder: 'ቃል ኣብ PDF ድለዩ...',
    pdfSearchPrev: 'ዝሓለፈ',
    pdfSearchNext: 'ዝቕጽል',
    pdfSearchClear: 'ድሌት ኣጽሪ',
    pdfSearchIndexing: 'ገጻት ይፈትሽ ኣሎ...',
    pdfSearchNoMatches: 'ዝተረኽበ የለን',
    pdfSearchMatchesList: 'ኩሎም ዝተረኽቡ',
    heroCarouselLabel: 'ፍሉያት ትሕዝቶታት',
    heroFeaturedStoryBadge: 'ፍሉይ ጽሑፍ',
    heroFeaturedStoryCta: 'ጽሑፍ ኣንብብ',
    heroFeaturedAppBadge: 'ፍሉይ ኣፕ',
    heroFeaturedAppCta: 'ኣፕ ርኣዩ',
    heroFeaturedBookBadge: 'ዲጂታል መጽሓፍ',
    heroFeaturedBookCta: 'መንበቢ ክፈት',
    heroPrevSlide: 'ዝሓለፈ',
    heroNextSlide: 'ዝቕጽል',
    legalSectionTitle: 'ሕጋዊ፣ ብዛዕባናን ሓገዝን',
    privacyPolicyNav: 'ፖሊሲ ብሕትውና',
    privacyPolicyDesc: 'ኩኪስ፣ መወዓውዒ፣ Supabase እና መሰላት ዳታኹም',
    termsOfServiceNav: 'ውዕል ኣገልግሎት',
    termsOfServiceDesc: 'ቅቡል ኣጠቓቕማ፣ መሰል ቅዳሕን ሕግታት መድረኽን',
    aboutContactNav: 'ብዛዕባናን ርኸቡናን',
    aboutContactDesc: 'ዕላማና፣ ኣገልግሎታትን ቀጥታዊ ቅጥዒ መልእኽትን',
    backToHome: 'ናብ Gerd Hub ተመለስ',
    footerTagline:
      'ብቐሊሉ ዝርከቡ ትምህርታዊ ጽሑፋት፣ ዲጂታል PDF፣ ዝተመርጹ ኣፕታትን ናይ ትምህርቲ ሚድያን።',
    contactFormTitle: 'መልእኽቲ ስደዱልና',
    contactFormSubtitle:
      'ሕቶታት፣ ርእይቶ ወይ መዘኻኸሪ መሰል ቅዳሕ — ኣብዚ ጽሓፉልና ወይ ናብ promptdotai@gmail.com ስደዱ።',
    contactNameLabel: 'ስም',
    contactNamePlaceholder: 'ምሉእ ስምኩም',
    contactEmailLabel: 'ኢመይል',
    contactEmailPlaceholder: 'you@example.com',
    contactSubjectLabel: 'ኣርእስቲ',
    contactSubjectPlaceholder: 'ርእይቶ፣ ሕቶ ወይ DMCA',
    contactMessageLabel: 'መልእኽቲ',
    contactMessagePlaceholder: 'መልእኽትኹም ኣብዚ ጽሓፉ...',
    contactSubmitBtn: 'መልእኽቲ ስደድ',
    contactSendingBtn: 'ይልእኽ ኣሎ...',
    contactSuccessToast: 'መልእኽትኹም ናብ Gerd Hub ተላኢኹ ኣሎ',
    contactSentTitle: 'መልእኽቲ በጺሑ ኣሎ',
    contactSentBody: 'ምስ Gerd Hub ስለ ዝተራኸብኩም የቐንየልና። ጉጅለና ብቕልጡፍ ብኢመይል ክምልሰልኩም እዩ።',
    contactSendAnother: 'ካልእ መልእኽቲ ስደድ',
    contactOpenEmailApp: 'ኣፕ ኢመይል ክፈት',
    rateThisTitle: 'ነዚ ትሕዝቶ ደረጃ ሃብዎ',
    ratingSummaryLabel: 'ድምጽታት',
    ratingThanksToast: 'ንዝሃብኩምዎ ደረጃ የቐንየልና',
    relatedResourcesTitle: 'ተዛመድቲ ትሕዝቶታት',
    relatedResourcesSubtitle: 'ተወሰኽቲ ናጻ መምርሒታት፣ ኣፕታትን PDFን ኣብዚ ኣርእስቲ',
    tagsLabel: 'ኣርእስታትን መለለይታትን',
    tagFilterTitle: 'ኣርእስቲ፦',
    clearTagFilter: 'ኣርእስቲ ኣጽሪ',
    shareOnLabel: 'ነዚ ገጽ ኣካፍል',
    smartBannerHeadline: 'ንቕልጡፍ ኣገልግሎትን ብዘይ ኢንተርኔት ምንባብን ኣፕ Gerd Hub ኣውርዱ',
    smartBannerSubtext: 'ናጻ APKን ቅልጡፍ ምጽዓንን ንብዘይ ኢንተርኔት PDF እና መምርሒታት።',
    smartBannerCta: 'ኣፕ ርኸቡ',
    dismissBannerLabel: 'መወዓውዒ ኣፕ ዕጸው',
    pdfDetailsBtn: 'ሓበሬታን ተዛመድትን',
    typeArticleBadge: 'ጽሑፍ',
    typeAppBadge: 'ኣንድሮይድ ኣፕ',
    typeBookBadge: 'መጽሓፍ PDF',
    badgeVerified: 'ዝተረጋገጸ ✓',
    badgeTrending: 'ዝውቱር 🔥',
    badgeNew: 'ሓድሽ',
    viewsLabel: 'ርእይቶታት',
    readsLabel: 'ንባባት',
    continueReadingTitle: 'ንባብ ቀጽሉ',
    continueReadingSubtitle: 'ኣብ PDF እና ጽሑፋት ካብ ዘቋረጽኩምዎ ቀጽሉ',
    resumeBtn: 'ቀጽል',
    pageProgressLabel: 'ገጽ',
    percentReadLabel: 'ተነቢቡ',
    readNowBtn: 'ሕጂ ኣንብብ',
    aboutThisBook: 'ብዛዕባ እዛ መጽሓፍ',
    preparingResourceTitle: 'ውሑስ ትሕዝቶኹም የዳሉ ኣሎ...',
    preparingResourceSubtitle: 'ጽሬትን ቅልጡፍ ምቕራብን የረጋግጽ ኣሎ',
    downloadStartingNow: 'ዝተረጋገጸ ምውራድ APK ይጅምር ኣሎ...',
    openingReaderNow: 'ዝተሓለወ መንበቢ PDF ይኽፈት ኣሎ...',
    secondsLeftSuffix: 'ካልኢት ተሪፉ',
    downloadReadyTitle: 'ምውራድ ተጀሚሩ',
    downloadAgainBtn: 'እንደገና ኣውርድ',
    cancelPrepBtn: 'ስረዝ',
    backToTopLabel: 'ናብ ላዕሊ ተመለስ',
    pdfTocBtn: 'ትሕዝቶ',
    pdfTocTitle: 'መውጽኢ ትሕዝቶን ቅልጡፍ መዝለልን',
    pdfJumpPlaceholder: 'ገጽ #',
    pdfJumpGoBtn: 'ኪድ',
    pdfNoOutlineHint: 'ቅልጡፍ መዝለሊ ክፍልታት ተዳልዮም ኣለዉ',
    pdfReadPercentLabel: 'ተነቢቡ',
    faqTitle: 'ብተደጋጋሚ ዝሕተቱ ሕቶታት (FAQ)',
    faqSubtitle: 'ብዛዕባ ተሰማዕነት፣ ምርግጋጽን ኣጠቓቕማ ብዘይ ኢንተርኔትን ሓጸርቲ መልስታት',
    leaderboardTitle: 'ላዕለዎት ኣበርከትትን ወፍሪ ሪፈራልን',
    leaderboardSubtitle: 'ብምብጻሕ ተጠቀምትን ውጽኢታውነት ሊንክን ዝተሰርዐ',
    colRank: 'ደረጃ',
    colCampaign: 'ኣበርካቲ / ኮድ',
    colConversions: 'ናብ ተጠቀምቲ',
    colConvRate: 'መጠን ለውጢ',
    colTopTarget: 'ቀንዲ መዕለቢ',
    copyPromoBtn: 'መወዓውዒ ቅዳሕ',
    promoCopiedToast: 'መልእኽቲ Telegram/WhatsApp ምስ ሊንክ ሪፈራል ተቐዲሑ ኣሎ!',
    referralWelcomeToast: 'ብዝተረጋገጸ ሊንክ እንቋዕ ብደሓን መጻእኩም — ብናጻ ትሕዝቶ ተሓጎሱ!',
    installDrawerBadge: 'PWA · ዌብ ኣፕ',
    installDrawerTitle: 'ኣፕ Gerd Hub ጽዓኑ',
    installDrawerSubtitle: 'ከም ስሩዕ ኣፕ ካብ መበገሲ ገጽ ብቅልጡፍ 3G ክፈቱ',
    installNowBtn: 'ሕጂ Gerd Hub ጽዓን',
    installFeatureOffline: 'PDF እና መምርሒታት ብዘይ ኢንተርኔት',
    installFeatureFast: 'ቅልጡፍ 3G ምኽፋት',
    installFeatureZeroStore: 'ብዘይ Play Store ምጽባይ',
    installTabAndroid: 'Android Chrome',
    installTabIos: 'iPhone / iPad Safari',
    androidStep1Title: 'ዝርዝር Chrome (⋮) ጠውቑ',
    androidStep1Desc: 'ኣብ ላዕለዋይ የማናይ ኩርናዕ Chrome ዘሎ ሰለስተ ነጥቢ ጠውቑ።',
    androidStep2Title: '"Install app" ወይ "Add to Home screen" ምረጹ',
    androidStep2Desc: 'ኣብቲ ዝርዝር "Install app" ምስ ምልክት Gerd Hub ጠውቑ።',
    androidStep3Title: 'Install ጠዊቕኩም ክፈቱ',
    androidStep3Desc: 'Install ኣረጋግጹ። Gerd Hub ናብ ዝርዝር ኣፕታት ኣንድሮይድ ክውሰኽ እዩ።',
    iosStep1Title: 'ምልክት Share Safari ጠውቑ',
    iosStep1Desc: 'ኣብ ታሕቲ Safari ዘሎ ምልክት Share ጠውቑ።',
    iosStep2Title: '"Add to Home Screen" ምረጹ',
    iosStep2Desc: 'ናብ ታሕቲ ወሪድኩም "Add to Home Screen" ጠውቑ።',
    iosStep3Title: 'ንምርግጋጽ "Add" ጠውቑ',
    iosStep3Desc: 'ኣብ ላዕለዋይ የማን "Add" ጠዊቕኩም ኣብ መበገሲ ገጽ ኣቐምጥዎ።',
    installChromeMenuLabel: 'ዝርዝር Chrome',
    installChromeOptionLabel: 'Install app',
    installModalFooterNote: 'ብ Service Workerን ውሽጣዊ መኽዘንን ብዘይ ኢንተርኔት ይሰርሕ።',
    headerInstallBtn: 'ጽዓን',
    consultingTitle: 'ፍሉይ ምኽሪ (1-ን-1)',
    consultingShortTitle: 'ምኽሪ',
    consultingHeaderBtn: 'ምኽሪ',
    consultingSpotlightDesc:
      'ግምገማ ህንጻ ኣፕ፣ ውጥን Play Storeን ዌብን፣ ከምኡ’ውን ዝተዋደደ ቴክኒካዊ ምኽሪ 1-ን-1 ርኸቡ።',
    consultingStartingFrom: 'ካብ',
    consultingExploreCta: 'ጥቅልላት ርኣዩ',
    consultingBookSessionBtn: 'ቆጸራ ሓዙ',
    consultingTrustGuidance: 'ናይ 1-ን-1 ምኽሪ ክኢላ',
    consultingTrustVerified: 'ዝተረጋገጸ ኣማኻሪ',
    consultingTrustResponse: 'ቅልጡፍ ምላሽ',
    consultingStatusOpen: 'ቆጸራ ክፉት እዩ',
    consultingStatusClosed: 'ቆጸራ ንግዜኡ ተዓጽዩ',
    consultingClosedNotice:
      'ምኽሪ ንግዜኡ ተዓጽዩ ኣሎ። ኣብ ታሕቲ ዘለዉ ጥቅልላት ርኢኹም ድሕሪ ቁሩብ ግዜ ተመለሱ።',
    consultingPopularLabel: 'ዝበዝሐ ተመራጺ',
    consultingPackagesHeading: 'ጥቅልል ምኽርኹም ምረጹ',
    consultingPackagesSubheading:
      'ንጹር ዋጋ ብ ETB እና USD፣ ብ Telebirr፣ CBE Birr፣ ባንክን ኣህጉራዊ ክፍሊትን።',
    consultingBookingTitle: 'ቆጸራ ምኽሪ ሓዙ',
    consultingBookingSubtitle:
      'ሓበሬታኹም ምልኡ፣ ብዝመረጽኩምዎ መገዲ ክፈሉ፣ ከምኡ’ውን መረጋገጺ ቁጽሪ ወይ ስእሊ ደረሰኝ ኣእትዉ።',
    consultingChangePkgBtn: 'ጥቅልል ቀይር',
    consultingFullNameLabel: 'ምሉእ ስም',
    consultingPhoneLabel: 'ቁጽሪ ስልኪ (+251)',
    consultingPhoneHint: 'ቁጽሪ ኢትዮጵያ +251 / 09X ወይ ኣህጉራዊ ይቕበል',
    consultingEmailLabel: 'ኢመይል ኣድራሻ',
    consultingHandleLabel: 'ስም Telegram / WhatsApp',
    consultingDateTimeLabel: 'ዝምረጽ ዕለትን ሰዓትን',
    consultingTopicLabel: 'ኣርእስቲ / ሕቶ',
    consultingTopicPlaceholder:
      'ብዛዕባ ፕሮጀክትኹም፣ ዕላማኹም ወይ ፍሉያት ሕቶታትኩም ግለጹ...',
    consultingPaymentMethodLabel: 'መገዲ ክፍሊት',
    consultingMethodTelebirr: 'Telebirr',
    consultingMethodCbeBirr: 'CBE Birr',
    consultingMethodBank: 'ምስግጋር ባንክ',
    consultingMethodInternational: 'ኣህጉራዊ',
    consultingAccountInstructionsTitle: 'ሓበሬታ ሕሳብ ክፍሊት ኣመሓዳሪ',
    consultingCopyAccountBtn: 'ቅዳሕ',
    consultingAccountCopiedToast: 'ሕሳብ ክፍሊት ተቐዲሑ ኣሎ',
    consultingTxRefLabel: 'መለለዪ ቁጽሪ ክፍሊት (Transaction ID)',
    consultingTxRefPlaceholder: 'ኣብነት፦ TB-9842107 ወይ FT26328...',
    consultingReceiptUploadLabel: 'ስእሊ ደረሰኝ ክፍሊት ጽዓኑ',
    consultingReceiptUploadHint: 'PNG, JPG, WebP, ወይ PDF (ክሳብ 5 MB)',
    consultingUploadingReceipt: 'ደረሰኝ ይጽዕን ኣሎ...',
    consultingReceiptUploadedToast: 'ደረሰኝ ክፍሊት ተጻዒኑ ኣሎ',
    consultingRemoveReceiptBtn: 'ኣልግስ',
    consultingProofRequiredHint:
      'ቆጸራ ንምርግጋጽ Transaction ID ኣእትዉ ወይ ስእሊ ደረሰኝ ጽዓኑ።',
    consultingSubmitBookingBtn: 'ቆጸራን መረጋገጽን ስደድ',
    consultingSubmittingBooking: 'ቆጸራ ይልእኽ ኣሎ...',
    consultingConfirmHeading: 'ቆጸራ ተላኢኹ ኣሎ!',
    consultingConfirmSubheading:
      'ሕቶ ምኽርኹምን መረጋገጺ ክፍሊትን ተመዝጊቡ ኣሎ። ንቅልጡፍ ምርግጋጽ ንኣማኻሪ ኣፍልጡ።',
    consultingBookingRefLabel: 'መለለዪ ቆጸራ',
    consultingStatusPendingLabel: 'ምርግጋጽ ይጽበ ኣሎ',
    consultingConfirmViaBtn: 'ብ Telegram / WhatsApp ኣረጋግጽ',
    consultingOpenTelegramBtn: 'Telegram',
    consultingOpenWhatsAppBtn: 'WhatsApp',
    consultingBackToPackagesBtn: 'ጥቅልላት ርኣዩ',
    consultingDoneBtn: 'ናብ Gerd Hub ተመለስ',
    adminTabConsulting: 'ምኽሪ',
    adminConsultingBookingsTab: 'ቆጸራታት ዓማዊል',
    adminConsultingPackagesTab: 'ጥቅልላት',
    adminConsultingSettingsTab: 'ክፍሊትን ቅጥዕታትን',
    adminConsultingBookingsEmpty: 'ምስዚ መጽረዪ ዝሰማማዕ ቆጸራ የለን።',
    adminConsultingStatusPending: 'ይጽበ ኣሎ',
    adminConsultingStatusConfirmed: 'ተረጋጊጹ',
    adminConsultingStatusCompleted: 'ተዛዚሙ',
    adminConsultingStatusCancelled: 'ተሰሪዙ',
    adminConsultingInspectReceipt: 'ደረሰኝ ርኣዩ',
    adminConsultingStatusUpdated: 'ኩነታት ቆጸራ ተሓዲሱ',
    adminConsultingSettingsSaved: 'ቅጥዕታት ክፍሊት ምኽሪ ተዓቂቡ',
    adminConsultingPackageSaved: 'ጥቅልል ምኽሪ ተዓቂቡ',
    adminConsultingPackageDeleted: 'ጥቅልል ምኽሪ ተኣልዩ',
    consultingTestimonialsTitle: 'ምስክርነትን ርእይቶን ዓማዊል',
    consultingTestimonialsSubtitle:
      'ምስ Gerd Hub ዝሰርሑ ኣማዕበልትን መስረትትን ዝሃብዎ ሓቀኛ ተመኩሮ።',
    verifiedClientBadge: 'ዝተረጋገጸ ዓሚል',
    prevTestimonialBtn: 'ዝሓለፈ ርእይቶ',
    nextTestimonialBtn: 'ዝቕጽል ርእይቶ',
    headerSupportBtn: 'ደግፉ',
    supportSpotlightTitle: 'ናጻ ተልእኾና ደግፉ',
    supportSpotlightSubtitle:
      'Gerd Hub 100% ናጻ ኣፕታት፣ ዝተመርጹ መጻሕፍትን ትምህርታዊ መምርሒታትን ብዘይ ክፍሊት የቕርብ። ሓገዝኩም ወጻኢታት ሰርቨርን ትሕዝቶን ንምሽፋን ይሕግዝ።',
    supportDonateNowBtn: 'ሕጂ ደግፉ',
    supportMonthlyGoalLabel: 'ወርሓዊ ሸቶ ሰርቨርን ናጻ ኣፕታትን',
    supportFundedLabel: 'ዝተኣከበ',
    supportGoalRemainingLabel: 'ዝተረፈ',
    supportModalTitle: 'ን Gerd Hub ደግፉ',
    supportModalSubtitle:
      'ትምህርታዊ ትሕዝቶታት ብናጻ ንምቕጻል ናይ ከባቢ፣ ኣህጉራዊ ወይ ክሪፕቶ መገዲ ክፍሊት ምረጹ።',
    supportTabTelebirr: 'Telebirr (ቴሌብር)',
    supportTabCbe: 'CBE (ንግዲ ባንክ)',
    supportTabPaypal: 'PayPal',
    supportSelectAmountLabel: 'መጠን ሓገዝ ምረጹ ወይ ኣእትዉ',
    supportCustomAmountPlaceholder: 'ካልእ መጠን (ኣብነት፦ 250)',
    supportAccountHolderLabel: 'ዋና ሕሳብ',
    supportTelebirrNumberLabel: 'ቁጽሪ ሞባይል Telebirr',
    supportCopyTelebirrBtn: 'ቁጽሪ ቅዳሕ',
    supportTelebirrCopiedToast: 'ቁጽሪ Telebirr ተቐዲሑ ኣሎ',
    supportDialTelebirrUssd: 'ንምኽፋል *127# ደውሉ',
    supportCbeAccountLabel: 'ቁጽሪ ሕሳብ CBE (13 ኣሃዛት)',
    supportCopyCbeBtn: 'ሕሳብ ቅዳሕ',
    supportCbeCopiedToast: 'ቁጽሪ ሕሳብ CBE ተቐዲሑ ኣሎ',
    supportDialCbeUssd: 'ንምኽፋል *889# ደውሉ',
    supportPaypalDonateBtn: 'ብ PayPal ደግፉ',
    supportCopyPaypalBtn: 'ሊንክ PayPal ቅዳሕ',
    supportPaypalCopiedToast: 'ሊንክ PayPal ተቐዲሑ ኣሎ',
    supportQrCodeLabel: 'ብኣፕ Telebirr ስካን ጌርኩም ክፈሉ',
    supportScanQrHint: 'ኣፕ Telebirr ከፊትኩም "Scan QR" ጠውቑ እሞ ነዚ ኮድ ስካን ግበሩ',
    supportWallTitle: 'መዝገብ ክብሪ ደገፍቲ ማሕበረሰብ',
    supportWallSubtitle: 'ኣብ ኢትዮጵያ ናጻ ትምህርትን ቴክኖሎጅን ንዝድግፉ ኩሎም ልባዊ ምስጋና።',
    supportWallEmpty: 'ኣብ መዝገብ ደገፍትና ቀዳማይ ኩኑ!',
    supportLeavePledgeBtn: 'ኣበርክቶኹም መዝግቡን መልእኽቲ ግደፉን',
    supportPledgeNameLabel: 'ስምኩም',
    supportPledgeAnonymousCheckbox: 'ስመይ ብምስጢር ይተሓዝ',
    supportPledgeAmountLabel: 'ዝተኸፍለ መጠን',
    supportPledgeCurrencyLabel: 'ባጤራ',
    supportPledgeMethodLabel: 'መገዲ ክፍሊት',
    supportPledgeTxRefLabel: 'መለለዪ ቁጽሪ ደረሰኝ (ኣማራጺ)',
    supportPledgeNoteLabel: 'መልእኽቲ ምትብባዕን ምስጋናን',
    supportPledgeNotePlaceholder: 'ኣብነት፦ ናጻ መጻሕፍትን ሶፍትዌርን ምቕራብ ቀጽሉ!',
    supportPledgeReceiptLabel: 'ስእሊ ደረሰኝ ኣተሓሕዙ (ኣማራጺ)',
    supportSubmitPledgeBtn: 'ናብ መዝገብ ደገፍቲ ስደድ',
    supportSubmittingPledge: 'ኣበርክቶ ይልእኽ ኣሎ...',
    supportPledgeSuccessToast: 'የቐንየልና! ኣበርክቶኹም ኣብ መዝገብ ደገፍቲ ተመዝጊቡ ኣሎ',
    adminTabSupport: 'ሓገዝን ክፍሊትን',
    adminSupportSettingsTitle: 'ቅጥዕታት መገዲ ክፍሊትን ሸቶን',
    adminSupportSettingsDesc:
      'Telebirr፣ CBE፣ PayPal፣ Binance፣ Bybit፣ ተወሰኽቲ መገድታትን ወርሓዊ ሸቶን ኣዳልዉ።',
    adminSupportTelebirrPhone: 'ቁጽሪ ስልኪ Telebirr',
    adminSupportTelebirrName: 'ስም ሕሳብ Telebirr',
    adminSupportQrImage: 'ስእሊ QR ኮድ Telebirr',
    adminSupportCbeAccount: 'ቁጽሪ ሕሳብ CBE',
    adminSupportCbeName: 'ስም ሕሳብ CBE',
    adminSupportPaypalUrl: 'URL PayPal.me',
    adminSupportGoalPercent: 'ምዕባለ ወርሓዊ ሸቶ (%)',
    adminSupportGoalTargetEtb: 'ሸቶ መጠን (ETB)',
    adminSupportGoalRaisedEtb: 'ዝተኣከበ መጠን (ETB)',
    adminSupportSaveSettingsBtn: 'ቅጥዕታት ሓገዝ ዕቀብ',
    adminSupportSettingsSaved: 'ቅጥዕታት ሓገዝ ብዓወት ተሓዲሱ',
    adminSupportPledgesTitle: 'ዝተመዝገቡ ኣበርክቶታት',
    adminSupportPledgesDesc: 'ኣብ ህዝባዊ መዝገብ ዝረኣዩ ኣበርክቶታት ኣመሓድሩ።',
    adminSupportStatusApproved: 'ዝተቐበለ',
    adminSupportStatusPending: 'ይጽበ ኣሎ',
    adminSupportStatusRejected: 'ዝተነጸገ',
    adminSupportApproveBtn: 'ኣጽድቕ',
    adminSupportRejectBtn: 'ንጸግ',
    adminSupportDeleteBtn: 'ደምስስ',
    adminSupportNoPledges: 'ክሳብ ሕጂ ዝተላእከ ኣበርክቶ የለን።',
    adminSupportPledgeUpdated: 'ኩነታት ኣበርክቶ ተሓዲሱ',
    adminSupportPledgeDeleted: 'ኣበርክቶ ተኣልዩ',
    supportTabBinance: 'Binance',
    supportTabBybit: 'Bybit',
    supportTabOther: 'ካልኦት መገድታት',
    supportCopyPaypalEmailBtn: 'ኢመይል PayPal ቅዳሕ',
    supportPaypalEmailCopiedToast: 'ኢመይል PayPal ተቐዲሑ ኣሎ',
    cryptoNetworkWarning: 'ክሳራ ንምውጋድ ኣብ ዝተመርጸ ኔትዎርክ USDT ጥራይ ስደዱ።',
    cryptoSelectedNetworkLabel: 'ዝድገፍ ኔትዎርክ',
    binancePayIdLabel: 'Binance Pay ID',
    bybitUidLabel: 'Bybit UID',
    usdtDepositAddressLabel: 'ኣድራሻ ዋሌት USDT',
    copyPayIdBtn: 'Pay ID ቅዳሕ',
    copyUidBtn: 'UID ቅዳሕ',
    copyAddressBtn: 'ኣድራሻ ቅዳሕ',
    copiedPayIdToast: 'Pay ID ተቐዲሑ ኣሎ',
    copiedUidToast: 'UID ተቐዲሑ ኣሎ',
    copiedAddressToast: 'ኣድራሻ ዋሌት USDT ተቐዲሑ ኣሎ',
    scanCryptoQrLabel: 'QR ኮድ ክሪፕቶ ስካን ግበሩ',
    otherMethodsEmptyHint: 'ንግዜኡ ካልኦት ንጡፋት መገድታት ክፍሊት የለዉን።',
    openPaymentLinkBtn: 'ሊንክ ክፍሊት ክፈት',
    copyDetailsBtn: 'ዝርዝር ቅዳሕ',
    copiedDetailsToast: 'ዝርዝር ክፍሊት ተቐዲሑ ኣሎ',
    consultingMethodPaypal: 'PayPal',
    consultingMethodBinance: 'Binance',
    consultingMethodBybit: 'Bybit',
    consultingMethodCustom: 'ካልኦት መገድታት',
    customPaymentMethodsTitle: 'ተወሰኽቲ ናይ ክፍሊት መገድታት',
    customPaymentMethodsDesc:
      'ተወሰኽቲ ናይ ከባቢ ባንክታት፣ ዋሌታት ወይ ሊንክታት ክፍሊት ወስኹ (ኣብነት፦ Bank of Abyssinia፣ AwashBirr፣ Chapa፣ Wise)።',
    addCustomMethodBtn: 'ሓድሽ መገዲ ክፍሊት ወስኽ',
    customMethodNameLabel: 'ስም መገዲ ክፍሊት',
    customMethodAccountLabel: 'ሕሳብ / ኣድራሻ / ሊንክ ክፍሊት',
    customMethodInstructionsLabel: 'መምርሒ (ኣማራጺ)',
    customMethodActiveLabel: 'ንጡፍ',
    customMethodActiveBadge: 'ንጡፍ (ንደገፍቲ ይርአ)',
    customMethodInactiveBadge: 'ሕቡእ (ዘይንጡፍ)',
    quickAddPresetLabel: 'ቅልጡፍ መወሰኺ፦',
    duplicateBtn: 'ኣባዝሕ',
    moveUpBtn: 'ንላዕሊ ኣግዕዝ',
    moveDownBtn: 'ንታሕቲ ኣግዕዝ',
    previewDonorView: 'ምርኢት ደገፍቲ',
    noCustomMethodsHint: 'ክሳብ ሕጂ ተወሳኺ መገዲ ክፍሊት ኣይተወሰኸን። ንምፍጣር ነዚ መጠወቒ ተጠቐሙ።',
    adminQrUrlPlaceholder: 'https://... ወይ ስእሊ QR ጽዓን',
    cryptoTickerTitle: 'ቀጥታዊ ዋጋ ዕዳጋ ክሪፕቶ',
    cryptoTickerSubtitle: 'ቀጥታዊ ሽርፊ USDTን ምንጽጻር ዋጋ ባጤራታትን',
    cryptoLiveBadge: 'ቀጥታዊ ዕዳጋ',
    cryptoDataSource: 'CoinGecko እና Binance Public Feed',
    cryptoUsdtPeg: 'ቀዋሚ ዋጋ USDT',
    cryptoRefreshTooltip: 'ቀጥታዊ ዋጋ ኣሐድስ',
    cryptoConverterTitle: 'ቀጥታዊ መሕሰቢ ዋጋ',
    cryptoConverterDesc: 'ሓገዝ ቅድሚ ምልኣኽኩም መጠን USDT ብቅርሺ (ETB) እና USD ክንደይ ከምዝኾነ ርኣዩ።',
    cryptoEnterAmountLabel: 'መጠን ሓገዝ USDT',
    cryptoEquivalentValue: 'ግምታዊ ቀጥታዊ ዋጋ',
    cryptoApplyToPledgeBtn: 'ነዚ መጠን ኣብ ቅጥዒ ተጠቐመሉ',
    cryptoQuickPresets: 'ቅልጡፍ መጠናት USDT፦',
    cryptoUpdatedJustNow: 'ሕጂ ተሓዲሱ',
    dataSaverTitle: 'መቖጠቢ ዳታ',
    dataSaverDesc: 'ዳታ ሞባይል ንምቑጣብ ዓበይቲ ስእልታትን ቪድዮታትን ብኣውቶማቲክ ኣይጽዕንን። ንምርኣይ ጠውቑ።',
    dataSaverActive: 'ንጡፍ እዩ (~85% ዳታ ይቑጥብ)',
    dataSaverDisabled: 'ተዓጽዩ (ጽሩይ ሚድያ ብኣውቶማቲክ ይጽዓን)',
    offlineLibraryTitle: 'ቤተ-መጻሕፍቲ ብዘይ ኢንተርኔት',
    offlineLibrarySubtitle: '100% ብዘይ ኢንተርኔት ዝርከቡ ትምህርታዊ ትሕዝቶታት',
    offlineSaveBtn: 'ንብዘይ ኢንተርኔት ዕቀብ',
    offlineSavedBadge: 'ብዘይ ኢንተርኔት ተዓቂቡ ✓',
    requestResourceTitle: 'ኣፕ ወይ መጽሓፍ ሕተቱ',
    requestResourceBtn: 'ትሕዝቶ ሕተት',
    telegramBroadcastBtn: 'ፈነወ Telegram',
    downloadApkDirectBtn: 'Android APK ብቐጥታ ኣውርድ',
  },
};

