import { lazy, Suspense, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { OBANDO_BARANGAYS } from '../../data/barangays';
import { placeCheckUrl } from '../../lib/censusApi';
import type { MapMarker } from '../maps/CivicMap';

const CivicMap = lazy(() => import('../maps/CivicMap'));

export default function EvacuationMap() {
  const { t, i18n } = useTranslation('common');
  const [params] = useSearchParams();
  const requested = params.get('barangay');
  const [selectedId, setSelectedId] = useState<string | null>(
    OBANDO_BARANGAYS.find(barangay => barangay.slug === requested)?.slug ??
      OBANDO_BARANGAYS[0]?.slug ??
      null
  );
  const markers = useMemo<MapMarker[]>(
    () =>
      OBANDO_BARANGAYS.map(barangay => ({
        id: barangay.slug,
        latitude: barangay.latitude,
        longitude: barangay.longitude,
        title: t('hazard.pin', { name: barangay.name }),
        detail: barangay.evacuationCenter,
      })),
    [t]
  );
  const selected =
    OBANDO_BARANGAYS.find(barangay => barangay.slug === selectedId) ??
    OBANDO_BARANGAYS[0];

  return (
    <div className="space-y-4">
      <p className="max-w-3xl text-sm leading-relaxed text-muted">
        {t('hazard.intro')}
      </p>
      <Suspense
        fallback={
          <div className="flex h-80 items-center justify-center rounded-2xl border border-line bg-surface text-sm text-muted">
            {t('hazard.loading')}
          </div>
        }
      >
        <CivicMap
          markers={markers}
          selectedId={selectedId}
          onSelect={setSelectedId}
          label={t('hazard.mapLabel')}
        />
      </Suspense>
      <div className="grid gap-4 lg:grid-cols-[1fr_18rem]">
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
          {OBANDO_BARANGAYS.map(barangay => {
            const selectedRow = barangay.slug === selected?.slug;
            return (
              <li key={barangay.slug}>
                <button
                  type="button"
                  onClick={() => setSelectedId(barangay.slug)}
                  className={`flex w-full items-start justify-between gap-3 px-4 py-3 text-left ${
                    selectedRow ? 'bg-subtle' : 'hover:bg-subtle/70'
                  }`}
                  aria-current={selectedRow ? 'true' : undefined}
                >
                  <span>
                    <span className="block text-sm font-semibold text-ink">
                      {barangay.name}
                    </span>
                    <span className="mt-0.5 block text-sm text-muted">
                      {barangay.evacuationCenter}
                    </span>
                  </span>
                  <span className="shrink-0 text-xs text-muted">
                    {barangay.locationKind === 'hall'
                      ? t('hazard.hall')
                      : t('hazard.area')}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        {selected && (
          <aside className="rounded-2xl border border-line bg-surface p-4">
            <h3 className="font-display text-xl font-bold text-ink">
              {selected.name}
            </h3>
            <p className="mt-2 text-sm text-muted">
              {t('hazard.center')}{' '}
              <span className="font-semibold text-ink">
                {selected.evacuationCenter}
              </span>
            </p>
            <p className="mt-2 text-xs text-muted">
              {selected.latitude.toFixed(5)}, {selected.longitude.toFixed(5)} ·{' '}
              {selected.locationKind === 'hall'
                ? t('hazard.hallNote')
                : t('hazard.areaNote')}
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <Link
                to={`/barangays/${selected.slug}`}
                className="btn btn-solid text-sm"
              >
                {t('hazard.barangay')}
              </Link>
              <a
                href={placeCheckUrl(i18n.language)}
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline text-sm"
              >
                {t('hazard.placeCheck')}
                <span className="sr-only"> {t('a11y.newTab')}</span>
              </a>
            </div>
          </aside>
        )}
      </div>
      <p className="text-sm text-muted">
        {t('hazard.sources')}{' '}
        <a
          href="https://www.openstreetmap.org/copyright"
          className="font-semibold text-link underline-offset-2 hover:underline"
          target="_blank"
          rel="noreferrer"
        >
          OpenStreetMap
          <span className="sr-only"> {t('a11y.newTab')}</span>
        </a>
        {' · '}
        <a
          href="https://openfreemap.org/"
          className="font-semibold text-link underline-offset-2 hover:underline"
          target="_blank"
          rel="noreferrer"
        >
          OpenFreeMap
          <span className="sr-only"> {t('a11y.newTab')}</span>
        </a>
        .
      </p>
    </div>
  );
}
