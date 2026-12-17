import { useState } from 'react';
import { useParams, Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { OBANDO_BARANGAYS } from '../data/barangays';
import CensusBreakdown from '../components/barangays/CensusBreakdown';
import DataNotice from '../components/data/DataNotice';
import {
  censusFallback,
  censusForBarangay,
  loadCensus,
  placeCheckUrl,
} from '../lib/censusApi';
import { retryLive, useLiveResource } from '../lib/useLiveResource';
import Section from '../components/ui/Section';
import { Heading } from '../components/ui/Heading';
import { Text } from '../components/ui/Text';
import Breadcrumbs from '../components/ui/Breadcrumbs';
import SEO from '../components/SEO';
import { Card, CardContent } from '@bettergov/kapwa/card';
import {
  MapPin,
  Phone,
  Shield,
  Landmark,
  Search,
  ArrowLeft,
  Users,
} from 'lucide-react';

export default function Barangays() {
  const { t, i18n } = useTranslation('common');
  const census = useLiveResource({
    cacheKey: 'census-obando',
    fallback: censusFallback,
    fallbackUpdatedAt: censusFallback.snapshotAt,
    load: loadCensus,
  });
  const { slug } = useParams();
  const [filter, setFilter] = useState<string>('all');
  const [search, setSearch] = useState<string>('');
  const hazardUrl = placeCheckUrl(i18n.language);

  // Single barangay detail view
  if (slug) {
    const barangay = OBANDO_BARANGAYS.find(b => b.slug === slug);
    if (!barangay) {
      return (
        <Section className="py-12">
          <Breadcrumbs className="mb-6" />
          <Heading level={2}>Barangay Not Found</Heading>
          <Text className="mb-4">
            The barangay you are looking for does not exist.
          </Text>
          <Link
            to="/barangays"
            className="inline-flex items-center gap-2 text-link font-semibold"
          >
            <ArrowLeft className="h-4 w-4" /> Back to all Barangays
          </Link>
        </Section>
      );
    }

    return (
      <>
        <SEO
          title={`Brgy. ${barangay.name} - Municipality of Obando`}
          description={barangay.description}
          keywords={`Obando Bulacan, Barangay ${barangay.name}, barangay hall, evacuation center, hotlines`}
        />
        <Section className="py-10">
          <Breadcrumbs
            className="mb-6"
            items={[
              { label: 'Home', href: '/' },
              { label: 'Barangays', href: '/barangays' },
              { label: barangay.name },
            ]}
          />

          <div className="bg-foam border border-net rounded-2xl p-6 md:p-8 shadow-sm mb-8">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-shore text-link">
                {barangay.classification}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5" />
                Pop: {barangay.population.toLocaleString()} (PSA{' '}
                {barangay.censusYear} Census)
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-shore text-ink border border-net font-mono text-[11px]">
                PSGC: {barangay.psgcCode}
              </span>
            </div>
            <Heading level={1} className="text-3xl font-bold text-ink mb-3">
              Barangay {barangay.name}
            </Heading>
            <Text className="text-muted text-base leading-relaxed max-w-3xl mb-6">
              {barangay.description}
            </Text>

            <div className="mb-6 rounded-2xl border border-net bg-shore/60 p-4 sm:p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-xl font-semibold text-ink">
                  {t('census.heading', { year: census.data.year })}
                </h2>
                <DataNotice
                  status={census.status}
                  refreshing={census.refreshing}
                  updatedAt={census.updatedAt}
                  failed={census.failed}
                  onRetry={() => retryLive('census-obando')}
                />
              </div>
              {(() => {
                const breakdown = censusForBarangay(census.data, barangay.name);
                return breakdown ? (
                  <CensusBreakdown
                    row={breakdown.row}
                    year={census.data.year}
                  />
                ) : (
                  <p className="text-sm text-muted">{t('census.missing')}</p>
                );
              })()}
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

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-net">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-link mt-0.5 shrink-0" />
                <div>
                  <h4 className="font-semibold text-ink text-sm">
                    Barangay Hall
                  </h4>
                  <p className="text-xs text-muted mt-1">
                    {barangay.hallAddress}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-link mt-0.5 shrink-0" />
                <div>
                  <h4 className="font-semibold text-ink text-sm">
                    Contact Hotline
                  </h4>
                  {barangay.hotline ? (
                    <a
                      href={`tel:${barangay.hotline.replace(/[^0-9]/g, '')}`}
                      className="text-xs text-link hover:underline font-mono font-medium block mt-1"
                    >
                      {barangay.hotline}
                    </a>
                  ) : (
                    <p className="text-xs text-muted mt-1">
                      Obando Central Desk: (02) 8292-2043
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Shield className="h-5 w-5 text-emerald-600 mt-0.5 shrink-0" />
                <div>
                  <h4 className="font-semibold text-ink text-sm">
                    Evacuation Center
                  </h4>
                  <p className="text-xs text-muted mt-1">
                    {barangay.evacuationCenter}
                  </p>
                  <Link
                    to="/community-tools?tool=map"
                    className="mt-1 inline-flex text-xs font-semibold text-link underline-offset-2 hover:underline"
                  >
                    {t('census.mapLink')}
                  </Link>
                </div>
              </div>
            </div>

            {barangay.landmarks.length > 0 && (
              <div className="mt-8 pt-6 border-t border-net">
                <h4 className="font-semibold text-ink text-sm mb-3 flex items-center gap-2">
                  <Landmark className="h-4 w-4 text-accent-600" />
                  Key Landmarks & Cultural Sites:
                </h4>
                <div className="flex flex-wrap gap-2">
                  {barangay.landmarks.map(landmark => (
                    <span
                      key={landmark}
                      className="text-xs font-medium px-3 py-1 bg-shore text-ink rounded-lg"
                    >
                      {landmark}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 pt-4 border-t border-net text-[11px] text-muted flex flex-wrap justify-between items-center gap-2">
              <span>
                Demographic source:{' '}
                <strong>
                  Philippine Statistics Authority (PSA) 2020 Census of
                  Population
                </strong>
                .
              </span>
              <span>
                Barangay PSGC:{' '}
                <strong className="font-mono">{barangay.psgcCode}</strong>
              </span>
            </div>
          </div>

          <Link
            to="/barangays"
            className="inline-flex items-center gap-2 text-link hover:text-link font-semibold text-sm"
          >
            <ArrowLeft className="h-4 w-4" /> View All 11 Barangays of Obando
          </Link>
        </Section>
      </>
    );
  }

  // All 11 Barangays directory view
  const filteredBarangays = OBANDO_BARANGAYS.filter(b => {
    const matchesFilter = filter === 'all' || b.classification === filter;
    const matchesSearch =
      b.name.toLowerCase().includes(search.toLowerCase()) ||
      b.landmarks.some(l => l.toLowerCase().includes(search.toLowerCase())) ||
      b.description.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <>
      <SEO
        title="Barangays of Obando - Municipality of Obando, Bulacan"
        description="Directory of the 11 Barangays of Obando, Bulacan. Find barangay hall locations, emergency hotlines, evacuation centers, and community information."
        keywords="Obando barangays, Binuangan, Catanghalan, Hulo, Lawa, Paco, Pag-asa, Paliwas, Panghulo, Salambao, San Pascual, Tawiran"
      />
      <Section className="py-10">
        <Breadcrumbs className="mb-6" />

        <div className="mb-8">
          <div className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-shore text-link mb-2">
            Local Communities
          </div>
          <Heading level={1} className="text-3xl font-bold text-ink">
            The 11 Barangays of Obando
          </Heading>
          <Text className="text-muted max-w-2xl mt-2">
            Obando is divided into 11 distinct barangays, from the coastal
            fishpond communities along Manila Bay to the historic town proper
            and commercial gateways.
          </Text>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-3 rounded-2xl border border-net bg-foam p-4">
            <p className="text-sm text-ink">
              {t('census.townTotal', {
                total: census.data.totals.total.toLocaleString(),
                male: census.data.totals.male.toLocaleString(),
                female: census.data.totals.female.toLocaleString(),
                year: census.data.year,
              })}
            </p>
            <a
              href={hazardUrl}
              target="_blank"
              rel="noreferrer"
              className="text-sm font-semibold text-link underline-offset-2 hover:underline"
            >
              {t('census.hazardLink')}
              <span className="sr-only"> {t('a11y.newTab')}</span>
            </a>
          </div>
          <DataNotice
            status={census.status}
            refreshing={census.refreshing}
            updatedAt={census.updatedAt}
            failed={census.failed}
            onRetry={() => retryLive('census-obando')}
          />
        </div>

        {/* Filter and Search Bar */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-center mb-8">
          <div className="relative w-full sm:w-80">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search barangay or landmark..."
              className="field pl-11"
              aria-label="Search barangay or landmark"
            />
          </div>

          <div className="flex flex-wrap gap-1.5 w-full sm:w-auto">
            {[
              { id: 'all', label: 'All 11 Barangays' },
              { id: 'Town Center', label: 'Town Center' },
              { id: 'Coastal / Waterfront', label: 'Coastal / Waterfront' },
              { id: 'Mainland Residential', label: 'Mainland' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id)}
                className={`min-h-11 rounded-full px-3 text-sm font-semibold ${
                  filter === tab.id
                    ? 'bg-lagoon text-white'
                    : 'bg-shore text-ink hover:bg-foam'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Barangays Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBarangays.map(barangay => {
            const breakdown = censusForBarangay(census.data, barangay.name);
            return (
              <Card
                key={barangay.slug}
                hoverable
                className="border border-net hover:border-lagoon transition-all shadow-sm flex flex-col h-full bg-foam"
              >
                <CardContent className="p-6 flex flex-col h-full">
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-shore text-link border border-net">
                      {barangay.classification}
                    </span>
                    <span className="text-[11px] font-mono text-muted">
                      PSGC {barangay.psgcCode}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-ink mb-2">
                    Brgy. {barangay.name}
                  </h3>
                  <p className="text-xs text-muted line-clamp-3 mb-4 flex-grow leading-relaxed">
                    {barangay.description}
                  </p>

                  <div className="space-y-2 pt-4 border-t border-net text-xs text-muted mb-5">
                    <div className="flex items-center gap-2 text-link font-medium">
                      <Users className="h-3.5 w-3.5 text-link shrink-0" />
                      <span>
                        Pop:{' '}
                        <strong>{barangay.population.toLocaleString()}</strong>{' '}
                        (2020 Census)
                      </span>
                    </div>
                    {breakdown && (
                      <p>
                        {t('census.cardSex', {
                          male: breakdown.row.male.toLocaleString(),
                          female: breakdown.row.female.toLocaleString(),
                        })}
                      </p>
                    )}
                    <div className="flex items-start gap-2">
                      <MapPin className="h-3.5 w-3.5 text-link shrink-0 mt-0.5" />
                      <span className="truncate">{barangay.hallAddress}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5 text-link shrink-0" />
                      <span className="font-mono">
                        {barangay.hotline || '(02) 8292-2043'}
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Shield className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span className="truncate">
                        Evac: {barangay.evacuationCenter}
                      </span>
                    </div>
                  </div>

                  <Link
                    to={`/barangays/${barangay.slug}`}
                    className="mt-auto inline-flex items-center justify-center w-full py-2 px-3 bg-shore hover:bg-shore text-link font-semibold text-xs rounded-lg transition-colors border border-net hover:border-lagoon"
                  >
                    View Barangay Information →
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Authoritative Demographic Data Source Footnote */}
        <div className="mt-8 pt-4 border-t border-net text-xs text-muted flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
          <span>
            Demographic figures verified from the{' '}
            <strong>
              Philippine Statistics Authority (PSA) 2020 Census of Population
              (POPCEN)
            </strong>
            .
          </span>
          <span>
            Municipality of Obando PSGC:{' '}
            <strong className="font-mono">0301414000</strong>
          </span>
        </div>
      </Section>
    </>
  );
}
