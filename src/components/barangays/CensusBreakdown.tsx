import { useTranslation } from 'react-i18next';
import type { AgeSex } from '../../lib/censusApi';

function percent(part: number, total: number): string {
  if (!total) return '0%';
  return `${Math.round((part / total) * 100)}%`;
}

export default function CensusBreakdown({
  row,
  year,
}: {
  row: AgeSex;
  year: number;
}) {
  const { t } = useTranslation('common');
  const ages = [
    { key: 'age0', value: row.age0to14, className: 'bg-lagoon' },
    { key: 'age15', value: row.age15to64, className: 'bg-bay' },
    { key: 'age65', value: row.age65plus, className: 'bg-sun' },
  ];

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div>
        <h3 className="font-display text-lg font-semibold text-ink">
          {t('census.sex')}
        </h3>
        <div
          className="mt-3 flex h-3 overflow-hidden rounded-full"
          role="img"
          aria-label={t('census.sexSummary', {
            male: row.male.toLocaleString(),
            female: row.female.toLocaleString(),
          })}
        >
          <div
            className="bg-lagoon"
            style={{ width: percent(row.male, row.total) }}
          />
          <div
            className="bg-sun"
            style={{ width: percent(row.female, row.total) }}
          />
        </div>
        <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
          <div>
            <dt className="text-muted">{t('census.male')}</dt>
            <dd className="font-semibold text-ink">
              {row.male.toLocaleString()}{' '}
              <span className="font-normal text-muted">
                ({percent(row.male, row.total)})
              </span>
            </dd>
          </div>
          <div>
            <dt className="text-muted">{t('census.female')}</dt>
            <dd className="font-semibold text-ink">
              {row.female.toLocaleString()}{' '}
              <span className="font-normal text-muted">
                ({percent(row.female, row.total)})
              </span>
            </dd>
          </div>
        </dl>
      </div>
      <div>
        <h3 className="font-display text-lg font-semibold text-ink">
          {t('census.age')}
        </h3>
        <div
          className="mt-3 flex h-3 overflow-hidden rounded-full"
          role="img"
          aria-label={t('census.ageSummary', { year })}
        >
          {ages.map(age => (
            <div
              key={age.key}
              className={age.className}
              style={{ width: percent(age.value, row.total) }}
            />
          ))}
        </div>
        <dl className="mt-3 space-y-1.5 text-sm">
          {ages.map(age => (
            <div key={age.key} className="flex justify-between gap-3">
              <dt className="text-muted">{t(`census.${age.key}`)}</dt>
              <dd className="font-semibold text-ink">
                {age.value.toLocaleString()} ({percent(age.value, row.total)})
              </dd>
            </div>
          ))}
          <div className="flex justify-between gap-3 border-t border-net pt-1.5">
            <dt className="text-muted">{t('census.median')}</dt>
            <dd className="font-semibold text-ink">
              {t('census.years', { age: row.medianAge })}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
