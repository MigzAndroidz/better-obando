import { cn } from '../../lib/utils';

export type SectionTone = 'sand' | 'foam' | 'shore';

const TONES: Record<SectionTone, string> = {
  sand: 'bg-sand',
  foam: 'bg-foam border-y border-net/70',
  shore: 'bg-shore/60 border-y border-net/70',
};

export default function Section({
  children,
  className,
  id,
  tone = 'sand',
  labelledBy,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
  tone?: SectionTone;
  labelledBy?: string;
}) {
  return (
    <section
      className={cn(TONES[tone], 'py-12 sm:py-16', className)}
      id={id}
      aria-labelledby={labelledBy}
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">{children}</div>
    </section>
  );
}
