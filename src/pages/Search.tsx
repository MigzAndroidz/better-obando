import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { useQueryState } from 'nuqs';
import { Search as SearchIcon, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Section from '../components/ui/Section';
import PageHeader from '../components/ui/PageHeader';
import SEO from '../components/SEO';

const QUICK_LINKS = [
  {
    labelKey: 'searchPage.permit',
    href: '/services/business/apply-for-barangay-clearance-and-mayors-business-permits',
  },
  {
    labelKey: 'searchPage.health',
    href: '/services/health-services/get-free-check-ups-basic-medicines-and-vaccines',
  },
  { labelKey: 'searchPage.forms', href: '/forms' },
  { labelKey: 'searchPage.tide', href: '/community-tools' },
  { labelKey: 'searchPage.barangays', href: '/barangays' },
  { labelKey: 'searchPage.transparency', href: '/transparency' },
  { labelKey: 'searchPage.discover', href: '/discover' },
  { labelKey: 'searchPage.statistics', href: '/statistics' },
];

interface PagefindHit {
  url: string;
  excerpt: string;
  meta?: { title?: string; section?: string; route?: string };
}

interface PagefindApi {
  search: (query: string) => Promise<{
    results: Array<{ data: () => Promise<PagefindHit> }>;
  }>;
}

let pagefindPromise: Promise<PagefindApi> | null = null;

function loadPagefind(): Promise<PagefindApi> {
  if (!pagefindPromise) {
    const importer = new Function(
      'return import("/pagefind/pagefind.js")'
    ) as () => Promise<{ default?: PagefindApi } & PagefindApi>;
    pagefindPromise = importer()
      .then(mod => mod.default ?? mod)
      .catch(error => {
        pagefindPromise = null;
        throw error;
      });
  }
  return pagefindPromise;
}

function toRoute(url: string): string {
  const path = url.split('?')[0].replace(/\.html$/, '');
  if (!path || path === '/index') return '/';
  return path.startsWith('/') ? path : `/${path}`;
}

function plainExcerpt(excerpt: string): string {
  return excerpt
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export default function Search() {
  const { t } = useTranslation('common');
  const navigate = useNavigate();
  const [query, setQuery] = useQueryState('q', { defaultValue: '' });
  const [results, setResults] = useState<PagefindHit[]>([]);
  const [loading, setLoading] = useState(
    () =>
      typeof window !== 'undefined' &&
      Boolean(new URLSearchParams(window.location.search).get('q')?.trim())
  );
  const [error, setError] = useState(false);
  const [searched, setSearched] = useState(false);
  const term = query.trim();

  useEffect(() => {
    if (!term) return;

    let cancelled = false;
    const timer = window.setTimeout(() => {
      setLoading(true);
      setError(false);
      loadPagefind()
        .then(pagefind => pagefind.search(term))
        .then(async response => {
          const hits = await Promise.all(
            response.results.slice(0, 20).map(result => result.data())
          );
          if (cancelled) return;
          setResults(hits);
          setSearched(true);
        })
        .catch(() => {
          if (cancelled) return;
          setResults([]);
          setError(true);
          setSearched(true);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 200);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [term]);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (error) {
      navigate(term ? `/services?q=${encodeURIComponent(term)}` : '/services');
    }
  };

  return (
    <>
      <SEO
        title={t('searchPage.seoTitle')}
        description={t('searchPage.seoDescription')}
      />
      <Section>
        <PageHeader
          kicker={t('searchPage.kicker')}
          title={t('searchPage.title')}
        >
          {t('searchPage.intro')}
        </PageHeader>

        <form onSubmit={onSubmit} role="search" className="relative max-w-xl">
          <label htmlFor="site-search" className="sr-only">
            {t('searchPage.label')}
          </label>
          <SearchIcon
            className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted"
            aria-hidden
          />
          <input
            id="site-search"
            type="search"
            value={query}
            onChange={event => {
              const next = event.target.value;
              setLoading(Boolean(next.trim()));
              setSearched(false);
              setError(false);
              void setQuery(next || null);
            }}
            placeholder={t('searchPage.placeholder')}
            className="field pl-11"
            autoFocus
          />
        </form>

        {error && (
          <div className="mt-6 max-w-xl rounded-2xl border border-line bg-surface p-4 text-sm text-ink">
            <p>{t('searchPage.unavailable')}</p>
            <button
              type="button"
              className="btn btn-solid mt-3"
              onClick={() => {
                navigate(
                  term ? `/services?q=${encodeURIComponent(term)}` : '/services'
                );
              }}
            >
              {t('searchPage.browseServices')}
            </button>
          </div>
        )}

        {term && !error && loading && (
          <p className="mt-8 text-sm text-muted" role="status">
            {t('searchPage.searching')}
          </p>
        )}

        {term && !error && !loading && searched && results.length === 0 && (
          <div className="mt-8 max-w-xl rounded-3xl border border-dashed border-line bg-surface px-6 py-10 text-center">
            <p className="text-base text-ink">
              {t('searchPage.none', { query })}
            </p>
            <p className="mt-2 text-sm text-muted">
              {t('searchPage.noneHint')}
            </p>
          </div>
        )}

        {term && !error && !loading && results.length > 0 && (
          <div className="mt-8 space-y-3">
            <p className="text-sm text-muted">
              {t('searchPage.count', { count: results.length, query })}
            </p>
            <ul className="space-y-3">
              {results.map(hit => {
                const href = hit.meta?.route || toRoute(hit.url);
                const title = hit.meta?.title || href;
                return (
                  <li key={`${href}-${title}`}>
                    <Link
                      to={href}
                      className="block rounded-2xl border border-line bg-surface p-4 hover:border-royal"
                    >
                      {hit.meta?.section && (
                        <span className="inline-flex rounded-full bg-subtle px-2.5 py-0.5 text-xs font-semibold text-link">
                          {hit.meta.section}
                        </span>
                      )}
                      <h2 className="mt-2 text-base font-semibold text-ink">
                        {title}
                      </h2>
                      {hit.excerpt && (
                        <p className="mt-1 line-clamp-3 text-sm text-muted">
                          {plainExcerpt(hit.excerpt)}
                        </p>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {!term && (
          <>
            <h2 className="mb-3 mt-8 font-display text-xl font-bold text-ink">
              {t('searchPage.common')}
            </h2>
            <ul className="grid max-w-xl gap-2">
              {QUICK_LINKS.map(item => (
                <li key={item.href}>
                  <Link
                    to={item.href}
                    className="flex min-h-12 items-center justify-between rounded-2xl border border-line bg-surface px-4 text-sm font-semibold text-ink hover:border-royal hover:text-link"
                  >
                    {t(item.labelKey)}
                    <ArrowRight className="h-4 w-4 text-royal" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </Section>
    </>
  );
}
