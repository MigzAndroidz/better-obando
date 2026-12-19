import { asRecord, requestJson, str } from './shared.ts';

export const BETTERGOV_HOTLINES_URL =
  'https://hotlines.bettergov.ph/data/hotlines.json';
export const BETTERGOV_HOTLINES_SITE = 'https://hotlines.bettergov.ph/';

export type HotlineGroup = 'obando' | 'province' | 'neighbor';

export interface DirectoryHotline {
  name: string;
  number: string;
  alternates: string[];
  category: string | null;
  city: string | null;
  group: HotlineGroup;
}

export interface HotlinesFile {
  snapshotAt: string;
  source: string;
  totalListed: number;
  hotlines: DirectoryHotline[];
}

/** Drops entries such as a 10-digit "09…" mobile number missing a digit. */
function isDialable(value: string): boolean {
  const digits = value.replace(/\D/g, '');
  if (digits.startsWith('09')) return digits.length === 11;
  return digits.length >= 7;
}

function groupFor(
  name: string,
  province: string,
  city: string
): HotlineGroup | null {
  if (city === 'obando') return 'obando';
  if (province === 'bulacan' && name.toLowerCase().includes('bulacan')) {
    return 'province';
  }
  if (city === 'valenzuela') return 'neighbor';
  return null;
}

export function parseHotlines(payload: unknown): HotlinesFile {
  const rows = asRecord(payload)?.hotlines;
  if (!Array.isArray(rows)) throw new Error('Hotline directory was incomplete');
  const hotlines: DirectoryHotline[] = [];
  for (const row of rows) {
    const item = asRecord(row);
    const name = str(item?.hotlineName);
    const number = str(item?.hotlineNumber);
    if (!item || !name || !number) continue;
    const province = (str(item.province) ?? '').toLowerCase();
    const city = (str(item.city) ?? '').toLowerCase();
    const group = groupFor(name, province, city);
    if (!group) continue;
    hotlines.push({
      name,
      number,
      alternates: Array.isArray(item.alternateNumbers)
        ? item.alternateNumbers.filter(
            (value): value is string =>
              typeof value === 'string' && isDialable(value)
          )
        : [],
      category: str(item.category),
      city: str(item.city),
      group,
    });
  }
  return {
    snapshotAt: new Date().toISOString(),
    source: BETTERGOV_HOTLINES_URL,
    totalListed: rows.length,
    hotlines,
  };
}

export async function loadHotlines(signal: AbortSignal): Promise<HotlinesFile> {
  return parseHotlines(await requestJson(BETTERGOV_HOTLINES_URL, signal));
}

/** Formats PH numbers saved without punctuation, e.g. 09053333319. */
export function formatPhoneNumber(value: string): string {
  const digits = value.replace(/\D/g, '');
  if (/^09\d{9}$/.test(digits)) {
    return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
  }
  if (/^[2-8]\d{7}$/.test(digits)) {
    return `(02) ${digits.slice(0, 4)}-${digits.slice(4)}`;
  }
  if (/^0[2-8]\d{8}$/.test(digits)) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return value;
}

export function telHref(value: string): string {
  const digits = value.replace(/\D/g, '');
  if (/^[2-8]\d{7}$/.test(digits)) return `tel:+632${digits}`;
  if (digits.startsWith('0')) return `tel:+63${digits.slice(1)}`;
  return `tel:${digits}`;
}
