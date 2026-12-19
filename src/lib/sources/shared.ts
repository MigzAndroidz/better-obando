export function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object') return null;
  return value as Record<string, unknown>;
}

export function num(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

export function numeric(value: unknown): number | null {
  if (typeof value === 'string' && value.trim()) {
    const parsed = Number(value.replace(/,/g, ''));
    return Number.isFinite(parsed) ? parsed : null;
  }
  return num(value);
}

export function str(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

export async function requestJson(
  url: string,
  signal: AbortSignal,
  init: RequestInit = {}
): Promise<unknown> {
  const response = await fetch(url, {
    ...init,
    signal,
    headers: { Accept: 'application/json', ...init.headers },
  });
  if (!response.ok) {
    const error = new Error(`Request failed (${response.status})`);
    (error as Error & { status?: number }).status = response.status;
    throw error;
  }
  return response.json() as Promise<unknown>;
}

/**
 * True when a name refers to Obando, Bulacan. Other places share the word:
 * a Lipa, Batangas street named after Jose K. Obando, and a sitio in Ligao,
 * Albay.
 */
export function isObandoName(name: string): boolean {
  const low = name.toLowerCase();
  if (!low.includes('obando')) return false;
  return !/lipa|batangas|jose k|ligao|albay/.test(low);
}
