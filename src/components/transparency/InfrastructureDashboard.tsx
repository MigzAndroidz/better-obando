import {
  lazy,
  Suspense,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import {
  AlertCircle,
  BarChart3,
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Droplets,
  ExternalLink,
  LayoutGrid,
  List,
  MapPin,
  Map as MapIcon,
  RotateCcw,
  Route,
  Search,
  Shapes,
  X,
} from 'lucide-react';
import {
  BARANGAY_NAMES,
  INFRA_CATEGORIES,
  TOWN_WIDE,
  enrichProjects,
  googleMapsUrl,
  type InfraCategory,
  type InfraProject,
  type InfraStatus,
} from '../../lib/dpwhInsights';
import type { DpwhProject } from '../../lib/transparencyApi';
import { formatPhp, titleCaseProject } from '../../lib/formatPhp';
import { cn } from '../../lib/utils';

const CivicMap = lazy(() => import('../maps/CivicMap'));

type SortKey =
  | 'budget-desc'
  | 'budget-asc'
  | 'progress-desc'
  | 'progress-asc'
  | 'year-desc'
  | 'id-asc';
type PageSize = 12 | 24 | 48 | 'all';
type VizTab = 'year' | 'category' | 'barangay';
type StatusFilter = InfraStatus | 'all';
type CategoryFilter = InfraCategory | 'all';

const CATEGORY_ICONS: Record<InfraCategory, typeof Droplets> = {
  flood: Droplets,
  buildings: Building2,
  roads: Route,
  other: Shapes,
};

const CATEGORY_BARS: Record<InfraCategory, string> = {
  flood: 'bg-royal',
  buildings: 'bg-royal-mid',
  roads: 'bg-sun',
  other: 'bg-muted/60',
};

const STATUS_PILLS: Record<InfraStatus, string> = {
  completed: 'chip-ok',
  ongoing: 'chip-wait',
  procurement: 'bg-subtle text-ink',
  other: 'bg-subtle text-muted',
};

function isCategory(value: string | null): value is InfraCategory {
  return !!value && (INFRA_CATEGORIES as string[]).includes(value);
}

function pageList(current: number, total: number): (number | 'gap')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...pages]
    .filter(page => page >= 1 && page <= total)
    .sort((a, b) => a - b);
  const result: (number | 'gap')[] = [];
  sorted.forEach((page, index) => {
    if (index > 0 && page - sorted[index - 1] > 1) result.push('gap');
    result.push(page);
  });
  return result;
}

