import { ExternalLink, Phone } from 'lucide-react';
import DataNotice from '../data/DataNotice';
import { retryLive, useLiveResource } from '../../lib/useLiveResource';
import {
  BETTERGOV_HOTLINES_SITE,
  type DirectoryHotline,
  formatPhoneNumber,
  hotlinesFallback,
  loadHotlines,
  telHref,
} from '../../lib/hotlinesApi';
import { LIVE_KEYS } from '../../lib/liveKeys';
import { useBilingual } from '../../lib/bilingual';

const GROUP_TITLES = {
  obando: { en: 'Obando', fil: 'Obando' },
  province: { en: 'Bulacan province', fil: 'Lalawigan ng Bulacan' },
  neighbor: {
    en: 'Valenzuela City (next door)',
    fil: 'Lungsod ng Valenzuela (karatig)',
  },
} as const;

export default function BetterGovHotlines() {
  const { pick } = useBilingual();
  const entry = useLiveResource({
    cacheKey: LIVE_KEYS.hotlines,
    fallback: hotlinesFallback,
    fallbackUpdatedAt: hotlinesFallback.snapshotAt,
    load: loadHotlines,
  });
  const hotlines = entry.data.hotlines;
  const groups = (['obando', 'province', 'neighbor'] as const)
    .map(group => ({
      group,
      items: hotlines.filter(item => item.group === group),
    }))
    .filter(({ items }) => items.length > 0);
  const hasObando = hotlines.some(item => item.group === 'obando');

  return (
    <section
      className="card p-5 sm:p-6"
      aria-labelledby="bettergov-hotlines-title"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="kicker">
            {pick({
              en: 'BetterGov directory',
              fil: 'Direktoryo ng BetterGov',
            })}
          </p>
          <h3
            id="bettergov-hotlines-title"
            className="mt-1 font-display text-lg font-bold text-ink"
          >
            {pick({
              en: 'Nearby hotlines on hotlines.bettergov.ph',
              fil: 'Mga kalapit na hotline sa hotlines.bettergov.ph',
            })}
          </h3>
        </div>
        <a
          href={BETTERGOV_HOTLINES_SITE}
          target="_blank"
          rel="noreferrer"
          className="btn btn-outline shrink-0"
        >
          {pick({ en: 'Open directory', fil: 'Buksan ang direktoryo' })}
          <ExternalLink className="h-4 w-4" aria-hidden />
        </a>
      </div>

      <DataNotice
        status={entry.status}
        refreshing={entry.refreshing}
        updatedAt={entry.updatedAt}
        failed={entry.failed}
        onRetry={() => retryLive(LIVE_KEYS.hotlines)}
        className="mt-4"
      />

      {!hasObando && (
        <p className="mt-4 rounded-xl border border-sun/50 bg-sun/10 p-3 text-sm leading-relaxed text-ink">
          {pick({
            en: `The national directory lists ${entry.data.totalListed.toLocaleString('en-PH')} hotlines but none for Obando yet. Use the municipal numbers above first; the provincial rescue line and Valenzuela offices below are the closest listed.`,
            fil: `May ${entry.data.totalListed.toLocaleString('en-PH')} hotline sa pambansang direktoryo pero wala pang para sa Obando. Unahin ang mga numero ng munisipyo sa itaas; ang rescue ng lalawigan at mga tanggapan ng Valenzuela sa ibaba ang pinakamalapit na nakalista.`,
          })}
        </p>
      )}

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        {groups.map(({ group, items }) => (
          <div key={group}>
            <h4 className="text-sm font-semibold text-ink">
              {pick(GROUP_TITLES[group])}
            </h4>
            <ul className="mt-2 space-y-2">
              {items.map(item => (
                <HotlineRow key={`${item.name}-${item.number}`} item={item} />
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

function HotlineRow({ item }: { item: DirectoryHotline }) {
  return (
    <li className="flex items-center justify-between gap-3 rounded-xl border border-line bg-subtle/60 px-3 py-2.5">
      <span className="min-w-0 text-sm text-ink">{item.name}</span>
      <span className="flex shrink-0 flex-col items-end gap-0.5">
        <a
          href={telHref(item.number)}
          className="inline-flex min-h-9 items-center gap-1.5 font-mono text-sm font-semibold text-link hover:underline"
        >
          <Phone className="h-3.5 w-3.5" aria-hidden />
          {formatPhoneNumber(item.number)}
        </a>
        {item.alternates.slice(0, 2).map(number => (
          <a
            key={number}
            href={telHref(number)}
            className="font-mono text-xs text-muted hover:text-link"
          >
            {formatPhoneNumber(number)}
          </a>
        ))}
      </span>
    </li>
  );
}
