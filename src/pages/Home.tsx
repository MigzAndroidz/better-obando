import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  Briefcase,
  FileCheck,
  HeartPulse,
  MapPin,
  PhoneCall,
  Users2,
  Waves,
  type LucideIcon,
} from 'lucide-react';
import Hero from '../components/sections/Hero';
import ServicesSection from '../components/home/ServicesSection';
import GovernmentActivitySection from '../components/home/GovernmentActivitySection';
import AtAGlance from '../components/home/AtAGlance';
import FiestaPanel from '../components/home/FiestaPanel';
import HistorySection from '../components/home/HistorySection';
import OpenDataTeaser from '../components/home/OpenDataTeaser';
import SEO from '../components/SEO';
import Section from '../components/ui/Section';
import SectionHeading from '../components/ui/SectionHeading';
import { OBANDO_BARANGAYS } from '../data/barangays';
import { type Bi, useBilingual } from '../lib/bilingual';
import { cn } from '../lib/utils';

interface QuickCard {
  to: string;
  icon: LucideIcon;
  kicker: Bi;
  title: Bi;
  body: Bi;
  alert?: boolean;
}

const QUICK_CARDS: QuickCard[] = [
  {
    to: '/community-tools?tool=tide',
    icon: Waves,
    kicker: { en: 'Coastal watch', fil: 'Bantay-baybayin' },
    title: {
      en: 'High tide & flood advisory',
      fil: 'Abiso sa high tide at baha',
    },
    body: {
      en: 'Tide times for Manila Bay, flood-prone streets, and what to do when the water rises.',
      fil: 'Oras ng high tide sa Manila Bay, mga kalyeng binabaha, at ang dapat gawin kapag tumaas ang tubig.',
    },
  },
  {
    to: '/barangays',
    icon: MapPin,
    kicker: { en: 'Local directory', fil: 'Direktoryo' },
    title: { en: 'The 11 barangays', fil: 'Ang 11 barangay' },
    body: {
      en: 'Hall addresses, phone numbers, evacuation centers, and 2024 population for every barangay.',
      fil: 'Address ng barangay hall, telepono, evacuation center, at populasyon noong 2024 ng bawat barangay.',
    },
  },
  {
    to: '/community-tools?tool=hotlines',
    icon: PhoneCall,
    kicker: { en: 'Emergency', fil: 'Emerhensiya' },
    title: { en: 'Who to call', fil: 'Sino ang tatawagan' },
    body: {
      en: 'MDRRMO rescue, police, fire, and the Rural Health Unit, plus nearby BetterGov hotlines.',
      fil: 'MDRRMO rescue, pulis, bumbero, at Rural Health Unit, kasama ang mga kalapit na hotline sa BetterGov.',
    },
    alert: true,
  },
];

interface ServiceCard {
  icon: LucideIcon;
  title: Bi;
  body: Bi;
  links: { to: string; label: Bi }[];
  alert?: boolean;
}

const SERVICE_CARDS: ServiceCard[] = [
  {
    icon: Briefcase,
    title: { en: 'Business permits', fil: 'Permiso sa negosyo' },
    body: {
      en: 'Open a new business or renew at the January Business One-Stop Shop (BOSS) through the BPLO.',
      fil: 'Magbukas ng bagong negosyo o mag-renew sa Business One-Stop Shop (BOSS) tuwing Enero sa BPLO.',
    },
    links: [
      {
        to: '/services/business/apply-for-barangay-clearance-and-mayors-business-permits',
        label: { en: 'New permit guide', fil: 'Gabay sa bagong permiso' },
      },
      { to: '/forms', label: { en: 'BPLO forms', fil: 'Mga form ng BPLO' } },
    ],
  },
  {
    icon: FileCheck,
    title: { en: 'Civil registry', fil: 'Rehistro sibil' },
    body: {
      en: 'Birth, marriage, and death certificates, marriage licenses, and late registration.',
      fil: 'Sertipiko ng kapanganakan, kasal, at kamatayan, lisensiya sa kasal, at huling pagpaparehistro.',
    },
    links: [
      {
        to: '/forms',
        label: { en: 'Request a certificate', fil: 'Humingi ng sertipiko' },
      },
      {
        to: '/forms',
        label: { en: 'Marriage license', fil: 'Lisensiya sa kasal' },
      },
    ],
  },
  {
    icon: HeartPulse,
    title: { en: 'Health & vaccines', fil: 'Kalusugan at bakuna' },
    body: {
      en: 'Free check-ups, baby shots, maternal care, anti-rabies, and basic medicines at the RHU.',
      fil: 'Libreng check-up, bakuna ng sanggol, pangangalaga sa ina, anti-rabies, at gamot sa RHU.',
    },
    links: [
      {
        to: '/services/health-services/get-free-check-ups-basic-medicines-and-vaccines',
        label: {
          en: 'Clinic hours & vaccines',
          fil: 'Oras ng klinika at bakuna',
        },
      },
      {
        to: '/services/health-services/access-maternal-care-and-child-immunization',
        label: { en: 'Maternal care', fil: 'Pangangalaga sa ina' },
      },
    ],
    alert: true,
  },
  {
    icon: Users2,
    title: { en: 'Seniors & social aid', fil: 'Senior at tulong panlipunan' },
    body: {
      en: 'Senior citizen and PWD IDs, solo parent cards, and AICS assistance through the MSWDO.',
      fil: 'ID ng senior citizen at PWD, solo parent card, at tulong AICS sa MSWDO.',
    },
    links: [
      {
        to: '/forms',
        label: { en: 'Senior citizen ID', fil: 'Senior citizen ID' },
      },
      {
        to: '/forms',
        label: { en: 'PWD ID requirements', fil: 'Requirements sa PWD ID' },
      },
    ],
  },
];

