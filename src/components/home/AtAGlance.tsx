import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import {
  ArrowRight,
  HardHat,
  MapPin,
  Users,
  type LucideIcon,
} from 'lucide-react';
import DataNotice from '../data/DataNotice';
import { useLiveResource, retryLive } from '../../lib/useLiveResource';
import { LIVE_KEYS } from '../../lib/liveKeys';
import { loadPsaStatistics, psaFallback } from '../../lib/statisticsApi';
import {
  auditFallback,
  dpwhFallback,
  latestFinancials,
  loadAudit,
  loadDpwh,
} from '../../lib/transparencyApi';
import { formatPhp } from '../../lib/formatPhp';
import { OBANDO_BARANGAYS } from '../../data/barangays';
import { cn } from '../../lib/utils';

function PesoIcon({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center font-display font-bold leading-none',
        className
      )}
    >
      ₱
    </span>
  );
}

interface Stat {
  key: string;
  to: string;
  icon: LucideIcon | typeof PesoIcon;
  value: string;
  label: string;
  source: string;
  tone: 'royal' | 'sun';
}

export default function AtAGlance() {
  const { t, i18n } = useTranslation('common');
  const locale = i18n.language?.startsWith('fil') ? 'fil-PH' : 'en-PH';
  const psa = useLiveResource({
    cacheKey: LIVE_KEYS.psa,
    fallback: psaFallback,
    fallbackUpdatedAt: psaFallback.snapshotAt,
    load: loadPsaStatistics,
  });
  const audit = useLiveResource({
    cacheKey: LIVE_KEYS.audit,
    fallback: auditFallback,
    fallbackUpdatedAt: auditFallback.snapshotAt,
    load: loadAudit,
  });
  const dpwh = useLiveResource({
    cacheKey: LIVE_KEYS.dpwh,
    fallback: dpwhFallback,
    fallbackUpdatedAt: dpwhFallback.snapshotAt,
    load: loadDpwh,
  });
  const latest = latestFinancials(audit.data);
  const residents = psa.data.municipality.total;

  const stats: Stat[] = [
    {
      key: 'residents',
      to: '/statistics',
      icon: Users,
      value: residents == null ? '—' : residents.toLocaleString(locale),
      label: t('home.glance.population'),
      source: t('home.glance.populationSource'),
      tone: 'royal',
    },
    {
      key: 'barangays',
      to: '/barangays',
      icon: MapPin,
      value: String(OBANDO_BARANGAYS.length),
      label: t('home.glance.barangays'),
      source: t('home.glance.barangaysSource'),
      tone: 'sun',
    },
    {
      key: 'revenue',
      to: '/transparency?tab=audits',
      icon: PesoIcon,
      value: formatPhp(latest?.revenue),
      label: t('home.glance.revenue', { year: latest?.fy ?? '' }),
      source: t('home.glance.revenueSource'),
      tone: 'royal',
    },
    {
      key: 'dpwh',
      to: '/transparency',
      icon: HardHat,
      value: dpwh.data.projects.length.toLocaleString(locale),
      label: t('home.stats.dpwh'),
      source: t('home.stats.dpwhSource'),
      tone: 'royal',
    },
  ];

  const entries = [
    { entry: psa, key: LIVE_KEYS.psa },
    { entry: audit, key: LIVE_KEYS.audit },
    { entry: dpwh, key: LIVE_KEYS.dpwh },
  ];
  const worst =
    entries.find(item => item.entry.status !== 'live')?.entry ?? psa;
  const failed = entries.some(item => item.entry.failed);

  return (
    <section
      aria-labelledby="glance-heading"
      className="bg-canvas pt-6 sm:pt-8"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 id="glance-heading" className="sr-only">
          {t('home.stats.heading')}
        </h2>
        <ul className="card grid grid-cols-2 overflow-hidden lg:grid-cols-4">
          {stats.map(({ key, to, icon: Icon, value, label, source, tone }) => (
            <li
              key={key}
              className="relative flex border-line max-lg:[&:nth-child(-n+2)]:border-b max-lg:[&:nth-child(odd)]:border-r lg:[&:not(:last-child)]:border-r"
            >
              <Link
                to={to}
                className="group flex w-full items-center gap-3 p-4 hover:bg-royal-soft/60 sm:gap-4 sm:p-5 lg:px-6"
              >
                <span
                  className={cn(
                    'hidden h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 sm:inline-flex',
                    tone === 'sun'
                      ? 'border-sun text-sun-ink'
                      : 'border-royal-tint text-royal'
                  )}
                  aria-hidden
                >
                  <Icon className="h-6 w-6 text-[1.35rem]" />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="order-2 text-sm font-medium leading-snug text-ink">
                    {label}
                  </span>
                  <span
                    className={cn(
                      'order-1 font-display text-[1.6rem] font-extrabold leading-tight tabular-nums sm:text-[2rem]',
                      tone === 'sun' ? 'text-sun-ink' : 'text-royal'
                    )}
                  >
                    {value}
                  </span>
                  <span className="order-3 mt-0.5 truncate text-xs text-muted">
                    {source}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <DataNotice
            status={worst.status}
            refreshing={entries.some(item => item.entry.refreshing)}
            updatedAt={worst.updatedAt}
            failed={failed}
            onRetry={() =>
              entries.forEach(item => {
                if (item.entry.failed) retryLive(item.key);
              })
            }
          />
          <Link
            to="/statistics"
            className="inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-link hover:underline"
          >
            {t('home.stats.more')}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
