export type AnalyticsProvider = 'none' | 'plausible' | 'umami' | 'ga4' | 'custom';

export interface AnalyticsConfig {
  provider: AnalyticsProvider;
  domain: string | null;
  scriptUrl: string | null;
  measurementId: string | null;
  endpoint: string | null;
  respectDnt: boolean;
}
