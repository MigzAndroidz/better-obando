import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  ChevronDown,
  HardHat,
  Home as HomeIcon,
  MapPin,
  Phone,
  Shield,
  X,
} from 'lucide-react';
import { OBANDO_BARANGAYS } from '../../data/barangays';
import { enrichProjects, BARANGAY_NAMES } from '../../lib/dpwhInsights';
import { LIVE_KEYS } from '../../lib/liveKeys';
import { useLiveResource } from '../../lib/useLiveResource';
import { dpwhFallback, loadDpwh } from '../../lib/transparencyApi';
import { cn } from '../../lib/utils';

const STORAGE_KEY = 'obando-my-barangay';

function readSaved(): string {
  try {
    const saved = localStorage.getItem(STORAGE_KEY) ?? '';
    return OBANDO_BARANGAYS.some(b => b.slug === saved) ? saved : '';
  } catch {
    return '';
  }
}

function save(slug: string) {
  try {
    if (slug) localStorage.setItem(STORAGE_KEY, slug);
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Private mode: the choice lasts for this visit only.
  }
}

/** DPWH contract descriptions use the short name, e.g. "Pag-asa". */
function dpwhName(name: string): string | null {
  const short = name.replace(/\s*\(.*\)\s*$/, '');
  return BARANGAY_NAMES.includes(short) ? short : null;
}

