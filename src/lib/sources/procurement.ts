import { asRecord, isObandoName, numeric, requestJson, str } from './shared.ts';

/**
 * BetterGov's public PhilGEPS mirror. The key is the search-only key that
 * BetterGov ships in its own browser bundles; it cannot write.
 */
export const PHILGEPS_SEARCH_URL =
  'https://search2.bettergov.ph/indexes/philgeps/search';
const PHILGEPS_SEARCH_KEY =
  '307c9f43a066a443cc37d62b45fa47fde2b39f765139dd964ea151daed65f55c';

export const OBANDO_LGU_ORG = 'MUNICIPALITY OF OBANDO, BULACAN';

export const PROCUREMENT_LINKS = {
  lguOrganization: `https://transparency.bettergov.ph/organizations/${encodeURIComponent(OBANDO_LGU_ORG)}`,
  betterGovSearch: 'https://philgeps.bettergov.ph/',
  betterGovProcurement: 'https://transparency.bettergov.ph/procurement',
  philgeps: 'https://www.philgeps.gov.ph/',
  notices: 'https://notices.philgeps.gov.ph/',
};

export interface ProcurementAward {
  id: string;
  title: string;
  notice: string | null;
  awardee: string;
  organization: string;
  area: string | null;
  category: string | null;
  amount: number | null;
  awardDate: string | null;
}

export interface ProcurementFile {
  snapshotAt: string;
  source: string;
  query: string;
  rawHits: number;
  awards: ProcurementAward[];
}

function mentionsObando(fields: (string | null)[]): boolean {
  const text = fields.filter(Boolean).join(' ');
  return isObandoName(text);
}

export function parseProcurement(payload: unknown): ProcurementFile {
  const root = asRecord(payload);
  const hits = root?.hits;
  if (!Array.isArray(hits)) throw new Error('PhilGEPS search was incomplete');

  const seen = new Set<string>();
  const awards: ProcurementAward[] = [];
  for (const hit of hits) {
    const row = asRecord(hit);
    if (!row) continue;
    const title = str(row.award_title) ?? str(row.notice_title);
    const organization = str(row.organization_name);
    const awardee = str(row.awardee_name);
    const area = str(row.area_of_delivery);
    const notice = str(row.notice_title);
    if (!title || !organization || !awardee) continue;
    if (!mentionsObando([title, notice, organization, area, awardee])) continue;
    // Navotas flood works named after the Valenzuela–Obando–Meycauayan system.
    if (area?.toLowerCase() === 'metro manila') continue;

    const amount = numeric(row.contract_amount);
    const awardDate = str(row.award_date)?.slice(0, 10) ?? null;
    const key = [title, awardee, amount, awardDate, organization].join('|');
    if (seen.has(key)) continue;
    seen.add(key);

    awards.push({
      id: str(row.id) ?? key,
      title,
      notice: notice && notice !== title ? notice : null,
      awardee,
      organization,
      area,
      category: str(row.business_category),
      amount,
      awardDate,
    });
  }

  awards.sort((a, b) => (b.awardDate ?? '').localeCompare(a.awardDate ?? ''));
  return {
    snapshotAt: new Date().toISOString(),
    source: PHILGEPS_SEARCH_URL,
    query: 'obando',
    rawHits: hits.length,
    awards,
  };
}

export async function loadProcurement(
  signal: AbortSignal
): Promise<ProcurementFile> {
  const payload = await requestJson(PHILGEPS_SEARCH_URL, signal, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${PHILGEPS_SEARCH_KEY}`,
    },
    body: JSON.stringify({ q: 'obando', limit: 1000 }),
  });
  const file = parseProcurement(payload);
  if (file.awards.length === 0) throw new Error('No PhilGEPS awards matched');
  return file;
}
