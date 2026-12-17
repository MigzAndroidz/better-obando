import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { useQueryState } from 'nuqs';
import { Search as SearchIcon, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  isMeilisearchEnabled,
  searchClient,
  SEARCH_INDEX,
} from '../lib/meilisearch';
import type { SearchHit } from '../lib/meilisearch';
import Section from '../components/ui/Section';
import PageHeader from '../components/ui/PageHeader';
import SEO from '../components/SEO';

const QUICK_LINKS = [
  {
    en: "Mayor's & Business Permit",
    fil: 'Permiso sa Negosyo (BPLO)',
    href: '/services/business/apply-for-barangay-clearance-and-mayors-business-permits',
  },
  {
    en: 'Free Vaccines & Health Center',
    fil: 'Bakuna at Health Center',
    href: '/services/health-services/get-free-check-ups-basic-medicines-and-vaccines',
  },
  {
    en: 'Application Forms & Permits',
    fil: 'Mga Porma at Permiso',
    href: '/forms',
  },
  {
    en: 'High Tide & Flood Advisory',
    fil: 'Abiso sa High Tide at Baha',
    href: '/community-tools',
  },
  {
    en: '11 Barangays Directory',
    fil: '11 Barangay ng Obando',
    href: '/barangays',
  },
];

function SearchUnavailable() {
  const { i18n } = useTranslation('common');
  const isFilipino = i18n.language?.startsWith('fil');
  const navigate = useNavigate();
  const [value, setValue] = useState('');

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const query = value.trim();
    navigate(query ? `/services?q=${encodeURIComponent(query)}` : '/services');
  };

  return (
    <>
      <SEO
        title="Search - Better Obando"
        description="Search municipal services, forms, and barangay information for Obando, Bulacan."
      />
      <Section>
        <PageHeader
          kicker={isFilipino ? 'Maghanap' : 'Search'}
          title={
            isFilipino
              ? 'Hindi pa bukas ang paghahanap'
              : 'Search is not available yet'
          }
        >
          {isFilipino
            ? 'Wala pang buong indeks ng nilalaman. Maaari ka pa ring maghanap sa mga kategorya ng serbisyo, o pumunta diretso sa karaniwang gawain.'
            : 'The full content index is not connected yet. You can still look through service categories, or go straight to a common task.'}
        </PageHeader>

        <form onSubmit={onSubmit} role="search" className="relative max-w-xl">
          <label htmlFor="disabled-search" className="sr-only">
            {isFilipino
              ? 'Maghanap sa mga kategorya ng serbisyo'
              : 'Search service categories'}
          </label>
          <SearchIcon
            className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted"
            aria-hidden
          />
          <input
            id="disabled-search"
            type="search"
            value={value}
            onChange={event => setValue(event.target.value)}
            placeholder={
              isFilipino
                ? 'Hal. permiso, kalusugan, basura'
                : 'e.g. permit, health, garbage'
            }
            className="field pl-11 pr-14"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-lagoon text-white"
            aria-label={isFilipino ? 'Hanapin' : 'Search categories'}
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <h2 className="mb-3 mt-8 font-display text-xl font-semibold text-ink">
          {isFilipino ? 'Mga madalas hanapin' : 'Common tasks'}
        </h2>
        <ul className="grid max-w-xl gap-2">
          {QUICK_LINKS.map(item => (
            <li key={item.href + item.en}>
              <Link
                to={item.href}
                className="flex min-h-12 items-center justify-between rounded-2xl border border-net bg-foam px-4 text-sm font-semibold text-ink hover:border-lagoon hover:text-link"
              >
                {isFilipino ? item.fil : item.en}
                <ArrowRight className="h-4 w-4 text-lagoon" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}

function SearchIndex() {
  const [query, setQuery] = useQueryState('q', { defaultValue: '' });
  const [results, setResults] = useState<SearchHit[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setHasSearched(false);
      setError(null);
      return;
    }

    const timer = setTimeout(async () => {
      setIsLoading(true);
      setError(null);
      try {
        const index = searchClient!.index(SEARCH_INDEX);
        const res = await index.search<SearchHit>(query, { limit: 20 });
        setResults(res.hits);
        setHasSearched(true);
      } catch {
        setError('Search is unavailable. Please try again later.');
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  return (
    <Section>
      <PageHeader title="Search" />
      <div className="relative mb-8 max-w-xl">
        <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
        <input
          type="search"
          value={query}
          onChange={e => setQuery(e.target.value || null)}
          placeholder="Search services, departments, guides..."
          className="field pl-11"
          autoFocus
          aria-label="Search services, departments, guides"
        />
      </div>

      {error && (
        <div className="rounded-2xl border border-fiesta/40 bg-foam px-4 py-8 text-center text-sm text-fiesta">
          {error}
        </div>
      )}

      {!error && isLoading && (
        <p className="py-12 text-center text-muted">Searching...</p>
      )}

      {!error && !isLoading && hasSearched && results.length === 0 && (
        <div className="rounded-3xl border border-dashed border-net bg-foam px-6 py-12 text-center">
          <SearchIcon className="mx-auto mb-3 h-8 w-8 text-muted" aria-hidden />
          <p className="text-base text-ink">
            No results for{' '}
            <span className="font-semibold">&ldquo;{query}&rdquo;</span>
          </p>
          <p className="mt-2 text-sm text-muted">
            Try another word, or browse the services directory.
          </p>
          <Link to="/services" className="btn btn-solid mt-5">
            Browse services
          </Link>
        </div>
      )}

      {!error && !isLoading && results.length > 0 && (
        <div className="space-y-3">
          <p className="mb-4 text-sm text-muted">
            {results.length} result{results.length !== 1 ? 's' : ''} for &ldquo;
            {query}&rdquo;
          </p>
          {results.map(hit => (
            <Link key={hit.id} to={hit.url} className="block group">
              <div className="rounded-2xl border border-net bg-foam p-4 hover:border-lagoon">
                <span className="inline-flex rounded-full bg-shore px-2.5 py-0.5 text-xs font-semibold text-link">
                  {hit.category}
                </span>
                <h2 className="mt-2 text-base font-semibold text-ink group-hover:text-link">
                  {hit.title}
                </h2>
                {hit.description && (
                  <p className="mt-1 line-clamp-2 text-sm text-muted">
                    {hit.description}
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}

      {!hasSearched && !isLoading && !error && (
        <p className="py-12 text-center text-muted">
          Start typing to search across services and government information
        </p>
      )}
    </Section>
  );
}

export default function Search() {
  if (!isMeilisearchEnabled) return <SearchUnavailable />;
  return <SearchIndex />;
}
