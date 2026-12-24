import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { initAnalytics, trackEvent, trackPageView } from '../../services/analytics';
import { WORLDS } from '../../site/work';

export function RouteTracker() {
  const { pathname, search } = useLocation();
  useEffect(() => initAnalytics(), []);
  useEffect(() => {
    trackPageView(`${pathname}${search}`, document.title);
    const world = WORLDS.find((w) => pathname === `/projects/${w.slug}`);
    if (world) trackEvent('project_view', { slug: world.slug, category: world.id });
  }, [pathname, search]);
  return null;
}
