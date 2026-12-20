/**
 * Markdown table that stays a table from the `sm` breakpoint up and becomes
 * one labelled card per row on phones, so wide tables never scroll sideways.
 */

import {
  Children,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from 'react';
import type { ExtraProps } from 'react-markdown';
import { type TypographyTheme } from './typographyThemes';
import { textOf } from './utils';

type MarkdownElement = ReactElement<{
  children?: ReactNode;
  node?: ExtraProps['node'];
}>;

function elementsOf(children: ReactNode): MarkdownElement[] {
  return Children.toArray(children).filter(isValidElement) as MarkdownElement[];
}

/** Every descendant rendered from the given HTML tag, outermost first. */
function findAll(children: ReactNode, tagName: string): MarkdownElement[] {
  return elementsOf(children).flatMap(element =>
    element.props.node?.tagName === tagName
      ? [element]
      : findAll(element.props.children, tagName)
  );
}

function cellsOf(row: MarkdownElement): MarkdownElement[] {
  return elementsOf(row.props.children).filter(cell =>
    ['td', 'th'].includes(cell.props.node?.tagName ?? '')
  );
}

export function ResponsiveTable({
  children,
  theme,
}: {
  children?: ReactNode;
  theme: TypographyTheme;
  node?: ExtraProps['node'];
}) {
  const [headRow] = findAll(findAll(children, 'thead'), 'tr');
  const headers = headRow
    ? cellsOf(headRow).map(th => textOf(th.props.children).trim())
    : [];
  const bodyRows = findAll(findAll(children, 'tbody'), 'tr');

  return (
    <div className="mb-6">
      <div className="hidden overflow-x-auto rounded-xl border border-line bg-surface sm:block print:block">
        <table className={theme.components.table}>{children}</table>
      </div>

      <ul role="list" className="grid gap-3 sm:hidden print:hidden">
        {bodyRows.map((row, rowIndex) => {
          const [first, ...rest] = cellsOf(row);
          return (
            <li
              key={rowIndex}
              className="rounded-xl border border-line border-l-[3px] border-l-royal bg-surface p-4 shadow-[var(--shadow-card)] [overflow-wrap:anywhere]"
            >
              <p className="font-display text-[1.05rem] font-bold leading-snug text-ink">
                {first?.props.children}
              </p>
              <dl className="mt-3 grid gap-3">
                {rest.map((cell, index) =>
                  textOf(cell.props.children).trim() ? (
                    <div key={index}>
                      <dt className="text-xs font-bold uppercase tracking-wider text-link">
                        {headers[index + 1]}
                      </dt>
                      <dd className="mt-0.5 text-[0.95rem] leading-relaxed text-muted">
                        {cell.props.children}
                      </dd>
                    </div>
                  ) : null
                )}
              </dl>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
