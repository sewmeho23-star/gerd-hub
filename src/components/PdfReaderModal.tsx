import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import type { TextItem } from 'pdfjs-dist/types/src/display/api';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Info,
  List,
  Search,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { I18N } from '../i18n';
import { pickLangText } from '../utils/localize';
import { AppItem, AppLanguage, BookItem, NewsItem } from '../types';
import { findRelatedResources, generateBookFaqs, getBookPath, getBookTags } from '../utils/seo';
import { sanitizeUrl } from '../utils/sanitize';
import {
  FaqAccordionSection,
  RelatedResourcesSection,
  SeoTagChips,
  SocialShareBar,
  StarRatingWidget,
} from './RetentionBlocks';

try {
  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
} catch {
  // Older WebViews may restrict worker globals until fallback mode initializes
}

interface PdfReaderModalProps {
  book: BookItem;
  initialPage?: number;
  allNews?: NewsItem[];
  allApps?: AppItem[];
  allBooks?: BookItem[];
  onClose: () => void;
  onPageProgress?: (book: BookItem, currentPage: number, totalPages: number) => void;
  onOpenNews?: (item: NewsItem) => void;
  onOpenApp?: (item: AppItem) => void;
  onOpenBook?: (item: BookItem) => void;
  onSelectTag?: (tag: string) => void;
  onRatingUpdated?: () => void;
  onToast: (message: string, variant?: 'info' | 'success' | 'warning' | 'error') => void;
  lang?: AppLanguage;
}

interface PdfTocEntry {
  id: string;
  title: string;
  pageNumber: number;
  level: number;
}

interface TextSpan {
  start: number;
  end: number;
  item: TextItem;
}

interface IndexedPdfPage {
  pageNumber: number;
  fullText: string;
  lowerText: string;
  spans: TextSpan[];
}

interface PdfSearchMatch {
  id: string;
  pageNumber: number;
  startOffset: number;
  endOffset: number;
  prefix: string;
  matchText: string;
  suffix: string;
}

function isTextItem(entry: unknown): entry is TextItem {
  return Boolean(
    entry &&
      typeof entry === 'object' &&
      'str' in entry &&
      typeof (entry as TextItem).str === 'string' &&
      Array.isArray((entry as TextItem).transform)
  );
}

function buildIndexedPage(pageNumber: number, rawItems: unknown[]): IndexedPdfPage {
  let fullText = '';
  const spans: TextSpan[] = [];
  let prevEndedWithSpace = true;

  for (const raw of rawItems) {
    if (!isTextItem(raw)) continue;
    const str = raw.str;
    if (!str) {
      if (raw.hasEOL && !prevEndedWithSpace) {
        fullText += ' ';
        prevEndedWithSpace = true;
      }
      continue;
    }

    const startsWithSpace = /^\s/.test(str);
    if (!prevEndedWithSpace && !startsWithSpace && fullText.length > 0) {
      fullText += ' ';
    }

    const start = fullText.length;
    fullText += str;
    const end = fullText.length;
    spans.push({ start, end, item: raw });

    if (raw.hasEOL && !/\s$/.test(str)) {
      fullText += ' ';
      prevEndedWithSpace = true;
    } else {
      prevEndedWithSpace = /\s$/.test(str);
    }
  }

  return {
    pageNumber,
    fullText,
    lowerText: fullText.toLowerCase(),
    spans,
  };
}

