/**
 * Typography theme configuration for markdown content
 */

export interface TypographyTheme {
  name: string;
  components: {
    h1?: string;
    h2?: string;
    h3?: string;
    h4?: string;
    h5?: string;
    h6?: string;
    p?: string;
    small?: string;
    ul?: string;
    ol?: string;
    li?: string;
    checklist?: string;
    checklistItem?: string;
    checkbox?: string;
    blockquote?: string;
    code?: string;
    pre?: string;
    a?: string;
    strong?: string;
    em?: string;
    hr?: string;
    table?: string;
    thead?: string;
    tbody?: string;
    tr?: string;
    th?: string;
    td?: string;
  };
}

// Default theme with Tailwind classes
export const defaultTheme: TypographyTheme = {
  name: 'default',
  components: {
    h1: 'font-display text-[1.75rem] sm:text-3xl leading-tight font-extrabold text-ink mb-5 mt-1 text-balance',
    h2: 'font-display text-[1.375rem] sm:text-2xl leading-snug font-bold text-ink mb-4 mt-10 text-balance',
    h3: 'font-display text-lg sm:text-xl leading-snug font-bold text-ink mb-3 mt-8',
    h4: 'text-lg font-semibold text-ink mb-2 mt-6',
    h5: 'text-base font-semibold text-ink mb-2 mt-5',
    h6: 'text-base font-semibold text-muted mb-2 mt-4',
    p: 'text-base text-muted mb-4 leading-relaxed',
    small: 'text-sm text-muted mb-3',
    ul: 'md-ul',
    ol: 'md-ol',
    li: 'md-li',
    checklist: 'md-checklist',
    checklistItem: 'md-checklist-item',
    checkbox: 'md-checkbox',
    blockquote:
      'md-callout border-l-4 border-royal rounded-r-xl bg-royal-soft px-5 py-4 mb-6 text-muted text-base leading-relaxed',
    code: 'rounded-md border border-line bg-subtle px-1.5 py-0.5 font-mono text-[0.875em] text-ink [overflow-wrap:anywhere]',
    pre: 'mb-6 overflow-x-auto whitespace-pre-wrap break-words rounded-xl border border-line bg-subtle/60 p-4 font-mono text-sm leading-relaxed text-ink',
    a: 'text-link underline decoration-link/30 underline-offset-2 hover:decoration-link font-semibold [overflow-wrap:anywhere]',
    strong: 'font-semibold text-ink',
    em: 'italic text-muted',
    hr: 'border-t border-line my-8',
    table: 'w-full border-collapse text-left',
    thead: 'bg-subtle border-b border-line',
    tbody: '',
    tr: 'border-b border-line last:border-b-0 align-top',
    th: 'px-4 py-3 text-sm font-semibold text-ink min-w-[8rem]',
    td: 'px-4 py-3 text-[0.95rem] leading-relaxed text-muted',
  },
};

// Available themes
export const typographyThemes: Record<string, TypographyTheme> = {
  default: defaultTheme,
};

/**
 * Get a typography theme by name
 */
export function getTypographyTheme(
  themeName: string = 'default'
): TypographyTheme {
  return typographyThemes[themeName] || defaultTheme;
}
