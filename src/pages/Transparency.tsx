import { lazy, Suspense, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Section from '../components/ui/Section';
import PageHeader from '../components/ui/PageHeader';
import Breadcrumbs from '../components/ui/Breadcrumbs';
import SEO from '../components/SEO';
import DataNotice from '../components/data/DataNotice';
import FinanceChart from '../components/transparency/FinanceChart';
import { formatPhp, formatPhpExact, titleCaseProject } from '../lib/formatPhp';
import { retryLive, useLiveResource } from '../lib/useLiveResource';
import {
  auditFallback,
  budgetFallback,
  dpwhFallback,
  latestFinancials,
  loadAudit,
  loadBudget,
  loadDpwh,
  type AuditOpinion,
  type DpwhProject,
} from '../lib/transparencyApi';
import type { MapMarker } from '../components/maps/CivicMap';

const CivicMap = lazy(() => import('../components/maps/CivicMap'));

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

function fundedAmount(project: DpwhProject): string {
  return formatPhpExact(project.budget);
}

export default function Transparency() {
  const { t } = useTranslation('common');
  const audit = useLiveResource({
    cacheKey: 'coa-obando',
    fallback: auditFallback,
    fallbackUpdatedAt: auditFallback.snapshotAt,
    load: loadAudit,
  });
  const budget = useLiveResource({
    cacheKey: 'gaa-obando',
    fallback: budgetFallback,
    fallbackUpdatedAt: budgetFallback.snapshotAt,
    load: loadBudget,
  });
  const projects = useLiveResource({
    cacheKey: 'dpwh-obando',
    fallback: dpwhFallback,
    fallbackUpdatedAt: dpwhFallback.snapshotAt,
    load: loadDpwh,
  });

  const latest = latestFinancials(audit.data);
  const opinions = audit.data.opinions;
  const [opinionYear, setOpinionYear] = useState<number | null>(null);
  const [allYears, setAllYears] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [showAllProjects, setShowAllProjects] = useState(false);
  const [selectedProject, setSelectedProject] = useState<string | null>(null);

  const activeOpinion: AuditOpinion | null =
    opinions.find(row => row.fy === opinionYear) ?? opinions.at(-1) ?? null;

  const chartRows = audit.data.timeline.filter(
    (row): row is typeof row & { revenue: number; expenses: number } =>
      row.revenue != null &&
      row.expenses != null &&
      (allYears || row.fy >= 2016)
  );

  const statuses = Array.from(
    new Set(
      projects.data.projects
        .map(project => project.status)
        .filter((status): status is string => Boolean(status))
    )
  );
  const visibleProjects = projects.data.projects.filter(
    project => statusFilter === 'all' || project.status === statusFilter
  );
  const listed = showAllProjects
    ? visibleProjects
    : visibleProjects.slice(0, 8);
  const mapped = useMemo<MapMarker[]>(
    () =>
      projects.data.projects
        .filter(
          (
            project
          ): project is DpwhProject & {
            latitude: number;
            longitude: number;
          } => project.latitude != null && project.longitude != null
        )
        .map(project => ({
          id: project.contractId,
          latitude: project.latitude,
          longitude: project.longitude,
          title: project.contractId,
          detail: titleCaseProject(project.description),
        })),
    [projects.data.projects]
  );

  const budgetTotal = budget.data.items.reduce(
    (sum, item) =>
      sum + item.appropriations.reduce((inner, row) => inner + row.amount, 0),
    0
  );

  return (
    <>
      <SEO
        title={t('transparency.seoTitle')}
        description={t('transparency.seoDescription')}
      />
      <Section>
        <Breadcrumbs
          items={[
            { label: t('navbar.home'), href: '/' },
            { label: t('navbar.government'), href: '/government' },
            { label: t('transparency.crumb') },
          ]}
        />
        <PageHeader
          kicker={t('transparency.kicker')}
          title={t('transparency.title')}
        >
          {t('transparency.intro')}
        </PageHeader>

        <nav
          aria-label={t('transparency.jumpLabel')}
          className="mb-10 flex flex-wrap gap-2"
        >
          {[
            ['#audit', t('transparency.jumpAudit')],
            ['#budget', t('transparency.jumpBudget')],
            ['#projects', t('transparency.jumpProjects')],
          ].map(([href, label]) => (
            <a key={href} href={href} className="btn btn-foam text-sm">
              {label}
            </a>
          ))}
        </nav>

        <section
          id="audit"
          className="scroll-mt-28"
          aria-labelledby="audit-heading"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2
              id="audit-heading"
              className="font-display text-2xl font-semibold text-ink"
            >
              {t('transparency.auditTitle')}
            </h2>
            <DataNotice
              status={audit.status}
              refreshing={audit.refreshing}
              updatedAt={audit.updatedAt}
              failed={audit.failed}
              onRetry={() => retryLive('coa-obando')}
            />
          </div>
          <p className="mt-2 max-w-3xl text-sm text-muted">
            {t('transparency.auditSource', {
              year: latest?.fy ?? audit.data.inspectedYear ?? '',
              file: audit.data.sourceFile ?? 'COA AFR',
              page: audit.data.sourcePage ?? '—',
            })}
          </p>

          <dl className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              [t('transparency.revenue'), formatPhp(latest?.revenue)],
              [t('transparency.expenses'), formatPhp(latest?.expenses)],
              [t('transparency.surplus'), formatPhp(latest?.surplus)],
              [
                t('transparency.opinion'),
                activeOpinion && activeOpinion.fy === latest?.fy
                  ? activeOpinion.opinion
                  : (opinions.at(-1)?.opinion ?? '—'),
              ],
            ].map(([label, value]) => (
              <div
                key={label}
                className="rounded-2xl border border-net bg-foam p-4"
              >
                <dt className="text-sm text-muted">{label}</dt>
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
              total: audit.data.findingsTotal ?? 0,
            })}
            {audit.data.incomeClass
              ? ` ${t('transparency.incomeClass', { klass: audit.data.incomeClass })}`
              : ''}
          </p>

          <div className="mt-6 rounded-3xl border border-net bg-foam p-4 sm:p-5">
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
            <p className="mt-2 text-xs text-muted">
              {t('transparency.standards')}
            </p>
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
                      <th
                        scope="row"
                        className="py-2 pr-3 font-semibold text-ink"
                      >
                        {row.fy}
                      </th>
                      <td className="py-2 pr-3">
                        {formatPhpExact(row.revenue)}
                      </td>
                      <td className="py-2 pr-3">
                        {formatPhpExact(row.expenses)}
                      </td>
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
                          : 'bg-foam text-ink border border-net'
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
                  <div className="mt-4 rounded-2xl border border-net bg-foam p-4">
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
                        {activeOpinion.findings.map(finding => (
                          <li
                            key={`${activeOpinion.fy}-${finding.category}-${finding.page}`}
                          >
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
                      href={audit.data.url}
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
        </section>

        <section
          id="budget"
          className="mt-14 scroll-mt-28"
          aria-labelledby="budget-heading"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2
              id="budget-heading"
              className="font-display text-2xl font-semibold text-ink"
            >
              {t('transparency.budgetTitle')}
            </h2>
            <DataNotice
              status={budget.status}
              refreshing={budget.refreshing}
              updatedAt={budget.updatedAt}
              failed={budget.failed}
              onRetry={() => retryLive('gaa-obando')}
            />
          </div>
          <p className="mt-2 max-w-3xl text-sm text-muted">
            {t('transparency.budgetIntro')}
          </p>
          <p className="mt-3 text-sm font-semibold text-ink">
            {t('transparency.budgetTotal', {
              count: budget.data.items.length,
              amount: formatPhp(budgetTotal, 2),
            })}
          </p>
          {budget.data.items.length === 0 ? (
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
                  {budget.data.items.map(item => (
                    <tr
                      key={item.name}
                      className="border-t border-net align-top"
                    >
                      <th
                        scope="row"
                        className="px-4 py-3 font-semibold text-ink"
                      >
                        {item.name}
                      </th>
                      <td className="px-4 py-3 text-muted">
                        {item.department}
                      </td>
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
              href="https://budget.bettergov.ph/docs"
              className="font-semibold text-link underline-offset-2 hover:underline"
              target="_blank"
              rel="noreferrer"
            >
              {t('transparency.budgetDocs')}
              <span className="sr-only"> {t('a11y.newTab')}</span>
            </a>
          </p>
        </section>

        <section
          id="projects"
          className="mt-14 scroll-mt-28"
          aria-labelledby="projects-heading"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2
              id="projects-heading"
              className="font-display text-2xl font-semibold text-ink"
            >
              {t('transparency.projectsTitle')}
            </h2>
            <DataNotice
              status={projects.status}
              refreshing={projects.refreshing}
              updatedAt={projects.updatedAt}
              failed={projects.failed}
              onRetry={() => retryLive('dpwh-obando')}
            />
          </div>
          <p className="mt-2 max-w-3xl text-sm text-muted">
            {t('transparency.projectsIntro')}
          </p>

          <div
            className="mt-4 flex flex-wrap gap-2"
            role="group"
            aria-label={t('transparency.filterStatus')}
          >
            <button
              type="button"
              className={`min-h-11 rounded-full px-3 text-sm font-semibold ${
                statusFilter === 'all'
                  ? 'bg-lagoon text-white'
                  : 'border border-net bg-foam text-ink'
              }`}
              onClick={() => setStatusFilter('all')}
              aria-pressed={statusFilter === 'all'}
            >
              {t('transparency.allStatuses', {
                count: projects.data.projects.length,
              })}
            </button>
            {statuses.map(status => (
              <button
                key={status}
                type="button"
                className={`min-h-11 rounded-full px-3 text-sm font-semibold ${
                  statusFilter === status
                    ? 'bg-lagoon text-white'
                    : 'border border-net bg-foam text-ink'
                }`}
                onClick={() => setStatusFilter(status)}
                aria-pressed={statusFilter === status}
              >
                {status}
              </button>
            ))}
          </div>

          {mapped.length > 0 && (
            <div className="mt-5">
              <Suspense
                fallback={
                  <div className="flex h-80 items-center justify-center rounded-2xl border border-net bg-foam text-sm text-muted">
                    {t('transparency.mapLoading')}
                  </div>
                }
              >
                <CivicMap
                  markers={mapped}
                  selectedId={selectedProject}
                  onSelect={setSelectedProject}
                  label={t('transparency.mapLabel')}
                />
              </Suspense>
            </div>
          )}

          {listed.length === 0 ? (
            <p className="mt-4 rounded-2xl border border-dashed border-net px-4 py-8 text-center text-sm text-muted">
              {t('transparency.noProjects')}
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {listed.map(project => (
                <li
                  key={project.contractId}
                  className="rounded-2xl border border-net bg-foam p-4"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-shore px-2.5 py-0.5 text-xs font-semibold text-link">
                      {project.status ?? t('transparency.unstated')}
                    </span>
                    <span className="font-mono text-xs text-muted">
                      {project.contractId}
                    </span>
                    {project.infraYear && (
                      <span className="text-xs text-muted">
                        FY {project.infraYear}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 text-base font-semibold text-ink">
                    {titleCaseProject(project.description)}
                  </h3>
                  <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-muted">
                        {t('transparency.contractor')}
                      </dt>
                      <dd className="text-ink">{project.contractor ?? '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-muted">{t('transparency.amount')}</dt>
                      <dd className="font-semibold text-ink">
                        {fundedAmount(project)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted">
                        {t('transparency.coordinates')}
                      </dt>
                      <dd className="text-ink">
                        {project.latitude != null &&
                        project.longitude != null ? (
                          <button
                            type="button"
                            className="font-semibold text-link underline-offset-2 hover:underline"
                            onClick={() =>
                              setSelectedProject(project.contractId)
                            }
                          >
                            {project.latitude.toFixed(5)},{' '}
                            {project.longitude.toFixed(5)}
                          </button>
                        ) : (
                          t('transparency.noCoordinates')
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted">
                        {t('transparency.progress')}
                      </dt>
                      <dd className="text-ink">
                        {project.progress == null
                          ? '—'
                          : `${project.progress}%`}
                        {project.category ? ` · ${project.category}` : ''}
                      </dd>
                    </div>
                  </dl>
                </li>
              ))}
            </ul>
          )}
          {visibleProjects.length > 8 && (
            <button
              type="button"
              className="btn btn-foam mt-4"
              onClick={() => setShowAllProjects(value => !value)}
              aria-expanded={showAllProjects}
            >
              {showAllProjects
                ? t('transparency.showFewer')
                : t('transparency.showAll', { count: visibleProjects.length })}
            </button>
          )}
        </section>

        <footer className="mt-12 border-t border-net pt-5 text-sm leading-relaxed text-muted">
          <p>{t('transparency.license')}</p>
        </footer>
      </Section>
    </>
  );
}
