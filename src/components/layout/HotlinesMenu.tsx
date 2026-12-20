import { useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { ArrowRight, Phone, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/utils';

interface HotlineItem {
  key: 'mdrrmo' | 'pnp' | 'bfp' | 'rhu';
  fallbackLabel: string;
  number: string;
}

const OBANDO_HOTLINES: HotlineItem[] = [
  { key: 'mdrrmo', fallbackLabel: 'MDRRMO Rescue', number: '(02) 8281-5816' },
  { key: 'pnp', fallbackLabel: 'Obando Police', number: '(02) 8292-2043' },
  { key: 'bfp', fallbackLabel: 'Fire (BFP)', number: '(02) 8299-7996' },
  { key: 'rhu', fallbackLabel: 'RHU Health', number: '(02) 8332-2744' },
];

export default function HotlinesMenu({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  const { t } = useTranslation('common');
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const wrapper = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  const [lastPath, setLastPath] = useState(location.pathname);

  if (lastPath !== location.pathname) {
    setLastPath(location.pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!wrapper.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={wrapper} className={cn('relative', className)}>
      <button
        ref={button}
        type="button"
        onClick={() => setOpen(value => !value)}
        aria-expanded={open}
        aria-controls={panelId}
        className={cn(
          'btn-emergency inline-flex items-center gap-1.5 whitespace-nowrap font-semibold shadow-sm',
          compact
            ? 'min-h-10 rounded-lg px-3 text-sm'
            : 'min-h-8 rounded-md px-3 text-[0.8125rem]'
        )}
      >
        <Phone className="h-4 w-4 shrink-0" aria-hidden />
        {compact
          ? t('hotlineMenu.short', 'Hotlines')
          : t('hotlineMenu.button', 'Emergency Hotlines')}
      </button>

      {open && (
        <div
          id={panelId}
          role="region"
          aria-label={t('hotlineMenu.title')}
          className="absolute right-0 top-full z-[60] mt-2 w-[min(20rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-line bg-surface text-ink shadow-xl"
        >
          <div className="flex items-start justify-between gap-3 border-b border-line bg-crimson-soft px-4 py-3">
            <div>
              <p className="text-sm font-bold text-crimson-dark">
                {t('hotlineMenu.title')}
              </p>
              <p className="text-xs text-muted">{t('hotlineMenu.tap')}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                button.current?.focus();
              }}
              aria-label={t('hotlineMenu.close')}
              className="-mr-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted hover:bg-surface hover:text-ink"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          </div>
          <ul className="divide-y divide-line">
            {OBANDO_HOTLINES.map(item => {
              const label = t(`emergency.${item.key}`, item.fallbackLabel);
              return (
                <li key={item.key}>
                  <a
                    href={`tel:${item.number.replace(/[^0-9]/g, '')}`}
                    className="flex min-h-12 items-center justify-between gap-3 px-4 py-2 hover:bg-subtle"
                    aria-label={`${label}, ${item.number}`}
                  >
                    <span className="text-sm font-semibold">{label}</span>
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold tabular-nums text-crimson">
                      <Phone className="h-3.5 w-3.5" aria-hidden />
                      {item.number}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
          <Link
            to="/community-tools?tool=hotlines"
            className="flex min-h-11 items-center justify-between gap-2 border-t border-line px-4 text-sm font-semibold text-link hover:bg-royal-soft"
          >
            {t('hotlineMenu.all')}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      )}
    </div>
  );
}
