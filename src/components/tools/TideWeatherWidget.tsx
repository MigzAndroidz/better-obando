import { useTranslation } from 'react-i18next';
import DataNotice from '../data/DataNotice';
import { formatWhen } from '../../lib/formatPhp';
import { retryLive, useLiveResource } from '../../lib/useLiveResource';
import { LIVE_KEYS } from '../../lib/liveKeys';
import {
  loadWeather,
  nextTideExtremes,
  OBANDO_MARINE,
  weatherFallback,
  weatherLabelKey,
  type TidePoint,
} from '../../lib/weatherApi';

function TideChart({ points, label }: { points: TidePoint[]; label: string }) {
  if (points.length < 2) return null;
  const width = 640;
  const height = 160;
  const min = Math.min(...points.map(point => point.level));
  const max = Math.max(...points.map(point => point.level));
  const span = Math.max(0.2, max - min);
  const step = width / (points.length - 1);
  const coords = points
    .map((point, index) => {
      const x = index * step;
      const y = 16 + ((max - point.level) / span) * (height - 36);
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={label}
      className="mt-3 w-full"
    >
      <polyline
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        points={coords}
        className="text-royal"
      />
    </svg>
  );
}

export default function TideWeatherWidget() {
  const { t, i18n } = useTranslation('common');
  const weather = useLiveResource({
    cacheKey: LIVE_KEYS.weather,
    fallback: weatherFallback,
    fallbackUpdatedAt: weatherFallback.updatedAt,
    load: loadWeather,
  });
  const bundle = weather.data;
  const extremes = nextTideExtremes(bundle.tide);
  const hasWeather = bundle.temperature != null || bundle.daily.length > 0;
  const empty = !weather.refreshing && !hasWeather && bundle.tide.length === 0;

  return (
    <section
      aria-labelledby="modelled-tide"
      className="rounded-3xl border border-line bg-surface p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="modelled-tide"
            className="font-display text-2xl font-bold text-ink"
          >
            {t('marine.title')}
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">
            {t('marine.disclaimer')}
          </p>
        </div>
        <DataNotice
          status={weather.status}
          refreshing={weather.refreshing}
          updatedAt={weather.updatedAt}
          failed={weather.failed || empty}
          onRetry={() => retryLive(LIVE_KEYS.weather)}
        />
      </div>

      {empty ? (
        <p className="mt-6 rounded-2xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
          {t('marine.empty')}
        </p>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[16rem_1fr]">
          <div className="rounded-2xl bg-subtle p-4">
            <p className="text-sm text-muted">{t('marine.now')}</p>
            <p className="font-display text-4xl font-bold text-ink">
              {bundle.temperature == null
                ? '—'
                : `${Math.round(bundle.temperature)}°`}
            </p>
            <p className="mt-1 text-sm font-semibold text-ink">
              {t(`marine.codes.${weatherLabelKey(bundle.code)}`)}
            </p>
            <dl className="mt-3 space-y-1 text-sm text-muted">
              <div className="flex justify-between gap-3">
                <dt>{t('marine.humidity')}</dt>
                <dd className="font-semibold text-ink">
                  {bundle.humidity == null ? '—' : `${bundle.humidity}%`}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt>{t('marine.wind')}</dt>
                <dd className="font-semibold text-ink">
                  {bundle.wind == null
                    ? '—'
                    : t('marine.windValue', { speed: Math.round(bundle.wind) })}
                </dd>
              </div>
            </dl>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-ink">
              {t('marine.forecast')}
            </h3>
            <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {bundle.daily.map(day => (
                <li
                  key={day.date}
                  className="rounded-2xl border border-line px-3 py-2"
                >
                  <p className="text-xs font-semibold text-muted">
                    {new Intl.DateTimeFormat(
                      i18n.language.startsWith('fil') ? 'fil-PH' : 'en-PH',
                      {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                        timeZone: 'Asia/Manila',
                      }
                    ).format(new Date(`${day.date}T00:00:00+08:00`))}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-ink">
                    {Math.round(day.low)}° – {Math.round(day.high)}°
                  </p>
                  <p className="text-xs text-muted">
                    {t(`marine.codes.${weatherLabelKey(day.code)}`)}
                  </p>
                  <p className="text-xs text-muted">
                    {t('marine.rain', {
                      mm: day.rain.toFixed(1),
                      chance: day.rainChance,
                    })}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div className="mt-6 border-t border-line pt-5">
        <h3 className="text-sm font-semibold text-ink">{t('marine.tide')}</h3>
        <p className="mt-1 text-sm text-muted">
          {t('marine.tidePoint', {
            lat: OBANDO_MARINE.latitude,
            lon: OBANDO_MARINE.longitude,
          })}
        </p>
        {bundle.tide.length > 1 ? (
          <>
            <TideChart points={bundle.tide} label={t('marine.tideChart')} />
            <dl className="mt-2 grid gap-2 text-sm sm:grid-cols-2">
              <div className="rounded-2xl bg-subtle px-3 py-2">
                <dt className="text-muted">{t('marine.high')}</dt>
                <dd className="font-semibold text-ink">
                  {extremes.high
                    ? t('marine.levelAt', {
                        level: extremes.high.level.toFixed(2),
                        time: formatWhen(extremes.high.time, i18n.language),
                      })
                    : '—'}
                </dd>
              </div>
              <div className="rounded-2xl bg-subtle px-3 py-2">
                <dt className="text-muted">{t('marine.low')}</dt>
                <dd className="font-semibold text-ink">
                  {extremes.low
                    ? t('marine.levelAt', {
                        level: extremes.low.level.toFixed(2),
                        time: formatWhen(extremes.low.time, i18n.language),
                      })
                    : '—'}
                </dd>
              </div>
            </dl>
          </>
        ) : (
          !weather.refreshing && (
            <p className="mt-3 text-sm text-muted">{t('marine.noTide')}</p>
          )
        )}
      </div>

      <p className="mt-5 text-sm text-muted">
        {t('marine.attribution')}{' '}
        <a
          href="https://open-meteo.com/"
          className="font-semibold text-link underline-offset-2 hover:underline"
          target="_blank"
          rel="noreferrer"
        >
          Open-Meteo
          <span className="sr-only"> {t('a11y.newTab')}</span>
        </a>
        . {t('marine.official')}{' '}
        <a
          href="https://www.pagasa.dost.gov.ph/"
          className="font-semibold text-link underline-offset-2 hover:underline"
          target="_blank"
          rel="noreferrer"
        >
          PAGASA
          <span className="sr-only"> {t('a11y.newTab')}</span>
        </a>
        {' · '}
        <a
          href="https://www.namria.gov.ph/"
          className="font-semibold text-link underline-offset-2 hover:underline"
          target="_blank"
          rel="noreferrer"
        >
          NAMRIA
          <span className="sr-only"> {t('a11y.newTab')}</span>
        </a>
        .
      </p>
    </section>
  );
}
