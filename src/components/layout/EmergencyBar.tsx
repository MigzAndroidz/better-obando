import React from 'react';
import { Phone } from 'lucide-react';
import { useTranslation } from 'react-i18next';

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

export const EmergencyBar: React.FC = () => {
  const { t } = useTranslation('common');

  return (
    <aside
      aria-label="Emergency Hotlines"
      className="overflow-hidden bg-alert text-white"
    >
      <div className="mx-auto flex w-full max-w-6xl items-center gap-2 px-4 sm:px-6">
        <span className="shrink-0 py-2 text-sm font-semibold">
          {t('emergency.title', 'Obando Hotlines:')}
        </span>
        <div className="hotline-scroll flex min-w-0 flex-1 items-center overflow-x-auto">
          {OBANDO_HOTLINES.map(item => {
            const label = t(`emergency.${item.key}`, item.fallbackLabel);
            const tel = item.number.replace(/[^0-9]/g, '');
            return (
              <a
                key={item.key}
                href={`tel:${tel}`}
                className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-sm font-semibold tabular-nums"
                aria-label={`${label}, ${item.number}`}
              >
                <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden />
                <span className="hidden font-medium opacity-90 md:inline">
                  {label}
                </span>
                <span>{item.number}</span>
              </a>
            );
          })}
        </div>
      </div>
    </aside>
  );
};

export default EmergencyBar;