export default function Home() {
  const { t } = useTranslation('common');
  const { pick } = useBilingual();

  return (
    <>
      <SEO
        title="BetterObando | Community portal for Obando"
        description={t('home.seoDescription')}
        keywords="BetterObando, Obando Bulacan, Municipality of Obando, Obando services, Obando barangays, Sayaw sa Obando, Obando fertility dance, Obando Church, high tide Obando"
      />
      <Hero />

      <Section className="pb-12 pt-6 sm:pb-16 sm:pt-8">
        <ul className="grid gap-4 md:grid-cols-3">
          {QUICK_CARDS.map(card => (
            <li key={card.to}>
              <Link
                to={card.to}
                className="card card-lift group flex h-full flex-col p-5"
              >
                <span
                  className={cn('icon-tile mb-4', card.alert && 'text-fiesta')}
                  aria-hidden
                >
                  <card.icon className="h-5 w-5" />
                </span>
                <span className={cn('kicker', card.alert && '!text-fiesta')}>
                  {pick(card.kicker)}
                </span>
                <span className="mt-1 flex items-center gap-1 font-display text-xl font-semibold text-ink">
                  {pick(card.title)}
                  <ArrowRight
                    className="h-4 w-4 opacity-0 transition group-hover:opacity-100"
                    aria-hidden
                  />
                </span>
                <span className="mt-2 text-sm leading-relaxed text-muted">
                  {pick(card.body)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <AtAGlance />

      <Section labelledBy="frontline-heading">
        <SectionHeading
          id="frontline-heading"
          kicker={t('home.frontline.kicker')}
          title={t('home.frontline.title')}
          subtitle={t('home.frontline.subtitle')}
        />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICE_CARDS.map(card => (
            <li key={card.title.en}>
              <article className="card card-lift flex h-full flex-col p-5">
                <span
                  className={cn('icon-tile mb-4', card.alert && 'text-fiesta')}
                  aria-hidden
                >
                  <card.icon className="h-5 w-5" />
                </span>
                <h3 className="font-display text-lg font-semibold text-ink">
                  {pick(card.title)}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
                  {pick(card.body)}
                </p>
                <div className="mt-4 border-t border-net pt-2">
                  {card.links.map((link, index) => (
                    <Link
                      key={link.label.en}
                      to={link.to}
                      className={cn(
                        'flex min-h-11 items-center justify-between text-sm',
                        index === 0
                          ? 'font-semibold text-link'
                          : 'font-medium text-muted hover:text-link'
                      )}
                    >
                      {pick(link.label)}
                      <span aria-hidden>→</span>
                    </Link>
                  ))}
                </div>
              </article>
            </li>
          ))}
        </ul>

        <div className="card mt-8 border-l-4 border-l-fiesta p-6 sm:p-8">
          <p className="kicker !text-fiesta">{t('home.advisory.kicker')}</p>
          <h3 className="mt-1 font-display text-xl font-semibold text-ink sm:text-2xl">
            {t('home.advisory.title')}
          </h3>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted sm:text-base">
            {t('home.advisory.body')}
          </p>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <Link to="/forms" className="btn btn-solid">
              {t('home.advisory.forms')}
            </Link>
            <Link to="/community-tools?tool=tide" className="btn btn-foam">
              {t('home.advisory.tide')}
            </Link>
          </div>
        </div>
      </Section>

      <ServicesSection />

      <FiestaPanel />

      <HistorySection />

      <Section labelledBy="barangays-heading">
        <SectionHeading
          id="barangays-heading"
          kicker={t('home.barangays.kicker')}
          title={t('home.barangays.title')}
          subtitle={t('home.barangays.subtitle')}
          action={
            <Link to="/barangays" className="btn btn-foam">
              {t('home.barangays.cta')}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          }
        />
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {OBANDO_BARANGAYS.map(b => (
            <li key={b.slug}>
              <Link
                to={`/barangays/${b.slug}`}
                className="card card-lift block h-full p-3.5"
              >
                <span className="block truncate text-xs font-semibold text-link">
                  {t(`home.barangays.kind.${b.classification.split(' ')[0]}`)}
                </span>
                <span className="block font-display text-base font-semibold leading-snug text-ink [overflow-wrap:anywhere]">
                  {b.name}
                </span>
                <span className="mt-1 block truncate text-xs text-muted">
                  PSGC {b.psgcCode}
                </span>
              </Link>
            </li>
          ))}
          <li>
            <Link
              to="/barangays"
              className="flex h-full min-h-[5.5rem] flex-col items-center justify-center rounded-2xl border border-dashed border-lagoon bg-shore p-3.5 text-center text-sm font-semibold text-link"
            >
              {t('home.barangays.all')}
              <ArrowRight className="mt-1 h-4 w-4" aria-hidden />
            </Link>
          </li>
        </ul>
      </Section>

      <OpenDataTeaser />

      <GovernmentActivitySection />
    </>
  );
}
