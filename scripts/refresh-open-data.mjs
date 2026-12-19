#!/usr/bin/env node
/**
 * Refreshes the saved copies in src/data/fallbacks/ that the site shows
 * when a live BetterGov API does not respond. Uses the same parsers as the
 * browser, so the saved shape always matches.
 *
 *   npm run refresh:data
 */
import { writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  loadAudit,
  loadBudget,
  loadDpwh,
} from '../src/lib/sources/transparency.ts';
import { loadPsaStatistics } from '../src/lib/sources/statistics.ts';
import { loadProcurement } from '../src/lib/sources/procurement.ts';
import { loadHotlines } from '../src/lib/sources/hotlines.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'src/data/fallbacks');

// Some BetterGov hosts reject requests without a browser-like user agent.
const nativeFetch = globalThis.fetch;
globalThis.fetch = (url, init = {}) =>
  nativeFetch(url, {
    ...init,
    headers: {
      'User-Agent': 'Mozilla/5.0 (BetterObando open-data refresh)',
      ...init.headers,
    },
  });

const jobs = [
  ['audit.json', loadAudit],
  ['budget.json', loadBudget],
  ['dpwh.json', loadDpwh],
  ['psa-2024.json', loadPsaStatistics],
  ['procurement.json', loadProcurement],
  ['hotlines.json', loadHotlines],
];

const only = process.argv.slice(2);
let failures = 0;
for (const [file, load] of jobs) {
  if (only.length && !only.includes(file)) continue;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 60000);
  try {
    const data = await load(controller.signal);
    await writeFile(join(out, file), `${JSON.stringify(data, null, 2)}\n`);
    console.log(`✓ ${file}`);
  } catch (error) {
    failures += 1;
    console.error(`✗ ${file}: ${error.message}`);
  } finally {
    clearTimeout(timer);
  }
}
process.exit(failures ? 1 : 0);
