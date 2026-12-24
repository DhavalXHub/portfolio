const LOCAL_HTTP_HOSTNAMES = new Set(['localhost', '127.0.0.1', '[::1]']);
const SIMPLE_EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function isSafeLocalHttpUrl(parsed: URL): boolean {
  return parsed.protocol === 'http:' && LOCAL_HTTP_HOSTNAMES.has(parsed.hostname.toLowerCase());
}

/**
 * Validates that a relative internal route starts with `/` (not `//`) and has no control characters.
 */
export function isSafeInternalPath(path: unknown): path is string {
  if (typeof path !== 'string') {
    return false;
  }
  const trimmed = path.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.startsWith('/\\')) {
    return false;
  }
  return !/[\r\n\0]/.test(trimmed);
}

/**
 * Validates an API, form, webhook, or analytics endpoint configured via public env vars.
 * Allows relative `/api/...` paths, `https://` URLs, and local development `http://localhost` URLs.
 */
export function sanitizeEndpointUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') {
    return null;
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }

  if (isSafeInternalPath(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || isSafeLocalHttpUrl(parsed)) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Validates a canonical site origin (`VITE_SITE_URL`), stripping path/query fragments cleanly.
 */
export function sanitizeSiteOrigin(raw: unknown): string {
  if (typeof raw !== 'string') {
    return '';
  }
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed) {
    return '';
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || isSafeLocalHttpUrl(parsed)) {
      return parsed.origin;
    }
    return '';
  } catch {
    return '';
  }
}

/**
 * Validates external URLs for links, scripts, or iframes.
 * Blocks `javascript:`, `data:`, `vbscript:`, and malformed schemes.
 */
export function isSafeExternalUrl(raw: unknown, allowMailto = false): raw is string {
  if (typeof raw !== 'string') {
    return false;
  }
  const trimmed = raw.trim();
  if (!trimmed || /[\r\n\0]/.test(trimmed)) {
    return false;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || isSafeLocalHttpUrl(parsed)) {
      return true;
    }
    if (allowMailto && parsed.protocol === 'mailto:') {
      return SIMPLE_EMAIL_PATTERN.test(parsed.pathname);
    }
    return false;
  } catch {
    return false;
  }
}

/**
 * Validates GA measurement / analytics property identifiers to alphanumeric + hyphen patterns.
 */
export function sanitizeAnalyticsId(raw: unknown): string | null {
  if (typeof raw !== 'string') {
    return null;
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }
  return /^[a-zA-Z0-9_-]{4,64}$/.test(trimmed) ? trimmed : null;
}
