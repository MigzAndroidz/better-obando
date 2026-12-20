import Section from '../components/ui/Section';
import Breadcrumbs from '../components/ui/Breadcrumbs';
import { Heading } from '../components/ui/Heading';
import { Text } from '../components/ui/Text';
import { Banner } from '@bettergov/kapwa/banner';
import { useParams, Link } from 'react-router';
import { useEffect, useMemo, useState } from 'react';
import {
  loadMarkdownContent,
  type MarkdownContent,
} from '../lib/markdownLoader';
import { createMarkdownComponents } from '../lib/markdownComponents';
import { MarkdownBody } from '../components/markdown/MarkdownBody';
import { Card, CardContent, CardHeader } from '@bettergov/kapwa/card';
import { getTypographyTheme } from '../lib/typographyThemes';
import {
  serviceCategories,
  governmentCategories,
  getCategorySubcategories,
  isNestedCategory,
  type Subcategory,
  type CategoryIndex,
} from '../data/yamlLoader';
import SEO from '../components/SEO';
import { Printer, ArrowLeft } from 'lucide-react';
import { ServiceSummaryCard } from '../components/services/ServiceSummaryCard';
import type { ServiceMetadata } from '../types/serviceMetadata';
import { useBilingual } from '../lib/bilingual';

const COPY = {
  home: { en: 'Home', fil: 'Home' },
  services: { en: 'Services', fil: 'Serbisyo' },
  government: { en: 'Government', fil: 'Pamahalaan' },
  loading: { en: 'Loading this guide…', fil: 'Nilo-load ang gabay…' },
  notFound: { en: 'Page not found', fil: 'Hindi makita ang pahina' },
  notFoundBody: {
    en: "We couldn't find this guide. It may have moved or been renamed.",
    fil: 'Hindi namin makita ang gabay na ito. Maaaring inilipat o pinalitan ang pangalan nito.',
  },
  browseServices: {
    en: 'Browse all services',
    fil: 'Tingnan ang lahat ng serbisyo',
  },
  forms: { en: 'Forms and permits', fil: 'Mga form at permiso' },
  backHome: { en: 'Back to home', fil: 'Bumalik sa home' },
  viewDetails: { en: 'View details', fil: 'Tingnan ang detalye' },
  print: { en: 'Print or save this guide', fil: 'I-print o i-save ang gabay' },
  backToCategory: { en: 'Back to category', fil: 'Bumalik sa kategorya' },
  footer: {
    en: "Municipality of Obando, Bulacan · Citizen's Charter",
    fil: "Bayan ng Obando, Bulacan · Citizen's Charter",
  },
};

const ENGLISH_ONLY_NOTE = 'Ang gabay na ito ay nasa Ingles pa lamang.';

interface DocumentProps {
  theme?: string;
  categoryType?: 'service' | 'government';
}

