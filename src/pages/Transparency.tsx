import { useRef, useState, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router';
import {
  BarChart3,
  Building2,
  FileSearch,
  Landmark,
  ScrollText,
  type LucideIcon,
} from 'lucide-react';
import Section from '../components/ui/Section';
import PageHeader from '../components/ui/PageHeader';
import Breadcrumbs from '../components/ui/Breadcrumbs';
import SEO from '../components/SEO';
import DataSources from '../components/data/DataSources';
import FinanceChart from '../components/transparency/FinanceChart';
import InfrastructureDashboard from '../components/transparency/InfrastructureDashboard';
import ProcurementPanel from '../components/transparency/ProcurementPanel';
import { formatPhp, formatPhpExact } from '../lib/formatPhp';
import { useLiveResource } from '../lib/useLiveResource';
import { LIVE_KEYS } from '../lib/liveKeys';
import {
  AUDIT_URL,
  DPWH_SOURCE,
  auditFallback,
  budgetFallback,
  dpwhFallback,
  latestFinancials,
  loadAudit,
  loadBudget,
  loadDpwh,
  type AuditDossier,
  type AuditOpinion,
  type BudgetFile,
} from '../lib/transparencyApi';
import {
  loadProcurement,
  procurementFallback,
  PROCUREMENT_LINKS,
} from '../lib/procurementApi';

type Tab = 'infrastructure' | 'audits' | 'budget' | 'procurement';
const TABS: { id: Tab; icon: LucideIcon }[] = [
  { id: 'infrastructure', icon: Building2 },
  { id: 'audits', icon: ScrollText },
  { id: 'budget', icon: Landmark },
  { id: 'procurement', icon: FileSearch },
];

function isTab(value: string | null): value is Tab {
  return TABS.some(tab => tab.id === value);
}

function opinionClass(opinion: string): string {
  const value = opinion.toLowerCase();
  if (value.includes('unmodified') || value.includes('unqualified')) {
    return 'chip-ok';
  }
  if (value.includes('adverse') || value.includes('disclaimer')) {
    return 'bg-[#f8e4e6] text-[#6e222b]';
  }
  return 'chip-wait';
}

export default function Transparency() {
  const { t } = useTranslation('common');
  const [params, setParams] = useSearchParams();
  const requested = params.get('tab');
  const tab: Tab = isTab(requested) ? requested : 'infrastructure';
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const audit = useLiveResource({
    cacheKey: LIVE_KEYS.audit,
    fallback: auditFallback,
    fallbackUpdatedAt: auditFallback.snapshotAt,
    load: loadAudit,
  });
  const budget = useLiveResource({
    cacheKey: LIVE_KEYS.budget,
    fallback: budgetFallback,
    fallbackUpdatedAt: budgetFallback.snapshotAt,
    load: loadBudget,
  });
  const projects = useLiveResource({
    cacheKey: LIVE_KEYS.dpwh,
    fallback: dpwhFallback,
    fallbackUpdatedAt: dpwhFallback.snapshotAt,
    load: loadDpwh,
  });
  const procurement = useLiveResource({
    cacheKey: LIVE_KEYS.procurement,
    fallback: procurementFallback,
    fallbackUpdatedAt: procurementFallback.snapshotAt,
    load: loadProcurement,
  });

  const selectTab = (next: Tab) => {
    const nextParams = new URLSearchParams();
    if (next !== 'infrastructure') nextParams.set('tab', next);
    setParams(nextParams, { replace: true });
  };

  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    const index = TABS.findIndex(item => item.id === tab);
    let next: number;
    if (event.key === 'ArrowRight') next = (index + 1) % TABS.length;
    else if (event.key === 'ArrowLeft')
      next = (index - 1 + TABS.length) % TABS.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = TABS.length - 1;
    else return;
    event.preventDefault();
    const id = TABS[next].id;
    selectTab(id);
    tabRefs.current[id]?.focus();
  };

  return (
    <>
      <SEO
        title={t('transparency.seoTitle')}
        description={t('transparency.seoDescription')}
      />
      <Section className="pb-6 sm:pb-8">
        <Breadcrumbs
          items={[
            { label: t('navbar.home'), href: '/' },
            { label: t('transparency.crumb') },
          ]}
        />
        <PageHeader
          kicker={t('transparency.kicker')}
          title={t('transparency.title')}
        >
          {t('transparency.intro')}
        </PageHeader>

        <DataSources
          rows={[
            {
              name: t('dataSources.dpwh'),
              publisher: t('dataSources.dpwhPublisher'),
              href: 'https://transparency.bettergov.ph/dpwh?q=obando',
              live: { entry: projects, cacheKey: LIVE_KEYS.dpwh },
            },
            {
              name: t('dataSources.coa'),
              publisher: t('dataSources.coaPublisher'),
              href: audit.data.url,
              live: { entry: audit, cacheKey: LIVE_KEYS.audit },
            },
            {
              name: t('dataSources.gaa'),
              publisher: t('dataSources.gaaPublisher'),
              href: 'https://budget.bettergov.ph/docs',
              live: { entry: budget, cacheKey: LIVE_KEYS.budget },
            },
            {
              name: t('dataSources.philgeps'),
              publisher: t('dataSources.philgepsPublisher'),
              href: PROCUREMENT_LINKS.betterGovSearch,
              live: { entry: procurement, cacheKey: LIVE_KEYS.procurement },
            },
          ]}
        />
      </Section>

      <Section tone="foam" className="pt-8 sm:pt-10">
        <div
          role="tablist"
          aria-label={t('transparency.tabsLabel')}
          className="-mx-4 mb-8 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
        >
          {TABS.map(({ id, icon: Icon }) => {
            const active = id === tab;
            return (
              <button
                key={id}
                ref={node => {
                  tabRefs.current[id] = node;
                }}
                type="button"
                role="tab"
                id={`open-data-tab-${id}`}
                aria-selected={active}
                aria-controls={`open-data-panel-${id}`}
                tabIndex={active ? 0 : -1}
                onClick={() => selectTab(id)}
                onKeyDown={onTabKey}
                className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold ${
                  active
                    ? 'border-lagoon bg-lagoon text-white'
                    : 'border-net bg-sand text-ink hover:border-lagoon'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden />
                {t(`transparency.tabs.${id}`)}
              </button>
            );
          })}
        </div>

        <div
          role="tabpanel"
          id={`open-data-panel-${tab}`}
          aria-labelledby={`open-data-tab-${tab}`}
        >
          {tab === 'infrastructure' && (
            <>
              <PanelHeading
                kicker={t('infra.kicker')}
                title={t('infra.title')}
                subtitle={t('infra.subtitle')}
              />
              <InfrastructureDashboard projects={projects.data.projects} />
            </>
          )}
          {tab === 'audits' && <AuditPanel audit={audit.data} />}
          {tab === 'budget' && <BudgetPanel budget={budget.data} />}
          {tab === 'procurement' && (
            <>
              <PanelHeading
                kicker={t('procurement.kicker')}
                title={t('procurement.title')}
                subtitle={t('procurement.subtitle')}
              />
              <ProcurementPanel file={procurement.data} />
            </>
          )}
        </div>
      </Section>

      <Section>
        <Link
          to="/statistics"
          className="card card-lift flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
        >
          <span className="flex items-start gap-3">
            <span className="icon-tile" aria-hidden>
              <BarChart3 className="h-5 w-5" />
            </span>
            <span>
              <span className="kicker">{t('transparency.statsKicker')}</span>
              <span className="mt-1 block font-display text-xl font-semibold text-ink">
                {t('transparency.statsTitle')}
              </span>
              <span className="mt-1 block text-sm text-muted">
                {t('transparency.statsBody')}
              </span>
            </span>
          </span>
          <span className="btn btn-solid shrink-0">
            {t('transparency.statsCta')}
          </span>
        </Link>
        <footer className="mt-10 border-t border-net pt-5 text-sm leading-relaxed text-muted">
          <p>{t('transparency.license')}</p>
          <p className="mt-2">
            {t('transparency.apiSources')}{' '}
            <a
              href={DPWH_SOURCE}
              className="font-semibold text-link hover:underline"
              target="_blank"
              rel="noreferrer"
            >
              DPWH API
            </a>
            {' · '}
            <a
              href={AUDIT_URL}
              className="font-semibold text-link hover:underline"
              target="_blank"
              rel="noreferrer"
            >
              COA API
            </a>
          </p>
        </footer>
      </Section>
    </>
  );
}

function PanelHeading({
  kicker,
  title,
  subtitle,
}: {
  kicker: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="mb-6 max-w-3xl">
      <p className="kicker">{kicker}</p>
      <h2 className="mt-2 font-display text-2xl font-semibold leading-tight text-ink sm:text-[2rem]">
        {title}
      </h2>
      <p className="mt-2 text-base leading-relaxed text-muted">{subtitle}</p>
    </div>
  );
}

function AuditPanel({ audit }: { audit: AuditDossier }) {
  const { t } = useTranslation('common');
  const latest = latestFinancials(audit);
  const opinions = audit.opinions;
  const [opinionYear, setOpinionYear] = useState<number | null>(null);
  const [allYears, setAllYears] = useState(false);
  const activeOpinion: AuditOpinion | null =
    opinions.find(row => row.fy === opinionYear) ?? opinions.at(-1) ?? null;
  const chartRows = audit.timeline.filter(
    (row): row is typeof row & { revenue: number; expenses: number } =>
      row.revenue != null &&
      row.expenses != null &&
      (allYears || row.fy >= 2016)
  );
  const perCapita = audit.perCapita;
  const peerRows = perCapita
    ? [
        {
          label: t('transparency.peer.revenue'),
          value: perCapita.revenue,
          median: perCapita.peerMedianRevenue,
          money: true,
        },
        {
          label: t('transparency.peer.assets'),
          value: perCapita.assets,
          median: perCapita.peerMedianAssets,
          money: true,
        },
        {
          label: t('transparency.peer.debt'),
          value: perCapita.debtToAssetsPct,
          median: perCapita.peerMedianDebtRatio,
          money: false,
        },
      ]
    : [];

  return (
    <div>
      <PanelHeading
        kicker={t('transparency.auditKicker')}
        title={t('transparency.auditTitle')}
        subtitle={t('transparency.auditSource', {
          year: latest?.fy ?? audit.inspectedYear ?? '',
          file: audit.sourceFile ?? 'COA AFR',
          page: audit.sourcePage ?? '—',
        })}
      />

      <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          [t('transparency.revenue'), formatPhp(latest?.revenue)],
          [t('transparency.expenses'), formatPhp(latest?.expenses)],
          [t('transparency.surplus'), formatPhp(latest?.surplus)],
          [
            t('transparency.opinion'),
            opinions.find(row => row.fy === latest?.fy)?.opinion ??
              opinions.at(-1)?.opinion ??
              '—',
          ],
        ].map(([label, value]) => (
          <div key={label} className="card p-4">
            <dt className="text-xs font-semibold uppercase tracking-wider text-muted">
              {label}
            </dt>
            <dd className="mt-1 font-display text-2xl font-semibold text-ink">
              {value}
            </dd>
            <dd className="text-xs text-muted">CY {latest?.fy ?? '—'}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-sm text-muted">
        {t('transparency.findingsCount', {
          count: opinions.at(-1)?.findings.length ?? 0,
          year: opinions.at(-1)?.fy ?? latest?.fy ?? '',
          total: audit.findingsTotal ?? 0,
        })}
        {audit.incomeClass
          ? ` ${t('transparency.incomeClass', { klass: audit.incomeClass })}`
          : ''}
      </p>

      {perCapita && peerRows.length > 0 && (
        <section className="card mt-6 p-4 sm:p-5" aria-labelledby="peer-title">
          <h3
            id="peer-title"
            className="font-display text-lg font-semibold text-ink"
          >
            {t('transparency.peer.title')}
          </h3>
          <p className="mt-1 text-sm text-muted">
            {t('transparency.peer.body', {
              count: perCapita.peerCount ?? 0,
              klass: audit.incomeClass ?? '',
              population: (perCapita.referencePopulation ?? 0).toLocaleString(
                'en-PH'
              ),
            })}
          </p>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {peerRows.map(row => {
              const max = Math.max(row.value ?? 0, row.median ?? 0, 1);
              const show = (value: number | null) =>
                value == null
                  ? '—'
                  : row.money
                    ? formatPhpExact(value)
                    : `${value.toFixed(1)}%`;
              return (
                <div key={row.label}>
                  <p className="text-sm font-semibold text-ink">{row.label}</p>
                  {[
                    [t('transparency.peer.obando'), row.value, 'bg-lagoon'],
                    [t('transparency.peer.median'), row.median, 'bg-sun'],
                  ].map(([label, value, color]) => (
                    <div key={label as string} className="mt-2">
                      <div className="flex justify-between text-xs text-muted">
                        <span>{label}</span>
                        <span className="font-semibold tabular-nums text-ink">
                          {show(value as number | null)}
                        </span>
                      </div>
                      <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-shore">
                        <div
                          className={`h-full rounded-full ${color}`}
                          style={{
                            width: `${(((value as number | null) ?? 0) / max) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </section>
      )}

      <div className="card mt-6 p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-lg font-semibold text-ink">
            {t('transparency.trend')}
          </h3>
          <button
            type="button"
            className="btn btn-foam text-sm"
            onClick={() => setAllYears(value => !value)}
            aria-pressed={allYears}
          >
            {allYears
              ? t('transparency.recentYears')
              : t('transparency.allYears')}
          </button>
        </div>
        {chartRows.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">
            {t('transparency.noTrend')}
          </p>
        ) : (
          <FinanceChart
            rows={chartRows}
            revenueLabel={t('transparency.revenue')}
            expensesLabel={t('transparency.expenses')}
            summary={t('transparency.chartSummary', {
              from: chartRows[0].fy,
              to: chartRows.at(-1)?.fy,
            })}
          />
        )}
        <p className="mt-2 text-xs text-muted">{t('transparency.standards')}</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <caption className="sr-only">{t('transparency.trend')}</caption>
            <thead>
              <tr className="border-b border-net text-muted">
                <th scope="col" className="py-2 pr-3 font-semibold">
                  {t('transparency.year')}
                </th>
                <th scope="col" className="py-2 pr-3 font-semibold">
                  {t('transparency.revenue')}
                </th>
                <th scope="col" className="py-2 pr-3 font-semibold">
                  {t('transparency.expenses')}
                </th>
                <th scope="col" className="py-2 font-semibold">
                  {t('transparency.surplus')}
                </th>
              </tr>
            </thead>
            <tbody>
              {chartRows.map(row => (
                <tr key={row.fy} className="border-b border-net/80">
                  <th scope="row" className="py-2 pr-3 font-semibold text-ink">
                    {row.fy}
                  </th>
                  <td className="py-2 pr-3">{formatPhpExact(row.revenue)}</td>
                  <td className="py-2 pr-3">{formatPhpExact(row.expenses)}</td>
                  <td className="py-2">{formatPhpExact(row.surplus)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-6">
        <h3 className="font-display text-lg font-semibold text-ink">
          {t('transparency.opinionsTitle')}
        </h3>
        {opinions.length === 0 ? (
          <p className="mt-3 text-sm text-muted">
            {t('transparency.noOpinions')}
          </p>
        ) : (
          <>
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {opinions.map(row => (
                <button
                  key={row.fy}
                  type="button"
                  onClick={() => setOpinionYear(row.fy)}
                  className={`min-h-11 shrink-0 rounded-full px-3 text-sm font-semibold ${
                    activeOpinion?.fy === row.fy
                      ? 'bg-lagoon text-white'
                      : 'border border-net bg-sand text-ink'
                  }`}
                  aria-pressed={activeOpinion?.fy === row.fy}
                >
                  {row.fy}{' '}
                  <span
                    className={`ml-1 rounded-full px-2 py-0.5 text-xs ${opinionClass(row.opinion)}`}
                  >
                    {row.opinion}
                  </span>
                </button>
              ))}
            </div>
            {activeOpinion && (
              <div className="card mt-4 p-4">
                <p className="text-sm text-muted">
                  {t('transparency.findingsFor', {
                    year: activeOpinion.fy,
                    count: activeOpinion.findings.length,
                  })}
                </p>
                {activeOpinion.findings.length === 0 ? (
                  <p className="mt-2 text-sm text-ink">
                    {t('transparency.noFindings')}
                  </p>
                ) : (
                  <ul className="mt-3 space-y-3">
                    {activeOpinion.findings.map((finding, index) => (
                      <li key={`${activeOpinion.fy}-${index}`}>
                        <p className="text-sm font-semibold text-ink">
                          {finding.category}
                          {finding.amount != null
                            ? ` · ${formatPhpExact(finding.amount)}`
                            : ''}
                        </p>
                        {finding.text && (
                          <p className="mt-1 text-sm leading-relaxed text-muted">
                            {finding.text}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
                <a
                  href={audit.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex font-semibold text-link underline-offset-2 hover:underline"
                >
                  {t('transparency.openAudit')}
                  <span className="sr-only"> {t('a11y.newTab')}</span>
                </a>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function BudgetPanel({ budget }: { budget: BudgetFile }) {
  const { t } = useTranslation('common');
  const total = budget.items.reduce(
    (sum, item) =>
      sum + item.appropriations.reduce((inner, row) => inner + row.amount, 0),
    0
  );
  return (
    <div>
      <PanelHeading
        kicker={t('transparency.budgetKicker')}
        title={t('transparency.budgetTitle')}
        subtitle={t('transparency.budgetIntro')}
      />
      <p className="text-sm font-semibold text-ink">
        {t('transparency.budgetTotal', {
          count: budget.items.length,
          amount: formatPhp(total, 2),
        })}
      </p>
      {budget.items.length === 0 ? (
        <p className="mt-4 rounded-2xl border border-dashed border-net px-4 py-8 text-center text-sm text-muted">
          {t('transparency.noBudget')}
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-2xl border border-net bg-foam">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <caption className="sr-only">
              {t('transparency.budgetTitle')}
            </caption>
            <thead className="bg-shore text-ink">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">
                  {t('transparency.lineItem')}
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  {t('transparency.department')}
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  {t('transparency.appropriation')}
                </th>
              </tr>
            </thead>
            <tbody>
              {budget.items.map(item => (
                <tr key={item.name} className="border-t border-net align-top">
                  <th scope="row" className="px-4 py-3 font-semibold text-ink">
                    {item.name}
                  </th>
                  <td className="px-4 py-3 text-muted">{item.department}</td>
                  <td className="px-4 py-3">
                    <ul>
                      {item.appropriations.map(row => (
                        <li key={row.year}>
                          FY {row.year}: {formatPhpExact(row.amount)}
                        </li>
                      ))}
                    </ul>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-3 text-sm text-muted">
        <a
          href={budget.docs}
          className="font-semibold text-link underline-offset-2 hover:underline"
          target="_blank"
          rel="noreferrer"
        >
          {t('transparency.budgetDocs')}
          <span className="sr-only"> {t('a11y.newTab')}</span>
        </a>
      </p>
    </div>
  );
}
