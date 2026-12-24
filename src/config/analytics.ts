import type { AnalyticsConfig, AnalyticsProvider } from '../types/portfolio';
import { sanitizeAnalyticsId, sanitizeEndpointUrl } from '../utils/url';

function parseProvider(value: unknown): AnalyticsProvider {
  if (
    value === 'plausible' ||
    value === 'umami' ||
    value === 'ga4' ||
    value === 'custom'
  ) {
    return value;
  }
  return 'none';
}

function readEnvDomain(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null;
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }
  return /^[a-zA-Z0-9.-]+$/.test(trimmed) ? trimmed : null;
}

/**
 * Privacy-conscious analytics configuration driven purely by public env variables.
 * Never store private analytics tokens or secrets in frontend code.
 */
export const analyticsConfig: AnalyticsConfig = {
  provider: parseProvider(import.meta.env.VITE_ANALYTICS_PROVIDER),
  domain: readEnvDomain(import.meta.env.VITE_ANALYTICS_DOMAIN),
  scriptUrl: sanitizeEndpointUrl(import.meta.env.VITE_ANALYTICS_SCRIPT_URL),
  measurementId: sanitizeAnalyticsId(import.meta.env.VITE_GA_MEASUREMENT_ID),
  endpoint: sanitizeEndpointUrl(import.meta.env.VITE_ANALYTICS_ENDPOINT),
  respectDnt: import.meta.env.VITE_ANALYTICS_RESPECT_DNT !== 'false',
};
