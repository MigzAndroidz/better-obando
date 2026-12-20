import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  Briefcase,
  FileCheck,
  HeartPulse,
  Map as MapIcon,
  PhoneCall,
  Users2,
  type LucideIcon,
} from 'lucide-react';
import Hero from '../components/sections/Hero';
import ServicesSection from '../components/home/ServicesSection';
import GovernmentActivitySection from '../components/home/GovernmentActivitySection';
import AtAGlance from '../components/home/AtAGlance';
import MyBarangay from '../components/home/MyBarangay';
import FiestaPanel from '../components/home/FiestaPanel';
import HistorySection from '../components/home/HistorySection';
import OpenDataTeaser from '../components/home/OpenDataTeaser';
import SEO from '../components/SEO';
import Section from '../components/ui/Section';
import SectionHeading from '../components/ui/SectionHeading';
import { OBANDO_BARANGAYS } from '../data/barangays';
import { type Bi, useBilingual } from '../lib/bilingual';
import { cn } from '../lib/utils';

interface TaskCard {
  icon: LucideIcon;
  title: Bi;
  body: Bi;
  to: string;
  more?: { to: string; label: Bi };
  emergency?: boolean;
}

const TASK_CARDS: TaskCard[] = [
  {
    icon: HeartPulse,
    title: {
      en: 'Free RHU check-up & vaccines',
      fil: 'Libreng check-up at bakuna sa RHU',
    },
    body: {
      en: 'Free consultations, baby shots, anti-rabies, and basic medicines at the Rural Health Unit.',
      fil: 'Libreng konsulta, bakuna ng sanggol, anti-rabies, at gamot sa Rural Health Unit.',
    },
    to: '/services/health-services/get-free-check-ups-basic-medicines-and-vaccines',
    more: {
      to: '/services/health-services/access-maternal-care-and-child-immunization',
      label: { en: 'Maternal care', fil: 'Pangangalaga sa ina' },
    },
  },
  {
    icon: Briefcase,
    title: {
      en: 'Business permits & BPLO',
      fil: 'Permiso sa negosyo at BPLO',
    },
    body: {
      en: 'Open a new business or renew at the January Business One-Stop Shop (BOSS).',
      fil: 'Magbukas ng bagong negosyo o mag-renew sa Business One-Stop Shop (BOSS) tuwing Enero.',
    },
    to: '/services/business/apply-for-barangay-clearance-and-mayors-business-permits',
    more: {
      to: '/forms',
      label: { en: 'BPLO forms', fil: 'Mga form ng BPLO' },
    },
  },
  {
    icon: MapIcon,
    title: {
      en: 'Flood & evacuation map',
      fil: 'Mapa ng baha at evacuation',
    },
    body: {
      en: 'Evacuation centers for all 11 barangays on a live map, plus Manila Bay tide times.',
      fil: 'Mga evacuation center ng 11 barangay sa live na mapa, kasama ang oras ng tide sa Manila Bay.',
    },
    to: '/community-tools?tool=map',
    more: {
      to: '/community-tools?tool=tide',
      label: { en: 'Tide & flood advisory', fil: 'Abiso sa tide at baha' },
    },
  },
  {
    icon: FileCheck,
    title: { en: 'Civil registry', fil: 'Rehistro sibil' },
    body: {
      en: 'Birth, marriage, and death certificates, marriage licenses, and late registration.',
      fil: 'Sertipiko ng kapanganakan, kasal, at kamatayan, lisensiya sa kasal, at huling pagpaparehistro.',
    },
    to: '/forms',
  },
  {
    icon: Users2,
    title: { en: 'Seniors & social aid', fil: 'Senior at tulong panlipunan' },
    body: {
      en: 'Senior citizen and PWD IDs, solo parent cards, and AICS assistance through the MSWDO.',
      fil: 'ID ng senior citizen at PWD, solo parent card, at tulong AICS sa MSWDO.',
    },
    to: '/forms',
  },
  {
    icon: PhoneCall,
    title: { en: 'Who to call', fil: 'Sino ang tatawagan' },
    body: {
      en: 'MDRRMO rescue, police, fire, and the RHU, plus nearby BetterGov hotlines.',
      fil: 'MDRRMO rescue, pulis, bumbero, at RHU, kasama ang mga kalapit na hotline sa BetterGov.',
    },
    to: '/community-tools?tool=hotlines',
    more: {
      to: '/barangays',
      label: { en: 'Barangay hall numbers', fil: 'Numero ng barangay hall' },
    },
    emergency: true,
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
      <div className="flex flex-col">
        <Hero />
        <div className="order-3 lg:order-2">
          <AtAGlance />
        </div>
        <div className="order-2 lg:order-3">
          <MyBarangay />
        </div>
      </div>

      <Section labelledBy="tasks-heading" className="pt-10 sm:pt-14">
        <SectionHeading
          id="tasks-heading"
          kicker={t('home.tasks.kicker')}
          title={t('home.tasks.title')}
          subtitle={t('home.tasks.subtitle')}
          action={
            <Link to="/services" className="btn btn-outline">
              {t('hero.exploreServices', 'Explore Services')}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          }
        />
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {TASK_CARDS.map(card => (
            <li key={card.title.en}>
              <article className="card card-lift relative flex h-full gap-4 p-5">
                <span
                  className={cn(
                    'icon-tile h-12 w-12',
                    card.emergency && 'icon-tile-crimson'
                  )}
                  aria-hidden
                >
                  <card.icon className="h-6 w-6" />
                </span>
                <div className="flex min-w-0 flex-1 flex-col">
                  {card.emergency && (
                    <p className="kicker !text-crimson">
                      {pick({ en: 'Emergency', fil: 'Emerhensiya' })}
                    </p>
                  )}
                  <h3 className="font-display text-[1.0625rem] font-bold leading-snug text-ink">
                    <Link
                      to={card.to}
                      className="after:absolute after:inset-0 after:rounded-[inherit] hover:text-royal"
                    >
                      {pick(card.title)}
                    </Link>
                  </h3>
                  <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted">
                    {pick(card.body)}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                    <span
                      className={cn(
                        'inline-flex min-h-10 items-center gap-1 text-sm font-semibold',
                        card.emergency ? 'text-crimson-dark' : 'text-link'
                      )}
                      aria-hidden
                    >
                      {t('home.tasks.explore')}
                      <ArrowRight className="h-4 w-4" />
                    </span>
                    {card.more && (
                      <Link
                        to={card.more.to}
                        className="relative z-10 inline-flex min-h-10 items-center text-sm font-medium text-muted underline decoration-line-strong underline-offset-4 hover:text-royal hover:decoration-royal"
                      >
                        {pick(card.more.label)}
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>

        <div className="card mt-8 border-l-4 border-l-sun p-6 sm:p-8">
          <p className="kicker !text-sun-ink">{t('home.advisory.kicker')}</p>
          <h3 className="mt-1 font-display text-xl font-bold text-ink sm:text-2xl">
            {t('home.advisory.title')}
          </h3>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted sm:text-base">
            {t('home.advisory.body')}
          </p>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <Link to="/forms" className="btn btn-solid">
              {t('home.advisory.forms')}
            </Link>
            <Link to="/community-tools?tool=tide" className="btn btn-outline">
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
            <Link to="/barangays" className="btn btn-outline">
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
                <span className="block font-display text-base font-bold leading-snug text-ink [overflow-wrap:anywhere]">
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
              className="flex h-full min-h-[5.5rem] flex-col items-center justify-center rounded-[0.875rem] border border-dashed border-royal bg-royal-soft p-3.5 text-center text-sm font-semibold text-link hover:bg-royal-tint"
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
