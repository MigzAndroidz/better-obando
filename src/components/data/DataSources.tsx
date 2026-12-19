import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Database, ExternalLink } from 'lucide-react';
import DataNotice from './DataNotice';
import { retryLive, type LiveEntry } from '../../lib/useLiveResource';
import { cn } from '../../lib/utils';

export interface DataSourceRow {
  name: string;
  publisher: string;
  href: string;
  note?: ReactNode;
  live?: { entry: LiveEntry<unknown>; cacheKey: string };
}

export default function DataSources({
  rows,
  intro,
  className,
}: {
  rows: DataSourceRow[];
  intro?: ReactNode;
  className?: string;
}) {
  const { t } = useTranslation('common');
  return (
    <aside
      className={cn('card p-5 sm:p-6', className)}
      aria-labelledby="data-sources-title"
    >
      <div className="flex items-start gap-3">
        <span className="icon-tile h-10 w-10" aria-hidden>
          <Database className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <p className="kicker">{t('dataSources.kicker', 'Read me first')}</p>
          <h2
            id="data-sources-title"
            className="font-display text-lg font-semibold text-ink"
          >
            {t('dataSources.title', 'Data sources & freshness')}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            {intro ??
              t(
                'dataSources.intro',
                'Each figure loads live from its public source. If a source does not respond, the page shows the last saved copy and says so.'
              )}
          </p>
        </div>
      </div>
      <ul className="mt-4 divide-y divide-net border-t border-net">
        {rows.map(row => (
          <li
            key={row.name}
            className="flex flex-col gap-2 py-3 lg:flex-row lg:items-center lg:justify-between lg:gap-6"
          >
            <div className="min-w-0">
              <a
                href={row.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-link underline-offset-2 hover:underline"
              >
                {row.name}
                <ExternalLink className="h-3.5 w-3.5" aria-hidden />
              </a>
              <p className="text-sm text-muted">
                {row.publisher}
                {row.note && <> · {row.note}</>}
              </p>
            </div>
            {row.live && (
              <DataNotice
                className="lg:max-w-md lg:justify-end lg:text-right"
                status={row.live.entry.status}
                refreshing={row.live.entry.refreshing}
                updatedAt={row.live.entry.updatedAt}
                failed={row.live.entry.failed}
                onRetry={() => retryLive(row.live!.cacheKey)}
              />
            )}
          </li>
        ))}
      </ul>
    </aside>
  );
}
