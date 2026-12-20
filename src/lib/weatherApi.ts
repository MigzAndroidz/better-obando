import { fetchJson } from './useLiveResource';

export const OBANDO_WEATHER = { latitude: 14.708, longitude: 120.937 };
export const OBANDO_MARINE = { latitude: 14.73, longitude: 120.88 };

export interface DailyForecast {
  date: string;
  code: number;
  high: number;
  low: number;
  rain: number;
  rainChance: number;
}

export interface TidePoint {
  time: string;
  level: number;
}

export interface WeatherBundle {
  updatedAt: string;
  temperature: number | null;
  humidity: number | null;
  wind: number | null;
  code: number | null;
  observedAt: string | null;
  daily: DailyForecast[];
  tide: TidePoint[];
}

const FORECAST_URL =
  'https://api.open-meteo.com/v1/forecast?latitude=14.708&longitude=120.937' +
  '&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,precipitation' +
  '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max' +
  '&timezone=Asia%2FManila&forecast_days=4';

const MARINE_URL =
  'https://marine-api.open-meteo.com/v1/marine?latitude=14.73&longitude=120.88' +
  '&hourly=sea_level_height_msl&timezone=Asia%2FManila&forecast_days=3';

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object') return null;
  return value as Record<string, unknown>;
}

function num(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/**
 * Open-Meteo returns Asia/Manila wall-clock times without an offset, which
 * browsers outside the Philippines would read as their own local time.
 */
function manilaIso(time: string): string {
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(time)
    ? `${time}:00+08:00`
    : time;
}

function emptyBundle(): WeatherBundle {
  return {
    updatedAt: new Date().toISOString(),
    temperature: null,
    humidity: null,
    wind: null,
    code: null,
    observedAt: null,
    daily: [],
    tide: [],
  };
}

export const weatherFallback: WeatherBundle = emptyBundle();

export function parseWeather(
  forecast: unknown,
  marine: unknown
): WeatherBundle {
  const current = asRecord(asRecord(forecast)?.current);
  const daily = asRecord(asRecord(forecast)?.daily);
  const dates = daily?.time;
  const codes = daily?.weather_code;
  const highs = daily?.temperature_2m_max;
  const lows = daily?.temperature_2m_min;
  const rain = daily?.precipitation_sum;
  const chance = daily?.precipitation_probability_max;
  const days: DailyForecast[] = [];
  if (
    Array.isArray(dates) &&
    Array.isArray(codes) &&
    Array.isArray(highs) &&
    Array.isArray(lows) &&
    Array.isArray(rain) &&
    Array.isArray(chance)
  ) {
    dates.forEach((date, index) => {
      if (typeof date !== 'string') return;
      const high = num(highs[index]);
      const low = num(lows[index]);
      const code = num(codes[index]);
      const rainMm = num(rain[index]);
      const rainChance = num(chance[index]);
      if (high == null || low == null || code == null || rainMm == null) return;
      days.push({
        date,
        code,
        high,
        low,
        rain: rainMm,
        rainChance: rainChance ?? 0,
      });
    });
  }

  const hourly = asRecord(asRecord(marine)?.hourly);
  const times = hourly?.time;
  const levels = hourly?.sea_level_height_msl;
  const tide: TidePoint[] = [];
  if (Array.isArray(times) && Array.isArray(levels)) {
    const now = Date.now() - 60 * 60 * 1000;
    times.forEach((raw, index) => {
      if (typeof raw !== 'string') return;
      const level = num(levels[index]);
      if (level == null) return;
      const time = manilaIso(raw);
      const stamp = new Date(time).getTime();
      if (!Number.isNaN(stamp) && stamp >= now) {
        tide.push({ time, level });
      }
    });
  }

  if (!current && days.length === 0 && tide.length === 0) {
    throw new Error('Weather response was empty');
  }

  return {
    updatedAt: new Date().toISOString(),
    temperature: num(current?.temperature_2m),
    humidity: num(current?.relative_humidity_2m),
    wind: num(current?.wind_speed_10m),
    code: num(current?.weather_code),
    observedAt:
      typeof current?.time === 'string' ? manilaIso(current.time) : null,
    daily: days,
    tide: tide.slice(0, 48),
  };
}

export async function loadWeather(signal: AbortSignal): Promise<WeatherBundle> {
  const [forecast, marine] = await Promise.all([
    fetchJson(FORECAST_URL, signal),
    fetchJson(MARINE_URL, signal),
  ]);
  return parseWeather(forecast, marine);
}

export function weatherLabelKey(code: number | null): string {
  if (code == null) return 'unknown';
  if (code === 0) return 'clear';
  if (code === 1 || code === 2) return 'partly';
  if (code === 3) return 'cloudy';
  if (code === 45 || code === 48) return 'fog';
  if (code >= 51 && code <= 57) return 'drizzle';
  if (code >= 61 && code <= 67) return 'rain';
  if (code >= 71 && code <= 77) return 'rain';
  if (code >= 80 && code <= 82) return 'showers';
  if (code >= 95) return 'storm';
  return 'cloudy';
}

/** Modelled sea level for the current hour and whether it is rising. */
export function currentTide(
  points: TidePoint[],
  now = Date.now()
): { level: number; rising: boolean } | null {
  if (points.length < 2) return null;
  let index = points.findIndex(point => new Date(point.time).getTime() > now);
  if (index === -1) return null;
  if (index === 0) index = 1;
  const before = points[index - 1];
  const after = points[index];
  const start = new Date(before.time).getTime();
  const end = new Date(after.time).getTime();
  const share =
    end > start ? Math.min(1, Math.max(0, (now - start) / (end - start))) : 0;
  return {
    level: before.level + (after.level - before.level) * share,
    rising: after.level >= before.level,
  };
}

export function nextTideExtremes(points: TidePoint[]): {
  high: TidePoint | null;
  low: TidePoint | null;
} {
  let high: TidePoint | null = null;
  let low: TidePoint | null = null;
  for (let index = 1; index < points.length - 1; index += 1) {
    const prev = points[index - 1].level;
    const current = points[index].level;
    const next = points[index + 1].level;
    if (current >= prev && current >= next) {
      if (!high || current > high.level) high = points[index];
    }
    if (current <= prev && current <= next) {
      if (!low || current < low.level) low = points[index];
    }
  }
  return { high, low };
}
