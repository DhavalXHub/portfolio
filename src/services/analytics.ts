import { analyticsConfig } from '../config/analytics';
import { sanitizeEndpointUrl } from '../utils/url';

export type PortfolioAnalyticsEvent =
  | { name: 'resume_download'; props: { fileName: string } }
  | { name: 'resume_preview_toggle'; props: { open: boolean } }
  | { name: 'project_view'; props: { slug: string; category: string } }
  | {
      name: 'contact_interaction';
      props: { action: 'form_submit' | 'mailto_open' | 'copy_message' | 'channel_click'; channel?: string };
    };

declare global {
  interface Window {
    plausible?: (eventName: string, options?: { props?: Record<string, unknown> }) => void;
    umami?: { track: (eventName: string, data?: Record<string, unknown>) => void };
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let initialized = false;

function hasDoNotTrackEnabled(): boolean {
  if (typeof navigator === 'undefined') {
    return false;
  }
  const dnt = navigator.doNotTrack;
  return dnt === '1' || dnt === 'yes';
}

export function isAnalyticsEnabled(): boolean {
  if (analyticsConfig.provider === 'none') {
    return false;
  }
  if (analyticsConfig.respectDnt && hasDoNotTrackEnabled()) {
    return false;
  }

  switch (analyticsConfig.provider) {
    case 'plausible':
      return Boolean(analyticsConfig.domain && analyticsConfig.scriptUrl);
    case 'umami':
      return Boolean(analyticsConfig.measurementId && analyticsConfig.scriptUrl);
    case 'ga4':
      return Boolean(analyticsConfig.measurementId);
    case 'custom':
      return Boolean(analyticsConfig.endpoint);
    default:
      return false;
  }
}

function appendScriptOnce(id: string, attributes: Record<string, string>): void {
  if (document.getElementById(id)) {
    return;
  }
  const script = document.createElement('script');
  script.id = id;
  script.async = true;
  script.defer = true;
  for (const [key, value] of Object.entries(attributes)) {
    script.setAttribute(key, value);
  }
  document.head.appendChild(script);
}

export function initAnalytics(): void {
  if (initialized || typeof document === 'undefined' || !isAnalyticsEnabled()) {
    return;
  }
  initialized = true;

  if (analyticsConfig.provider === 'plausible' && analyticsConfig.scriptUrl && analyticsConfig.domain) {
    appendScriptOnce('analytics-plausible', {
      src: analyticsConfig.scriptUrl,
      'data-domain': analyticsConfig.domain,
    });
  } else if (
    analyticsConfig.provider === 'umami' &&
    analyticsConfig.scriptUrl &&
    analyticsConfig.measurementId
  ) {
    appendScriptOnce('analytics-umami', {
      src: analyticsConfig.scriptUrl,
      'data-website-id': analyticsConfig.measurementId,
    });
  } else if (analyticsConfig.provider === 'ga4' && analyticsConfig.measurementId) {
    appendScriptOnce('analytics-ga4', {
      src: `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(analyticsConfig.measurementId)}`,
    });
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
    window.gtag('js', new Date());
    window.gtag('config', analyticsConfig.measurementId, {
      anonymize_ip: true,
      send_page_view: false,
    });
  }
}

function getSafeReferrerOrigin(): string | null {
  if (typeof document === 'undefined' || !document.referrer) {
    return null;
  }
  try {
    return new URL(document.referrer).origin;
  } catch {
    return null;
  }
}

function sendCustomPayload(payload: Record<string, unknown>): void {
  const safeEndpoint = sanitizeEndpointUrl(analyticsConfig.endpoint);
  if (!safeEndpoint || typeof navigator === 'undefined') {
    return;
  }
  const body = JSON.stringify(payload);
  try {
    if (typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([body], { type: 'application/json' });
      navigator.sendBeacon(safeEndpoint, blob);
      return;
    }
    void fetch(safeEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    });
  } catch {
    // Analytics failures must never disrupt user experience
  }
}

export function trackPageView(path: string, title: string): void {
  if (!isAnalyticsEnabled()) {
    return;
  }

  const referrerOrigin = getSafeReferrerOrigin();

  if (analyticsConfig.provider === 'ga4' && typeof window.gtag === 'function') {
    window.gtag('event', 'page_view', {
      page_path: path,
      page_title: title,
    });
  } else if (analyticsConfig.provider === 'custom') {
    sendCustomPayload({
      event: 'page_view',
      path,
      referrerOrigin,
      timestamp: new Date().toISOString(),
    });
  }
}

export function trackEvent<E extends PortfolioAnalyticsEvent>(
  eventName: E['name'],
  props: E['props']
): void {
  if (!isAnalyticsEnabled()) {
    return;
  }

  if (analyticsConfig.provider === 'plausible' && typeof window.plausible === 'function') {
    window.plausible(eventName, { props });
  } else if (analyticsConfig.provider === 'umami' && window.umami?.track) {
    window.umami.track(eventName, props);
  } else if (analyticsConfig.provider === 'ga4' && typeof window.gtag === 'function') {
    window.gtag('event', eventName, props);
  } else if (analyticsConfig.provider === 'custom') {
    sendCustomPayload({
      event: eventName,
      props,
      timestamp: new Date().toISOString(),
    });
  }
}
