import Section from '../ui/Section';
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
    <Section className="py-10">
      <div className="mb-8 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-link">Citizen Services</p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
            {title || t('services.title')}
          </h2>
          <p className="mt-2 text-base leading-relaxed text-muted">
            {description || t('services.description')}
          </p>
        </div>

        <Link to="/forms" className="btn btn-foam shrink-0">
          <FileText className="h-4 w-4" aria-hidden />
          Application Forms Hub →
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {displayedCategories.map(category => (
          <Link
            key={category.slug}
            to={`/services/${category.slug}`}
            className="group flex h-full flex-col rounded-3xl border border-net bg-foam p-5 hover:border-lagoon"
          >
            <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-shore text-lagoon">
              {getIcon(category.icon)}
            </div>
            <h3 className="font-display text-lg font-semibold text-ink group-hover:text-link">
              {category.category}
            </h3>
            <p className="mt-2 line-clamp-3 flex-grow text-sm leading-relaxed text-muted">
              {category.description}
            </p>
            <span className="mt-4 inline-flex items-center justify-between border-t border-net pt-3 text-sm font-semibold text-link">
              View Services
              <ArrowRight className="h-4 w-4" aria-hidden />
            </span>
          </Link>
        ))}
      </div>
    </Section>
  );
}
