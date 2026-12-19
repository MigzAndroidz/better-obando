import Section from '../ui/Section';
import SectionHeading from '../ui/SectionHeading';
import * as LucideIcons from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';
import { Link } from 'react-router';
import { ArrowRight, FileText } from 'lucide-react';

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
    <Section tone="foam" labelledBy="services-heading">
      <SectionHeading
        id="services-heading"
        kicker={t('home.services.kicker', 'Citizen services')}
        title={title || t('services.title')}
        subtitle={description || t('services.description')}
        action={
          <Link to="/forms" className="btn btn-foam">
            <FileText className="h-4 w-4 text-lagoon" aria-hidden />
            {t('home.services.forms', 'Forms & permits hub')}
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {displayedCategories.map(category => (
          <Link
            key={category.slug}
            to={`/services/${category.slug}`}
            className="card card-lift group flex h-full flex-col p-5"
          >
            <div className="icon-tile mb-4">{getIcon(category.icon)}</div>
            <h3 className="font-display text-lg font-semibold text-ink group-hover:text-link">
              {category.category}
            </h3>
            <p className="mt-2 line-clamp-3 flex-grow text-sm leading-relaxed text-muted">
              {category.description}
            </p>
            <span className="mt-4 inline-flex items-center justify-between border-t border-net pt-3 text-sm font-semibold text-link">
              {t('home.services.view', 'View services')}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </span>
          </Link>
        ))}
      </div>
    </Section>
  );
}
