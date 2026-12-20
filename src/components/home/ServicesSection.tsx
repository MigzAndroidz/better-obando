import Section from '../ui/Section';
import SectionHeading from '../ui/SectionHeading';
import * as LucideIcons from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';
import { Link } from 'react-router';
import { ArrowRight, ChevronRight, FileText } from 'lucide-react';

import { serviceCategories } from '../../data/yamlLoader';

interface Subcategory {
  name: string;
  slug: string;
}

interface Category {
  category: string;
  slug: string;
  subcategories: Subcategory[];
  description: string;
  icon: string;
}

export default function ServicesSection({
  title,
  description,
}: {
  title?: string;
  description?: string;
}) {
  const { t } = useTranslation();

  const getIcon = (category: string) => {
    const IconComponent = LucideIcons[
      category as keyof typeof LucideIcons
    ] as React.ComponentType<{ className?: string }>;
    return IconComponent ? <IconComponent className="h-5 w-5" /> : null;
  };

  const displayedCategories = serviceCategories.categories as Category[];

  return (
    <Section tone="surface" labelledBy="services-heading">
      <SectionHeading
        id="services-heading"
        kicker={t('home.services.kicker', 'Citizen services')}
        title={title || t('services.title')}
        subtitle={description || t('services.description')}
        action={
          <Link to="/forms" className="btn btn-outline">
            <FileText className="h-4 w-4 text-royal" aria-hidden />
            {t('home.services.forms', 'Forms & permits hub')}
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        {displayedCategories.map(category => (
          <Link
            key={category.slug}
            to={`/services/${category.slug}`}
            className="card card-lift group flex h-full items-center gap-4 p-4 sm:flex-col sm:items-stretch sm:p-5"
          >
            <div className="icon-tile sm:mb-0">{getIcon(category.icon)}</div>
            <div className="flex min-w-0 flex-1 flex-col">
              <h3 className="font-display text-base font-bold text-ink group-hover:text-link sm:text-lg">
                {category.category}
              </h3>
              <p className="mt-1 line-clamp-2 flex-grow text-sm leading-relaxed text-muted sm:mt-2 sm:line-clamp-3">
                {category.description}
              </p>
              <span className="mt-4 hidden items-center justify-between border-t border-line pt-3 text-sm font-semibold text-link sm:inline-flex">
                {t('home.services.view', 'View services')}
                <ArrowRight className="h-4 w-4" aria-hidden />
              </span>
            </div>
            <ChevronRight
              className="h-5 w-5 shrink-0 text-muted sm:hidden"
              aria-hidden
            />
          </Link>
        ))}
      </div>
    </Section>
  );
}
