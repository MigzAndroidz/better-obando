import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import {
  ArrowRight,
  BarChart3,
  Building2,
  FileSearch,
  ScrollText,
} from 'lucide-react';
import Section from '../ui/Section';
import SectionHeading from '../ui/SectionHeading';

export default function OpenDataTeaser() {
  const { t } = useTranslation('common');
  const cards = [
    {
      to: '/transparency',
      icon: Building2,
      title: t('home.openData.infraTitle'),
      body: t('home.openData.infraBody'),
    },
    {
      to: '/statistics',
      icon: BarChart3,
      title: t('home.openData.statsTitle'),
      body: t('home.openData.statsBody'),
    },
    {
      to: '/transparency?tab=audits',
      icon: ScrollText,
      title: t('home.openData.auditTitle'),
      body: t('home.openData.auditBody'),
    },
    {
      to: '/transparency?tab=procurement',
      icon: FileSearch,
      title: t('home.openData.procurementTitle'),
      body: t('home.openData.procurementBody'),
    },
  ];
  return (
    <Section tone="surface" labelledBy="open-data-heading">
      <SectionHeading
        id="open-data-heading"
        kicker={t('home.openData.kicker')}
        title={t('home.openData.title')}
        subtitle={t('home.openData.subtitle')}
      />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ to, icon: Icon, title, body }) => (
          <li key={to}>
            <Link
              to={to}
              className="card card-lift group flex h-full flex-col p-5"
            >
              <span className="icon-tile mb-4" aria-hidden>
                <Icon className="h-5 w-5" />
              </span>
              <span className="font-display text-lg font-bold text-ink group-hover:text-link">
                {title}
              </span>
              <span className="mt-2 flex-1 text-sm leading-relaxed text-muted">
                {body}
              </span>
              <span className="mt-4 inline-flex items-center gap-1 border-t border-line pt-3 text-sm font-semibold text-link">
                {t('home.openData.open')}
                <ArrowRight className="h-4 w-4" aria-hidden />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
