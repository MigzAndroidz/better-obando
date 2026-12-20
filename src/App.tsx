import { lazy, Suspense } from 'react';
import { NuqsAdapter } from 'nuqs/adapters/react';
import { HelmetProvider } from 'react-helmet-async';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Home from './pages/Home';
import ScrollToTop from './components/ui/ScrollToTop';
import Services from './pages/Services';
import Document from './pages/Document';
import Government from './pages/Government';
import Search from './pages/Search';
import Barangays from './pages/Barangays';
import About from './pages/About';
import Forms from './pages/Forms';
import { BrowserRouter as Router, Routes, Route } from 'react-router';
import { useTranslation } from 'react-i18next';

const CommunityTools = lazy(() => import('./pages/CommunityTools'));
const Transparency = lazy(() => import('./pages/Transparency'));
const Statistics = lazy(() => import('./pages/Statistics'));
const Discover = lazy(() => import('./pages/Discover'));

function PageFallback() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6" aria-busy="true">
      <div className="h-8 w-56 animate-pulse rounded-full bg-subtle" />
      <div className="mt-4 h-4 w-full max-w-xl animate-pulse rounded-full bg-subtle" />
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="h-40 animate-pulse rounded-2xl bg-subtle" />
        <div className="h-40 animate-pulse rounded-2xl bg-subtle" />
        <div className="h-40 animate-pulse rounded-2xl bg-subtle" />
      </div>
    </div>
  );
}

function App() {
  const { i18n } = useTranslation('common');
  const isFilipino = i18n.language?.startsWith('fil');

  return (
    <HelmetProvider>
      <Router>
        <NuqsAdapter>
          <div className="min-h-screen flex flex-col bg-canvas text-ink">
            <a href="#main" className="skip-link">
              {isFilipino ? 'Lumaktaw sa nilalaman' : 'Skip to content'}
            </a>
            <Navbar />
            <ScrollToTop />
            <main id="main" className="flex-grow">
              <Suspense fallback={<PageFallback />}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/forms" element={<Forms />} />
                  <Route path="/services/:category" element={<Services />} />
                  <Route path="/services" element={<Services />} />
                  <Route
                    path="/services/:category/:documentSlug"
                    element={<Document categoryType="service" />}
                  />
                  <Route path="/barangays" element={<Barangays />} />
                  <Route path="/barangays/:slug" element={<Barangays />} />
                  <Route path="/community-tools" element={<CommunityTools />} />
                  <Route path="/tools/:toolId" element={<CommunityTools />} />
                  <Route
                    path="/government/:category"
                    element={<Government />}
                  />
                  <Route path="/government" element={<Government />} />
                  <Route path="/transparency" element={<Transparency />} />
                  <Route path="/statistics" element={<Statistics />} />
                  <Route path="/discover" element={<Discover />} />
                  <Route
                    path="/government/:category/:documentSlug"
                    element={<Document categoryType="government" />}
                  />
                  <Route path="/search" element={<Search />} />
                  <Route path="/:lang/:documentSlug" element={<Document />} />
                  <Route path="/:documentSlug" element={<Document />} />
                </Routes>
              </Suspense>
            </main>
            <Footer />
          </div>
        </NuqsAdapter>
      </Router>
    </HelmetProvider>
  );
}

export default App;
