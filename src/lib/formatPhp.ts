export function formatPhp(
  value: number | null | undefined,
  digits = 1
): string {
  if (value == null || Number.isNaN(value)) return '—';
  const sign = value < 0 ? '−' : '';
  const abs = Math.abs(value);
  if (abs >= 1_000_000_000) {
    return `${sign}₱${(abs / 1_000_000_000).toFixed(2)}B`;
  }
  if (abs >= 1_000_000) {
    return `${sign}₱${(abs / 1_000_000).toFixed(digits)}M`;
  }
  return `${sign}₱${Math.round(abs).toLocaleString('en-PH')}`;
}

export function formatPhpExact(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) return '—';
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatWhen(iso: string, language: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const locale = language.startsWith('fil') ? 'fil-PH' : 'en-PH';
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Manila',
  }).format(date);
}

export function titleCaseProject(value: string): string {
  const cleaned = value.replace(/\s+/g, ' ').trim().toLowerCase();
  if (!cleaned) return value;
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}
