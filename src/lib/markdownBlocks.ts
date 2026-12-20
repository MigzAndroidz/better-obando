/**
 * Splits page markdown into plain markdown and `:::steps` / `:::cards`
 * containers. Inside a container, every `### Heading` starts a new item:
 *
 *   :::steps
 *   ### Register at the triage counter
 *   Show a valid ID...
 *
 *   ### See the doctor
 *   ...
 *   :::
 */

export type LayoutKind = 'steps' | 'cards';

export interface LayoutItem {
  title: string;
  body: string;
}

export type MarkdownBlock =
  | { kind: 'markdown'; body: string }
  | { kind: LayoutKind; intro: string; items: LayoutItem[] };

const CONTAINER = /^:::(steps|cards)[ \t]*\n([\s\S]*?)^:::[ \t]*$/gm;

function splitItems(body: string): { intro: string; items: LayoutItem[] } {
  const [intro, ...sections] = body.split(/^###[ \t]+/m);
  const items = sections.map(section => {
    const newline = section.indexOf('\n');
    const title = (newline === -1 ? section : section.slice(0, newline)).trim();
    const rest = newline === -1 ? '' : section.slice(newline + 1).trim();
    return { title, body: rest };
  });
  return { intro: intro.trim(), items };
}

export function parseMarkdownBlocks(markdown: string): MarkdownBlock[] {
  const blocks: MarkdownBlock[] = [];
  let cursor = 0;
  for (const match of markdown.matchAll(CONTAINER)) {
    const before = markdown.slice(cursor, match.index).trim();
    if (before) blocks.push({ kind: 'markdown', body: before });
    blocks.push({ kind: match[1] as LayoutKind, ...splitItems(match[2]) });
    cursor = match.index + match[0].length;
  }
  const rest = markdown.slice(cursor).trim();
  if (rest) blocks.push({ kind: 'markdown', body: rest });
  return blocks;
}