export default function InfrastructureDashboard({
  projects: rawProjects,
}: {
  projects: DpwhProject[];
}) {
  const { t, i18n } = useTranslation('common');
  const locale = i18n.language?.startsWith('fil') ? 'fil-PH' : 'en-PH';
  const [params] = useSearchParams();
  const initialCategory = params.get('category');
  const initialBarangay = params.get('barangay');

  const projects = useMemo(() => enrichProjects(rawProjects), [rawProjects]);

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>(
    isCategory(initialCategory) ? initialCategory : 'all'
  );
  const [status, setStatus] = useState<StatusFilter>('all');
  const [barangay, setBarangay] = useState<string>(
    initialBarangay &&
      (BARANGAY_NAMES.includes(initialBarangay) ||
        initialBarangay === TOWN_WIDE)
      ? initialBarangay
      : 'all'
  );
  const [year, setYear] = useState('all');
  const [sort, setSort] = useState<SortKey>('budget-desc');
  const [pageSize, setPageSize] = useState<PageSize>(12);
  const [page, setPage] = useState(1);
  const [view, setView] = useState<'cards' | 'table'>('cards');
  const [vizTab, setVizTab] = useState<VizTab>('year');
  const [showCharts, setShowCharts] = useState(true);
  const [showMap, setShowMap] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const listTop = useRef<HTMLDivElement>(null);
  const searchId = useId();

  const years = useMemo(
    () =>
      [
        ...new Set(
          projects
            .map(project => project.infraYear)
            .filter((value): value is string => !!value)
        ),
      ].sort((a, b) => b.localeCompare(a)),
    [projects]
  );

  const stats = useMemo(() => {
    const total = projects.reduce((sum, p) => sum + (p.budget ?? 0), 0);
    const count = (phase: InfraStatus) =>
      projects.filter(project => project.phase === phase).length;
    const withProgress = projects.filter(p => p.progress != null);
    const avgProgress =
      withProgress.reduce((sum, p) => sum + (p.progress ?? 0), 0) /
      (withProgress.length || 1);
    return {
      total,
      completed: count('completed'),
      ongoing: count('ongoing'),
      procurement: count('procurement'),
      avgProgress,
    };
  }, [projects]);

  const viz = useMemo(() => {
    const byYear = new Map<string, { budget: number; count: number }>();
    const byCategory = new Map<
      InfraCategory,
      { budget: number; count: number }
    >(INFRA_CATEGORIES.map(key => [key, { budget: 0, count: 0 }]));
    const byBarangay = new Map<string, { budget: number; count: number }>();
    for (const project of projects) {
      const budget = project.budget ?? 0;
      const yearKey = project.infraYear ?? '—';
      const yearRow = byYear.get(yearKey) ?? { budget: 0, count: 0 };
      yearRow.budget += budget;
      yearRow.count += 1;
      byYear.set(yearKey, yearRow);
      const categoryRow = byCategory.get(project.group)!;
      categoryRow.budget += budget;
      categoryRow.count += 1;
      const names = project.barangays.length ? project.barangays : [TOWN_WIDE];
      for (const name of names) {
        const row = byBarangay.get(name) ?? { budget: 0, count: 0 };
        row.budget += budget;
        row.count += 1;
        byBarangay.set(name, row);
      }
    }
    const yearRows = [...byYear.entries()]
      .map(([key, value]) => ({ key, ...value }))
      .sort((a, b) => a.key.localeCompare(b.key));
    const categoryRows = [...byCategory.entries()]
      .map(([key, value]) => ({ key, ...value }))
      .filter(row => row.count > 0);
    const barangayRows = [...byBarangay.entries()]
      .map(([key, value]) => ({ key, ...value }))
      .sort((a, b) => b.count - a.count || b.budget - a.budget);
    return {
      yearRows,
      maxYear: Math.max(...yearRows.map(row => row.budget), 1),
      categoryRows,
      categoryTotal:
        categoryRows.reduce((sum, row) => sum + row.budget, 0) || 1,
      barangayRows,
      maxBarangay: Math.max(...barangayRows.map(row => row.count), 1),
    };
  }, [projects]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = projects.filter(project => {
      if (category !== 'all' && project.group !== category) return false;
      if (status !== 'all' && project.phase !== status) return false;
      if (barangay === TOWN_WIDE && project.barangays.length > 0) return false;
      if (
        barangay !== 'all' &&
        barangay !== TOWN_WIDE &&
        !project.barangays.includes(barangay)
      ) {
        return false;
      }
      if (year !== 'all' && project.infraYear !== year) return false;
      if (needle) {
        const haystack = [
          project.description,
          project.contractId,
          project.contractor ?? '',
          project.barangays.join(' '),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(needle)) return false;
      }
      return true;
    });
    const value = (n: number | null) => n ?? -1;
    return list.sort((a, b) => {
      switch (sort) {
        case 'budget-asc':
          return value(a.budget) - value(b.budget);
        case 'progress-desc':
          return value(b.progress) - value(a.progress);
        case 'progress-asc':
          return value(a.progress) - value(b.progress);
        case 'year-desc':
          return (b.infraYear ?? '').localeCompare(a.infraYear ?? '');
        case 'id-asc':
          return a.contractId.localeCompare(b.contractId);
        default:
          return value(b.budget) - value(a.budget);
      }
    });
  }, [projects, category, status, barangay, year, query, sort]);

  const filteredTotal = filtered.reduce((sum, p) => sum + (p.budget ?? 0), 0);
  const totalPages =
    pageSize === 'all' ? 1 : Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const visible =
    pageSize === 'all'
      ? filtered
      : filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const selected = projects.find(p => p.contractId === selectedId) ?? null;

  const markers = useMemo(
    () =>
      filtered
        .filter(p => p.latitude != null && p.longitude != null)
        .map(p => ({
          id: p.contractId,
          latitude: p.latitude!,
          longitude: p.longitude!,
          title: titleCaseProject(p.description),
          detail: `${p.status ?? ''} · ${formatPhp(p.budget)}`,
        })),
    [filtered]
  );

  const filtersActive =
    category !== 'all' ||
    status !== 'all' ||
    barangay !== 'all' ||
    year !== 'all' ||
    query.trim() !== '' ||
    sort !== 'budget-desc';

  const update =
    <T,>(setter: (value: T) => void) =>
    (value: T) => {
      setter(value);
      setPage(1);
    };

  const reset = () => {
    setCategory('all');
    setStatus('all');
    setBarangay('all');
    setYear('all');
    setQuery('');
    setSort('budget-desc');
    setPage(1);
  };

  const goToPage = (next: number) => {
    setPage(next);
    listTop.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const copyId = (id: string) => {
    navigator.clipboard?.writeText(id).then(
      () => {
        setCopied(id);
        window.setTimeout(() => setCopied(null), 2000);
      },
      () => setCopied(null)
    );
  };

  const formatDate = (value: string | null) => {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const categoryLabel = (key: InfraCategory) => t(`infra.category.${key}`);
  const statusLabel = (key: InfraStatus) => t(`infra.status.${key}`);
  const barangayLabel = (key: string) =>
    key === TOWN_WIDE ? t('infra.townWide') : key;

  const statCards = [
    { label: t('infra.stats.projects'), value: projects.length.toString() },
    { label: t('infra.stats.value'), value: formatPhp(stats.total) },
    { label: t('infra.status.completed'), value: stats.completed.toString() },
    { label: t('infra.status.ongoing'), value: stats.ongoing.toString() },
    {
      label: t('infra.status.procurement'),
      value: stats.procurement.toString(),
    },
    {
      label: t('infra.stats.avgProgress'),
      value: `${Math.round(stats.avgProgress)}%`,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex gap-3 rounded-2xl border border-sun bg-sun-soft p-4 text-sm leading-relaxed text-ink">
        <AlertCircle
          className="mt-0.5 h-5 w-5 shrink-0 text-sun-ink"
          aria-hidden
        />
        <p>
          <strong className="font-semibold">
            {t('infra.disclaimerTitle')}
          </strong>{' '}
          {t('infra.disclaimer')}
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {statCards.map(card => (
          <div key={card.label} className="card p-4">
            <dt className="text-xs font-semibold uppercase tracking-wider text-muted">
              {card.label}
            </dt>
            <dd className="mt-1 font-display text-2xl font-bold tabular-nums text-ink">
              {card.value}
            </dd>
          </div>
        ))}
      </dl>

      <section className="card p-4 sm:p-6" aria-labelledby="infra-viz-title">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-royal" aria-hidden />
            <h3
              id="infra-viz-title"
              className="font-display text-lg font-bold text-ink"
            >
              {t('infra.viz.title')}
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {showCharts && (
              <div
                className="seg"
                role="group"
                aria-label={t('infra.viz.title')}
              >
                {(['year', 'category', 'barangay'] as VizTab[]).map(tab => (
                  <button
                    key={tab}
                    type="button"
                    aria-pressed={vizTab === tab}
                    onClick={() => setVizTab(tab)}
                  >
                    {t(`infra.viz.${tab}`)}
                  </button>
                ))}
              </div>
            )}
            <button
              type="button"
              className="btn btn-outline min-h-9 px-3 text-sm"
              aria-expanded={showCharts}
              onClick={() => setShowCharts(value => !value)}
            >
              {showCharts ? t('infra.viz.hide') : t('infra.viz.show')}
            </button>
          </div>
        </div>

        {showCharts && (
          <div className="mt-5">
            <p className="mb-4 text-sm text-muted">{t('infra.viz.hint')}</p>
            {vizTab === 'year' && (
              <div className="overflow-x-auto pb-2">
                <div className="flex h-56 min-w-[32rem] items-end gap-2">
                  {viz.yearRows.map(row => {
                    const active = year === row.key;
                    return (
                      <button
                        key={row.key}
                        type="button"
                        onClick={() =>
                          update(setYear)(active ? 'all' : row.key)
                        }
                        aria-pressed={active}
                        className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"
                        title={`${row.key}: ${formatPhp(row.budget)} · ${row.count}`}
                      >
                        <span className="text-[11px] font-semibold tabular-nums text-muted">
                          {formatPhp(row.budget)}
                        </span>
                        <span
                          className={cn(
                            'w-full rounded-t-lg transition-colors',
                            active
                              ? 'bg-sun'
                              : 'bg-royal/80 group-hover:bg-royal'
                          )}
                          style={{
                            height: `${Math.max(4, (row.budget / viz.maxYear) * 100)}%`,
                          }}
                        />
                        <span
                          className={cn(
                            'text-xs font-semibold',
                            active ? 'text-ink' : 'text-muted'
                          )}
                        >
                          {row.key}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {vizTab === 'category' && (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {viz.categoryRows.map(row => {
                  const Icon = CATEGORY_ICONS[row.key];
                  const share = (row.budget / viz.categoryTotal) * 100;
                  const active = category === row.key;
                  return (
                    <button
                      key={row.key}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        update(setCategory)(active ? 'all' : row.key)
                      }
                      className={cn(
                        'card card-lift p-4 text-left',
                        active && 'border-royal ring-2 ring-royal/30'
                      )}
                    >
                      <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                        <Icon className="h-4 w-4 text-royal" aria-hidden />
                        {categoryLabel(row.key)}
                      </span>
                      <span className="mt-2 block font-display text-xl font-bold text-ink">
                        {formatPhp(row.budget)}
                      </span>
                      <span className="text-xs text-muted">
                        {t('infra.projectCount', { count: row.count })} ·{' '}
                        {share.toFixed(1)}%
                      </span>
                      <span className="mt-3 block h-2 overflow-hidden rounded-full bg-subtle">
                        <span
                          className={cn('block h-full', CATEGORY_BARS[row.key])}
                          style={{ width: `${share}%` }}
                        />
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {vizTab === 'barangay' && (
              <div>
                <ul className="space-y-2">
                  {viz.barangayRows.map(row => {
                    const active = barangay === row.key;
                    return (
                      <li key={row.key}>
                        <button
                          type="button"
                          aria-pressed={active}
                          onClick={() =>
                            update(setBarangay)(active ? 'all' : row.key)
                          }
                          className={cn(
                            'grid w-full grid-cols-[7.5rem_1fr_auto] items-center gap-3 rounded-xl px-2 py-1.5 text-left text-sm hover:bg-subtle sm:grid-cols-[10rem_1fr_auto]',
                            active && 'bg-subtle'
                          )}
                        >
                          <span className="truncate font-semibold text-ink">
                            {barangayLabel(row.key)}
                          </span>
                          <span className="h-3 overflow-hidden rounded-full bg-subtle">
                            <span
                              className={cn(
                                'block h-full rounded-full',
                                active ? 'bg-sun' : 'bg-royal/80'
                              )}
                              style={{
                                width: `${(row.count / viz.maxBarangay) * 100}%`,
                              }}
                            />
                          </span>
                          <span className="whitespace-nowrap text-xs tabular-nums text-muted">
                            {row.count} · {formatPhp(row.budget)}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <p className="mt-3 text-xs text-muted">
                  {t('infra.viz.barangayNote')}
                </p>
              </div>
            )}
          </div>
        )}
      </section>

      <div ref={listTop} className="scroll-mt-32" />
      <section className="card p-4 sm:p-6" aria-labelledby="infra-list-title">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3
              id="infra-list-title"
              className="font-display text-lg font-bold text-ink"
            >
              {t('infra.list.title')}
            </h3>
            <p className="text-sm text-muted" aria-live="polite">
              {t('infra.list.showing', {
                count: filtered.length,
                total: projects.length,
                value: formatPhp(filteredTotal),
              })}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="btn btn-outline min-h-10 px-3 text-sm"
              aria-expanded={showMap}
              onClick={() => setShowMap(value => !value)}
            >
              <MapIcon className="h-4 w-4 text-royal" aria-hidden />
              {showMap ? t('infra.list.hideMap') : t('infra.list.showMap')}
            </button>
            <div className="seg" role="group" aria-label={t('infra.list.view')}>
              <button
                type="button"
                aria-pressed={view === 'cards'}
                onClick={() => setView('cards')}
              >
                <span className="inline-flex items-center gap-1.5">
                  <LayoutGrid className="h-4 w-4" aria-hidden />
                  {t('infra.list.cards')}
                </span>
              </button>
              <button
                type="button"
                aria-pressed={view === 'table'}
                onClick={() => setView('table')}
              >
                <span className="inline-flex items-center gap-1.5">
                  <List className="h-4 w-4" aria-hidden />
                  {t('infra.list.table')}
                </span>
              </button>
            </div>
          </div>
        </div>

        {showMap && (
          <div className="mt-4">
            <Suspense
              fallback={
                <div className="h-80 rounded-2xl border border-line bg-subtle sm:h-[26rem]" />
              }
            >
              <CivicMap
                markers={markers}
                selectedId={selectedId}
                onSelect={setSelectedId}
                label={t('infra.list.mapLabel')}
              />
            </Suspense>
            <div className="mt-3 flex flex-wrap gap-2">
              {['all', ...BARANGAY_NAMES].map(name => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={barangay === name}
                  onClick={() => update(setBarangay)(name)}
                  className={cn(
                    'pill min-h-8 border',
                    barangay === name
                      ? 'border-royal bg-royal text-white'
                      : 'border-line bg-surface text-ink hover:border-royal'
                  )}
                >
                  {name === 'all' ? t('infra.filters.allBarangays') : name}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted">
              {t('infra.list.mapNote', { count: markers.length })}
            </p>
          </div>
        )}

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label
            className="relative block sm:col-span-2 lg:col-span-4"
            htmlFor={searchId}
          >
            <span className="sr-only">{t('infra.filters.search')}</span>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden
            />
            <input
              id={searchId}
              type="search"
              value={query}
              onChange={event => update(setQuery)(event.target.value)}
              placeholder={t('infra.filters.searchPlaceholder')}
              className="field w-full pl-9"
            />
          </label>
          <FilterSelect
            label={t('infra.filters.category')}
            value={category}
            onChange={value => update(setCategory)(value as CategoryFilter)}
            options={[
              ['all', t('infra.filters.allCategories')],
              ...INFRA_CATEGORIES.map(
                key => [key, categoryLabel(key)] as [string, string]
              ),
            ]}
          />
          <FilterSelect
            label={t('infra.filters.status')}
            value={status}
            onChange={value => update(setStatus)(value as StatusFilter)}
            options={[
              ['all', t('infra.filters.allStatuses')],
              ['completed', statusLabel('completed')],
              ['ongoing', statusLabel('ongoing')],
              ['procurement', statusLabel('procurement')],
            ]}
          />
          <FilterSelect
            label={t('infra.filters.barangay')}
            value={barangay}
            onChange={update(setBarangay)}
            options={[
              ['all', t('infra.filters.allBarangays')],
              ...BARANGAY_NAMES.map(name => [name, name] as [string, string]),
              [TOWN_WIDE, t('infra.townWide')],
            ]}
          />
          <FilterSelect
            label={t('infra.filters.year')}
            value={year}
            onChange={update(setYear)}
            options={[
              ['all', t('infra.filters.allYears')],
              ...years.map(value => [value, value] as [string, string]),
            ]}
          />
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <FilterSelect
            inline
            label={t('infra.filters.sort')}
            value={sort}
            onChange={value => update(setSort)(value as SortKey)}
            options={[
              ['budget-desc', t('infra.sort.budgetDesc')],
              ['budget-asc', t('infra.sort.budgetAsc')],
              ['progress-desc', t('infra.sort.progressDesc')],
              ['progress-asc', t('infra.sort.progressAsc')],
              ['year-desc', t('infra.sort.yearDesc')],
              ['id-asc', t('infra.sort.idAsc')],
            ]}
          />
          {filtersActive && (
            <button
              type="button"
              onClick={reset}
              className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-link hover:underline"
            >
              <RotateCcw className="h-4 w-4" aria-hidden />
              {t('infra.filters.reset')}
            </button>
          )}
        </div>

        <div className="mt-5">
          {visible.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line p-8 text-center">
              <p className="font-semibold text-ink">{t('infra.list.empty')}</p>
              <button
                type="button"
                onClick={reset}
                className="btn btn-outline mt-3"
              >
                {t('infra.filters.reset')}
              </button>
            </div>
          ) : view === 'cards' ? (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map(project => (
                <li key={project.contractId}>
                  <ProjectCard
                    project={project}
                    onOpen={() => setSelectedId(project.contractId)}
                    categoryLabel={categoryLabel(project.group)}
                    statusLabel={statusLabel(project.phase)}
                    townWideLabel={t('infra.townWide')}
                    detailsLabel={t('infra.list.details')}
                    progressLabel={t('infra.drawer.progress')}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-line">
              <table className="w-full min-w-[46rem] text-left text-sm">
                <thead className="bg-subtle/70 text-xs uppercase tracking-wider text-muted">
                  <tr>
                    <th scope="col" className="px-3 py-2.5">
                      {t('infra.table.project')}
                    </th>
                    <th scope="col" className="px-3 py-2.5">
                      {t('infra.filters.status')}
                    </th>
                    <th scope="col" className="px-3 py-2.5">
                      {t('infra.filters.year')}
                    </th>
                    <th scope="col" className="px-3 py-2.5 text-right">
                      {t('infra.table.budget')}
                    </th>
                    <th scope="col" className="px-3 py-2.5 text-right">
                      {t('infra.drawer.progress')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line bg-surface">
                  {visible.map(project => (
                    <tr key={project.contractId} className="hover:bg-canvas">
                      <td className="max-w-md px-3 py-2.5">
                        <button
                          type="button"
                          onClick={() => setSelectedId(project.contractId)}
                          className="text-left font-semibold text-link hover:underline"
                        >
                          {titleCaseProject(project.description)}
                        </button>
                        <span className="block font-mono text-xs text-muted">
                          {project.contractId} ·{' '}
                          {project.barangays.join(', ') || t('infra.townWide')}
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <span
                          className={cn('pill', STATUS_PILLS[project.phase])}
                        >
                          {statusLabel(project.phase)}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 tabular-nums">
                        {project.infraYear ?? '—'}
                      </td>
                      <td className="px-3 py-2.5 text-right font-semibold tabular-nums">
                        {formatPhp(project.budget)}
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums">
                        {project.progress != null
                          ? `${Math.round(project.progress)}%`
                          : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {filtered.length > 0 && (
          <nav
            className="mt-5 flex flex-col items-center justify-between gap-3 border-t border-line pt-4 sm:flex-row"
            aria-label={t('infra.pagination.label')}
          >
            <FilterSelect
              inline
              label={t('infra.pagination.perPage')}
              value={String(pageSize)}
              onChange={value =>
                update(setPageSize)(
                  value === 'all' ? 'all' : (Number(value) as PageSize)
                )
              }
              options={[
                ['12', '12'],
                ['24', '24'],
                ['48', '48'],
                ['all', t('infra.pagination.all')],
              ]}
            />
            {totalPages > 1 && (
              <div className="flex max-w-full flex-wrap items-center justify-center gap-0.5 sm:gap-1">
                <button
                  type="button"
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="inline-flex h-10 w-9 items-center justify-center rounded-full text-ink hover:bg-subtle disabled:opacity-40 sm:w-10"
                  aria-label={t('infra.pagination.previous')}
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden />
                </button>
                <span className="px-3 text-sm font-semibold tabular-nums text-ink sm:hidden">
                  {currentPage} / {totalPages}
                </span>
                <span className="hidden items-center gap-1 sm:flex">
                  {pageList(currentPage, totalPages).map((item, index) =>
                    item === 'gap' ? (
                      <span key={`gap-${index}`} className="px-1 text-muted">
                        …
                      </span>
                    ) : (
                      <button
                        key={item}
                        type="button"
                        onClick={() => goToPage(item)}
                        aria-current={item === currentPage ? 'page' : undefined}
                        className={cn(
                          'h-10 min-w-9 rounded-full px-2 text-sm font-semibold tabular-nums sm:min-w-10',
                          item === currentPage
                            ? 'bg-royal text-white'
                            : 'text-ink hover:bg-subtle'
                        )}
                      >
                        {item}
                      </button>
                    )
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="inline-flex h-10 w-9 items-center justify-center rounded-full text-ink hover:bg-subtle disabled:opacity-40 sm:w-10"
                  aria-label={t('infra.pagination.next')}
                >
                  <ChevronRight className="h-5 w-5" aria-hidden />
                </button>
              </div>
            )}
          </nav>
        )}
      </section>

      {selected && (
        <ProjectDrawer
          project={selected}
          onClose={() => setSelectedId(null)}
          copied={copied === selected.contractId}
          onCopy={() => copyId(selected.contractId)}
          formatDate={formatDate}
          categoryLabel={categoryLabel(selected.group)}
          statusLabel={statusLabel(selected.phase)}
        />
      )}
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
  inline = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: [string, string][];
  inline?: boolean;
}) {
  const id = useId();
  return (
    <div
      className={cn(
        inline ? 'flex items-center gap-2' : 'flex min-w-0 flex-col gap-1'
      )}
    >
      <label
        htmlFor={id}
        className={cn(
          'whitespace-nowrap text-xs font-semibold uppercase tracking-wider text-muted',
          !inline && 'sr-only'
        )}
      >
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={event => onChange(event.target.value)}
        className="field w-full min-w-0 pr-8"
        aria-label={inline ? undefined : label}
      >
        {options.map(([key, text]) => (
          <option key={key} value={key}>
            {text}
          </option>
        ))}
      </select>
    </div>
  );
}

function ProgressBar({
  value,
  label,
}: {
  value: number | null;
  label: string;
}) {
  const pct = Math.max(0, Math.min(100, value ?? 0));
  return (
    <div>
      <div className="flex justify-between text-xs text-muted">
        <span>{label}</span>
        <span className="font-semibold tabular-nums text-ink">
          {value != null ? `${Math.round(pct)}%` : '—'}
        </span>
      </div>
      <div
        className="mt-1 h-2 overflow-hidden rounded-full bg-subtle"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pct)}
        aria-label={label}
      >
        <div
          className={cn(
            'h-full rounded-full',
            pct >= 100 ? 'bg-royal' : 'bg-sun'
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function ProjectCard({
  project,
  onOpen,
  categoryLabel,
  statusLabel,
  townWideLabel,
  detailsLabel,
  progressLabel,
}: {
  project: InfraProject;
  onOpen: () => void;
  categoryLabel: string;
  statusLabel: string;
  townWideLabel: string;
  detailsLabel: string;
  progressLabel: string;
}) {
  const Icon = CATEGORY_ICONS[project.group];
  return (
    <article className="card card-lift flex h-full flex-col p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className={cn('pill', STATUS_PILLS[project.phase])}>
          {statusLabel}
        </span>
        <span className="pill bg-canvas text-muted">
          <Icon className="h-3.5 w-3.5 text-royal" aria-hidden />
          {categoryLabel}
        </span>
        {project.infraYear && (
          <span className="ml-auto text-xs font-semibold tabular-nums text-muted">
            {project.infraYear}
          </span>
        )}
      </div>
      <h4 className="mt-3 line-clamp-3 font-semibold leading-snug text-ink">
        {titleCaseProject(project.description)}
      </h4>
      <p className="mt-2 flex items-start gap-1.5 text-xs text-muted">
        <MapPin
          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-royal"
          aria-hidden
        />
        {project.barangays.join(', ') || townWideLabel}
      </p>
      <div className="mt-auto space-y-3 pt-4">
        <p className="font-display text-xl font-bold tabular-nums text-ink">
          {formatPhp(project.budget)}
        </p>
        <ProgressBar value={project.progress} label={progressLabel} />
        <div className="flex items-center justify-between gap-2 border-t border-line pt-3">
          <span className="font-mono text-xs text-muted">
            {project.contractId}
          </span>
          <button
            type="button"
            onClick={onOpen}
            className="inline-flex min-h-9 items-center gap-1 rounded-full px-2 text-sm font-semibold text-link hover:bg-subtle"
          >
            {detailsLabel}
            <ChevronRight className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </div>
    </article>
  );
}

function ProjectDrawer({
  project,
  onClose,
  copied,
  onCopy,
  formatDate,
  categoryLabel,
  statusLabel,
}: {
  project: InfraProject;
  onClose: () => void;
  copied: boolean;
  onCopy: () => void;
  formatDate: (value: string | null) => string;
  categoryLabel: string;
  statusLabel: string;
}) {
  const { t } = useTranslation('common');
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
      opener?.focus?.();
    };
  }, [onClose]);

  const hasCoords = project.latitude != null && project.longitude != null;
  const rows: [string, string][] = [
    [t('infra.drawer.year'), project.infraYear ?? '—'],
    [t('infra.drawer.start'), formatDate(project.startDate)],
    [t('infra.drawer.completion'), formatDate(project.completionDate)],
    [t('infra.drawer.contractor'), project.contractor ?? '—'],
    [
      t('infra.drawer.office'),
      [project.province, project.region].filter(Boolean).join(', ') || '—',
    ],
    [t('infra.drawer.program'), project.programName ?? '—'],
    [t('infra.drawer.funds'), project.sourceOfFunds ?? '—'],
    [
      t('infra.drawer.barangays'),
      project.barangays.join(', ') || t('infra.townWide'),
    ],
  ];

  return (
    <div className="fixed inset-0 z-[60] flex justify-end" role="presentation">
      <button
        type="button"
        className="absolute inset-0 bg-ink/50"
        aria-label={t('infra.drawer.close')}
        tabIndex={-1}
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative flex h-full w-full max-w-lg flex-col overflow-hidden border-l border-line bg-surface shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3 border-b border-line bg-canvas px-5 py-3">
          <p className="kicker">{t('infra.drawer.kicker')}</p>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-subtle"
            aria-label={t('infra.drawer.close')}
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className={cn('pill', STATUS_PILLS[project.phase])}>
              {statusLabel}
            </span>
            <span className="pill bg-canvas text-muted">{categoryLabel}</span>
          </div>
          <h3
            id={titleId}
            className="font-display text-xl font-bold leading-snug text-ink"
          >
            {titleCaseProject(project.description)}
          </h3>
          <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-canvas px-3 py-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                {t('infra.drawer.contractId')}
              </p>
              <p className="font-mono text-sm font-semibold text-ink">
                {project.contractId}
              </p>
            </div>
            <button
              type="button"
              onClick={onCopy}
              className="btn btn-outline min-h-9 px-3 text-sm"
              aria-live="polite"
            >
              {copied ? (
                <Check className="h-4 w-4 text-royal" aria-hidden />
              ) : (
                <Copy className="h-4 w-4" aria-hidden />
              )}
              {copied ? t('infra.drawer.copied') : t('infra.drawer.copy')}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="card p-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                {t('infra.table.budget')}
              </p>
              <p className="mt-1 font-display text-lg font-bold tabular-nums text-ink">
                {project.budget != null
                  ? new Intl.NumberFormat('en-PH', {
                      style: 'currency',
                      currency: 'PHP',
                      maximumFractionDigits: 2,
                    }).format(project.budget)
                  : '—'}
              </p>
            </div>
            <div className="card p-3">
              <ProgressBar
                value={project.progress}
                label={t('infra.drawer.progress')}
              />
            </div>
          </div>
          <dl className="divide-y divide-line rounded-xl border border-line">
            {rows.map(([label, value]) => (
              <div
                key={label}
                className="grid grid-cols-[8.5rem_1fr] gap-3 px-3 py-2.5 text-sm"
              >
                <dt className="text-muted">{label}</dt>
                <dd className="min-w-0 break-words font-medium text-ink">
                  {value}
                </dd>
              </div>
            ))}
            {hasCoords && (
              <div className="grid grid-cols-[8.5rem_1fr] gap-3 px-3 py-2.5 text-sm">
                <dt className="text-muted">{t('infra.drawer.coordinates')}</dt>
                <dd className="font-mono text-ink">
                  {project.latitude!.toFixed(5)},{' '}
                  {project.longitude!.toFixed(5)}
                </dd>
              </div>
            )}
          </dl>
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            {hasCoords && (
              <a
                href={googleMapsUrl(project.latitude!, project.longitude!)}
                target="_blank"
                rel="noreferrer"
                className="btn btn-solid"
              >
                <MapPin className="h-4 w-4" aria-hidden />
                {t('infra.drawer.googleMaps')}
              </a>
            )}
            <a
              href={`https://transparency.bettergov.ph/dpwh?q=${encodeURIComponent(project.contractId)}`}
              target="_blank"
              rel="noreferrer"
              className="btn btn-outline"
            >
              {t('infra.drawer.bettergov')}
              <ExternalLink className="h-4 w-4" aria-hidden />
            </a>
            <a
              href="https://transparency.dpwh.gov.ph/"
              target="_blank"
              rel="noreferrer"
              className="btn btn-outline"
            >
              {t('infra.drawer.dpwhPortal')}
              <ExternalLink className="h-4 w-4" aria-hidden />
            </a>
          </div>
          <p className="text-xs leading-relaxed text-muted">
            {t('infra.drawer.note')}
          </p>
        </div>
      </div>
    </div>
  );
}
