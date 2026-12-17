import { cn } from '../../lib/utils';

export function Text({
  size = 'md',
  transform = 'none',
  className = '',
  children,
}: {
  size?: 'sm' | 'md' | 'lg';
  transform?: 'none' | 'uppercase' | 'lowercase';
  className?: string;
  children: React.ReactNode;
}) {
  const sizes = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
  };
  const transformClasses = {
    none: '',
    uppercase: 'uppercase',
    lowercase: 'lowercase',
  };

  return (
    <p
      className={cn(
        'mb-2 text-muted leading-relaxed',
        sizes[size],
        transformClasses[transform],
        className
      )}
    >
      {children}
    </p>
  );
}
