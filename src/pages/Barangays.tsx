import { useState, type ReactNode } from 'react';
import { useParams, Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Home as HomeIcon,
  Landmark,
  MapPin,
  Phone,
  Search,
  Shield,
  Users,
} from 'lucide-react';
import { OBANDO_BARANGAYS, type Barangay } from '../data/barangays';
import {
  BARANGAY_PROFILES,
  CLASSIFICATION_LABELS,
} from '../data/barangayProfiles';
import { LANDMARKS } from '../data/discover';
import { PHOTOS } from '../data/photos';
import CensusBreakdown from '../components/barangays/CensusBreakdown';
import DataNotice from '../components/data/DataNotice';
import PhotoFigure from '../components/ui/PhotoFigure';
import Section from '../components/ui/Section';
import PageHeader from '../components/ui/PageHeader';
import Breadcrumbs from '../components/ui/Breadcrumbs';
import SEO from '../components/SEO';
import {
  censusFallback,
  censusForBarangay,
  loadCensus,
  placeCheckUrl,
} from '../lib/censusApi';
import { loadPsaStatistics, psaFallback } from '../lib/statisticsApi';
import { LIVE_KEYS } from '../lib/liveKeys';
import { retryLive, useLiveResource } from '../lib/useLiveResource';
import { useBilingual } from '../lib/bilingual';
import { cn } from '../lib/utils';

const FILTERS = [
  { id: 'all', label: { en: 'All 11', fil: 'Lahat ng 11' } },
  { id: 'Town Center', label: CLASSIFICATION_LABELS['Town Center'] },
  {
    id: 'Coastal / Waterfront',
    label: CLASSIFICATION_LABELS['Coastal / Waterfront'],
  },
  {
    id: 'Mainland Residential',
    label: CLASSIFICATION_LABELS['Mainland Residential'],
  },
];

