import { asRecord, num, requestJson, str } from './shared.ts';

export const PSA_API = 'https://statistics.bettergov.ph/api/v1';
export const OBANDO_PSGC = '0301414000';
export const BULACAN_PSGC = '0301400000';
export const OBANDO_BARANGAY_PSGC = Array.from(
  { length: 11 },
  (_, index) => `03014140${String(index + 1).padStart(2, '0')}`
);

interface DatasetRef {
  id: string;
  release: string;
}

export const PSA_DATASETS = {
  popcen: {
    id: 'bff31e8903b87f8119c1',
    release: '2026-08-12T09-17-53-a49f99b90cb1',
  },
  density: {
    id: '05c931eaecec498f9756',
    release: '2026-08-12T09-17-54-9f184c8f2d6c',
  },
  urban: {
    id: '4879ea33985e005d7fa3',
    release: '2026-08-12T09-17-54-864dc290ff00',
  },
} satisfies Record<string, DatasetRef>;

export interface PsaTableRef {
  id: string;
  title: string;
  release: string;
  source: string;
  page: string;
}

export interface PopcenCounts {
  name: string;
  total: number | null;
  householdPopulation: number | null;
  households: number | null;
}

export interface DensityFigures {
  population2015: number | null;
  population2020: number | null;
  population2024: number | null;
  landAreaKm2: number | null;
  density2015: number | null;
  density2020: number | null;
  density2024: number | null;
  densityChange2015to2020Pct: number | null;
  densityChange2020to2024Pct: number | null;
  densityChange2015to2024Pct: number | null;
}

export interface PsaStatistics {
  snapshotAt: string;
  tables: { popcen: PsaTableRef; density: PsaTableRef; urban: PsaTableRef };
  municipality: PopcenCounts;
  province: PopcenCounts;
  barangays: Record<string, PopcenCounts>;
  density: { municipality: DensityFigures; province: DensityFigures };
  urban: {
    urbanPopulation: number | null;
    percentUrban: number | null;
    provincePercentUrban: number | null;
  };
}

interface QueryRow {
  codes: string[];
  label: string;
  value: number | null;
}

interface QueryResult {
  ref: PsaTableRef;
  rows: QueryRow[];
}

function cleanLabel(label: string): string {
  return label.replace(/^[.\s]+/, '').trim();
}

async function datasetMeta(id: string, signal: AbortSignal) {
  const payload = asRecord(
    await requestJson(`${PSA_API}/datasets/${id}`, signal)
  );
  const data = asRecord(payload?.data) ?? payload;
  const release = str(data?.release);
  if (!release) throw new Error(`Dataset ${id} has no release`);
  return { release, title: str(data?.title), source: str(data?.source) };
}

async function runQuery(
  dataset: DatasetRef,
  release: string,
  selection: Record<string, string[]>,
  signal: AbortSignal
) {
  return requestJson(`${PSA_API}/datasets/${dataset.id}/query`, signal, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ release, selection }),
  });
}

/**
 * Queries one saved PSA table. A newer snapshot makes the pinned release
 * return 409, so the current release is looked up and the query retried.
 */
async function queryTable(
  dataset: DatasetRef,
  selection: Record<string, string[]>,
  signal: AbortSignal
): Promise<QueryResult> {
  let release = dataset.release;
  let payload: unknown;
  try {
    payload = await runQuery(dataset, release, selection, signal);
  } catch (error) {
    if ((error as { status?: number }).status !== 409) throw error;
    release = (await datasetMeta(dataset.id, signal)).release;
    payload = await runQuery(dataset, release, selection, signal);
  }
  const data = asRecord(asRecord(payload)?.data);
  const rawRows = data?.rows;
  if (!Array.isArray(rawRows) || rawRows.length === 0) {
    throw new Error(`Dataset ${dataset.id} returned no rows`);
  }
  const rows = rawRows.map(row => {
    const item = asRecord(row) ?? {};
    const codes = Array.isArray(item.codes) ? item.codes.map(String) : [];
    const labels = Array.isArray(item.labels) ? item.labels.map(String) : [];
    return {
      codes,
      label: cleanLabel(labels[0] ?? ''),
      value: num(item.value),
    };
  });
  const title = str(asRecord(data?.dataset)?.title) ?? '';
  return {
    ref: {
      id: dataset.id,
      title,
      release: str(data?.release) ?? release,
      source: str(data?.source) ?? '',
      page: `https://statistics.bettergov.ph/datasets/${dataset.id}`,
    },
    rows,
  };
}

function cell(rows: QueryRow[], place: string, parameter: string) {
  return (
    rows.find(row => row.codes[0] === place && row.codes[1] === parameter)
      ?.value ?? null
  );
}

function placeName(rows: QueryRow[], place: string, fallback: string) {
  return rows.find(row => row.codes[0] === place)?.label || fallback;
}

function popcenCounts(rows: QueryRow[], place: string): PopcenCounts {
  return {
    name: placeName(rows, place, place),
    total: cell(rows, place, '0'),
    householdPopulation: cell(rows, place, '1'),
    households: cell(rows, place, '2'),
  };
}

function densityFigures(rows: QueryRow[], place: string): DensityFigures {
  return {
    population2015: cell(rows, place, '0'),
    population2020: cell(rows, place, '1'),
    population2024: cell(rows, place, '2'),
    landAreaKm2: cell(rows, place, '3'),
    density2015: cell(rows, place, '4'),
    density2020: cell(rows, place, '5'),
    density2024: cell(rows, place, '6'),
    densityChange2015to2020Pct: cell(rows, place, '7'),
    densityChange2015to2024Pct: cell(rows, place, '8'),
    densityChange2020to2024Pct: cell(rows, place, '9'),
  };
}

export async function loadPsaStatistics(
  signal: AbortSignal
): Promise<PsaStatistics> {
  const places = [OBANDO_PSGC, BULACAN_PSGC];
  // The API allows two concurrent queries per client.
  const [popcen, density] = await Promise.all([
    queryTable(
      PSA_DATASETS.popcen,
      {
        'Geographic Location': [...places, ...OBANDO_BARANGAY_PSGC],
        Parameter: ['0', '1', '2'],
      },
      signal
    ),
    queryTable(
      PSA_DATASETS.density,
      {
        'Geographic Location': places,
        Parameter: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'],
      },
      signal
    ),
  ]);
  const urban = await queryTable(
    PSA_DATASETS.urban,
    { 'Geographic Location': places, Parameter: ['0', '1', '2'] },
    signal
  );

  const municipality = popcenCounts(popcen.rows, OBANDO_PSGC);
  if (municipality.total == null) throw new Error('No 2024 count for Obando');

  const barangays: Record<string, PopcenCounts> = {};
  for (const code of OBANDO_BARANGAY_PSGC) {
    barangays[code] = popcenCounts(popcen.rows, code);
  }

  return {
    snapshotAt: new Date().toISOString(),
    tables: { popcen: popcen.ref, density: density.ref, urban: urban.ref },
    municipality,
    province: popcenCounts(popcen.rows, BULACAN_PSGC),
    barangays,
    density: {
      municipality: densityFigures(density.rows, OBANDO_PSGC),
      province: densityFigures(density.rows, BULACAN_PSGC),
    },
    urban: {
      urbanPopulation: cell(urban.rows, OBANDO_PSGC, '1'),
      percentUrban: cell(urban.rows, OBANDO_PSGC, '2'),
      provincePercentUrban: cell(urban.rows, BULACAN_PSGC, '2'),
    },
  };
}
