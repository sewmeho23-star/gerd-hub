import type { ProgressInfo, RawImage } from '@huggingface/transformers';

export type BgRemoverStage = 'downloading' | 'processing' | 'ready';

export type BgRemoverErrorCode = 'oom' | 'network' | 'unsupported' | 'unknown';

export interface BgRemoverProgress {
  stage: BgRemoverStage;
  percent: number;
  cached?: boolean;
}

export interface BgRemovalResult {
  originalCanvas: HTMLCanvasElement;
  cutoutCanvas: HTMLCanvasElement;
  width: number;
  height: number;
  processingMs: number;
}

const MODEL_ID = 'Xenova/modnet';
const MAX_DIMENSION = 1600;

interface SegmentationOutputItem {
  label: string | null;
  score: number | null;
  mask: RawImage;
}

type SegmenterFn = (
  image: RawImage
) => Promise<SegmentationOutputItem[] | SegmentationOutputItem>;

let cachedSegmenterPromise: Promise<SegmenterFn> | null = null;
let modelReadyInSession = false;

export function isBgRemoverModelReady(): boolean {
  return modelReadyInSession;
}

export function classifyBgRemoverError(err: unknown): BgRemoverErrorCode {
  const msg =
    err instanceof Error
      ? `${err.name} ${err.message}`.toLowerCase()
      : String(err || '').toLowerCase();

  if (
    msg.includes('out of memory') ||
    msg.includes('oom') ||
    msg.includes('allocation failed') ||
    msg.includes('memory') ||
    err instanceof RangeError
  ) {
    return 'oom';
  }

  if (
    msg.includes('failed to fetch') ||
    msg.includes('network') ||
    msg.includes('offline') ||
    msg.includes('load failed') ||
    msg.includes('err_internet') ||
    msg.includes('timeout')
  ) {
    return 'network';
  }

  if (
    msg.includes('webassembly') ||
    msg.includes('wasm') ||
    msg.includes('unsupported')
  ) {
    return 'unsupported';
  }

  return 'unknown';
}

const CDN_TRANSFORMERS_URL =
  'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2';

export interface TransformersModule {
  pipeline: typeof import('@huggingface/transformers').pipeline;
  env: typeof import('@huggingface/transformers').env;
  RawImage: typeof import('@huggingface/transformers').RawImage;
}

let loadedTransformers: TransformersModule | null = null;

export async function loadTransformers(): Promise<TransformersModule> {
  if (loadedTransformers) {
    return loadedTransformers;
  }

  // Dynamically load via CDN ESM at runtime in browser.
  // This avoids bundling onnxruntime-web's 26.8MB WASM file into static site outputs,
  // which causes Cloudflare Pages' 25 MiB asset limit build error.
  if (typeof window !== 'undefined') {
    try {
      const dynamicImport = new Function('specifier', 'return import(specifier)');
      const cdnModule = (await dynamicImport(CDN_TRANSFORMERS_URL)) as Record<string, unknown>;
      const mod = (cdnModule && 'pipeline' in cdnModule ? cdnModule : (cdnModule as { default?: Record<string, unknown> })?.default) as
        | TransformersModule
        | undefined;
      if (mod && typeof mod.pipeline === 'function' && mod.RawImage) {
        loadedTransformers = mod;
        return loadedTransformers;
      }
    } catch (cdnErr) {
      console.warn('CDN dynamic import of @huggingface/transformers failed; attempting fallback', cdnErr);
    }

    try {
      const dynamicImport = new Function('specifier', 'return import(specifier)');
      const localModule = (await dynamicImport('@huggingface/transformers')) as Record<string, unknown>;
      const mod = (localModule && 'pipeline' in localModule ? localModule : (localModule as { default?: Record<string, unknown> })?.default) as
        | TransformersModule
        | undefined;
      if (mod && typeof mod.pipeline === 'function' && mod.RawImage) {
        loadedTransformers = mod;
        return loadedTransformers;
      }
    } catch (localErr) {
      console.warn('Fallback dynamic import of @huggingface/transformers failed', localErr);
    }
  }

  throw new Error('Unable to initialize client-side AI Transformers engine.');
}

