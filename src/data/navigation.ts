import type { NavigationItem } from '../types';
import { serviceCategories as servicesData } from './yamlLoader';
import { OBANDO_BARANGAYS } from './barangays';

interface Subcategory {
  name: string;
  slug: string;
}

interface Category {
  category: string;
  slug: string;
  subcategories: Subcategory[];
}

export const mainNavigation: NavigationItem[] = [
  {
    label: 'Services',
    href: '/services',
    children: [
      ...(servicesData.categories as Category[]).map(category => ({
        label: category.category,
        href: `/services/${category.slug}`,
      })),
      {
        label: 'Forms & Permits Hub',
        href: '/forms',
        i18nKey: 'navbar.formsHub',
      },
      {
        label: 'View All Services →',
        href: '/services',
        i18nKey: 'navbar.allServices',
      },
    ],
  },
  {
    label: 'Barangays',
    href: '/barangays',
    children: [
      ...OBANDO_BARANGAYS.map(b => ({
        label: `Brgy. ${b.name}`,
        href: `/barangays/${b.slug}`,
      })),
      {
        label: 'All 11 Barangays Directory →',
        href: '/barangays',
      },
    ],
  },
  {
    label: 'Discover',
    href: '/discover',
    children: [
      {
        label: 'Landmarks & Places',
        href: '/discover#landmarks',
        i18nKey: 'navbar.landmarks',
      },
      {
        label: '3-Day Fiesta Guide',
        href: '/discover#fiesta',
        i18nKey: 'navbar.fiestaGuide',
      },
      {
        label: 'History & Coastal Heritage',
        href: '/discover#history',
        i18nKey: 'navbar.history',
      },
      {
        label: 'Photo Credits',
        href: '/discover#photo-credits',
        i18nKey: 'navbar.photoCredits',
      },
    ],
  },
  {
    label: 'Community Tools',
    href: '/community-tools',
    children: [
      {
        label: 'High Tide & Flood Advisory',
        href: '/community-tools?tool=tide',
        i18nKey: 'navbar.tideTool',
      },
      {
        label: 'Obando Hotlines Directory',
        href: '/community-tools?tool=hotlines',
        i18nKey: 'navbar.hotlinesTool',
      },
      {
        label: 'Fertility Dance & Heritage Guide',
        href: '/community-tools?tool=heritage',
        i18nKey: 'navbar.heritageTool',
      },
    ],
  },
  {
    label: 'Open Data',
    href: '/transparency',
    children: [
      {
        label: 'DPWH Infrastructure Dashboard',
        href: '/transparency',
        i18nKey: 'navbar.infraDashboard',
      },
      {
        label: 'COA Audits & Finances',
        href: '/transparency?tab=audits',
        i18nKey: 'navbar.audits',
      },
      {
        label: 'National Budget (GAA)',
        href: '/transparency?tab=budget',
        i18nKey: 'navbar.budget',
      },
      {
        label: 'Procurement (PhilGEPS)',
        href: '/transparency?tab=procurement',
        i18nKey: 'navbar.procurement',
      },
      {
        label: 'Population & Statistics',
        href: '/statistics',
        i18nKey: 'navbar.statistics',
      },
    ],
  },
  {
    label: 'Government',
    href: '/government',
    children: [
      {
        label: 'Government Structure & Officials',
        href: '/government',
      },
      {
        label: 'Executive (Mayor & Vice Mayor)',
        href: '/government#executive',
      },
      {
        label: 'Legislative (Sangguniang Bayan)',
        href: '/government#legislative',
      },
      {
        label: 'Department Heads & Key Offices',
        href: '/government#offices',
      },
      {
        label: "Citizen's Charter & Transparency",
        href: '/government/transparency-documents/citizens-charter',
      },
    ],
  },
];

export const footerNavigation = {
  mainSections: [
    {
      title: 'Discover',
      i18nKey: 'footer.sections.discover',
      links: [
        {
          label: 'Discover Obando',
          href: '/discover',
          i18nKey: 'footer.links.discover',
        },
        {
          label: '3-Day Fiesta Guide',
          href: '/discover#fiesta',
          i18nKey: 'navbar.fiestaGuide',
        },
        {
          label: 'History & Coastal Heritage',
          href: '/discover#history',
          i18nKey: 'navbar.history',
        },
        {
          label: 'The 11 Barangays',
          href: '/barangays',
          i18nKey: 'footer.links.barangays',
        },
        {
          label: 'Photo Credits',
          href: '/discover#photo-credits',
          i18nKey: 'navbar.photoCredits',
        },
        {
          label: 'About Better Obando',
          href: '/about',
          i18nKey: 'footer.links.about',
        },
      ],
    },
    {
      title: 'Services',
      i18nKey: 'footer.sections.services',
      links: [
        {
          label: 'All Services',
          href: '/services',
          i18nKey: 'footer.links.services',
        },
        {
          label: 'Forms & Permits Hub',
          href: '/forms',
          i18nKey: 'navbar.formsHub',
        },
        {
          label: 'High Tide & Flood Advisory',
          href: '/community-tools?tool=tide',
          i18nKey: 'navbar.tideTool',
        },
        {
          label: 'Obando Hotlines',
          href: '/community-tools?tool=hotlines',
          i18nKey: 'navbar.hotlinesTool',
        },
        {
          label: 'BetterGov Hotlines Directory',
          href: 'https://hotlines.bettergov.ph/',
          i18nKey: 'footer.links.betterGovHotlines',
        },
      ],
    },
    {
      title: 'Open Government',
      i18nKey: 'footer.sections.openGov',
      links: [
        {
          label: 'DPWH Infrastructure Dashboard',
          href: '/transparency',
          i18nKey: 'navbar.infraDashboard',
        },
        {
          label: 'Population & Statistics',
          href: '/statistics',
          i18nKey: 'navbar.statistics',
        },
        {
          label: 'COA Audits & Finances',
          href: '/transparency?tab=audits',
          i18nKey: 'navbar.audits',
        },
        {
          label: 'Procurement (PhilGEPS)',
          href: '/transparency?tab=procurement',
          i18nKey: 'navbar.procurement',
        },
        {
          label: 'Municipal Officials',
          href: '/government/departments/executive',
          i18nKey: 'footer.links.officials',
        },
        {
          label: 'PhilGEPS (official)',
          href: 'https://www.philgeps.gov.ph/',
          i18nKey: 'footer.links.philgeps',
        },
        {
          label: 'Freedom of Information (FOI)',
          href: 'https://www.foi.gov.ph',
          i18nKey: 'footer.links.foi',
        },
      ],
    },
  ],
  socialLinks: [
    { label: 'Facebook', href: 'https://facebook.com/obandolgu' },
    { label: 'Twitter', href: 'https://twitter.com/bettergovph' },
    { label: 'YouTube', href: 'https://youtube.com/@bettergovph' },
  ],
};
