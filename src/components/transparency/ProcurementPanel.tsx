import { useId, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Landmark,
  Search,
} from 'lucide-react';
import {
  OBANDO_LGU_ORG,
  PROCUREMENT_LINKS,
  type ProcurementFile,
} from '../../lib/procurementApi';
import { formatPhp, formatPhpExact } from '../../lib/formatPhp';
import { cn } from '../../lib/utils';

const PAGE_SIZE = 15;

function titleCase(value: string): string {
  return value
    .toLowerCase()
    .replace(/\b([a-z])/g, letter => letter.toUpperCase())
    .replace(/\b(Of|And|The|For|In|At|To|Ng|Sa)\b/g, word => word.toLowerCase())
    .replace(/\bDpwh\b/g, 'DPWH')
    .replace(/\b(\d)(St|Nd|Rd|Th)\b/g, (_, d, s) => `${d}${s.toLowerCase()}`)
    .replace(/\bDeo\b/g, 'DEO')
    .replace(/\bIii\b/g, 'III');
}

export default function ProcurementPanel({ file }: { file: ProcurementFile }) {
  const { t, i18n } = useTranslation('common');
  const locale = i18n.language?.startsWith('fil') ? 'fil-PH' : 'en-PH';
  const [query, setQuery] = useState('');
  const [organization, setOrganization] = useState('all');
  const [page, setPage] = useState(1);
  const searchId = useId();
  const orgId = useId();

  const awards = file.awards;
  const summary = useMemo(() => {
    const total = awards.reduce((sum, row) => sum + (row.amount ?? 0), 0);
    const years = awards
      .map(row => row.awardDate?.slice(0, 4))
      .filter((value): value is string => !!value)
      .sort();
    const byOrg = new Map<string, { count: number; total: number }>();
    for (const row of awards) {
      const entry = byOrg.get(row.organization) ?? { count: 0, total: 0 };
      entry.count += 1;
      entry.total += row.amount ?? 0;
      byOrg.set(row.organization, entry);
    }
    const organizations = [...byOrg.entries()]
      .map(([name, value]) => ({ name, ...value }))
      .sort((a, b) => b.count - a.count);
    return {
      total,
      first: years[0] ?? '—',
      last: years.at(-1) ?? '—',
      organizations,
      maxCount: Math.max(...organizations.map(row => row.count), 1),
    };
  }, [awards]);

  const lguAwards = awards.filter(row => row.organization === OBANDO_LGU_ORG);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return awards.filter(row => {
      if (organization !== 'all' && row.organization !== organization) {
        return false;
      }
      if (!needle) return true;
      return [row.title, row.notice ?? '', row.awardee, row.organization]
        .join(' ')
        .toLowerCase()
        .includes(needle);
    });
  }, [awards, organization, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const formatDate = (value: string | null) => {
    if (!value) return '—';
    const date = new Date(`${value}T00:00:00+08:00`);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const links = [
    {
      href: PROCUREMENT_LINKS.lguOrganization,
      label: t('procurement.links.lgu'),
    },
    {
      href: PROCUREMENT_LINKS.betterGovSearch,
      label: t('procurement.links.search'),
    },
    {
      href: PROCUREMENT_LINKS.betterGovProcurement,
      label: t('procurement.links.dashboard'),
    },
    {
      href: PROCUREMENT_LINKS.philgeps,
      label: t('procurement.links.philgeps'),
    },
    { href: PROCUREMENT_LINKS.notices, label: t('procurement.links.notices') },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-net bg-shore/60 p-4 text-sm leading-relaxed text-ink">
        {t('procurement.scope', { raw: file.rawHits, kept: awards.length })}
      </div>

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          [t('procurement.stats.awards'), awards.length.toLocaleString(locale)],
          [t('procurement.stats.value'), formatPhp(summary.total)],
          [
            t('procurement.stats.entities'),
            String(summary.organizations.length),
          ],
          [t('procurement.stats.years'), `${summary.first}–${summary.last}`],
        ].map(([label, value]) => (
          <div key={label} className="card p-4">
            <dt className="text-xs font-semibold uppercase tracking-wider text-muted">
              {label}
            </dt>
            <dd className="mt-1 font-display text-2xl font-semibold tabular-nums text-ink">
              {value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-4 lg:grid-cols-5">
        <section
          className="card min-w-0 p-4 sm:p-5 lg:col-span-2"
          aria-labelledby="lgu-awards-title"
        >
          <div className="flex items-center gap-2">
            <Landmark className="h-5 w-5 text-lagoon" aria-hidden />
            <h3
              id="lgu-awards-title"
              className="font-display text-lg font-semibold text-ink"
            >
              {t('procurement.lgu.title')}
            </h3>
          </div>
          <p className="mt-1 text-sm text-muted">
            {t('procurement.lgu.body', { count: lguAwards.length })}
          </p>
          <ul className="mt-3 space-y-2">
            {lguAwards.map(row => (
              <li
                key={row.id}
                className="rounded-xl border border-net bg-sand p-3"
              >
                <p className="break-words text-sm font-semibold text-ink">
                  {titleCase(row.title)}
                </p>
                <p className="text-xs text-muted">
                  {formatDate(row.awardDate)} · {titleCase(row.awardee)} ·{' '}
                  <span className="font-semibold text-ink">
                    {formatPhpExact(row.amount)}
                  </span>
                </p>
              </li>
            ))}
          </ul>
          <a
            href={PROCUREMENT_LINKS.lguOrganization}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-link hover:underline"
          >
            {t('procurement.links.lgu')}
            <ExternalLink className="h-3.5 w-3.5" aria-hidden />
          </a>
        </section>

        <section
          className="card min-w-0 p-4 sm:p-5 lg:col-span-3"
          aria-labelledby="entities-title"
        >
          <h3
            id="entities-title"
            className="font-display text-lg font-semibold text-ink"
          >
            {t('procurement.entities.title')}
          </h3>
          <p className="mt-1 text-sm text-muted">
            {t('procurement.entities.hint')}
          </p>
          <ul className="mt-3 space-y-1.5">
            {summary.organizations.slice(0, 6).map(row => {
              const active = organization === row.name;
              return (
                <li key={row.name}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setOrganization(active ? 'all' : row.name);
                      setPage(1);
                    }}
                    className={cn(
                      'w-full rounded-xl px-2 py-1.5 text-left hover:bg-shore',
                      active && 'bg-shore'
                    )}
                  >
                    <span className="flex justify-between gap-3 text-sm">
                      <span className="min-w-0 truncate font-semibold text-ink">
                        {titleCase(row.name)}
                      </span>
                      <span className="shrink-0 tabular-nums text-muted">
                        {row.count} · {formatPhp(row.total)}
                      </span>
                    </span>
                    <span className="mt-1 block h-2 overflow-hidden rounded-full bg-shore">
                      <span
                        className={cn(
                          'block h-full rounded-full',
                          active ? 'bg-sun' : 'bg-lagoon/80'
                        )}
                        style={{
                          width: `${(row.count / summary.maxCount) * 100}%`,
                        }}
                      />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <section className="card p-4 sm:p-6" aria-labelledby="awards-title">
        <h3
          id="awards-title"
          className="font-display text-lg font-semibold text-ink"
        >
          {t('procurement.table.title')}
        </h3>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          <label className="relative block md:col-span-2" htmlFor={searchId}>
            <span className="sr-only">{t('procurement.table.search')}</span>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden
            />
            <input
              id={searchId}
              type="search"
              value={query}
              onChange={event => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder={t('procurement.table.search')}
              className="field w-full pl-9"
            />
          </label>
          <div>
            <label htmlFor={orgId} className="sr-only">
              {t('procurement.table.entity')}
            </label>
            <select
              id={orgId}
              value={organization}
              onChange={event => {
                setOrganization(event.target.value);
                setPage(1);
              }}
              className="field w-full"
            >
              <option value="all">{t('procurement.table.allEntities')}</option>
              {summary.organizations.map(row => (
                <option key={row.name} value={row.name}>
                  {titleCase(row.name)} ({row.count})
                </option>
              ))}
            </select>
          </div>
        </div>
        <p className="mt-2 text-sm text-muted" aria-live="polite">
          {t('procurement.table.showing', { count: filtered.length })}
        </p>

        <ul className="mt-4 divide-y divide-net rounded-2xl border border-net bg-foam">
          {visible.map(row => (
            <li
              key={row.id}
              className="grid gap-1 px-4 py-3 sm:grid-cols-[1fr_auto] sm:gap-4"
            >
              <div className="min-w-0">
                <p className="font-semibold leading-snug text-ink">
                  {titleCase(row.title)}
                </p>
                <p className="mt-0.5 text-xs text-muted">
                  {formatDate(row.awardDate)} · {titleCase(row.organization)}
                </p>
                <p className="text-xs text-muted">
                  {t('procurement.table.awardee')}:{' '}
                  <span className="text-ink">{titleCase(row.awardee)}</span>
                </p>
              </div>
              <p className="font-display text-lg font-semibold tabular-nums text-ink sm:text-right">
                {formatPhp(row.amount)}
              </p>
            </li>
          ))}
          {visible.length === 0 && (
            <li className="px-4 py-6 text-center text-sm text-muted">
              {t('procurement.table.empty')}
            </li>
          )}
        </ul>

        {totalPages > 1 && (
          <nav
            className="mt-4 flex items-center justify-center gap-2"
            aria-label={t('infra.pagination.label')}
          >
            <button
              type="button"
              onClick={() => setPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-shore disabled:opacity-40"
              aria-label={t('infra.pagination.previous')}
            >
              <ChevronLeft className="h-5 w-5" aria-hidden />
            </button>
            <span className="text-sm tabular-nums text-muted">
              {t('procurement.table.page', {
                page: currentPage,
                total: totalPages,
              })}
            </span>
            <button
              type="button"
              onClick={() => setPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-shore disabled:opacity-40"
              aria-label={t('infra.pagination.next')}
            >
              <ChevronRight className="h-5 w-5" aria-hidden />
            </button>
          </nav>
        )}
      </section>

      <section aria-labelledby="procurement-links-title">
        <h3
          id="procurement-links-title"
          className="font-display text-lg font-semibold text-ink"
        >
          {t('procurement.links.title')}
        </h3>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {links.map(link => (
            <li key={link.href}>
              <a
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="card card-lift flex min-h-14 items-center justify-between gap-3 px-4 py-3 font-semibold text-link"
              >
                {link.label}
                <ExternalLink className="h-4 w-4 shrink-0" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
