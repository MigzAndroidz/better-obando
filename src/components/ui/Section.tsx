import { cn } from '../../lib/utils';

export type SectionTone = 'canvas' | 'surface' | 'subtle';

const TONES: Record<SectionTone, string> = {
  canvas: 'bg-canvas',
  surface: 'bg-surface border-y border-line',
  subtle: 'bg-subtle border-y border-line',
};

export default function Section({
  children,
  className,
  id,
  tone = 'canvas',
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
