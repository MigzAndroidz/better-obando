/**
 * ReactMarkdown components with configurable typography themes
 */

import { createElement, type ComponentPropsWithoutRef } from 'react';
import type { Components, ExtraProps } from 'react-markdown';
import { Check } from 'lucide-react';
import { type TypographyTheme } from './typographyThemes';
import { ResponsiveTable } from './ResponsiveTable';
import { cn, textOf } from './utils';

type Tag = keyof React.JSX.IntrinsicElements;
type Props<T extends Tag> = ComponentPropsWithoutRef<T> & ExtraProps;

/**
 * React-markdown hands every component its hast `node`; spreading it onto a
 * DOM element would render `node="[object Object]"`.
 */
function withoutNode<T extends ExtraProps>(props: T): Omit<T, 'node'> {
  const rest = { ...props };
  delete rest.node;
  return rest;
}

function styled<T extends Tag>(tag: T, base: string | undefined) {
  function MarkdownElement(props: Props<T>) {
    const rest = withoutNode(props) as Record<string, unknown>;
    return createElement(tag, {
      ...rest,
      className: cn(base, rest.className as string | undefined),
    });
  }
  return MarkdownElement;
}

/**
 * Creates ReactMarkdown components with custom styling based on typography theme
 */
export function createMarkdownComponents(theme: TypographyTheme): Components {
  const c = theme.components;
  return {
    h1: styled('h1', c.h1),
    h2: styled('h2', c.h2),
    h3: styled('h3', c.h3),
    h4: styled('h4', c.h4),
    h5: styled('h5', c.h5),
    h6: styled('h6', c.h6),
    p: styled('p', c.p),
    small: styled('small', c.small),
    ul: (props: Props<'ul'>) => (
      <ul
        {...withoutNode(props)}
        className={
          props.className?.includes('contains-task-list') ? c.checklist : c.ul
        }
      />
    ),
    ol: styled('ol', c.ol),
    li: (props: Props<'li'>) => (
      <li
        {...withoutNode(props)}
        className={
          props.className?.includes('task-list-item') ? c.checklistItem : c.li
        }
      />
    ),
    input: ({ type, checked }: Props<'input'>) =>
      type === 'checkbox' ? (
        <span
          className={c.checkbox}
          data-checked={checked ? 'true' : undefined}
          aria-hidden="true"
        >
          <Check className="h-3.5 w-3.5" strokeWidth={3} />
        </span>
      ) : null,
    blockquote: styled('blockquote', c.blockquote),
    code: styled('code', c.code),
    // Block code gets its own plain <code>, so the inline-code chip styling
    // never stripes each line of a <pre>.
    pre: ({ children }: Props<'pre'>) => (
      <pre className={c.pre}>
        <code>{textOf(children).replace(/\n$/, '')}</code>
      </pre>
    ),
    a: (props: Props<'a'>) => {
      const { href } = props;
      const isExternal =
        href && (href.startsWith('http://') || href.startsWith('https://'));

      return (
        <a
          {...withoutNode(props)}
          className={cn(c.a, props.className)}
          target={isExternal ? '_blank' : undefined}
          rel={isExternal ? 'noopener noreferrer' : undefined}
        />
      );
    },
    strong: styled('strong', c.strong),
    em: styled('em', c.em),
    hr: styled('hr', c.hr),
    table: ({ node, children }: Props<'table'>) => (
      <ResponsiveTable theme={theme} node={node}>
        {children}
      </ResponsiveTable>
    ),
    thead: styled('thead', c.thead),
    tbody: styled('tbody', c.tbody),
    tr: styled('tr', c.tr),
    th: styled('th', c.th),
    td: styled('td', c.td),
  };
}
