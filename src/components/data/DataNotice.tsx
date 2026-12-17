import { useTranslation } from 'react-i18next';
import { formatWhen } from '../../lib/formatPhp';
import type { LiveStatus } from '../../lib/useLiveResource';

export default function DataNotice({
  status,
  refreshing,
  updatedAt,
  failed,
  onRetry,
}: {
  status: LiveStatus;
  refreshing: boolean;
  updatedAt: string;
  failed: boolean;
  onRetry?: () => void;
}) {
  const { t, i18n } = useTranslation('common');
  const date = formatWhen(updatedAt, i18n.language);
  let message = t('dataStatus.live', { date });
  if (refreshing && status !== 'live') {
    message = t('dataStatus.refreshing');
  } else if (failed && status === 'stale') {
    message = t('dataStatus.stale', { date });
  } else if (failed || status === 'fallback') {
    message = t('dataStatus.fallback', { date });
  }

  return (
    <p className="text-sm text-muted" role="status">
      {message}{' '}
      {failed && onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="font-semibold text-link underline-offset-2 hover:underline"
        >
          {t('dataStatus.retry')}
        </button>
      )}
    </p>
  );
}
