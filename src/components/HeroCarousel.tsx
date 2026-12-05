import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, BookOpen, ChevronLeft, ChevronRight, Newspaper, Smartphone } from 'lucide-react';
import { I18N } from '../i18n';
import { AppItem, AppLanguage, BookItem, NewsItem } from '../types';
import { getLocalizedApp, getLocalizedBook, getLocalizedNews } from '../utils/localize';
import { getAppPath, getBookPath, getPostPath } from '../utils/seo';

interface HeroCarouselProps {
  lang: AppLanguage;
  news: NewsItem[];
  apps: AppItem[];
  books: BookItem[];
  onOpenNews: (item: NewsItem) => void;
  onOpenApp: (item: AppItem) => void;
  onOpenBook: (item: BookItem) => void;
  onNavigateTab: (kind: 'news' | 'apps' | 'books') => void;
}

interface HeroSlide {
  id: string;
  badge: string;
  categoryMeta: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  imageUrl: string;
  icon: React.ReactNode;
  href?: string;
  onAction: () => void;
}

export const HeroCarousel: React.FC<HeroCarouselProps> = ({
  lang,
  news,
  apps,
  books,
  onOpenNews,
  onOpenApp,
  onOpenBook,
  onNavigateTab,
}) => {
  const t = I18N[lang];
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  const isRtl = lang === 'ar';

  const slides = useMemo<HeroSlide[]>(() => {
    const featuredNews = news[0];
    const featuredApp = apps[0];
    const featuredBook = books[0];
    const locNews = featuredNews ? getLocalizedNews(featuredNews, lang) : null;
    const locApp = featuredApp ? getLocalizedApp(featuredApp, lang) : null;
    const locBook = featuredBook ? getLocalizedBook(featuredBook, lang) : null;

    return [
      {
        id: 'hero-blog',
        badge: t.heroFeaturedStoryBadge,
        categoryMeta: locNews?.category || t.navBlog,
        title: locNews?.title || t.latestBlogTitle,
        subtitle: locNews?.excerpt || t.latestBlogSubtitle,
        ctaLabel: t.heroFeaturedStoryCta,
        imageUrl: '/src/assets/images/hero_education_hub_1795385179294.jpg',
        icon: <Newspaper className="w-3.5 h-3.5" />,
        href: featuredNews ? getPostPath(featuredNews) : '/blog',
        onAction: () =>
          featuredNews ? onOpenNews(featuredNews) : onNavigateTab('news'),
      },
      {
        id: 'hero-apps',
        badge: t.heroFeaturedAppBadge,
        categoryMeta: locApp?.category || t.navApps,
        title: locApp?.title || t.featuredAppsTitle,
        subtitle: locApp?.description || t.featuredAppsSubtitle,
        ctaLabel: t.heroFeaturedAppCta,
        imageUrl: '/src/assets/images/hero_mobile_apps_1795385179946.jpg',
        icon: <Smartphone className="w-3.5 h-3.5" />,
        href: featuredApp ? getAppPath(featuredApp) : '/apps',
        onAction: () =>
          featuredApp ? onOpenApp(featuredApp) : onNavigateTab('apps'),
      },
      {
        id: 'hero-books',
        badge: t.heroFeaturedBookBadge,
        categoryMeta: locBook?.author || t.navBooks,
        title: locBook?.title || t.digitalBooksTitle,
        subtitle: locBook?.description || t.digitalBooksSubtitle,
        ctaLabel: t.heroFeaturedBookCta,
        imageUrl: '/src/assets/images/hero_digital_library_1795385179732.jpg',
        icon: <BookOpen className="w-3.5 h-3.5" />,
        href: featuredBook ? getBookPath(featuredBook) : '/books',
        onAction: () =>
          featuredBook ? onOpenBook(featuredBook) : onNavigateTab('books'),
      },
    ];
  }, [news, apps, books, lang, t, onOpenNews, onOpenApp, onOpenBook, onNavigateTab]);

  const goTo = useCallback(
    (next: number) => {
      const len = slides.length;
      setActiveIndex(((next % len) + len) % len);
    },
    [slides.length]
  );

  useEffect(() => {
    if (isPaused) return;
    if (
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [isPaused, slides.length]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
    touchStartYRef.current = e.touches[0]?.clientY ?? null;
    setIsPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const startX = touchStartXRef.current;
    const startY = touchStartYRef.current;
    const endX = e.changedTouches[0]?.clientX ?? null;
    const endY = e.changedTouches[0]?.clientY ?? null;
    touchStartXRef.current = null;
    touchStartYRef.current = null;
    setIsPaused(false);

    if (startX === null || endX === null) return;
    const dx = endX - startX;
    const dy = startY !== null && endY !== null ? Math.abs(endY - startY) : 0;
    if (Math.abs(dx) > 42 && Math.abs(dx) > dy) {
      const forward = isRtl ? dx > 0 : dx < 0;
      goTo(forward ? activeIndex + 1 : activeIndex - 1);
    }
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label={t.heroCarouselLabel}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative rounded-[20px] overflow-hidden border border-slate-200/80 dark:border-white/10 bg-[#0B0F19] shadow-xl shadow-slate-900/10 dark:shadow-black/50"
    >
      {/* Ambient Emerald Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-16 w-64 h-64 rounded-full bg-emerald-500/20 blur-3xl z-10"
      />

      {/* Horizontal Swipeable Slide Track */}
      <div
        className="flex transition-transform duration-300 ease-out will-change-transform"
        style={{ transform: `translateX(${isRtl ? '' : '-'}${activeIndex * 100}%)` }}
      >
        {slides.map((slide) => {
          const imgFailed = Boolean(failedImages[slide.id]);
          return (
            <div
              key={slide.id}
              className="relative w-full shrink-0 min-h-[250px] sm:min-h-[300px] lg:min-h-[340px] flex flex-col justify-end"
            >
              {!imgFailed ? (
                <img
                  src={slide.imageUrl}
                  alt={`${slide.title} — ${slide.categoryMeta}`}
                  width={1280}
                  height={720}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedImages((prev) => ({ ...prev, [slide.id]: true }))
                  }
                  className="absolute inset-0 w-full h-full object-cover"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-[#121826] via-[#0B0F19] to-emerald-950/80" />
              )}

              {/* Contrast Scrims */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0B0F19]/95 via-[#0B0F19]/60 to-[#0B0F19]/20"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r rtl:bg-gradient-to-l from-[#0B0F19]/85 via-[#0B0F19]/35 to-transparent"
              />

              {/* Foreground Content */}
              <div className="relative z-10 p-5 sm:p-7 lg:p-8 max-w-2xl space-y-2.5 sm:space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/20 backdrop-blur-md border border-emerald-400/30 text-emerald-300 text-[11px] font-semibold tracking-wide">
                    {slide.icon}
                    <span>{slide.badge}</span>
                  </span>
                  <span className="text-xs font-medium text-slate-300/90">
                    {slide.categoryMeta}
                  </span>
                </div>

                <h2 className="font-display font-bold text-xl sm:text-2xl lg:text-3xl tracking-tight text-white text-balance line-clamp-2">
                  {slide.href ? (
                    <a
                      href={slide.href}
                      onClick={(e) => {
                        e.preventDefault();
                        slide.onAction();
                      }}
                      className="hover:underline focus:outline-none focus-visible:underline text-inherit"
                    >
                      {slide.title}
                    </a>
                  ) : (
                    slide.title
                  )}
                </h2>

                <p className="text-xs sm:text-sm text-slate-200/90 line-clamp-2 max-w-xl leading-relaxed">
                  {slide.subtitle}
                </p>

                <div className="pt-1 flex items-center gap-3">
                  {slide.href ? (
                    <a
                      href={slide.href}
                      onClick={(e) => {
                        e.preventDefault();
                        slide.onAction();
                      }}
                      className="min-h-[44px] px-4 sm:px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-lg shadow-emerald-950/40 active:scale-[0.98] transition-all duration-200 cursor-pointer whitespace-nowrap"
                    >
                      <span>{slide.ctaLabel}</span>
                      <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={slide.onAction}
                      className="min-h-[44px] px-4 sm:px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-lg shadow-emerald-950/40 active:scale-[0.98] transition-all duration-200 cursor-pointer whitespace-nowrap"
                    >
                      <span>{slide.ctaLabel}</span>
                      <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Arrow Controls */}
      <div className="hidden sm:flex items-center gap-1.5 absolute top-4 end-4 z-20">
        <button
          type="button"
          onClick={() => goTo(activeIndex - 1)}
          aria-label={t.heroPrevSlide}
          className="w-11 h-11 rounded-xl bg-[#0B0F19]/60 hover:bg-[#0B0F19]/85 backdrop-blur-md border border-white/15 text-white flex items-center justify-center active:scale-95 transition-all duration-200 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
        </button>
        <button
          type="button"
          onClick={() => goTo(activeIndex + 1)}
          aria-label={t.heroNextSlide}
          className="w-11 h-11 rounded-xl bg-[#0B0F19]/60 hover:bg-[#0B0F19]/85 backdrop-blur-md border border-white/15 text-white flex items-center justify-center active:scale-95 transition-all duration-200 cursor-pointer"
        >
          <ChevronRight className="w-4 h-4 rtl:rotate-180" />
        </button>
      </div>

      {/* Slide Dots Indicator */}
      <div className="absolute bottom-2 end-3 sm:bottom-4 sm:end-5 z-20 flex items-center">
        {slides.map((slide, idx) => {
          const active = idx === activeIndex;
          return (
            <button
              key={slide.id}
              type="button"
              onClick={() => goTo(idx)}
              aria-label={`Slide ${idx + 1}`}
              aria-current={active ? 'true' : undefined}
              className="min-w-[44px] min-h-[44px] -mx-2 flex items-center justify-center cursor-pointer"
            >
              <span
                className={`h-2 rounded-full transition-all duration-200 ${
                  active
                    ? 'w-7 bg-emerald-400'
                    : 'w-2 bg-white/40 hover:bg-white/70'
                }`}
              />
            </button>
          );
        })}
      </div>
    </section>
  );
};
