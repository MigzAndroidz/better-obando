import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';

export default function SectionHeading({
  kicker,
  title,
  subtitle,
  id,
  align = 'left',
  action,
  as: Tag = 'h2',
  className,
}: {
  kicker: string;
  title: string;
  subtitle?: ReactNode;
  id?: string;
  align?: 'left' | 'center';
  action?: ReactNode;
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
}) {
  const centered = align === 'center';
  return (
    <div
      className={cn(
        'mb-8 flex flex-col gap-4 sm:mb-10',
        centered
          ? 'items-center text-center'
          : 'sm:flex-row sm:items-end sm:justify-between',
        className
      )}
    >
      <div className={cn('max-w-2xl', centered && 'mx-auto')}>
        <p className="kicker">{kicker}</p>
        <Tag
          id={id}
          className="mt-2 font-display text-2xl font-semibold leading-tight tracking-tight text-ink sm:text-[2rem]"
        >
          {title}
        </Tag>
        {centered && (
          <span
            className="mx-auto mt-3 block h-1 w-12 rounded-full bg-sun"
            aria-hidden
          />
        )}
        {subtitle && (
          <p className="mt-3 text-base leading-relaxed text-muted">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