export default function Barangays() {
  const { t, i18n } = useTranslation('common');
  const { pick, locale } = useBilingual();
  const census = useLiveResource({
    cacheKey: LIVE_KEYS.census,
    fallback: censusFallback,
    fallbackUpdatedAt: censusFallback.snapshotAt,
    load: loadCensus,
  });
  const psa = useLiveResource({
    cacheKey: LIVE_KEYS.psa,
    fallback: psaFallback,
    fallbackUpdatedAt: psaFallback.snapshotAt,
    load: loadPsaStatistics,
  });
  const { slug } = useParams();
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const hazardUrl = placeCheckUrl(i18n.language);
  const fmt = (value: number) => value.toLocaleString(locale);
  const count2024 = (barangay: Barangay) =>
    psa.data.barangays[barangay.psgcCode] ?? null;

  if (slug) {
    const barangay = OBANDO_BARANGAYS.find(b => b.slug === slug);
    if (!barangay) {
      return (
        <Section className="py-12">
          <Breadcrumbs className="mb-6" />
          <PageHeader
            title={pick({
              en: 'Barangay not found',
              fil: 'Hindi makita ang barangay',
            })}
          >
            {pick({
              en: 'There is no barangay at this address.',
              fil: 'Walang barangay sa address na ito.',
            })}
          </PageHeader>
          <Link to="/barangays" className="btn btn-outline">
            <ArrowLeft className="h-4 w-4" aria-hidden />
            {pick({ en: 'All 11 barangays', fil: 'Lahat ng 11 barangay' })}
          </Link>
        </Section>
      );
    }

    const profile = BARANGAY_PROFILES[barangay.slug];
    const now = count2024(barangay);
    const breakdown = censusForBarangay(census.data, barangay.name);
    const photos = (profile?.photos ?? []).map(id => PHOTOS[id]);
    const places = LANDMARKS.filter(
      item => item.barangaySlug === barangay.slug
    );
    const change =
      now?.total != null
        ? ((now.total - barangay.population) / barangay.population) * 100
        : null;

    return (
      <>
        <SEO
          title={`Brgy. ${barangay.name} - Obando, Bulacan`}
          description={profile?.blurb.en ?? barangay.description}
          keywords={`Obando Bulacan, Barangay ${barangay.name}, barangay hall, evacuation center, hotlines`}
          image={photos[0]?.src}
        />
        <Section className="py-10 sm:py-12">
          <Breadcrumbs
            className="mb-6"
            items={[
              { label: pick({ en: 'Home', fil: 'Home' }), href: '/' },
              { label: 'Barangays', href: '/barangays' },
              { label: barangay.name },
            ]}
          />

          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="kicker mb-2">
                {pick(
                  CLASSIFICATION_LABELS[barangay.classification] ?? {
                    en: barangay.classification,
                    fil: barangay.classification,
                  }
                )}{' '}
                · PSGC {barangay.psgcCode}
              </p>
              <h1 className="font-display text-[2rem] font-bold leading-tight tracking-tight text-ink sm:text-4xl">
                Barangay {barangay.name}
              </h1>
              <span
                className="mt-3 block h-1 w-14 rounded-full bg-sun"
                aria-hidden
              />
              <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
                {profile ? pick(profile.blurb) : barangay.description}
              </p>

              <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="card p-4">
                  <dt className="text-xs font-semibold text-muted">
                    {pick({ en: 'Population, 2024', fil: 'Populasyon, 2024' })}
                  </dt>
                  <dd className="mt-1 font-display text-2xl font-bold tabular-nums text-ink">
                    {now?.total != null ? fmt(now.total) : '—'}
                  </dd>
                </div>
                <div className="card p-4">
                  <dt className="text-xs font-semibold text-muted">
                    {pick({ en: 'Households, 2024', fil: 'Sambahayan, 2024' })}
                  </dt>
                  <dd className="mt-1 font-display text-2xl font-bold tabular-nums text-ink">
                    {now?.households != null ? fmt(now.households) : '—'}
                  </dd>
                </div>
                <div className="card col-span-2 p-4 sm:col-span-1">
                  <dt className="text-xs font-semibold text-muted">
                    {pick({ en: 'Since 2020', fil: 'Mula 2020' })}
                  </dt>
                  <dd className="mt-1 font-display text-2xl font-bold tabular-nums text-ink">
                    {change != null
                      ? `${change >= 0 ? '+' : ''}${change.toFixed(1)}%`
                      : '—'}
                  </dd>
                  <dd className="text-xs text-muted">
                    {fmt(barangay.population)}{' '}
                    {pick({ en: 'in 2020', fil: 'noong 2020' })}
                  </dd>
                </div>
              </dl>
              <DataNotice
                className="mt-4"
                status={psa.status}
                refreshing={psa.refreshing}
                updatedAt={psa.updatedAt}
                failed={psa.failed}
                onRetry={() => retryLive(LIVE_KEYS.psa)}
              />
              <p className="mt-2 text-xs text-muted">
                {pick({
                  en: 'Source: PSA 2024 Census of Population (via BetterGov Statistics) and PSA 2020 Census.',
                  fil: 'Pinagmulan: PSA 2024 Census of Population (sa BetterGov Statistics) at PSA 2020 Census.',
                })}{' '}
                <Link to="/statistics" className="font-semibold text-link">
                  {pick({ en: 'All statistics', fil: 'Lahat ng estadistika' })}
                </Link>
              </p>
            </div>

            <div className="lg:col-span-5">
              {photos.length > 0 ? (
                <div className="grid grid-cols-2 gap-3">
                  {photos.map((photo, index) => (
                    <PhotoFigure
                      key={photo.id}
                      photo={photo}
                      className={cn(index === 0 && 'col-span-2')}
                      aspect={index === 0 ? 'aspect-[4/3]' : 'aspect-square'}
                      priority={index === 0}
                      sizes={
                        index === 0
                          ? '(min-width: 1024px) 460px, 92vw'
                          : '(min-width: 1024px) 225px, 45vw'
                      }
                    />
                  ))}
                </div>
              ) : (
                <div className="relative flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-2xl border border-line bg-royal-soft p-6 text-ink">
                  <span
                    className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full border-2 border-sun bg-surface text-royal"
                    aria-hidden
                  >
                    <MapPin className="h-6 w-6" />
                  </span>
                  <p className="font-display text-2xl font-bold">
                    {barangay.name}
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    {pick({
                      en: 'No openly licensed photo of this barangay yet. Have one? Upload it to Wikimedia Commons.',
                      fil: 'Wala pang larawang may bukas na lisensiya ng barangay na ito. Mayroon ka? I-upload sa Wikimedia Commons.',
                    })}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            <InfoCard
              icon={MapPin}
              title={pick({ en: 'Barangay hall', fil: 'Barangay hall' })}
            >
              {barangay.hallAddress}
            </InfoCard>
            <InfoCard
              icon={Phone}
              title={pick({ en: 'Contact number', fil: 'Numero ng telepono' })}
            >
              {barangay.hotline ? (
                <a
                  href={`tel:${barangay.hotline.replace(/[^0-9]/g, '')}`}
                  className="font-mono font-semibold text-link hover:underline"
                >
                  {barangay.hotline}
                </a>
              ) : (
                <>
                  {pick({ en: 'Municipal desk:', fil: 'Desk ng munisipyo:' })}{' '}
                  <span className="font-mono">(02) 8292-2043</span>
                </>
              )}
            </InfoCard>
            <InfoCard
              icon={Shield}
              title={pick({
                en: 'Evacuation center',
                fil: 'Evacuation center',
              })}
            >
              {barangay.evacuationCenter}
              <Link
                to="/community-tools?tool=map"
                className="mt-1 block font-semibold text-link hover:underline"
              >
                {t('census.mapLink')}
              </Link>
            </InfoCard>
          </div>

          {(places.length > 0 || barangay.landmarks.length > 0) && (
            <div className="card mt-6 p-5 sm:p-6">
              <h2 className="flex items-center gap-2 font-semibold text-ink">
                <Landmark className="h-4 w-4 text-link" aria-hidden />
                {pick({
                  en: 'Landmarks & places',
                  fil: 'Mga pook at palatandaan',
                })}
              </h2>
              {places.length > 0 && (
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {places.map(place => (
                    <li key={place.id}>
                      <Link
                        to="/discover#landmarks"
                        className="card-lift flex items-center gap-3 rounded-xl border border-line bg-subtle/50 p-3"
                      >
                        <img
                          src={PHOTOS[place.photo].srcSmall}
                          alt=""
                          width={64}
                          height={64}
                          loading="lazy"
                          className="h-16 w-16 shrink-0 rounded-lg object-cover"
                        />
                        <span className="min-w-0">
                          <span className="block font-semibold text-ink">
                            {pick(place.name)}
                          </span>
                          <span className="block text-sm text-muted">
                            {pick({
                              en: 'See on Discover',
                              fil: 'Tingnan sa Tuklasin',
                            })}{' '}
                            →
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              {barangay.landmarks.length > 0 && (
                <ul className="mt-4 flex flex-wrap gap-2">
                  {barangay.landmarks.map(landmark => (
                    <li key={landmark} className="pill bg-subtle text-ink">
                      {landmark}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div className="card mt-6 p-5 sm:p-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-bold text-ink">
                {t('census.heading', { year: census.data.year })}
              </h2>
              <DataNotice
                status={census.status}
                refreshing={census.refreshing}
                updatedAt={census.updatedAt}
                failed={census.failed}
                onRetry={() => retryLive(LIVE_KEYS.census)}
              />
            </div>
            {breakdown ? (
              <CensusBreakdown row={breakdown.row} year={census.data.year} />
            ) : (
              <p className="text-sm text-muted">{t('census.missing')}</p>
            )}
            <p className="mt-4 text-sm text-muted">
              {t('census.source')}{' '}
              <a
                href={hazardUrl}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-link underline-offset-2 hover:underline"
              >
                {t('census.hazardLink')}
                <span className="sr-only"> {t('a11y.newTab')}</span>
              </a>
            </p>
          </div>

          <Link to="/barangays" className="btn btn-outline mt-8">
            <ArrowLeft className="h-4 w-4" aria-hidden />
            {pick({ en: 'All 11 barangays', fil: 'Lahat ng 11 barangay' })}
          </Link>
        </Section>
      </>
    );
  }

  const query = search.trim().toLowerCase();
  const filteredBarangays = OBANDO_BARANGAYS.filter(b => {
    const profile = BARANGAY_PROFILES[b.slug];
    const matchesFilter = filter === 'all' || b.classification === filter;
    const haystack = [
      b.name,
      ...b.landmarks,
      profile ? pick(profile.blurb) : b.description,
    ]
      .join(' ')
      .toLowerCase();
    return matchesFilter && (!query || haystack.includes(query));
  });
  const town = psa.data.municipality;

  return (
    <>
      <SEO
        title="Barangays of Obando - Obando, Bulacan"
        description="Directory of the 11 barangays of Obando, Bulacan: 2024 population, barangay halls, contact numbers, evacuation centers, and photos."
        keywords="Obando barangays, Binuangan, Catanghalan, Hulo, Lawa, Paco, Pag-asa, Paliwas, Panghulo, Salambao, San Pascual, Tawiran"
      />
      <Section className="py-10 sm:py-12">
        <Breadcrumbs className="mb-6" />
        <PageHeader
          kicker={pick({ en: 'Local communities', fil: 'Mga pamayanan' })}
          title={pick({
            en: 'The 11 barangays of Obando',
            fil: 'Ang 11 barangay ng Obando',
          })}
        >
          {pick({
            en: 'From island fishing communities on the Paliwas River to the historic town proper and the busy road to Valenzuela.',
            fil: 'Mula sa mga islang pangisda sa Ilog Paliwas hanggang sa makasaysayang kabayanan at abalang daan papuntang Valenzuela.',
          })}
        </PageHeader>

        <div className="card mb-8 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="flex items-center gap-2 text-sm text-ink">
              <Users className="h-4 w-4 shrink-0 text-link" aria-hidden />
              {town.total != null && town.households != null
                ? pick({
                    en: `PSA 2024 census: ${fmt(town.total)} people in ${fmt(town.households)} households across 11 barangays.`,
                    fil: `PSA 2024 census: ${fmt(town.total)} katao sa ${fmt(town.households)} sambahayan sa 11 barangay.`,
                  })
                : null}
            </p>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
              <Link
                to="/statistics"
                className="inline-flex items-center gap-1 font-semibold text-link"
              >
                <BarChart3 className="h-4 w-4" aria-hidden />
                {pick({
                  en: 'Compare barangays',
                  fil: 'Ihambing ang mga barangay',
                })}
              </Link>
              <a
                href={hazardUrl}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-link underline-offset-2 hover:underline"
              >
                {t('census.hazardLink')}
                <span className="sr-only"> {t('a11y.newTab')}</span>
              </a>
            </div>
          </div>
          <DataNotice
            className="mt-3"
            status={psa.status}
            refreshing={psa.refreshing}
            updatedAt={psa.updatedAt}
            failed={psa.failed}
            onRetry={() => retryLive(LIVE_KEYS.psa)}
          />
        </div>

        <div className="mb-8 flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-80">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden
            />
            <input
              type="search"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={pick({
                en: 'Search barangay or landmark…',
                fil: 'Hanapin ang barangay o pook…',
              })}
              className="field pl-11"
              aria-label={pick({
                en: 'Search barangay or landmark',
                fil: 'Hanapin ang barangay o pook',
              })}
            />
          </div>
          <div
            className="flex flex-wrap gap-1.5"
            role="group"
            aria-label={pick({
              en: 'Filter by type',
              fil: 'Salain ayon sa uri',
            })}
          >
            {FILTERS.map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                aria-pressed={filter === tab.id}
                className="seg"
              >
                {pick(tab.label)}
              </button>
            ))}
          </div>
        </div>

        {filteredBarangays.length === 0 && (
          <p className="card p-6 text-center text-muted">
            {pick({
              en: 'No barangay matches that search.',
              fil: 'Walang barangay na tugma sa paghahanap.',
            })}
          </p>
        )}

        <ul className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredBarangays.map(barangay => {
            const profile = BARANGAY_PROFILES[barangay.slug];
            const photo = profile?.photos[0] ? PHOTOS[profile.photos[0]] : null;
            const now = count2024(barangay);
            return (
              <li key={barangay.slug}>
                <article className="card card-lift relative flex h-full flex-col overflow-hidden">
                  <div className="relative aspect-[16/9] overflow-hidden bg-royal-soft">
                    {photo ? (
                      <img
                        src={photo.srcSmall}
                        alt={pick(photo.alt)}
                        width={640}
                        height={Math.round((640 * photo.height) / photo.width)}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <span
                          className="inline-flex h-14 w-14 items-center justify-center rounded-full border-2 border-sun bg-surface text-royal"
                          aria-hidden
                        >
                          <MapPin className="h-7 w-7" />
                        </span>
                      </div>
                    )}
                    <span className="pill absolute left-3 top-3 bg-surface/95 text-link shadow-sm">
                      {pick(
                        CLASSIFICATION_LABELS[barangay.classification] ?? {
                          en: barangay.classification,
                          fil: barangay.classification,
                        }
                      )}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h2 className="font-display text-xl font-bold text-ink">
                      <Link
                        to={`/barangays/${barangay.slug}`}
                        className="after:absolute after:inset-0 hover:text-link"
                      >
                        {barangay.name}
                      </Link>
                    </h2>
                    <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-muted">
                      {profile ? pick(profile.blurb) : barangay.description}
                    </p>
                    <dl className="mt-4 grid grid-cols-2 gap-2 border-t border-line pt-4 text-sm">
                      <div>
                        <dt className="text-xs text-muted">
                          {pick({
                            en: 'Population, 2024',
                            fil: 'Populasyon, 2024',
                          })}
                        </dt>
                        <dd className="font-semibold tabular-nums text-ink">
                          {now?.total != null ? fmt(now.total) : '—'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted">
                          {pick({ en: 'Households', fil: 'Sambahayan' })}
                        </dt>
                        <dd className="font-semibold tabular-nums text-ink">
                          {now?.households != null ? fmt(now.households) : '—'}
                        </dd>
                      </div>
                    </dl>
                    <ul className="mt-3 space-y-1.5 text-xs text-muted">
                      <li className="flex items-start gap-2">
                        <HomeIcon
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-link"
                          aria-hidden
                        />
                        <span className="min-w-0 [overflow-wrap:anywhere]">
                          {barangay.hallAddress}
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Shield
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-link"
                          aria-hidden
                        />
                        <span className="min-w-0 [overflow-wrap:anywhere]">
                          {pick({ en: 'Evacuation:', fil: 'Evacuation:' })}{' '}
                          {barangay.evacuationCenter}
                        </span>
                      </li>
                    </ul>
                    <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-link">
                      {pick({
                        en: 'Barangay details',
                        fil: 'Detalye ng barangay',
                      })}
                      <ArrowRight className="h-4 w-4" aria-hidden />
                    </span>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>

        <p className="mt-8 border-t border-line pt-4 text-xs text-muted">
          {pick({
            en: 'Population: PSA 2024 Census of Population (POPCEN), via BetterGov Statistics. Municipality of Obando PSGC 0301414000.',
            fil: 'Populasyon: PSA 2024 Census of Population (POPCEN), sa BetterGov Statistics. PSGC ng Bayan ng Obando: 0301414000.',
          })}
        </p>
      </Section>
    </>
  );
}

function InfoCard({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof MapPin;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="card flex items-start gap-3 p-5">
      <span className="icon-tile shrink-0" aria-hidden>
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0 text-sm text-muted">
        <h2 className="font-semibold text-ink">{title}</h2>
        <div className="mt-1">{children}</div>
      </div>
    </div>
  );
}
