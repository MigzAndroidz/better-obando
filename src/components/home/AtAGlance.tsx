import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { ArrowRight, Coins, MapPinned, Ruler, Users } from 'lucide-react';
import Section from '../ui/Section';
import SectionHeading from '../ui/SectionHeading';
import DataNotice from '../data/DataNotice';
import { useLiveResource, retryLive } from '../../lib/useLiveResource';
import { LIVE_KEYS } from '../../lib/liveKeys';
import { loadPsaStatistics, psaFallback } from '../../lib/statisticsApi';
import {
  auditFallback,
  latestFinancials,
  loadAudit,
} from '../../lib/transparencyApi';
import { formatPhp } from '../../lib/formatPhp';
import { OBANDO_BARANGAYS } from '../../data/barangays';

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
  const density = psa.data.density.municipality;
  const latest = latestFinancials(audit.data);
  const fmt = (value: number | null | undefined, digits = 0) =>
    value == null
      ? '—'
      : value.toLocaleString(locale, {
          minimumFractionDigits: digits,
          maximumFractionDigits: digits,
        });

  const stats = [
    {
      icon: Users,
      value: fmt(psa.data.municipality.total),
      label: t('home.glance.population'),
      note: t('home.glance.populationNote', {
        value: fmt(density.population2020),
      }),
      source: t('home.glance.populationSource'),
    },
    {
      icon: MapPinned,
      value: String(OBANDO_BARANGAYS.length),
      label: t('home.glance.barangays'),
      note: t('home.glance.barangaysNote'),
      source: t('home.glance.barangaysSource'),
    },
    {
      icon: Ruler,
      value: `${fmt(density.landAreaKm2, 2)} km²`,
      label: t('home.glance.area'),
      note: t('home.glance.areaNote'),
      source: t('home.glance.areaSource'),
    },
    {
      icon: Coins,
      value: formatPhp(latest?.revenue),
      label: t('home.glance.revenue', { year: latest?.fy ?? '' }),
      note: t('home.glance.revenueNote', {
        klass: audit.data.incomeClass ?? '—',
      }),
      source: t('home.glance.revenueSource'),
    },
  ];

  const failed = psa.failed || audit.failed;
  const worst = psa.status !== 'live' ? psa : audit;

  return (
    <Section tone="foam" labelledBy="glance-heading">
      <SectionHeading
        id="glance-heading"
        kicker={t('home.glance.kicker')}
        title={t('home.glance.title')}
        subtitle={t('home.glance.subtitle')}
        action={
          <Link to="/statistics" className="btn btn-foam">
            {t('home.glance.cta')}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        }
      />
      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ icon: Icon, value, label, note, source }) => (
          <div key={label} className="card card-lift flex flex-col p-5">
            <span className="icon-tile mb-4" aria-hidden>
              <Icon className="h-5 w-5" />
            </span>
            <dt className="order-3 mt-2 font-semibold text-ink">{label}</dt>
            <dd className="order-2 font-display text-[2rem] font-semibold leading-none tabular-nums text-ink">
              {value}
            </dd>
            <dd className="order-4 mt-1 text-sm leading-snug text-muted">
              {note}
            </dd>
            <dd className="order-5 mt-auto pt-4 text-xs font-semibold uppercase tracking-wider text-link">
              {source}
            </dd>
          </div>
        ))}
      </dl>
      <DataNotice
        className="mt-5"
        status={worst.status}
        refreshing={psa.refreshing || audit.refreshing}
        updatedAt={worst.updatedAt}
        failed={failed}
        onRetry={() => {
          if (psa.failed) retryLive(LIVE_KEYS.psa);
          if (audit.failed) retryLive(LIVE_KEYS.audit);
        }}
      />
    </Section>
  );
}
