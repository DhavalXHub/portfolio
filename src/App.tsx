import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { RouteTracker } from './components/analytics/RouteTracker';
import HomePage from './pages/HomePage';
import { ErrorBoundary } from './site/ErrorBoundary';
import { Shell } from './site/Shell';
import { TravelProvider } from './site/Travel';
import { mountSmoothScroll } from './utils/motion';
import { scrollToSection } from './utils/scroll';

const ProjectPage = lazy(() => import('./pages/ProjectPage'));
const RecruiterPage = lazy(() => import('./pages/RecruiterPage'));
const ResumePage = lazy(() => import('./pages/ResumePage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function Pages() {
  const { pathname, hash, key } = useLocation();
  useEffect(() => mountSmoothScroll(), []);
  useEffect(() => {
    if (!hash) window.scrollTo({ top: 0, behavior: 'instant' });
    else requestAnimationFrame(() => scrollToSection(hash.slice(1)));
  }, [pathname, hash, key]);

  return (
    <Shell>
      <ErrorBoundary resetKey={pathname}>
        <Suspense fallback={<div className="loading" role="status">Loading…</div>}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/projects" element={<Navigate to="/#work" replace />} />
            <Route path="/projects/:slug" element={<ProjectPage />} />
            <Route path="/recruiter" element={<RecruiterPage />} />
            <Route path="/resume" element={<ResumePage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </Shell>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <RouteTracker />
      <TravelProvider>
        <Pages />
      </TravelProvider>
    </BrowserRouter>
  );
}
