import type { Milestone } from '../../data/discover';
import { useBilingual } from '../../lib/bilingual';
import { cn } from '../../lib/utils';

export default function HistoryTimeline({
  milestones,
  className,
}: {
  milestones: Milestone[];
  className?: string;
}) {
  const { pick } = useBilingual();
  return (
    <ol className={cn('relative', className)}>
      <span
        className="absolute bottom-3 left-[2.6rem] top-3 w-px bg-net sm:left-[3.1rem]"
        aria-hidden
      />
      {milestones.map(item => (
        <li
          key={item.year}
          className="relative grid grid-cols-[5.25rem_1fr] gap-3 pb-6 last:pb-0 sm:grid-cols-[6.25rem_1fr] sm:gap-4"
        >
          <span className="relative z-10 flex items-start justify-center pt-0.5">
            <span
              className={cn(
                'inline-flex min-w-[4.75rem] justify-center rounded-full px-2.5 py-1 font-display text-sm font-semibold tabular-nums sm:min-w-[5.5rem] sm:text-base',
                item.featured
                  ? 'bg-lagoon text-white'
                  : 'border border-net bg-foam text-ink'
              )}
            >
              {item.year}
            </span>
          </span>
          <div className="min-w-0 pt-0.5">
            <h3 className="font-semibold leading-snug text-ink">
              {pick(item.title)}
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              {pick(item.body)}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
