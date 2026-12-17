import censusJson from '../data/fallbacks/census.json';
import { fetchJson } from './useLiveResource';

export interface AgeSex {
  name?: string;
  total: number;
  male: number;
  female: number;
  age0to14: number;
  age15to64: number;
  age65plus: number;
  medianAge: number;
}

export interface CensusFile {
  snapshotAt: string;
  source: string;
  sourceUrl: string;
  year: number;
  municity: { psgc: string; name: string };
  totals: AgeSex;
  barangays: Record<string, AgeSex>;
}

const CENSUS_URL =
  'https://placecheck.bettergov.ph/data/pop2020/0301414000.json';

export const PLACECHECK_OBANDO =
  'https://placecheck.bettergov.ph/places/0300000000/0301400000/0301414000/';

export const censusFallback = censusJson as CensusFile;

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object') return null;
  return value as Record<string, unknown>;
}

function num(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function parseGroup(value: unknown, name?: string): AgeSex | null {
  const row = asRecord(value);
  const total = num(row?.total);
  const male = num(row?.male);
  const female = num(row?.female);
  const age0to14 = num(row?.age0to14);
  const age15to64 = num(row?.age15to64);
  const age65plus = num(row?.age65plus);
  const medianAge = num(row?.medianAge);
  if (
    total == null ||
    male == null ||
    female == null ||
    age0to14 == null ||
    age15to64 == null ||
    age65plus == null ||
    medianAge == null
  ) {
    return null;
  }
  return {
    name: name ?? (typeof row?.name === 'string' ? row.name : undefined),
    total,
    male,
    female,
    age0to14,
    age15to64,
    age65plus,
    medianAge,
  };
}

export function parseCensus(payload: unknown): CensusFile {
  const root = asRecord(payload);
  const totals = parseGroup(root?.totals);
  const barangayRows = asRecord(root?.barangays);
  const municity = asRecord(root?.municity);
  if (!root || !totals || !barangayRows) {
    throw new Error('Census file was incomplete');
  }
  const barangays: Record<string, AgeSex> = {};
  for (const [code, row] of Object.entries(barangayRows)) {
    const record = asRecord(row);
    const parsed = parseGroup(
      row,
      typeof record?.name === 'string' ? record.name : code
    );
    if (parsed) barangays[code] = parsed;
  }
  if (Object.keys(barangays).length < 11) {
    throw new Error('Census file was missing barangays');
  }
  return {
    snapshotAt:
      typeof root.snapshotAt === 'string'
        ? root.snapshotAt
        : new Date().toISOString(),
    source:
      typeof root.source === 'string'
        ? root.source
        : 'PSA 2020 Census of Population and Housing',
    sourceUrl:
      typeof root.sourceUrl === 'string'
        ? root.sourceUrl
        : 'https://data.humdata.org/dataset/popn-single-year-age-sex-and-barangay-census-2020',
    year: num(root.year) ?? 2020,
    municity: {
      psgc: typeof municity?.psgc === 'string' ? municity.psgc : '0301414000',
      name: typeof municity?.name === 'string' ? municity.name : 'Obando',
    },
    totals,
    barangays,
  };
}

export function loadCensus(signal: AbortSignal): Promise<CensusFile> {
  return fetchJson(CENSUS_URL, signal).then(payload => {
    const parsed = parseCensus(payload);
    return { ...parsed, snapshotAt: new Date().toISOString() };
  });
}

export function normalizeBarangayName(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\(.*?\)/g, '')
    .replace(/[^a-z]/g, '');
}

export function censusForBarangay(
  census: CensusFile,
  name: string
): { code: string; row: AgeSex } | null {
  const key = normalizeBarangayName(name);
  for (const [code, row] of Object.entries(census.barangays)) {
    if (row.name && normalizeBarangayName(row.name) === key) {
      return { code, row };
    }
  }
  return null;
}

export function placeCheckUrl(language: string): string {
  if (language.startsWith('fil')) {
    return 'https://placecheck.bettergov.ph/fil/places/0300000000/0301400000/0301414000/';
  }
  return PLACECHECK_OBANDO;
}
