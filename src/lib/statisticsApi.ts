import psaJson from '../data/fallbacks/psa-2024.json';
import type { PsaStatistics } from './sources/statistics.ts';

export * from './sources/statistics.ts';

export const psaFallback = psaJson as PsaStatistics;
