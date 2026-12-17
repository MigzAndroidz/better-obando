import type { ReactNode } from 'react';

export default function PageHeader({
  kicker,
  title,
  children,
}: {
  kicker?: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <header className="mb-8 max-w-3xl">
      {kicker && (
        <p className="text-sm font-semibold text-link mb-1">{kicker}</p>
      )}
      <h1 className="font-display text-[2rem] leading-tight sm:text-4xl font-semibold tracking-tight text-ink">
        {title}
      </h1>
      <span
        className="mt-3 block h-1 w-14 rounded-full bg-sun"
        aria-hidden="true"
      />
      {children && (
        <div className="mt-4 text-base sm:text-lg text-muted leading-relaxed">
          {children}
        </div>
      )}
    </header>
  );
}
