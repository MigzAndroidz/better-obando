import React from 'react';
import { cn } from '../../lib/utils';

interface HeadingProps {
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  children: React.ReactNode;
  className?: string;
}

const headingStyles = {
  1: 'font-display text-3xl sm:text-4xl font-semibold tracking-tight text-ink leading-tight mb-3',
  2: 'font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink leading-tight mb-3',
  3: 'font-display text-xl sm:text-2xl font-semibold tracking-tight text-ink leading-snug mb-2',
  4: 'font-display text-lg sm:text-xl font-semibold text-ink leading-snug mb-2',
  5: 'text-base sm:text-lg font-semibold text-ink leading-snug mb-2',
  6: 'text-sm sm:text-base font-semibold text-ink leading-snug mb-2',
};

export function Heading({ level = 1, children, className }: HeadingProps) {
  const HeadingTag = `h${level}`;

  return React.createElement(
    HeadingTag,
    { className: cn(headingStyles[level], className) },
    children
  );
}
