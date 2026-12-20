import { useTranslation } from 'react-i18next';
import { RefreshCw } from 'lucide-react';
import { formatWhen } from '../../lib/formatPhp';
import { cn } from '../../lib/utils';
import type { LiveStatus } from '../../lib/useLiveResource';

export default function DataNotice({
  status,
  refreshing,
  updatedAt,
  failed,
  onRetry,
  className,
}: {
  status: LiveStatus;
  refreshing: boolean;
  updatedAt: string;
  failed: boolean;
  onRetry?: () => void;
  className?: string;
}) {
  const { t, i18n } = useTranslation('common');
  const date = formatWhen(updatedAt, i18n.language);
  let message = t('dataStatus.live', { date });
  let badge = t('dataStatus.badgeLive', 'Live');
  let dot = 'bg-royal';
  if (refreshing && status !== 'live') {
    message = t('dataStatus.refreshing');
    badge = t('dataStatus.badgeChecking', 'Checking');
    dot = 'bg-sun animate-pulse';
  } else if (failed && status === 'stale') {
    message = t('dataStatus.stale', { date });
    badge = t('dataStatus.badgeSaved', 'Saved copy');
    dot = 'bg-sun';
  } else if (failed || status === 'fallback') {
    message = t('dataStatus.fallback', { date });
    badge = t('dataStatus.badgeSaved', 'Saved copy');
    dot = 'bg-sun';
  }

  return (
    <p
      className={cn(
        'flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted',
        className
      )}
      role="status"
    >
      <span
        className="pill border border-line bg-surface text-ink"
        data-live-badge={status}
      >
        <span className={cn('h-2 w-2 rounded-full', dot)} aria-hidden />
        {badge}
      </span>
      <span>{message}</span>
      {failed && onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1 font-semibold text-link underline-offset-2 hover:underline"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden />
          {t('dataStatus.retry')}
        </button>
      )}
    </p>
  );
}
