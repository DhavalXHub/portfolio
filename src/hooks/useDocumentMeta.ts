import { useEffect } from 'react';
import { siteConfig } from '../config/site';
import { resolveAbsoluteUrl } from '../utils/seo';

export interface StructuredDataEntry {
  id: string;
  data: Record<string, unknown>;
}

interface DocumentMetaOptions {
  title?: string;
  description?: string;
  canonicalPath?: string;
  ogType?: 'website' | 'article';
  ogImage?: string | null;
  ogImageAlt?: string;
  noIndex?: boolean;
  structuredData?: StructuredDataEntry[];
}

function upsertMetaTag(
  attribute: 'name' | 'property',
  key: string,
  content: string
): void {
  let tag = document.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

export function useDocumentMeta({
  title,
  description,
  canonicalPath = '/',
  ogType = 'website',
  ogImage,
  ogImageAlt,
  noIndex = false,
  structuredData = [],
}: DocumentMetaOptions): void {
  useEffect(() => {
    const resolvedTitle = title
      ? siteConfig.titleTemplate.replace('%s', title)
      : siteConfig.defaultTitle;
    const resolvedDescription = description || siteConfig.defaultDescription;
    const canonicalUrl = resolveAbsoluteUrl(siteConfig.canonicalBaseUrl, canonicalPath);
    const resolvedImagePath = ogImage || siteConfig.defaultOgImage;
    const resolvedImageUrl = resolvedImagePath.startsWith('http')
      ? resolvedImagePath
      : resolveAbsoluteUrl(siteConfig.canonicalBaseUrl, resolvedImagePath);
    const resolvedImageAlt = ogImageAlt || siteConfig.defaultOgImageAlt;

    document.title = resolvedTitle;

    upsertMetaTag('name', 'description', resolvedDescription);
    upsertMetaTag('property', 'og:type', ogType);
    upsertMetaTag('property', 'og:title', resolvedTitle);
    upsertMetaTag('property', 'og:description', resolvedDescription);
    upsertMetaTag('property', 'og:url', canonicalUrl);
    upsertMetaTag('property', 'og:image', resolvedImageUrl);
    upsertMetaTag('property', 'og:image:alt', resolvedImageAlt);

    upsertMetaTag('name', 'twitter:card', 'summary_large_image');
    upsertMetaTag('name', 'twitter:title', resolvedTitle);
    upsertMetaTag('name', 'twitter:description', resolvedDescription);
    upsertMetaTag('name', 'twitter:image', resolvedImageUrl);
    upsertMetaTag('name', 'twitter:image:alt', resolvedImageAlt);

    let canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    const robotsTag = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (noIndex) {
      upsertMetaTag('name', 'robots', 'noindex, nofollow');
    } else if (robotsTag) {
      robotsTag.remove();
    }
  }, [title, description, canonicalPath, ogType, ogImage, ogImageAlt, noIndex]);

  // Inject and cleanly remove page-specific JSON-LD nodes to prevent duplicates across routes
  const serializedStructuredData = JSON.stringify(structuredData);

  useEffect(() => {
    const parsedEntries = JSON.parse(serializedStructuredData) as StructuredDataEntry[];
    const injectedIds: string[] = [];

    for (const entry of parsedEntries) {
      const scriptId = `jsonld-${entry.id}`;
      let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null;
      if (!scriptEl) {
        scriptEl = document.createElement('script');
        scriptEl.type = 'application/ld+json';
        scriptEl.id = scriptId;
        document.head.appendChild(scriptEl);
      }
      scriptEl.textContent = JSON.stringify(entry.data);
      injectedIds.push(scriptId);
    }

    return () => {
      for (const scriptId of injectedIds) {
        const el = document.getElementById(scriptId);
        if (el) {
          el.remove();
        }
      }
    };
  }, [serializedStructuredData]);
}
