/**
 * Centralized XSS sanitization, URL safety validation, and browser-safe data helpers.
 * Preserves Unicode / Amharic (Ethiopic script) while stripping dangerous HTML/script payloads.
 */

export interface SanitizeUrlOptions {
  allowRelative?: boolean;
  allowDataImage?: boolean;
  allowBlob?: boolean;
}

const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const HTML_TAG_RE = /<[^>]*>/g;
const SCRIPT_EVENT_RE = /\bon\w+\s*=|javascript:|vbscript:|data:text\/html/gi;

/**
 * Strips HTML tags, control characters, and script-like patterns from plain single-line text fields.
 */
export function sanitizePlainText(input: unknown, maxLength = 500): string {
  if (typeof input !== 'string') return '';
  let clean = input.replace(CONTROL_CHARS_RE, '');
  clean = clean.replace(HTML_TAG_RE, '');
  clean = clean.replace(SCRIPT_EVENT_RE, '');
  clean = clean.trim();
  if (maxLength > 0 && clean.length > maxLength) {
    clean = clean.slice(0, maxLength).trim();
  }
  return clean;
}

/**
 * Sanitizes multi-line article/description text: preserves paragraphs & newlines while
 * stripping HTML tags, inline event handlers, and dangerous URI schemes.
 */
export function sanitizeRichText(input: unknown, maxLength = 40000): string {
  if (typeof input !== 'string') return '';
  let clean = input.replace(CONTROL_CHARS_RE, '');
  // Remove <script>...</script> and <style>...</style> blocks completely first
  clean = clean.replace(/<(script|style|iframe|object|embed)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
  clean = clean.replace(HTML_TAG_RE, '');
  clean = clean.replace(SCRIPT_EVENT_RE, '');
  clean = clean.trim();
  if (maxLength > 0 && clean.length > maxLength) {
    clean = clean.slice(0, maxLength).trim();
  }
  return clean;
}

/**
 * Validates and normalizes URLs before rendering in <a href>, <img src>, <video src>,
 * <audio src>, <iframe>, or passing to fetch().
 * Returns '' if the URL uses an unsafe or malformed scheme.
 */
export function sanitizeUrl(rawUrl: unknown, options: SanitizeUrlOptions = {}): string {
  if (typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.replace(CONTROL_CHARS_RE, '').trim();
  if (!trimmed) return '';

  const {
    allowRelative = true,
    allowDataImage = false,
    allowBlob = false,
  } = options;

  // Reject protocol-relative redirects like //evil.com
  if (trimmed.startsWith('//')) return '';

  // Allow relative paths starting with / or ./
  if (allowRelative && (trimmed.startsWith('/') || trimmed.startsWith('./'))) {
    // Ensure no embedded javascript: or control sequences
    if (SCRIPT_EVENT_RE.test(trimmed)) return '';
    return trimmed;
  }

  // Allow base64 image data URIs only when explicitly opted-in (and never data:image/svg+xml with scripts)
  if (allowDataImage && /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }

  if (allowBlob && trimmed.startsWith('blob:')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    const protocol = parsed.protocol.toLowerCase();
    if (protocol === 'https:' || protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

/**
 * Escapes HTML special characters for safe interpolation in HTML contexts.
 */
export function escapeHtml(input: unknown): string {
  const str = typeof input === 'string' ? input : String(input ?? '');
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Browser-compatible deep clone (safe on Android WebView < 98 and iOS Safari < 15.4
 * where structuredClone is undefined).
 */
export function safeClone<T>(value: T): T {
  if (typeof structuredClone === 'function') {
    try {
      return structuredClone(value);
    } catch {
      // Fallback below
    }
  }
  return JSON.parse(JSON.stringify(value)) as T;
}

/**
 * Guarantees a finite number fallback (prevents NaN / Infinity in ratings, counters, percentages).
 */
export function safeFinite(value: unknown, fallback = 0): number {
  const num = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(num) ? num : fallback;
}

/**
 * Strips '@' prefixes and non-username characters so external t.me links cannot
 * inject path segments or query parameters.
 */
export function sanitizeTelegramHandle(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(CONTROL_CHARS_RE, '')
    .trim()
    .replace(/^@+/, '')
    .replace(/[^A-Za-z0-9_]/g, '')
    .slice(0, 32);
}

