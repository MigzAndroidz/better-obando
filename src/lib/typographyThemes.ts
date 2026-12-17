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
    'li.ordered'?: string; // Special styling for ordered list items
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
    h1: 'font-display text-3xl font-semibold text-ink mb-6 mt-2',
    h2: 'font-display text-2xl font-semibold text-ink mb-4 mt-10',
    h3: 'text-2xl font-medium text-ink mb-4 mt-6 ',
    h4: 'text-xl text-ink mb-3 mt-5 ',
    h5: 'text-lg text-ink mb-3 mt-4 ',
    h6: 'text-base text-ink mb-3 mt-4 ',
    p: 'text-base text-muted mb-4 leading-relaxed ',
    small: 'text-sm text-muted mb-3 ',
    ul: 'list-none mb-6 space-y-4 pl-0',
    ol: 'list-none mb-6 space-y-4 pl-0',
    li: 'text-base text-muted leading-relaxed relative pl-6 mb-2 before:content-["•"] before:absolute before:left-0 before:text-muted before:font-bold before:text-lg ',
    'li.ordered':
      'text-base text-muted leading-relaxed relative pl-8 mb-2 before:content-[counter(list-item)] before:absolute before:left-0 before:text-muted before:font-bold before:text-base before:counter-increment-[list-item] ',
    blockquote:
      'border-l-4 border-lagoon pl-6 py-4 mb-6 bg-shore text-muted text-base leading-relaxed ',
    code: 'bg-shore text-ink px-2 py-1 rounded text-sm font-mono border',
    pre: 'bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto mb-6 border font-mono text-sm leading-relaxed',
    a: 'text-link hover:underline font-semibold',
    strong: 'font-bold text-ink ',
    em: 'italic text-muted ',
    hr: 'border-t-2 border-net my-8',
    table:
      'w-full border-collapse border border-net rounded-lg overflow-hidden min-w-max',
    thead: 'bg-shore',
    tbody: '',
    tr: 'border-b border-net hover:bg-shore transition-colors [&:hover_td:first-child]:bg-shore',
    th: 'text-left py-4 px-6 font-semibold text-ink border-r border-net text-base ',
    td: 'py-4 px-6 text-muted border-r border-net text-base ',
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
