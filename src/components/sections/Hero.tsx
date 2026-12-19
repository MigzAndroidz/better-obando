import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router';
import { Search, ArrowRight, Compass, Waves, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Wave from '../ui/Wave';
import { PhotoCredit } from '../ui/PhotoFigure';
import { PHOTOS } from '../../data/photos';

export default function Hero() {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const { t, i18n } = useTranslation('common');
  const isFilipino = i18n.language?.startsWith('fil');
  const photo = PHOTOS['obando-church-2023'];

  const POPULAR_SEARCHES = [
    {
      label: isFilipino
        ? 'Permiso sa Negosyo (BPLO)'
        : "Mayor's & Business Permit",
      href: '/services/business/apply-for-barangay-clearance-and-mayors-business-permits',
    },
    {
      label: isFilipino
        ? 'Bakuna at Health Center'
        : 'Free Vaccines & Health Center',
      href: '/services/health-services/get-free-check-ups-basic-medicines-and-vaccines',
    },
    {
      label: isFilipino
        ? 'Koleksyon ng Basura (MENRO)'
        : 'Garbage Collection Schedule',
      href: '/services/garbage-waste-disposal/check-garbage-collection-schedules-and-request-pickup',
    },
    {
      label: isFilipino
        ? 'Abiso sa High Tide at Baha'
        : 'High Tide & Flood Advisory',
      href: '/community-tools?tool=tide',
    },
    {
      label: isFilipino ? '11 Barangay ng Obando' : '11 Barangays Directory',
      href: '/barangays',
    },
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/search');
    }
  };

  return (
    <section
      aria-label={isFilipino ? 'Panimula' : 'Introduction'}
      className="relative overflow-hidden bg-bay on-bay"
    >
      <img
        src={photo.src}
        srcSet={`${photo.srcSmall} 640w, ${photo.src} ${photo.width}w`}
        sizes="100vw"
        width={photo.width}
        height={photo.height}
        alt=""
        fetchPriority="high"
        className="absolute inset-0 h-full w-full object-cover object-[70%_center] opacity-60"
      />
      <div
        className="absolute inset-0 bg-gradient-to-r from-bay via-bay/85 to-bay/35"
        aria-hidden
      />
      <div className="salambao pointer-events-none absolute inset-0" />
      <div className="sun-disc" aria-hidden />
      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-4 pb-20 pt-8 sm:px-6 sm:pt-12 lg:grid-cols-12 lg:pb-24 lg:pt-16">
        <div className="lg:col-span-7">
          <p className="kicker mb-3 !text-sun">
            {t(
              'hero.eyebrow',
              'Independent • Community-Built • Bayan ng Obando'
            )}
          </p>
          <h1 className="font-display text-[2.15rem] font-semibold leading-[1.12] tracking-tight text-on-bay sm:text-5xl">
            {isFilipino ? (
              <>
                Mas maayos na serbisyo at impormasyon para sa{' '}
                <span className="text-sun">Obando</span>.
              </>
            ) : (
              <>
                Better tools and information for a better{' '}
                <span className="text-sun">Obando</span>.
              </>
            )}
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-on-bay/85 sm:text-lg">
            {t(
              'hero.subtitle',
              'Better Obando is a citizen-driven civic portal making municipal services, barangay hotlines, coastal tide advisories, and public records easy for everyone in Obando to find and use.'
            )}
          </p>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <Link to="/services" className="btn btn-solid">
              <Compass className="h-4 w-4" aria-hidden />
              {t('hero.exploreServices', 'Explore Services')}
            </Link>
            <Link to="/barangays" className="btn btn-foam">
              <MapPin className="h-4 w-4" aria-hidden />
              {t('navbar.barangays', 'The 11 Barangays')}
            </Link>
            <Link to="/discover" className="btn btn-foam">
              <Waves className="h-4 w-4" aria-hidden />
              {isFilipino ? 'Tuklasin ang Obando' : 'Discover Obando'}
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-3xl border border-white/15 bg-foam p-5 text-ink shadow-lg sm:p-6">
            <h2 className="flex items-center gap-2 text-base font-semibold text-ink">
              <Search className="h-4 w-4 text-lagoon" aria-hidden />
              {t('hero.findService', 'Find an Obando Government Service')}
            </h2>
            <form
              onSubmit={handleSearchSubmit}
              className="relative mt-3"
              role="search"
            >
              <label htmlFor="hero-search" className="sr-only">
                {t('hero.findService', 'Find an Obando Government Service')}
              </label>
              <input
                id="hero-search"
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder={t(
                  'hero.searchPlaceholder',
                  'e.g., Business permit, health center, garbage...'
                )}
                className="field pr-14"
              />
              <button
                type="submit"
                aria-label={isFilipino ? 'Maghanap' : 'Search'}
                className="absolute right-1.5 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-lagoon text-white hover:bg-lagoon-deep"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
            <p className="mb-2 mt-5 text-sm font-semibold text-muted">
              {t('hero.quickSearch', 'Frequently Needed Services:')}
            </p>
            <ul className="space-y-1.5">
              {POPULAR_SEARCHES.map(item => (
                <li key={item.label}>
                  <Link
                    to={item.href}
                    className="flex min-h-11 items-center justify-between gap-3 rounded-xl bg-shore px-3 text-sm font-semibold text-ink hover:text-link"
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-lagoon" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <PhotoCredit
        photo={photo}
        tone="dark"
        className="absolute bottom-12 right-4 z-10 text-[11px] text-on-bay/75 sm:bottom-16 sm:right-6"
      />
      <Wave className="absolute bottom-0 left-0 h-12 w-full sm:h-16" />
    </section>
  );
}
