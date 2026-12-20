import { useMemo } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { parseMarkdownBlocks, type LayoutItem } from '../../lib/markdownBlocks';

interface MarkdownBodyProps {
  content: string;
  components: Components;
}

function Markdown({
  children,
  components,
}: {
  children: string;
  components: Components;
}) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
      {children}
    </ReactMarkdown>
  );
}

function StepList({
  items,
  components,
}: {
  items: LayoutItem[];
  components: Components;
}) {
  return (
    <ol className="md-steps" role="list">
      {items.map((item, index) => (
        <li key={item.title} className="md-step">
          <span className="md-step-badge" aria-hidden="true">
            {index + 1}
          </span>
          <div className="md-step-card">
            <h3 className="md-step-title">
              <span className="sr-only">Step {index + 1}: </span>
              {item.title}
            </h3>
            {item.body && (
              <div className="md-step-body">
                <Markdown components={components}>{item.body}</Markdown>
              </div>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

function CardGrid({
  items,
  components,
}: {
  items: LayoutItem[];
  components: Components;
}) {
  return (
    <div className="md-cards" role="list">
      {items.map(item => (
        <div key={item.title} className="md-card" role="listitem">
          <h3 className="md-card-title">{item.title}</h3>
          {item.body && (
            <div className="md-card-body">
              <Markdown components={components}>{item.body}</Markdown>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export function MarkdownBody({ content, components }: MarkdownBodyProps) {
  const blocks = useMemo(() => parseMarkdownBlocks(content), [content]);

  return (
    <>
      {blocks.map((block, index) => {
        if (block.kind === 'markdown') {
          return (
            <Markdown key={index} components={components}>
              {block.body}
            </Markdown>
          );
        }
        const Layout = block.kind === 'steps' ? StepList : CardGrid;
        return (
          <div key={index}>
            {block.intro && (
              <Markdown components={components}>{block.intro}</Markdown>
            )}
            <Layout items={block.items} components={components} />
          </div>
        );
      })}
    </>
  );
}