export default function MyBarangay() {
  const { t } = useTranslation('common');
  const [slug, setSlug] = useState(readSaved);
  const dpwh = useLiveResource({
    cacheKey: LIVE_KEYS.dpwh,
    fallback: dpwhFallback,
    fallbackUpdatedAt: dpwhFallback.snapshotAt,
    load: loadDpwh,
  });
  const projects = useMemo(
    () => enrichProjects(dpwh.data.projects),
    [dpwh.data.projects]
  );

  const barangay = OBANDO_BARANGAYS.find(b => b.slug === slug) ?? null;
  const shortName = barangay ? dpwhName(barangay.name) : null;
  const localProjects = shortName
    ? projects.filter(project => project.barangays.includes(shortName))
    : [];

  const choose = (next: string) => {
    setSlug(next);
    save(next);
  };

  return (
    <section aria-labelledby="my-barangay-heading" className="bg-canvas pt-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="card overflow-hidden">
          <div className="grid gap-0 lg:grid-cols-[minmax(0,21rem)_1fr]">
            <div
              className={cn(
                'border-line p-5 sm:border-b sm:p-6 lg:border-b-0 lg:border-r',
                barangay && 'border-b'
              )}
            >
              <p className="kicker inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" aria-hidden />
                {t('home.myBarangay.kicker')}
              </p>
              <h2
                id="my-barangay-heading"
                className="mt-1.5 font-display text-xl font-bold leading-snug text-ink"
              >
                {t('home.myBarangay.title')}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                {t('home.myBarangay.intro')}
              </p>
              <label
                htmlFor="my-barangay"
                className="mt-4 block text-sm font-semibold text-ink"
              >
                {t('home.myBarangay.select')}
              </label>
              <div className="relative mt-1.5">
                <MapPin
                  className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-royal"
                  aria-hidden
                />
                <select
                  id="my-barangay"
                  value={slug}
                  onChange={event => choose(event.target.value)}
                  className="field min-h-12 cursor-pointer appearance-none pl-11 pr-10 font-semibold"
                >
                  <option value="">{t('home.myBarangay.placeholder')}</option>
                  {OBANDO_BARANGAYS.map(b => (
                    <option key={b.slug} value={b.slug}>
                      {b.name}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted"
                  aria-hidden
                />
              </div>
              {barangay && (
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
                  <Link
                    to={`/barangays/${barangay.slug}`}
                    className="inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-link hover:underline"
                  >
                    {t('home.myBarangay.viewPage')}
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                  <button
                    type="button"
                    onClick={() => choose('')}
                    className="inline-flex min-h-10 items-center gap-1 text-sm font-medium text-muted hover:text-ink"
                  >
                    <X className="h-4 w-4" aria-hidden />
                    {t('home.myBarangay.clear')}
                  </button>
                </div>
              )}
            </div>

            <div aria-live="polite" className="min-w-0">
              {barangay ? (
                <ul className="grid h-full divide-y divide-line md:grid-cols-3 md:divide-x md:divide-y-0">
                  <li className="flex flex-col p-5 sm:p-6">
                    <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted">
                      <HomeIcon className="h-4 w-4 text-royal" aria-hidden />
                      {t('home.myBarangay.hall')}
                    </p>
                    <p className="mt-2 text-sm font-semibold leading-snug text-ink [overflow-wrap:anywhere]">
                      {barangay.hallAddress}
                    </p>
                    {barangay.hotline && (
                      <a
                        href={`tel:${barangay.hotline.replace(/[^0-9]/g, '')}`}
                        className="mt-auto inline-flex min-h-10 items-center gap-1.5 pt-3 text-sm font-semibold tabular-nums text-link hover:underline"
                        aria-label={`${t('home.myBarangay.contact')}: ${barangay.hotline}`}
                      >
                        <Phone className="h-4 w-4" aria-hidden />
                        {barangay.hotline}
                      </a>
                    )}
                  </li>
                  <li className="flex flex-col p-5 sm:p-6">
                    <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted">
                      <Shield className="h-4 w-4 text-royal" aria-hidden />
                      {t('home.myBarangay.evacuation')}
                    </p>
                    <p className="mt-2 text-sm font-semibold leading-snug text-ink [overflow-wrap:anywhere]">
                      {barangay.evacuationCenter}
                    </p>
                    <Link
                      to={`/community-tools?tool=map&barangay=${barangay.slug}`}
                      className="mt-auto inline-flex min-h-10 items-center gap-1 pt-3 text-sm font-semibold text-link hover:underline"
                    >
                      {t('home.myBarangay.viewMap')}
                      <ArrowRight className="h-4 w-4" aria-hidden />
                    </Link>
                  </li>
                  <li className="flex flex-col p-5 sm:p-6">
                    <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted">
                      <HardHat className="h-4 w-4 text-royal" aria-hidden />
                      {t('home.stats.dpwh')}
                    </p>
                    {localProjects.length > 0 ? (
                      <>
                        <p className="mt-1 font-display text-3xl font-extrabold tabular-nums text-royal">
                          {localProjects.length}
                        </p>
                        <p className="text-sm leading-snug text-muted">
                          {t('home.myBarangay.dpwh', {
                            name: barangay.name,
                          })}
                        </p>
                      </>
                    ) : (
                      <p className="mt-2 text-sm leading-snug text-muted">
                        {t('home.myBarangay.dpwhNone')}
                      </p>
                    )}
                    <Link
                      to={
                        shortName && localProjects.length > 0
                          ? `/transparency?barangay=${encodeURIComponent(shortName)}`
                          : '/transparency'
                      }
                      className="mt-auto inline-flex min-h-10 items-center gap-1 pt-3 text-sm font-semibold text-link hover:underline"
                    >
                      {t('home.myBarangay.viewProjects')}
                      <ArrowRight className="h-4 w-4" aria-hidden />
                    </Link>
                  </li>
                </ul>
              ) : (
                <ul className="hidden h-full gap-3 p-6 sm:grid sm:grid-cols-3">
                  {[
                    { icon: HomeIcon, key: 'hintHall' },
                    { icon: Shield, key: 'hintEvacuation' },
                    { icon: HardHat, key: 'hintDpwh' },
                  ].map(({ icon: Icon, key }) => (
                    <li
                      key={key}
                      className="flex items-center gap-3 rounded-xl border border-dashed border-line-strong bg-canvas p-4 text-sm font-medium text-muted"
                    >
                      <span className="icon-tile h-10 w-10" aria-hidden>
                        <Icon className="h-5 w-5" />
                      </span>
                      {t(`home.myBarangay.${key}`)}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
