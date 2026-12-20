import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { ArrowDownRight, ArrowUpRight, Thermometer, Waves } from 'lucide-react';
import HotlinesMenu from './HotlinesMenu';
import { LIVE_KEYS } from '../../lib/liveKeys';
import { useLiveResource } from '../../lib/useLiveResource';
import {
  currentTide,
  loadWeather,
  weatherFallback,
  weatherLabelKey,
} from '../../lib/weatherApi';
import { cn } from '../../lib/utils';

function LiveReadout() {
  const { t } = useTranslation('common');
  const weather = useLiveResource({
    cacheKey: LIVE_KEYS.weather,
    fallback: weatherFallback,
    fallbackUpdatedAt: weatherFallback.updatedAt,
    load: loadWeather,
  });
  const tide = currentTide(weather.data.tide);
  const temperature = weather.data.temperature;
  const hasData = tide != null || temperature != null;
  const TrendIcon = tide?.rising ? ArrowUpRight : ArrowDownRight;

  return (
    <Link
      to="/community-tools?tool=tide"
      title={t('strip.source')}
      aria-label={`${t('strip.label')}. ${t('strip.source')}`}
      className="flex min-h-9 min-w-0 items-center gap-2 rounded-md text-[0.8125rem] font-medium text-white/95 hover:text-white hover:underline"
    >
      <Waves className="h-4 w-4 shrink-0 text-sun" aria-hidden />
      {!hasData ? (
        <span className="truncate">
          {weather.refreshing ? t('strip.checking') : t('strip.fallback')}
        </span>
      ) : (
        <span className="flex min-w-0 items-center gap-2 whitespace-nowrap">
          {tide && (
            <span className="inline-flex items-center gap-1">
              <span className="hidden sm:inline">
                {t('strip.tide', { level: tide.level.toFixed(1) })}
              </span>
              <span className="sm:hidden">
                {t('strip.tideShort', { level: tide.level.toFixed(1) })}
              </span>
              <TrendIcon className="h-3.5 w-3.5 opacity-90" aria-hidden />
              <span className="sr-only">
                {tide.rising ? t('strip.rising') : t('strip.falling')}
              </span>
              <span className="hidden md:inline" aria-hidden>
                {tide.rising ? t('strip.rising') : t('strip.falling')}
              </span>
            </span>
          )}
          {tide && temperature != null && (
            <span className="text-white/60" aria-hidden>
              ·
            </span>
          )}
          {temperature != null && (
            <span className="inline-flex items-center gap-1">
              <Thermometer
                className="hidden h-3.5 w-3.5 opacity-90 sm:block"
                aria-hidden
              />
              {t('strip.weather', { temp: Math.round(temperature) })}
              <span className="hidden lg:inline">
                {' · '}
                {t(`marine.codes.${weatherLabelKey(weather.data.code)}`)}
              </span>
            </span>
          )}
        </span>
      )}
    </Link>
  );
}

export function LanguageToggle({ className }: { className?: string }) {
  const { t, i18n } = useTranslation('common');
  const isFilipino = !!i18n.language?.startsWith('fil');
  const option = (language: 'en' | 'fil', label: string, name: string) => {
    const active = language === 'fil' ? isFilipino : !isFilipino;
    return (
      <button
        type="button"
        onClick={() => i18n.changeLanguage(language)}
        aria-pressed={active}
        title={name}
        lang={language}
        className={cn(
          'inline-flex min-h-9 min-w-9 items-center justify-center rounded-md px-1.5 text-[0.8125rem] font-bold tracking-wide',
          active
            ? 'text-white underline decoration-sun decoration-2 underline-offset-[6px]'
            : 'text-white/75 hover:text-white'
        )}
      >
        {label}
      </button>
    );
  };
  return (
    <div
      role="group"
      aria-label={t('strip.language')}
      className={cn('flex items-center', className)}
    >
      {option('en', 'EN', 'Switch to English')}
      <span className="text-white/40" aria-hidden>
        |
      </span>
      {option('fil', 'FIL', 'Lumipat sa Filipino')}
    </div>
  );
}

export default function TopUtilityStrip() {
  return (
    <div className="on-royal bg-royal text-white">
      <div className="mx-auto flex h-10 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <LiveReadout />
        <div className="flex shrink-0 items-center gap-3">
          <LanguageToggle />
          <HotlinesMenu className="hidden md:block" />
        </div>
      </div>
    </div>
  );
}
