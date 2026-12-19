import hotlinesJson from '../data/fallbacks/hotlines.json';
import type { HotlinesFile } from './sources/hotlines.ts';

export * from './sources/hotlines.ts';

export const hotlinesFallback = hotlinesJson as HotlinesFile;