async function getOrInitSegmenter(
  onProgress: (progress: BgRemoverProgress) => void
): Promise<SegmenterFn> {
  if (modelReadyInSession && cachedSegmenterPromise) {
    onProgress({ stage: 'processing', percent: 100, cached: true });
    return cachedSegmenterPromise;
  }

  if (!cachedSegmenterPromise) {
    cachedSegmenterPromise = (async () => {
      const { pipeline, env } = await loadTransformers();

      env.allowLocalModels = false;
      env.allowRemoteModels = true;
      env.useBrowserCache = true;
      env.useWasmCache = true;

      if (env.backends?.onnx?.wasm) {
        // Single-threaded WASM avoids SharedArrayBuffer COOP/COEP issues and lowers mobile RAM pressure
        env.backends.onnx.wasm.numThreads =
          typeof globalThis.crossOriginIsolated !== 'undefined' &&
          globalThis.crossOriginIsolated
            ? 2
            : 1;
        env.backends.onnx.wasm.proxy = false;
      }

      const fileTotals = new Map<string, { loaded: number; total: number }>();
      let highestPercent = 2;
      onProgress({ stage: 'downloading', percent: highestPercent, cached: false });

      const progressCallback = (info: ProgressInfo) => {
        if (info.status === 'progress_total' && typeof info.progress === 'number') {
          const next = Math.max(highestPercent, Math.min(99, Math.round(info.progress)));
          highestPercent = next;
          onProgress({ stage: 'downloading', percent: next, cached: false });
          return;
        }

        if (info.status === 'progress' && info.file) {
          if (typeof info.total === 'number' && info.total > 0) {
            fileTotals.set(info.file, {
              loaded: Math.min(info.loaded || 0, info.total),
              total: info.total,
            });
          }
          let totalBytes = 0;
          let loadedBytes = 0;
          fileTotals.forEach((entry) => {
            totalBytes += entry.total;
            loadedBytes += entry.loaded;
          });
          if (totalBytes > 0) {
            const pct = Math.round((loadedBytes / totalBytes) * 100);
            const next = Math.max(highestPercent, Math.min(99, pct));
            highestPercent = next;
            onProgress({ stage: 'downloading', percent: next, cached: false });
          } else if (typeof info.progress === 'number') {
            const next = Math.max(highestPercent, Math.min(99, Math.round(info.progress)));
            highestPercent = next;
            onProgress({ stage: 'downloading', percent: next, cached: false });
          }
        } else if (info.status === 'ready') {
          highestPercent = 100;
          onProgress({ stage: 'processing', percent: 100, cached: false });
        }
      };

      const segmenter = await pipeline('image-segmentation', MODEL_ID, {
        dtype: 'q8',
        device: 'wasm',
        progress_callback: progressCallback,
      });

      modelReadyInSession = true;
      return segmenter as unknown as SegmenterFn;
    })();
  }

  try {
    return await cachedSegmenterPromise;
  } catch (err) {
    cachedSegmenterPromise = null;
    modelReadyInSession = false;
    throw err;
  }
}

export function drawFileToCanvas(img: HTMLImageElement): HTMLCanvasElement {
  const natW = img.naturalWidth || img.width || 1;
  const natH = img.naturalHeight || img.height || 1;
  const maxSide = Math.max(natW, natH);
  const scale = maxSide > MAX_DIMENSION ? MAX_DIMENSION / maxSide : 1;
  const targetW = Math.max(1, Math.round(natW * scale));
  const targetH = Math.max(1, Math.round(natH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }
  ctx.drawImage(img, 0, 0, targetW, targetH);
  return canvas;
}

export async function loadImageElementFromFile(file: File): Promise<HTMLImageElement> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Unable to decode selected image file.'));
      el.src = objectUrl;
    });
    return img;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function removeBackgroundClientSide(
  sourceCanvas: HTMLCanvasElement,
  onProgress: (progress: BgRemoverProgress) => void
): Promise<BgRemovalResult> {
  const start = performance.now();
  const segmenter = await getOrInitSegmenter(onProgress);

  onProgress({ stage: 'processing', percent: 100, cached: modelReadyInSession });
  // Yield a frame so UI renders processing state smoothly on mobile
  await new Promise<void>((resolve) => window.setTimeout(resolve, 16));

  const { RawImage } = await loadTransformers();
  const rawInput = RawImage.fromCanvas(sourceCanvas);
  const output = await segmenter(rawInput);

  const firstItem = Array.isArray(output) ? output[0] : output;
  if (!firstItem?.mask) {
    throw new Error('Model returned an empty segmentation mask.');
  }

  let mask = firstItem.mask;
  const width = sourceCanvas.width;
  const height = sourceCanvas.height;

  if (mask.width !== width || mask.height !== height) {
    mask = await mask.resize(width, height);
  }

  const originalCopy = document.createElement('canvas');
  originalCopy.width = width;
  originalCopy.height = height;
  const origCtx = originalCopy.getContext('2d');
  if (!origCtx) throw new Error('Canvas 2D context unavailable');
  origCtx.drawImage(sourceCanvas, 0, 0);

  const srcCtx = sourceCanvas.getContext('2d');
  if (!srcCtx) throw new Error('Canvas 2D context unavailable');
  const imgData = srcCtx.getImageData(0, 0, width, height);
  const pixels = imgData.data;

  const maskData = mask.data;
  const maskChannels = Math.max(1, mask.channels || 1);
  const totalPixels = width * height;

  for (let i = 0; i < totalPixels; i++) {
    const alpha = maskData[i * maskChannels];
    pixels[i * 4 + 3] = alpha;
  }

  const cutoutCanvas = document.createElement('canvas');
  cutoutCanvas.width = width;
  cutoutCanvas.height = height;
  const cutoutCtx = cutoutCanvas.getContext('2d');
  if (!cutoutCtx) throw new Error('Canvas 2D context unavailable');
  cutoutCtx.putImageData(imgData, 0, 0);

  onProgress({ stage: 'ready', percent: 100, cached: true });

  return {
    originalCanvas: originalCopy,
    cutoutCanvas,
    width,
    height,
    processingMs: Math.round(performance.now() - start),
  };
}
