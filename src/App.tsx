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
import CommunityTools from './pages/CommunityTools';
import About from './pages/About';
import Forms from './pages/Forms';
import Transparency from './pages/Transparency';
import { BrowserRouter as Router, Routes, Route } from 'react-router';
import { useTranslation } from 'react-i18next';

function App() {
  const { i18n } = useTranslation('common');
  const isFilipino = i18n.language?.startsWith('fil');

  return (
    <HelmetProvider>
      <Router>
        <NuqsAdapter>
          <div className="min-h-screen flex flex-col bg-sand text-ink">
            <a href="#main" className="skip-link">
              {isFilipino ? 'Lumaktaw sa nilalaman' : 'Skip to content'}
            </a>
            <Navbar />
            <ScrollToTop />
            <main id="main" className="flex-grow">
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
                <Route path="/government/:category" element={<Government />} />
                <Route path="/government" element={<Government />} />
                <Route path="/transparency" element={<Transparency />} />
                <Route
                  path="/government/:category/:documentSlug"
                  element={<Document categoryType="government" />}
                />
                <Route path="/search" element={<Search />} />
                <Route path="/:lang/:documentSlug" element={<Document />} />
                <Route path="/:documentSlug" element={<Document />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </NuqsAdapter>
      </Router>
    </HelmetProvider>
  );
}

export default App;
