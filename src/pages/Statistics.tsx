import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import {
  ArrowRight,
  Building,
  Home as HomeIcon,
  Landmark,
  Map as MapIcon,
  Ruler,
  Users,
  type LucideIcon,
} from 'lucide-react';
import SEO from '../components/SEO';
import Section from '../components/ui/Section';
import PageHeader from '../components/ui/PageHeader';
import Breadcrumbs from '../components/ui/Breadcrumbs';
import SectionHeading from '../components/ui/SectionHeading';
import DataSources from '../components/data/DataSources';
import { useLiveResource } from '../lib/useLiveResource';
import { LIVE_KEYS } from '../lib/liveKeys';
import {
  OBANDO_BARANGAY_PSGC,
  PSA_DATASETS,
  loadPsaStatistics,
  psaFallback,
} from '../lib/statisticsApi';
import {
  PLACECHECK_OBANDO,
  censusFallback,
  loadCensus,
} from '../lib/censusApi';
import {
  auditFallback,
  latestFinancials,
  loadAudit,
} from '../lib/transparencyApi';
import { OBANDO_BARANGAYS } from '../data/barangays';
import { formatPhp, formatPhpExact } from '../lib/formatPhp';
import { cn } from '../lib/utils';

type SortKey = 'population' | 'change' | 'name';

