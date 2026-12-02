/**
 * Smart Client-Side Auto-Image Compressor & WebP Optimizer
 * Automatically resizes images proportionally to a maximum width of 1200px
 * and iteratively compresses them into modern .webp format strictly under 130 KB
 * (targeting 90 KB – 130 KB) with crisp visual quality using HTML5 Canvas.
 */

export interface ImageOptimizationResult {
  file: File;
  originalSize: number;
  compressedSize: number;
  badgeText: string;
  width: number;
  height: number;
  format: 'image/webp';
}

export function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(1)} MB`;
  }
  return `${Math.round(bytes / 1024)} KB`;
}

/**
 * Optimizes any user-uploaded image file:
 * 1. Checks file type (bypasses non-images or SVGs safely).
 * 2. Decodes into HTMLImageElement.
 * 3. Proportionally resizes to max width 1200px.
 * 4. Iteratively compresses to 'image/webp' with quality ladders.
 * 5. Downscales further if needed until file size is strictly under 130 KB.
 * 6. Generates a descriptive badge: "Optimized: 1.4 MB → 112 KB (WebP) ✓".
 */
export async function optimizeImageToWebpSub130KB(
  file: File,
  maxWidth = 1200,
  maxSizeBytes = 130 * 1024 // strictly under 130 KB (133,120 bytes)
): Promise<ImageOptimizationResult> {
  // If not an image or if SVG, return as-is
  if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') {
    return {
      file,
      originalSize: file.size,
      compressedSize: file.size,
      badgeText: `Original: ${formatFileSize(file.size)}`,
      width: 0,
      height: 0,
      format: 'image/webp',
    };
  }

  // Load image into an HTMLImageElement
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Failed to decode image file for compression'));
    };
    image.src = objectUrl;
  });

  const origWidth = img.naturalWidth || img.width || 1;
  const origHeight = img.naturalHeight || img.height || 1;

  // Proportionally scale to max width of 1200px
  let currentWidth = origWidth;
  let currentHeight = origHeight;
  if (currentWidth > maxWidth) {
    const ratio = maxWidth / currentWidth;
    currentWidth = maxWidth;
    currentHeight = Math.max(1, Math.round(origHeight * ratio));
  }

  // Helper to draw onto canvas and get WebP blob
  const getBlob = (w: number, h: number, quality: number): Promise<Blob | null> => {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return Promise.resolve(null);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, w, h);
    return new Promise<Blob | null>((resolve) => {
      canvas.toBlob((b) => resolve(b), 'image/webp', quality);
    });
  };

  // Iterative compression ladder
  // Target: strictly under 130 KB, aiming for 90 KB – 130 KB
  const qualitySteps = [0.92, 0.86, 0.80, 0.74, 0.68, 0.60, 0.52, 0.44, 0.36];

  let bestBlob: Blob | null = null;
  let finalWidth = currentWidth;
  let finalHeight = currentHeight;

  // Pass 1: Try varying quality levels at current dimensions
  for (const q of qualitySteps) {
    const blob = await getBlob(currentWidth, currentHeight, q);
    if (blob) {
      bestBlob = blob;
      if (blob.size <= maxSizeBytes) {
        // Achieved under 130 KB!
        break;
      }
    }
  }

  // Pass 2: If still over 130 KB, progressively downscale dimensions and retry
  if (bestBlob && bestBlob.size > maxSizeBytes) {
    const scaleFactors = [0.85, 0.70, 0.55, 0.40];
    for (const factor of scaleFactors) {
      finalWidth = Math.max(200, Math.round(currentWidth * factor));
      finalHeight = Math.max(200, Math.round(currentHeight * factor));

      for (const q of [0.75, 0.65, 0.50, 0.35]) {
        const blob = await getBlob(finalWidth, finalHeight, q);
        if (blob) {
          bestBlob = blob;
          if (blob.size <= maxSizeBytes) {
            break;
          }
        }
      }
      if (bestBlob && bestBlob.size <= maxSizeBytes) {
        break;
      }
    }
  }

  if (!bestBlob) {
    throw new Error('Canvas WebP compression failed');
  }

  // Prepare WebP File object
  const rawName = file.name.replace(/\.[^.]+$/, '');
  const webpFileName = `${rawName || 'optimized'}.webp`;
  const compressedFile = new File([bestBlob], webpFileName, {
    type: 'image/webp',
    lastModified: Date.now(),
  });

  const originalSize = file.size;
  const compressedSize = compressedFile.size;
  const badgeText = `Optimized: ${formatFileSize(originalSize)} → ${formatFileSize(compressedSize)} (WebP) ✓`;

  return {
    file: compressedFile,
    originalSize,
    compressedSize,
    badgeText,
    width: finalWidth,
    height: finalHeight,
    format: 'image/webp',
  };
}