export default function Document({
  theme: initialTheme = 'default',
  categoryType,
}: DocumentProps) {
  const { documentSlug, category } = useParams();
  const { pick, isFilipino } = useBilingual();
  const [markdownContent, setMarkdownContent] =
    useState<MarkdownContent | null>(null);
  const [nestedIndex, setNestedIndex] = useState<CategoryIndex | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const markdownComponents = useMemo(
    () => createMarkdownComponents(getTypographyTheme(initialTheme)),
    [initialTheme]
  );

  const [trail, setTrail] = useState<{ label: string; href: string }[]>([]);
  const isGovernment = categoryType === 'government';
  const sectionHref = isGovernment ? '/government' : '/services';
  const breadcrumbs = [
    { label: pick(COPY.home), href: '/' },
    ...(categoryType
      ? [
          {
            label: pick(isGovernment ? COPY.government : COPY.services),
            href: sectionHref,
          },
        ]
      : []),
    ...trail,
  ];

  useEffect(() => {
    let active = true;

    if (!documentSlug || !category || !categoryType) {
      if (active) {
        setError('No document specified');
        setLoading(false);
      }
      return;
    }

    const loadContent = async () => {
      try {
        const isGovernmentDoc = categoryType === 'government';
        const categories = isGovernmentDoc
          ? governmentCategories.categories
          : serviceCategories.categories;
        const sectionHref = isGovernmentDoc ? '/government' : '/services';
        const categoryData = categories.find(c => c.slug === category);

        // If the slug maps to its own index, render it as a nested listing
        if (isNestedCategory(documentSlug)) {
          const index = await getCategorySubcategories(documentSlug);
          if (active) {
            setNestedIndex(index);
            setTrail([
              {
                label: categoryData?.category ?? category,
                href: `${sectionHref}/${category}`,
              },
              {
                label: documentSlug,
                href: `${sectionHref}/${category}/${documentSlug}`,
              },
            ]);
            setLoading(false);
          }
          return;
        }

        const content = await loadMarkdownContent(
          documentSlug,
          category,
          categoryType
        );

        if (active) {
          setMarkdownContent(content);
          setTrail([
            {
              label: categoryData?.category ?? category,
              href: `${sectionHref}/${category}`,
            },
            {
              label: content.title ?? documentSlug,
              href: `${sectionHref}/${category}/${documentSlug}`,
            },
          ]);
          setLoading(false);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Failed to load document'
          );
          setLoading(false);
        }
      }
    };

    loadContent();

    return () => {
      active = false;
    };
  }, [documentSlug, category, categoryType]);

  if (loading) {
    return (
      <Section className="py-12">
        <Banner type="info" description={pick(COPY.loading)} />
      </Section>
    );
  }

  if (error) {
    return (
      <Section className="py-12">
        <Breadcrumbs className="mb-6" items={breadcrumbs} />
        <Banner
          type="error"
          title={pick(COPY.notFound)}
          description={pick(COPY.notFoundBody)}
          icon
        />
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/services"
            className="px-4 py-2 bg-royal hover:bg-royal-dark text-white rounded-lg text-xs font-bold transition-colors"
          >
            {pick(COPY.browseServices)}
          </Link>
          <Link
            to="/forms"
            className="px-4 py-2 bg-subtle hover:bg-gray-200 text-ink rounded-lg text-xs font-semibold transition-colors"
          >
            {pick(COPY.forms)}
          </Link>
          <Link
            to="/"
            className="px-4 py-2 border border-line rounded-lg text-xs font-medium text-muted hover:bg-subtle transition-colors"
          >
            {pick(COPY.backHome)}
          </Link>
        </div>
      </Section>
    );
  }

  if (nestedIndex) {
    const nestedPages: Subcategory[] = nestedIndex.pages;
    return (
      <>
        <SEO
          title={documentSlug}
          keywords={`${documentSlug}, government services, local government`}
        />
        <Section className="py-10">
          <Breadcrumbs className="mb-6" items={breadcrumbs} />
          {nestedIndex.title && (
            <Heading
              level={1}
              className="text-2xl sm:text-3xl font-display font-bold text-ink mb-2"
            >
              {nestedIndex.title}
            </Heading>
          )}
          {nestedIndex.description && (
            <Text className="text-muted mb-6 text-sm">
              {nestedIndex.description}
            </Text>
          )}
          {nestedIndex.layout === 'grid' ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {nestedPages.map((page, i) => (
                <Card
                  hoverable
                  key={page.slug ?? i}
                  className="h-full border border-line bg-surface"
                >
                  <CardContent className="p-6">
                    <h3 className="text-base font-bold text-ink mb-2">
                      {page.name}
                    </h3>
                    {page.description && (
                      <p className="text-xs text-muted leading-relaxed mb-4">
                        {page.description}
                      </p>
                    )}
                    {page.slug && (
                      <Link
                        to={`/${categoryType === 'government' ? 'government' : 'services'}/${category}/${documentSlug}/${page.slug}`}
                        className="text-xs font-semibold text-link hover:underline"
                      >
                        {pick(COPY.viewDetails)} →
                      </Link>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {nestedPages.map((page, i) => (
                <Card
                  hoverable
                  key={page.slug ?? i}
                  className="border border-line bg-surface"
                >
                  <CardContent className="p-6">
                    <h3 className="text-base font-bold text-ink mb-2">
                      {page.name}
                    </h3>
                    {page.description && (
                      <p className="text-xs text-muted leading-relaxed mb-4">
                        {page.description}
                      </p>
                    )}
                    {page.slug && (
                      <Link
                        to={`/${categoryType === 'government' ? 'government' : 'services'}/${category}/${documentSlug}/${page.slug}`}
                        className="text-xs font-semibold text-link hover:underline"
                      >
                        {pick(COPY.viewDetails)} →
                      </Link>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </Section>
      </>
    );
  }

  if (!markdownContent) {
    return null;
  }

  const serviceMetadata =
    categoryType === 'service' && markdownContent.data?.serviceMetadata
      ? (markdownContent.data.serviceMetadata as ServiceMetadata)
      : null;

  return (
    <>
      <SEO
        title={markdownContent.title || documentSlug}
        description={
          markdownContent.description ||
          `Government service information for ${documentSlug}`
        }
        keywords={`${documentSlug}, Obando government services, public services, local government`}
      />
      <Section className="py-10">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <Breadcrumbs items={breadcrumbs} />

          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-line bg-surface text-muted hover:bg-subtle text-xs font-semibold shadow-sm transition-colors print:hidden"
          >
            <Printer className="h-3.5 w-3.5 text-link" />
            {pick(COPY.print)}
          </button>
        </div>

        {isFilipino && (
          <p
            lang="fil"
            className="mb-6 rounded-xl border border-line bg-subtle/70 px-4 py-3 text-sm text-muted print:hidden"
          >
            {ENGLISH_ONLY_NOTE}
          </p>
        )}

        {serviceMetadata && <ServiceSummaryCard metadata={serviceMetadata} />}

        <Card className="border border-line bg-surface shadow-sm markdown-content">
          <CardHeader className="p-5 sm:p-8 lg:px-10">
            <MarkdownBody
              content={markdownContent.content}
              components={markdownComponents}
            />
          </CardHeader>
        </Card>

        <div className="mt-8 flex flex-wrap justify-between items-center gap-3 text-xs text-muted print:hidden">
          <Link
            to={`/${categoryType === 'government' ? 'government' : 'services'}/${category}`}
            className="inline-flex items-center gap-1.5 text-link hover:underline font-semibold"
          >
            <ArrowLeft className="h-4 w-4" />
            {pick(COPY.backToCategory)}
          </Link>
          <span>{pick(COPY.footer)}</span>
        </div>
      </Section>
    </>
  );
}