export default function Statistics() {
  const { t, i18n } = useTranslation('common');
  const locale = i18n.language?.startsWith('fil') ? 'fil-PH' : 'en-PH';
  const fmt = (value: number | null | undefined, digits = 0) =>
    value == null
      ? '—'
      : value.toLocaleString(locale, {
          minimumFractionDigits: digits,
          maximumFractionDigits: digits,
        });
  const pct = (value: number | null | undefined, digits = 1) =>
    value == null ? '—' : `${value > 0 ? '+' : ''}${fmt(value, digits)}%`;

  const psa = useLiveResource({
    cacheKey: LIVE_KEYS.psa,
    fallback: psaFallback,
    fallbackUpdatedAt: psaFallback.snapshotAt,
    load: loadPsaStatistics,
  });
  const census = useLiveResource({
    cacheKey: LIVE_KEYS.census,
    fallback: censusFallback,
    fallbackUpdatedAt: censusFallback.snapshotAt,
    load: loadCensus,
  });
  const audit = useLiveResource({
    cacheKey: LIVE_KEYS.audit,
    fallback: auditFallback,
    fallbackUpdatedAt: auditFallback.snapshotAt,
    load: loadAudit,
  });

  const stats = psa.data;
  const density = stats.density.municipality;
  const province = stats.density.province;
  const people = census.data.totals;
  const latest = latestFinancials(audit.data);
  const perCapita = audit.data.perCapita;
  const [sort, setSort] = useState<SortKey>('population');

  const barangayRows = useMemo(() => {
    const rows = OBANDO_BARANGAY_PSGC.map(code => {
      const now = stats.barangays[code];
      const before = census.data.barangays[code]?.total ?? null;
      const info = OBANDO_BARANGAYS.find(item => item.psgcCode === code);
      const total = now?.total ?? null;
      return {
        code,
        name: info?.name ?? now?.name ?? code,
        slug: info?.slug,
        total,
        before,
        households: now?.households ?? null,
        change:
          total != null && before ? ((total - before) / before) * 100 : null,
      };
    });
    return rows.sort((a, b) => {
      if (sort === 'name') return a.name.localeCompare(b.name);
      if (sort === 'change') return (b.change ?? -999) - (a.change ?? -999);
      return (b.total ?? 0) - (a.total ?? 0);
    });
  }, [stats.barangays, census.data.barangays, sort]);
  const maxBarangay = Math.max(...barangayRows.map(row => row.total ?? 0), 1);
  const townTotal = stats.municipality.total ?? 0;

  const householdSize =
    stats.municipality.householdPopulation && stats.municipality.households
      ? stats.municipality.householdPopulation / stats.municipality.households
      : null;

  const glance: {
    icon: LucideIcon;
    label: string;
    value: string;
    note: string;
  }[] = [
    {
      icon: Users,
      label: t('stats.glance.population'),
      value: fmt(stats.municipality.total),
      note: t('stats.glance.populationNote', {
        value: fmt(density.population2020),
      }),
    },
    {
      icon: HomeIcon,
      label: t('stats.glance.households'),
      value: fmt(stats.municipality.households),
      note: t('stats.glance.householdsNote', { value: fmt(householdSize, 1) }),
    },
    {
      icon: Ruler,
      label: t('stats.glance.area'),
      value: `${fmt(density.landAreaKm2, 2)} km²`,
      note: t('stats.glance.areaNote'),
    },
    {
      icon: MapIcon,
      label: t('stats.glance.density'),
      value: fmt(density.density2024),
      note: t('stats.glance.densityNote', {
        value: fmt(province.density2024),
      }),
    },
    {
      icon: Building,
      label: t('stats.glance.urban'),
      value: `${fmt(stats.urban.percentUrban, 1)}%`,
      note: t('stats.glance.urbanNote', {
        value: fmt(stats.urban.provincePercentUrban, 1),
      }),
    },
    {
      icon: Landmark,
      label: t('stats.glance.incomeClass'),
      value: audit.data.incomeClass ?? '—',
      note: t('stats.glance.incomeClassNote'),
    },
  ];

  const trend = [
    { year: 2015, value: density.population2015 },
    { year: 2020, value: density.population2020 },
    { year: 2024, value: density.population2024 },
  ];
  const maxTrend = Math.max(...trend.map(row => row.value ?? 0), 1);

  const ageGroups = [
    { label: t('stats.age.children'), value: people.age0to14 },
    { label: t('stats.age.working'), value: people.age15to64 },
    { label: t('stats.age.seniors'), value: people.age65plus },
  ];

  const aggregates = audit.data.barangayAggregates ?? [];
  const latestAggregate = aggregates.at(-1);

  return (
    <>
      <SEO
        title={t('stats.seoTitle')}
        description={t('stats.seoDescription')}
      />
      <Section className="pb-6 sm:pb-8">
        <Breadcrumbs
          items={[
            { label: t('navbar.home'), href: '/' },
            { label: t('stats.crumb') },
          ]}
        />
        <PageHeader kicker={t('stats.kicker')} title={t('stats.title')}>
          {t('stats.intro')}
        </PageHeader>
        <DataSources
          rows={[
            {
              name: t('dataSources.psa'),
              publisher: t('dataSources.psaPublisher'),
              href: stats.tables.popcen.page,
              live: { entry: psa, cacheKey: LIVE_KEYS.psa },
            },
            {
              name: t('dataSources.census2020'),
              publisher: t('dataSources.census2020Publisher'),
              href: PLACECHECK_OBANDO,
              live: { entry: census, cacheKey: LIVE_KEYS.census },
            },
            {
              name: t('dataSources.coa'),
              publisher: t('dataSources.coaPublisher'),
              href: audit.data.url,
              live: { entry: audit, cacheKey: LIVE_KEYS.audit },
            },
          ]}
        />
      </Section>

      <Section tone="foam" labelledBy="glance-title">
        <SectionHeading
          id="glance-title"
          kicker={t('stats.glance.kicker')}
          title={t('stats.glance.title')}
          subtitle={t('stats.glance.subtitle')}
        />
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {glance.map(({ icon: Icon, label, value, note }) => (
            <div key={label} className="card card-lift flex gap-4 p-5">
              <span className="icon-tile" aria-hidden>
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <dt className="text-xs font-semibold uppercase tracking-wider text-muted">
                  {label}
                </dt>
                <dd className="mt-1 font-display text-3xl font-semibold tabular-nums text-ink">
                  {value}
                </dd>
                <dd className="mt-1 text-sm leading-snug text-muted">{note}</dd>
              </div>
            </div>
          ))}
        </dl>
      </Section>

      <Section labelledBy="growth-title">
        <SectionHeading
          id="growth-title"
          kicker={t('stats.growth.kicker')}
          title={t('stats.growth.title')}
          subtitle={t('stats.growth.subtitle')}
        />
        <div className="grid gap-6 lg:grid-cols-5">
          <figure className="card p-5 lg:col-span-3">
            <div className="flex h-56 items-end gap-4 sm:gap-8">
              {trend.map(row => (
                <div
                  key={row.year}
                  className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                >
                  <span className="font-display text-lg font-semibold tabular-nums text-ink">
                    {fmt(row.value)}
                  </span>
                  <span
                    className={cn(
                      'w-full max-w-28 rounded-t-xl',
                      row.year === 2024 ? 'bg-lagoon' : 'bg-lagoon/45'
                    )}
                    style={{
                      height: `${Math.max(6, ((row.value ?? 0) / maxTrend) * 100)}%`,
                    }}
                  />
                  <span className="text-sm font-semibold text-muted">
                    {row.year}
                  </span>
                </div>
              ))}
            </div>
            <figcaption className="mt-3 text-xs text-muted">
              {t('stats.growth.caption')}
            </figcaption>
          </figure>
          <div className="grid gap-4 lg:col-span-2">
            {[
              {
                label: '2015 → 2020',
                town: density.densityChange2015to2020Pct,
                prov: province.densityChange2015to2020Pct,
              },
              {
                label: '2020 → 2024',
                town: density.densityChange2020to2024Pct,
                prov: province.densityChange2020to2024Pct,
              },
            ].map(row => (
              <div key={row.label} className="card p-5">
                <p className="kicker">{row.label}</p>
                <p className="mt-1 font-display text-3xl font-semibold tabular-nums text-ink">
                  {pct(row.town, 2)}
                </p>
                <p className="mt-1 text-sm text-muted">
                  {t('stats.growth.versus', { value: pct(row.prov, 2) })}
                </p>
              </div>
            ))}
            <p className="text-sm leading-relaxed text-muted">
              {t('stats.growth.note')}
            </p>
          </div>
        </div>
      </Section>

      <Section tone="foam" labelledBy="barangay-stats-title">
        <SectionHeading
          id="barangay-stats-title"
          kicker={t('stats.barangays.kicker')}
          title={t('stats.barangays.title')}
          subtitle={t('stats.barangays.subtitle')}
          action={
            <div
              className="seg"
              role="group"
              aria-label={t('stats.barangays.sort')}
            >
              {(['population', 'change', 'name'] as SortKey[]).map(key => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={sort === key}
                  onClick={() => setSort(key)}
                >
                  {t(`stats.barangays.sortBy.${key}`)}
                </button>
              ))}
            </div>
          }
        />
        <div className="overflow-x-auto rounded-2xl border border-net bg-foam">
          <table className="w-full min-w-[44rem] text-left text-sm">
            <caption className="sr-only">{t('stats.barangays.title')}</caption>
            <thead className="bg-shore/70 text-xs uppercase tracking-wider text-muted">
              <tr>
                <th scope="col" className="px-4 py-3">
                  {t('stats.barangays.name')}
                </th>
                <th scope="col" className="w-[34%] px-4 py-3">
                  {t('stats.barangays.population2024')}
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  2020
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  {t('stats.barangays.change')}
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  {t('stats.barangays.households')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-net">
              {barangayRows.map(row => (
                <tr key={row.code} className="hover:bg-sand">
                  <th scope="row" className="px-4 py-3 font-semibold">
                    {row.slug ? (
                      <Link
                        to={`/barangays/${row.slug}`}
                        className="text-link hover:underline"
                      >
                        {row.name}
                      </Link>
                    ) : (
                      row.name
                    )}
                  </th>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-shore">
                        <span
                          className="block h-full rounded-full bg-lagoon"
                          style={{
                            width: `${((row.total ?? 0) / maxBarangay) * 100}%`,
                          }}
                        />
                      </span>
                      <span className="w-24 text-right font-semibold tabular-nums text-ink">
                        {fmt(row.total)}
                        <span className="block text-xs font-normal text-muted">
                          {townTotal && row.total
                            ? `${fmt((row.total / townTotal) * 100, 1)}%`
                            : ''}
                        </span>
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-muted">
                    {fmt(row.before)}
                  </td>
                  <td
                    className={cn(
                      'px-4 py-3 text-right font-semibold tabular-nums',
                      (row.change ?? 0) < 0 ? 'text-fiesta' : 'text-lagoon'
                    )}
                  >
                    {pct(row.change)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {fmt(row.households)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted">{t('stats.barangays.note')}</p>
      </Section>

      <Section labelledBy="people-title">
        <SectionHeading
          id="people-title"
          kicker={t('stats.age.kicker')}
          title={t('stats.age.title')}
          subtitle={t('stats.age.subtitle', {
            value: fmt(people.medianAge, 1),
          })}
        />
        <div className="grid gap-6 md:grid-cols-2">
          <div className="card p-5">
            <h3 className="font-semibold text-ink">
              {t('stats.age.sexTitle')}
            </h3>
            <div className="mt-4 flex h-4 overflow-hidden rounded-full">
              <span
                className="bg-lagoon"
                style={{ width: `${(people.male / people.total) * 100}%` }}
              />
              <span
                className="bg-sun"
                style={{ width: `${(people.female / people.total) * 100}%` }}
              />
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="flex items-center gap-2 text-muted">
                  <span
                    className="h-2.5 w-2.5 rounded-full bg-lagoon"
                    aria-hidden
                  />
                  {t('stats.age.male')}
                </dt>
                <dd className="font-display text-xl font-semibold text-ink">
                  {fmt(people.male)}
                </dd>
              </div>
              <div>
                <dt className="flex items-center gap-2 text-muted">
                  <span
                    className="h-2.5 w-2.5 rounded-full bg-sun"
                    aria-hidden
                  />
                  {t('stats.age.female')}
                </dt>
                <dd className="font-display text-xl font-semibold text-ink">
                  {fmt(people.female)}
                </dd>
              </div>
            </dl>
          </div>
          <div className="card p-5">
            <h3 className="font-semibold text-ink">
              {t('stats.age.groupsTitle')}
            </h3>
            <ul className="mt-4 space-y-3">
              {ageGroups.map(group => (
                <li key={group.label}>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted">{group.label}</span>
                    <span className="font-semibold tabular-nums text-ink">
                      {fmt(group.value)} ·{' '}
                      {fmt((group.value / people.total) * 100, 1)}%
                    </span>
                  </div>
                  <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-shore">
                    <div
                      className="h-full rounded-full bg-lagoon"
                      style={{
                        width: `${(group.value / people.total) * 100}%`,
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section tone="foam" labelledBy="finance-title">
        <SectionHeading
          id="finance-title"
          kicker={t('stats.finance.kicker')}
          title={t('stats.finance.title')}
          subtitle={t('stats.finance.subtitle', { year: latest?.fy ?? '' })}
          action={
            <Link to="/transparency?tab=audits" className="btn btn-foam">
              {t('stats.finance.cta')}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          }
        />
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            [t('transparency.revenue'), formatPhp(latest?.revenue)],
            [t('transparency.expenses'), formatPhp(latest?.expenses)],
            [
              t('stats.finance.revenuePerResident'),
              formatPhpExact(perCapita?.revenue),
            ],
            [
              t('stats.finance.peerMedian', {
                count: perCapita?.peerCount ?? 0,
              }),
              formatPhpExact(perCapita?.peerMedianRevenue),
            ],
          ].map(([label, value]) => (
            <div key={label} className="card p-5">
              <dt className="text-xs font-semibold uppercase tracking-wider text-muted">
                {label}
              </dt>
              <dd className="mt-1 font-display text-2xl font-semibold tabular-nums text-ink">
                {value}
              </dd>
            </div>
          ))}
        </dl>
        {latestAggregate && (
          <p className="mt-4 text-sm leading-relaxed text-muted">
            {t('stats.finance.barangays', {
              year: latestAggregate.fy,
              filed: latestAggregate.withStatements ?? '—',
              total: latestAggregate.totalBarangays ?? 11,
              revenue: formatPhp(latestAggregate.revenue),
              expenses: formatPhp(latestAggregate.expenses),
            })}
          </p>
        )}
      </Section>

      <Section labelledBy="sources-title">
        <SectionHeading
          id="sources-title"
          kicker={t('stats.sources.kicker')}
          title={t('stats.sources.title')}
        />
        <ul className="grid gap-3 md:grid-cols-2">
          {[
            [stats.tables.popcen, PSA_DATASETS.popcen.id],
            [stats.tables.density, PSA_DATASETS.density.id],
            [stats.tables.urban, PSA_DATASETS.urban.id],
          ].map(([table]) => {
            const ref = table as typeof stats.tables.popcen;
            return (
              <li key={ref.id} className="card p-4 text-sm">
                <p className="font-semibold text-ink">{ref.title}</p>
                <p className="mt-1 text-muted">
                  <a
                    href={ref.page}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-link hover:underline"
                  >
                    statistics.bettergov.ph
                  </a>
                  {' · '}
                  <a
                    href={ref.source}
                    target="_blank"
                    rel="noreferrer"
                    className="text-link hover:underline"
                  >
                    {t('stats.sources.original')}
                  </a>
                  {' · '}
                  {t('stats.sources.release', { release: ref.release })}
                </p>
              </li>
            );
          })}
          <li className="card p-4 text-sm">
            <p className="font-semibold text-ink">{census.data.source}</p>
            <p className="mt-1 text-muted">
              <a
                href={PLACECHECK_OBANDO}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-link hover:underline"
              >
                placecheck.bettergov.ph
              </a>
              {' · '}
              <a
                href={census.data.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="text-link hover:underline"
              >
                HDX
              </a>
            </p>
          </li>
        </ul>
        <p className="mt-4 text-sm leading-relaxed text-muted">
          {t('stats.sources.note')}
        </p>
      </Section>
    </>
  );
}