export const PdfReaderModal: React.FC<PdfReaderModalProps> = ({
  book,
  initialPage = 1,
  allNews = [],
  allApps = [],
  allBooks = [],
  onClose,
  onPageProgress,
  onOpenNews,
  onOpenApp,
  onOpenBook,
  onSelectTag,
  onRatingUpdated,
  onToast,
  lang = 'en',
}) => {
  const t = I18N[lang];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const viewportScrollRef = useRef<HTMLDivElement | null>(null);
  const detailsSectionRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const pdfDocRef = useRef<pdfjsLib.PDFDocumentProxy | null>(null);
  const pageIndexRef = useRef<Map<number, IndexedPdfPage>>(new Map());
  const onPageProgressRef = useRef(onPageProgress);
  onPageProgressRef.current = onPageProgress;

  const shareUrl = `${window.location.origin}${getBookPath(book)}`;
  const bookTags = getBookTags(book);
  const relatedResources = findRelatedResources(
    'book',
    book.id,
    { news: allNews, apps: allApps, books: allBooks },
    4
  );

  const safeInitialPage = Number.isFinite(initialPage) && initialPage > 0 ? Math.floor(initialPage) : 1;
  const [currentPage, setCurrentPage] = useState(safeInitialPage);
  const [totalPages, setTotalPages] = useState(Math.max(1, Number(book.page_count) || 1));
  const [pageJumpInput, setPageJumpInput] = useState(() => String(safeInitialPage));
  const [tocOpen, setTocOpen] = useState(false);
  const [outlineItems, setOutlineItems] = useState<PdfTocEntry[]>([]);
  const [hasEmbeddedOutline, setHasEmbeddedOutline] = useState(false);
  const [scale, setScale] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 640 ? 0.95 : 1.25
  );
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [retryNonce, setRetryNonce] = useState(0);

  // Local in-PDF search state
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [indexingText, setIndexingText] = useState(false);
  const [indexedVersion, setIndexedVersion] = useState(0);
  const [activeMatchIndex, setActiveMatchIndex] = useState(0);
  const [showMatchesList, setShowMatchesList] = useState(false);

  const openSearchBar = useCallback(() => {
    setSearchOpen(true);
    window.setTimeout(() => {
      searchInputRef.current?.focus();
      searchInputRef.current?.select();
    }, 30);
  }, []);

  // Index all PDF pages lazily on first search open or query input
  useEffect(() => {
    const doc = pdfDocRef.current;
    if (!doc || loading || errorMsg) return;
    if (!searchOpen && !searchQuery.trim()) return;
    if (pageIndexRef.current.size >= doc.numPages) return;

    let cancelled = false;
    setIndexingText(true);

    const indexDocument = async () => {
      try {
        for (let pageNum = 1; pageNum <= doc.numPages; pageNum += 1) {
          if (cancelled) return;
          if (pageIndexRef.current.has(pageNum)) continue;
          const page = await doc.getPage(pageNum);
          if (cancelled) return;
          const content = await page.getTextContent();
          if (cancelled) return;
          pageIndexRef.current.set(pageNum, buildIndexedPage(pageNum, content.items));
        }
        if (!cancelled) {
          setIndexedVersion((v) => v + 1);
        }
      } catch {
        // Non-fatal if a PDF page has unreadable text stream
      } finally {
        if (!cancelled) {
          setIndexingText(false);
        }
      }
    };

    void indexDocument();
    return () => {
      cancelled = true;
    };
  }, [searchOpen, searchQuery, loading, errorMsg, totalPages]);

  // Compute all matches across indexed pages
  const matches = useMemo<PdfSearchMatch[]>(() => {
    const trimmed = searchQuery.trim().toLowerCase();
    if (!trimmed || indexedVersion < 0) return [];

    const found: PdfSearchMatch[] = [];
    for (let pageNum = 1; pageNum <= totalPages; pageNum += 1) {
      const pageData = pageIndexRef.current.get(pageNum);
      if (!pageData || !pageData.lowerText) continue;

      let fromIdx = 0;
      let matchIdxOnPage = 0;
      while (fromIdx < pageData.lowerText.length) {
        const hit = pageData.lowerText.indexOf(trimmed, fromIdx);
        if (hit === -1) break;

        const endOffset = hit + trimmed.length;
        const snippetStart = Math.max(0, hit - 32);
        const snippetEnd = Math.min(pageData.fullText.length, endOffset + 40);

        found.push({
          id: `${pageNum}-${matchIdxOnPage}-${hit}`,
          pageNumber: pageNum,
          startOffset: hit,
          endOffset,
          prefix:
            (snippetStart > 0 ? '…' : '') +
            pageData.fullText.slice(snippetStart, hit),
          matchText: pageData.fullText.slice(hit, endOffset),
          suffix:
            pageData.fullText.slice(endOffset, snippetEnd) +
            (snippetEnd < pageData.fullText.length ? '…' : ''),
        });

        matchIdxOnPage += 1;
        fromIdx = hit + Math.max(1, trimmed.length);
      }
    }
    return found;
  }, [searchQuery, totalPages, indexedVersion]);

  // Jump to first match from current page onward whenever query or index updates
  useEffect(() => {
    if (matches.length === 0) {
      setActiveMatchIndex(0);
      return;
    }
    const nearestIdx = matches.findIndex((m) => m.pageNumber >= currentPage);
    const targetIdx = nearestIdx !== -1 ? nearestIdx : 0;
    setActiveMatchIndex(targetIdx);
    const targetPage = matches[targetIdx].pageNumber;
    if (targetPage !== currentPage) {
      setCurrentPage(targetPage);
    }
    // Intentionally react only when query / search indexing changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery, indexedVersion]);

  const activeMatch = matches[activeMatchIndex] ?? null;

  const goToMatch = useCallback(
    (nextIndex: number) => {
      if (matches.length === 0) return;
      const wrapped = ((nextIndex % matches.length) + matches.length) % matches.length;
      setActiveMatchIndex(wrapped);
      const targetPage = matches[wrapped].pageNumber;
      if (targetPage !== currentPage) {
        setCurrentPage(targetPage);
      }
    },
    [matches, currentPage]
  );

  useEffect(() => {
    document.body.classList.add('pdf-protected-mode');

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditingInput =
        target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA';
      const key = e.key.toLowerCase();

      if ((e.ctrlKey || e.metaKey) && key === 'f') {
        e.preventDefault();
        openSearchBar();
        return;
      }

      if (e.key === 'Escape') {
        if (searchOpen) {
          e.preventDefault();
          setSearchOpen(false);
          setShowMatchesList(false);
        } else {
          onClose();
        }
        return;
      }

      if (!isEditingInput) {
        if (e.key === 'ArrowRight') {
          setCurrentPage((p) => Math.min(totalPages, p + 1));
          return;
        }
        if (e.key === 'ArrowLeft') {
          setCurrentPage((p) => Math.max(1, p - 1));
          return;
        }
      }

      if (
        (e.ctrlKey || e.metaKey) &&
        (['s', 'p', 'u'].includes(key) || (!isEditingInput && ['c', 'a'].includes(key)))
      ) {
        e.preventDefault();
        onToast('Copy, save, and print are disabled in Read-Only mode.', 'warning');
      }
    };

    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () => {
      document.body.classList.remove('pdf-protected-mode');
      window.removeEventListener('keydown', onKeyDown, { capture: true });
      if (pdfDocRef.current) {
        const prevDoc = pdfDocRef.current;
        pdfDocRef.current = null;
        prevDoc.cleanup().catch(() => {});
        (prevDoc as unknown as { destroy?: () => Promise<void> }).destroy?.().catch(() => {});
      }
    };
  }, [onClose, onToast, totalPages, searchOpen, openSearchBar]);

  useEffect(() => {
    setPageJumpInput(String(currentPage));
    if (!loading && totalPages > 0) {
      onPageProgressRef.current?.(book, currentPage, totalPages);
    }
  }, [book, currentPage, totalPages, loading]);

  const jumpToPageNumber = useCallback(
    (rawPage: number) => {
      if (!Number.isFinite(rawPage)) return;
      const clamped = Math.max(1, Math.min(totalPages, Math.floor(rawPage)));
      setCurrentPage(clamped);
      setPageJumpInput(String(clamped));
    },
    [totalPages]
  );

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setErrorMsg(null);
    pageIndexRef.current.clear();
    setIndexedVersion(0);
    setSearchQuery('');
    setShowMatchesList(false);
    setOutlineItems([]);
    setHasEmbeddedOutline(false);

    const safePdfUrl = sanitizeUrl(book.pdf_url, { allowBlob: true });
    if (!safePdfUrl) {
      setLoading(false);
      setErrorMsg(t.unableToLoadPdf);
      return;
    }

    const loadingTask = pdfjsLib.getDocument({ url: safePdfUrl, disableAutoFetch: false });
    loadingTask.promise
      .then(async (doc) => {
        if (cancelled) {
          doc.cleanup().catch(() => {});
          (doc as unknown as { destroy?: () => Promise<void> }).destroy?.().catch(() => {});
          return;
        }
        pdfDocRef.current = doc;
        setTotalPages(Math.max(1, doc.numPages || 1));
        const startPage = Math.max(1, Math.min(doc.numPages || 1, safeInitialPage));
        setCurrentPage(startPage);
        setPageJumpInput(String(startPage));
        setLoading(false);

        // Extract real Table of Contents outline if embedded in PDF
        try {
          const rawOutline = await doc.getOutline();
          if (cancelled) return;
          if (rawOutline && rawOutline.length > 0) {
            const collected: PdfTocEntry[] = [];
            const walk = async (
              nodes: Array<{ title: string; dest: string | unknown[] | null; items?: unknown[] }>,
              level: number
            ) => {
              for (let i = 0; i < nodes.length; i += 1) {
                if (cancelled || collected.length >= 60) return;
                const node = nodes[i];
                let resolvedPage = 1;
                try {
                  let destArr = node.dest;
                  if (typeof destArr === 'string') {
                    destArr = await doc.getDestination(destArr);
                  }
                  if (Array.isArray(destArr) && destArr[0]) {
                    const pageIdx = await doc.getPageIndex(destArr[0] as Parameters<typeof doc.getPageIndex>[0]);
                    resolvedPage = pageIdx + 1;
                  }
                } catch {
                  resolvedPage = 1;
                }
                collected.push({
                  id: `toc-${level}-${i}-${resolvedPage}`,
                  title: node.title || `Section ${collected.length + 1}`,
                  pageNumber: resolvedPage,
                  level,
                });
                if (Array.isArray(node.items) && node.items.length > 0) {
                  await walk(
                    node.items as Array<{ title: string; dest: string | unknown[] | null; items?: unknown[] }>,
                    Math.min(2, level + 1)
                  );
                }
              }
            };
            await walk(
              rawOutline as Array<{ title: string; dest: string | unknown[] | null; items?: unknown[] }>,
              0
            );
            if (!cancelled && collected.length > 0) {
              setOutlineItems(collected);
              setHasEmbeddedOutline(true);
              return;
            }
          }
        } catch {
          // Non-fatal fallback to generated milestone sections
        }

        // Generated quick-jump section milestones when PDF has no embedded outline
        if (!cancelled) {
          const milestones: PdfTocEntry[] = [];
          const count = doc.numPages;
          const step = count <= 8 ? 1 : Math.max(2, Math.floor(count / 6));
          for (let p = 1; p <= count; p += step) {
            milestones.push({
              id: `mile-${p}`,
              title: p === 1 ? `${t.pageLabel} 1 · Start` : `${t.pageLabel} ${p}`,
              pageNumber: p,
              level: 0,
            });
          }
          if (milestones[milestones.length - 1]?.pageNumber !== count) {
            milestones.push({
              id: `mile-${count}`,
              title: `${t.pageLabel} ${count} · End`,
              pageNumber: count,
              level: 0,
            });
          }
          setOutlineItems(milestones);
          setHasEmbeddedOutline(false);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setLoading(false);
        setErrorMsg(err instanceof Error ? err.message : t.unableToLoadPdf);
      });

    return () => {
      cancelled = true;
      loadingTask.destroy().catch(() => {});
    };
  }, [book.pdf_url, safeInitialPage, retryNonce, t.pageLabel, t.unableToLoadPdf]);

  useEffect(() => {
    let cancelled = false;
    const doc = pdfDocRef.current;
    const canvas = canvasRef.current;
    if (!doc || !canvas || loading || errorMsg) return;

    const drawPage = async () => {
      try {
        const page = await doc.getPage(currentPage);
        if (cancelled) return;
        const viewport = page.getViewport({ scale });
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setErrorMsg(t.unableToLoadPdf);
          return;
        }

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        await page.render({ canvas, canvasContext: ctx, viewport }).promise;
        if (cancelled) return;

        // Draw search highlights on canvas (read-only safe, no DOM text layer)
        const pageMatches = matches.filter((m) => m.pageNumber === currentPage);
        const indexedPage = pageIndexRef.current.get(currentPage);
        let activeHighlightY: number | null = null;

        if (pageMatches.length > 0 && indexedPage) {
          ctx.save();
          for (const match of pageMatches) {
            const isActive = activeMatch?.id === match.id;
            for (const span of indexedPage.spans) {
              if (span.end <= match.startOffset || span.start >= match.endOffset) {
                continue;
              }
              const len = Math.max(1, span.item.str.length);
              const localStart = Math.max(0, match.startOffset - span.start);
              const localEnd = Math.min(len, match.endOffset - span.start);

              const tx = pdfjsLib.Util.transform(
                viewport.transform,
                span.item.transform
              );
              const itemWidthPx = (span.item.width || 0) * viewport.scale;
              const fontHeightPx =
                Math.hypot(tx[2], tx[3]) ||
                (span.item.height || 12) * viewport.scale;

              const fracStart = localStart / len;
              const fracEnd = localEnd / len;
              const rectX = tx[4] + fracStart * itemWidthPx - 1.5;
              const rectW = Math.max(6, (fracEnd - fracStart) * itemWidthPx + 3);
              const rectY = tx[5] - fontHeightPx * 0.88;
              const rectH = fontHeightPx * 1.12;

              ctx.fillStyle = isActive
                ? 'rgba(16, 185, 129, 0.38)'
                : 'rgba(250, 204, 21, 0.36)';
              ctx.fillRect(rectX, rectY, rectW, rectH);

              if (isActive) {
                ctx.strokeStyle = 'rgba(5, 150, 105, 0.95)';
                ctx.lineWidth = 1.5;
                ctx.strokeRect(rectX, rectY, rectW, rectH);
                if (activeHighlightY === null) {
                  activeHighlightY = rectY;
                }
              }
            }
          }
          ctx.restore();

          if (activeHighlightY !== null && viewportScrollRef.current) {
            const scroller = viewportScrollRef.current;
            const desiredTop = Math.max(0, activeHighlightY - scroller.clientHeight * 0.35);
            scroller.scrollTo({ top: desiredTop, behavior: 'smooth' });
          }
        }

        // Subtle diagonal canvas watermark
        ctx.save();
        ctx.translate(viewport.width / 2, viewport.height / 2);
        ctx.rotate(-Math.PI / 6);
        ctx.font = `600 ${Math.max(14, Math.round(viewport.width * 0.026))}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillStyle = 'rgba(100, 116, 139, 0.14)';
        ctx.textAlign = 'center';
        const stepX = Math.max(220, viewport.width * 0.45);
        const stepY = Math.max(140, viewport.height * 0.22);
        for (let y = -viewport.height; y <= viewport.height; y += stepY) {
          for (let x = -viewport.width; x <= viewport.width; x += stepX) {
            ctx.fillText('Gerd Hub · Protected Canvas', x, y);
          }
        }
        ctx.restore();
      } catch (err) {
        if (!cancelled) {
          setErrorMsg(err instanceof Error ? err.message : 'Page render failed.');
        }
      }
    };

    void drawPage();
    return () => {
      cancelled = true;
    };
  }, [currentPage, scale, loading, errorMsg, matches, activeMatch?.id]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`PDF Reader: ${book.title}`}
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
      className="fixed inset-0 z-[80] flex flex-col bg-[#0B0F19] text-slate-100 protected-surface pt-safe pb-safe"
    >
      {/* Reader Header */}
      <div className="h-14 sm:h-16 px-3 sm:px-6 bg-[#121826]/95 backdrop-blur-xl border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
        <div className="min-w-0 flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-slate-200 active:scale-95 transition-all duration-150 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h2 className="font-display font-semibold text-sm sm:text-base text-slate-100 truncate">
              {book.title}
            </h2>
            <p className="text-xs text-slate-400 truncate">
              {book.author} · {Math.round((currentPage / Math.max(1, totalPages)) * 100)}% {t.pdfReadPercentLabel}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setTocOpen((v) => !v)}
            aria-label={t.pdfTocBtn}
            aria-expanded={tocOpen}
            className={`min-h-[44px] min-w-[44px] px-2.5 flex items-center justify-center gap-1.5 rounded-lg text-xs font-semibold active:scale-95 transition-all duration-150 cursor-pointer ${
              tocOpen
                ? 'bg-emerald-600 text-white'
                : 'bg-white/[0.08] hover:bg-white/[0.14] text-slate-200'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span className="hidden sm:inline">{t.pdfTocBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (searchOpen) {
                setSearchOpen(false);
                setShowMatchesList(false);
              } else {
                openSearchBar();
              }
            }}
            aria-label={t.pdfSearchBtn}
            aria-pressed={searchOpen}
            className={`min-h-[44px] min-w-[44px] px-2.5 flex items-center justify-center gap-1.5 rounded-lg text-xs font-semibold active:scale-95 transition-all duration-150 cursor-pointer ${
              searchOpen
                ? 'bg-emerald-600 text-white'
                : 'bg-white/[0.08] hover:bg-white/[0.14] text-slate-200'
            }`}
          >
            <Search className="w-4 h-4" />
            <span className="hidden md:inline">{t.pdfSearchBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => setScale((s) => Math.max(0.55, Number((s - 0.2).toFixed(2))))}
            aria-label="Zoom out"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg bg-white/[0.08] hover:bg-white/[0.14] text-slate-200 active:scale-95 transition-all duration-150 cursor-pointer"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="hidden sm:inline-block font-mono text-xs text-slate-300 w-11 text-center tabular-nums">
            {Math.round(scale * 100)}%
          </span>
          <button
            type="button"
            onClick={() =>
              detailsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }
            aria-label={t.pdfDetailsBtn}
            title={t.pdfDetailsBtn}
            className="min-h-[44px] min-w-[44px] px-2.5 flex items-center justify-center gap-1.5 rounded-lg bg-white/[0.08] hover:bg-white/[0.14] text-slate-200 text-xs font-semibold active:scale-95 transition-all duration-150 cursor-pointer"
          >
            <Info className="w-4 h-4" />
            <span className="hidden lg:inline">{t.pdfDetailsBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => setScale((s) => Math.min(2.5, Number((s + 0.2).toFixed(2))))}
            aria-label="Zoom in"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg bg-white/[0.08] hover:bg-white/[0.14] text-slate-200 active:scale-95 transition-all duration-150 cursor-pointer"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* PDF Reading Progress Bar */}
      <div
        role="progressbar"
        aria-label="PDF reading progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round((currentPage / Math.max(1, totalPages)) * 100)}
        className="w-full h-1 bg-white/10 overflow-hidden shrink-0"
      >
        <div
          className="h-full bg-gradient-to-r rtl:bg-gradient-to-l from-emerald-500 to-teal-400 transition-[width] duration-200 ease-out"
          style={{ width: `${Math.round((currentPage / Math.max(1, totalPages)) * 100)}%` }}
        />
      </div>

      {/* Table of Contents & Quick Page Jump Drawer */}
      {tocOpen && (
        <div className="bg-[#121826] border-b border-white/10 px-3 sm:px-6 py-3 shrink-0">
          <div className="max-w-3xl mx-auto space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-display font-semibold text-xs sm:text-sm text-slate-100">
                  {t.pdfTocTitle}
                </p>
                {!hasEmbeddedOutline && (
                  <p className="text-[11px] text-slate-400">{t.pdfNoOutlineHint}</p>
                )}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const parsed = parseInt(pageJumpInput, 10);
                  if (Number.isFinite(parsed)) {
                    jumpToPageNumber(parsed);
                    setTocOpen(false);
                  }
                }}
                className="flex items-center gap-1.5"
              >
                <input
                  type="number"
                  min={1}
                  max={totalPages}
                  value={pageJumpInput}
                  onChange={(e) => setPageJumpInput(e.target.value)}
                  placeholder={t.pdfJumpPlaceholder}
                  aria-label={t.pdfJumpPlaceholder}
                  className="w-20 h-9 px-2.5 rounded-lg bg-[#0B0F19] border border-white/15 text-xs font-mono text-slate-100 tabular-nums focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-3.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold active:scale-95 transition-all cursor-pointer"
                >
                  {t.pdfJumpGoBtn}
                </button>
              </form>
            </div>

            {outlineItems.length > 0 && (
              <div className="max-h-44 overflow-y-auto rounded-xl bg-[#0B0F19] border border-white/10 divide-y divide-white/[0.07]">
                {outlineItems.map((entry) => {
                  const isCurrent = entry.pageNumber === currentPage;
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => {
                        jumpToPageNumber(entry.pageNumber);
                        setTocOpen(false);
                      }}
                      style={{ paddingInlineStart: `${14 + entry.level * 14}px` }}
                      className={`w-full min-h-[44px] text-start pe-3.5 py-2 flex items-center justify-between gap-3 text-xs transition-colors cursor-pointer ${
                        isCurrent
                          ? 'bg-emerald-500/15 text-emerald-300 font-semibold'
                          : 'text-slate-300 hover:bg-white/[0.05]'
                      }`}
                    >
                      <span className="truncate">{entry.title}</span>
                      <span className="font-mono text-[11px] text-slate-400 tabular-nums shrink-0">
                        p.{entry.pageNumber}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* In-Document Search Bar */}
      {searchOpen && (
        <div className="bg-[#121826] border-b border-white/10 px-3 sm:px-6 py-2.5 shrink-0">
          <div className="max-w-3xl mx-auto flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[190px]">
              <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    goToMatch(e.shiftKey ? activeMatchIndex - 1 : activeMatchIndex + 1);
                  }
                }}
                placeholder={t.pdfSearchPlaceholder}
                aria-label={t.pdfSearchPlaceholder}
                className="w-full h-11 ps-9 pe-11 rounded-xl bg-[#0B0F19] border border-white/10 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setShowMatchesList(false);
                    searchInputRef.current?.focus();
                  }}
                  aria-label={t.pdfSearchClear}
                  className="absolute end-0.5 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-md text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <span className="font-mono text-xs text-slate-400 px-2 tabular-nums whitespace-nowrap">
                {indexingText
                  ? t.pdfSearchIndexing
                  : searchQuery.trim()
                    ? matches.length > 0
                      ? `${activeMatchIndex + 1} / ${matches.length}`
                      : t.pdfSearchNoMatches
                    : ''}
              </span>

              <button
                type="button"
                disabled={matches.length === 0}
                onClick={() => goToMatch(activeMatchIndex - 1)}
                aria-label={t.pdfSearchPrev}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg bg-white/[0.08] hover:bg-white/[0.14] disabled:opacity-40 disabled:pointer-events-none text-slate-200 cursor-pointer"
              >
                <ChevronUp className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={matches.length === 0}
                onClick={() => goToMatch(activeMatchIndex + 1)}
                aria-label={t.pdfSearchNext}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg bg-white/[0.08] hover:bg-white/[0.14] disabled:opacity-40 disabled:pointer-events-none text-slate-200 cursor-pointer"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={matches.length === 0}
                onClick={() => setShowMatchesList((v) => !v)}
                aria-label={t.pdfSearchMatchesList}
                aria-expanded={showMatchesList}
                className={`min-h-[44px] min-w-[44px] px-2.5 flex items-center justify-center gap-1 rounded-lg text-xs font-medium disabled:opacity-40 disabled:pointer-events-none cursor-pointer ${
                  showMatchesList
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white/[0.08] hover:bg-white/[0.14] text-slate-200'
                }`}
              >
                <List className="w-4 h-4" />
                <span className="hidden sm:inline">{t.pdfSearchMatchesList}</span>
              </button>
            </div>
          </div>

          {/* Expandable Match Snippets Drawer */}
          {showMatchesList && matches.length > 0 && (
            <div className="max-w-3xl mx-auto mt-2.5 max-h-48 overflow-y-auto rounded-xl bg-[#0B0F19] border border-white/10 divide-y divide-white/10">
              {matches.map((match, idx) => {
                const isSelected = idx === activeMatchIndex;
                return (
                  <button
                    key={match.id}
                    type="button"
                    onClick={() => {
                      goToMatch(idx);
                      setShowMatchesList(false);
                    }}
                    className={`w-full min-h-[44px] text-start px-3.5 py-2.5 flex items-start gap-3 text-xs transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-500/15 text-slate-100'
                        : 'hover:bg-white/[0.06] text-slate-300'
                    }`}
                  >
                    <span className="font-mono text-[11px] font-semibold px-1.5 py-0.5 rounded bg-white/[0.08] text-emerald-400 shrink-0 tabular-nums">
                      p.{match.pageNumber}
                    </span>
                    <span className="leading-relaxed line-clamp-2">
                      {match.prefix}
                      <mark className="bg-emerald-500/30 text-emerald-200 rounded px-0.5 font-semibold">
                        {match.matchText}
                      </mark>
                      {match.suffix}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Canvas Viewport */}
      <div
        ref={viewportScrollRef}
        className="flex-1 overflow-auto p-3 sm:p-6 flex flex-col items-center justify-start bg-[#07090F]"
      >
        {loading && (
          <div className="my-16 flex flex-col items-center gap-3 text-slate-400">
            <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm">{t.renderingPdf}</span>
          </div>
        )}

        {errorMsg && (
          <div className="my-16 max-w-md text-center rounded-[20px] bg-[#121826] border border-white/10 p-6 space-y-3">
            <p className="text-sm font-semibold text-rose-400">{t.unableToLoadPdf}</p>
            <p className="text-xs text-slate-400">{errorMsg}</p>
            <button
              type="button"
              onClick={() => setRetryNonce((n) => n + 1)}
              className="min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
            >
              {pickLangText(
                lang,
                'Retry Document',
                'እንደገና ሞክር',
                'إعادة تحميل المستند',
                'Sanada Irra Deebi’ii Yaali',
                'ነቲ ሰነድ ከም ብሓድሽ ፈትን'
              )}
            </button>
          </div>
        )}

        {!loading && !errorMsg && (
          <div className="rounded-xl overflow-hidden shadow-2xl border border-white/10 bg-white shrink-0">
            <canvas ref={canvasRef} className="block max-w-full h-auto" />
          </div>
        )}

        {/* Document Info, Star Rating, Tags, Share Bar & Related Resources */}
        <div
          ref={detailsSectionRef}
          className="w-full max-w-3xl mt-8 mb-4 space-y-5 text-start"
        >
          <div className="rounded-[20px] bg-[#121826] border border-white/10 p-5 space-y-4">
            <div>
              <h3 className="font-display font-bold text-base sm:text-lg text-slate-100">
                {book.title}
              </h3>
              <p className="text-xs text-emerald-400 mt-0.5">
                {book.author} · {book.category || 'Educational PDF'} · {totalPages} {t.pagesLabel}
              </p>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {book.description}
            </p>
            {onSelectTag && (
              <div className="pt-3 border-t border-white/10">
                <SeoTagChips
                  tags={bookTags}
                  lang={lang}
                  darkSurface
                  onSelectTag={onSelectTag}
                />
              </div>
            )}
          </div>

          <StarRatingWidget
            kind="book"
            itemId={book.id}
            itemTitle={book.title}
            lang={lang}
            darkSurface
            onRated={() => onRatingUpdated?.()}
            onToast={onToast}
          />

          <SocialShareBar
            title={`${book.title} (Free Educational PDF)`}
            summary={book.description}
            url={shareUrl}
            lang={lang}
            darkSurface
            onToast={onToast}
          />

          <FaqAccordionSection
            faqs={generateBookFaqs(book, lang)}
            lang={lang}
            darkSurface
          />

          {relatedResources.length > 0 && (
            <RelatedResourcesSection
              resources={relatedResources}
              lang={lang}
              darkSurface
              onSelectNews={(item) => onOpenNews?.(item)}
              onSelectApp={(item) => onOpenApp?.(item)}
              onSelectBook={(item) => onOpenBook?.(item)}
            />
          )}
        </div>
      </div>

      {/* Bottom Page Bar with Direct Page Jump Input */}
      <div className="h-14 sm:h-16 px-3 sm:px-4 bg-[#121826] border-t border-white/10 flex items-center justify-center gap-2 sm:gap-4 shrink-0">
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          className="min-h-[44px] min-w-[44px] px-3 sm:px-4 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] disabled:opacity-40 disabled:pointer-events-none text-xs sm:text-sm font-medium text-slate-100 flex items-center justify-center gap-1 active:scale-95 transition-all cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
          <span className="hidden sm:inline">{t.previousPage}</span>
        </button>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const parsed = parseInt(pageJumpInput, 10);
            if (Number.isFinite(parsed)) {
              jumpToPageNumber(parsed);
            }
          }}
          className="flex items-center gap-1.5 font-mono text-xs sm:text-sm text-slate-300 tabular-nums whitespace-nowrap"
        >
          <span className="hidden sm:inline">{t.pageLabel}</span>
          <input
            type="number"
            min={1}
            max={totalPages}
            value={pageJumpInput}
            onChange={(e) => setPageJumpInput(e.target.value)}
            onBlur={() => {
              const parsed = parseInt(pageJumpInput, 10);
              if (Number.isFinite(parsed) && parsed !== currentPage) {
                jumpToPageNumber(parsed);
              } else {
                setPageJumpInput(String(currentPage));
              }
            }}
            aria-label={t.pdfJumpPlaceholder}
            className="w-14 h-10 px-2 text-center rounded-lg bg-[#0B0F19] border border-white/15 text-xs sm:text-sm font-mono text-slate-100 tabular-nums focus:outline-none focus:border-emerald-500"
          />
          <span className="text-slate-400">/ {totalPages}</span>
        </form>

        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
          className="min-h-[44px] min-w-[44px] px-3 sm:px-4 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] disabled:opacity-40 disabled:pointer-events-none text-xs sm:text-sm font-medium text-slate-100 flex items-center justify-center gap-1 active:scale-95 transition-all cursor-pointer"
        >
          <span className="hidden sm:inline">{t.nextPage}</span>
          <ChevronRight className="w-4 h-4 rtl:rotate-180" />
        </button>
      </div>
    </div>
  );
};
