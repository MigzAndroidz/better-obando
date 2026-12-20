import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router';
import {
  Building2,
  FileText,
  HardHat,
  HeartPulse,
  MapPinned,
  Search,
  Sun,
  type LucideIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PhotoCredit } from '../ui/PhotoFigure';
import { PHOTOS } from '../../data/photos';
import { FIESTA_DAYS } from '../../data/discover';
import { useBilingual } from '../../lib/bilingual';

const QUICK_ACTIONS: { key: string; href: string; icon: LucideIcon }[] = [
  { key: 'quickDocuments', href: '/forms', icon: FileText },
  {
    key: 'quickRhu',
    href: '/services/health-services/get-free-check-ups-basic-medicines-and-vaccines',
    icon: HeartPulse,
  },
  {
    key: 'quickBusiness',
    href: '/services/business/apply-for-barangay-clearance-and-mayors-business-permits',
    icon: Building2,
  },
  { key: 'quickDpwh', href: '/transparency', icon: HardHat },
  {
    key: 'quickEvacuation',
    href: '/community-tools?tool=map',
    icon: MapPinned,
  },
];

/** "May 17–19" from the first and last fiesta days. */
function fiestaRange(pick: (value: { en: string; fil: string }) => string) {
  const first = FIESTA_DAYS[0];
  const last = FIESTA_DAYS[FIESTA_DAYS.length - 1];
  if (!first || !last) return '';
  const [month, start] = pick(first.date).split(' ');
  const end = pick(last.date).split(' ')[1];
  return start && end && start !== end
    ? `${month} ${start}–${end}`
    : pick(first.date);
}

export default function Hero() {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const { t } = useTranslation('common');
  const { pick } = useBilingual();
  const photo = PHOTOS['obando-church-2023'];
  const dates = fiestaRange(pick);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchQuery.trim();
    navigate(query ? `/search?q=${encodeURIComponent(query)}` : '/search');
  };

  return (
    <section
      aria-labelledby="hero-title"
      className="border-b border-line bg-surface"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-12 lg:gap-10 lg:py-14">
        <div className="flex min-w-0 flex-col justify-center lg:col-span-6">
          <p className="kicker">{t('home.hero.kicker')}</p>
          <h1
            id="hero-title"
            className="mt-3 text-balance font-display text-[2rem] font-extrabold leading-[1.12] tracking-tight text-ink sm:text-[2.6rem] lg:text-[2.75rem]"
          >
            {t('home.hero.title')}
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            {t('home.hero.subtitle')}
          </p>

          <form
            onSubmit={handleSearchSubmit}
            className="relative mt-6"
            role="search"
          >
            <label htmlFor="hero-search" className="sr-only">
              {t('hero.findService', 'Find an Obando Government Service')}
            </label>
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted"
              aria-hidden
            />
            <input
              id="hero-search"
              type="search"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={t('home.hero.searchPlaceholder')}
              enterKeyHint="search"
              className="field min-h-14 text-ellipsis pl-12 pr-[6.5rem] text-[0.975rem] shadow-sm sm:pr-28"
            />
            <button
              type="submit"
              className="btn btn-solid absolute right-1.5 top-1/2 min-h-11 -translate-y-1/2 px-4 text-sm"
            >
              {t('home.hero.searchButton')}
            </button>
          </form>

          <p className="sr-only" id="hero-quick-label">
            {t('home.hero.quickLabel')}
          </p>
          <ul
            className="mt-4 flex flex-wrap gap-2"
            aria-labelledby="hero-quick-label"
          >
            {QUICK_ACTIONS.map(({ key, href, icon: Icon }) => (
              <li key={key}>
                <Link
                  to={href}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line-strong bg-surface px-3 text-sm font-semibold text-ink transition-colors hover:border-royal hover:bg-royal-soft hover:text-royal"
                >
                  <Icon className="h-4 w-4 shrink-0 text-royal" aria-hidden />
                  {t(`home.hero.${key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="min-w-0 lg:col-span-6">
          <Link
            to="/discover"
            aria-label={t('home.hero.discoverAria', { dates })}
            className="group relative block aspect-[16/10] overflow-hidden rounded-2xl border border-line bg-subtle shadow-sm lg:aspect-auto lg:h-[calc(100%-1.75rem)] lg:min-h-[24rem]"
          >
            <img
              src={photo.src}
              srcSet={`${photo.srcSmall} 640w, ${photo.src} ${photo.width}w`}
              sizes="(min-width: 1024px) 560px, 92vw"
              width={photo.width}
              height={photo.height}
              alt={pick(photo.alt)}
              fetchPriority="high"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
            <span className="absolute bottom-3 left-3 flex max-w-[calc(100%-1.5rem)] items-center gap-3 rounded-xl border-2 border-sun bg-surface px-3.5 py-2.5 shadow-lg sm:bottom-5 sm:left-5 sm:px-4 sm:py-3">
              <span
                className="icon-tile icon-tile-sun h-10 w-10 rounded-full"
                aria-hidden
              >
                <Sun className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block font-display text-base font-bold leading-tight text-ink group-hover:text-royal">
                  {t('home.hero.discover')}
                </span>
                <span className="block text-sm font-medium text-muted">
                  <span aria-hidden>· </span>
                  {dates}
                </span>
              </span>
            </span>
          </Link>
          <PhotoCredit
            photo={photo}
            className="mt-2 block text-right text-xs text-muted"
          />
        </div>
      </div>
    </section>
  );
}
