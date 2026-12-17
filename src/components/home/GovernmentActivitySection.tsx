import Section from '../ui/Section';
import * as LucideIcons from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';
import { Link } from 'react-router';
import { ArrowRight, Landmark } from 'lucide-react';

import { governmentCategories } from '../../data/yamlLoader';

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

interface GovernmentActivitySectionProps {
  title?: string;
  description?: string;
}

export default function GovernmentActivitySection({
  title,
  description,
}: GovernmentActivitySectionProps = {}) {
  const { t } = useTranslation();

  const getIcon = (category: string) => {
    const IconComponent = LucideIcons[
      category as keyof typeof LucideIcons
    ] as React.ComponentType<{ className?: string }>;
    return IconComponent ? <IconComponent className="h-5 w-5" /> : null;
  };

  const displayedCategories = governmentCategories.categories as Category[];

  return (
    <Section id="government" className="border-t border-net bg-shore py-10">
      <div className="mb-8 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-link">
            Municipal Government
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
            {title || t('governmentActivity.title')}
          </h2>
          <p className="mt-2 text-base leading-relaxed text-muted">
            {description || t('governmentActivity.description')}
          </p>
        </div>

        <Link to="/government" className="btn btn-foam shrink-0">
          <Landmark className="h-4 w-4 text-lagoon" aria-hidden />
          Government Structure & Officials →
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
        {displayedCategories.map(category => (
          <Link
            key={category.slug}
            to={`/government/${category.slug}`}
            className="group flex h-full flex-col rounded-3xl border border-net bg-foam p-5 hover:border-lagoon"
          >
            <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-sand text-lagoon">
              {getIcon(category.icon)}
            </div>
            <h3 className="font-display text-lg font-semibold text-ink group-hover:text-link">
              {category.category}
            </h3>
            <p className="mt-2 line-clamp-3 flex-grow text-sm leading-relaxed text-muted">
              {category.description}
            </p>
            <span className="mt-4 inline-flex items-center justify-between border-t border-net pt-3 text-sm font-semibold text-link">
              View Details & Offices
              <ArrowRight className="h-4 w-4" aria-hidden />
            </span>
          </Link>
        ))}
      </div>
    </Section>
  );
}
