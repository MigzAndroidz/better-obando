import React from 'react';
import Hero from '../components/sections/Hero';
import ServicesSection from '../components/home/ServicesSection';
import GovernmentActivitySection from '../components/home/GovernmentActivitySection';
import SEO from '../components/SEO';
import Section from '../components/ui/Section';
import { Link } from 'react-router';
import {
  MapPin,
  Waves,
  PhoneCall,
  ArrowRight,
  Briefcase,
  FileCheck,
  HeartPulse,
  Users2,
  Calendar,
  ExternalLink,
} from 'lucide-react';
import { OBANDO_BARANGAYS } from '../data/barangays';

const Home: React.FC = () => {
  return (
    <>
      <SEO
        title="BetterObando | Community portal for Obando"
        description="Official community portal for the Municipality of Obando, Bulacan. Access government services, municipal forms, 11 barangay directories, high tide advisories, and local information."
        keywords="BetterObando, Obando Bulacan, Municipality of Obando, Obando services, Obando barangays, Obando fertility dance, high tide obando, obando business permit"
      />
      <div>
        <Hero />

        <Section className="pt-6 pb-4 sm:pt-8">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Link
              to="/community-tools"
              className="group rounded-3xl border border-net bg-foam p-5 hover:border-lagoon"
            >
              <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-shore text-lagoon">
                <Waves className="h-5 w-5" aria-hidden />
              </div>
              <p className="text-sm font-semibold text-link">Coastal Watch</p>
              <h2 className="mt-1 flex items-center gap-1 font-display text-xl font-semibold text-ink">
                High Tide & Flood Advisory
                <ArrowRight className="h-4 w-4 opacity-0 transition group-hover:opacity-100" />
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Manila Bay tide forecasts, riverside road advisories, and MDRRMO
                flood monitoring.
              </p>
            </Link>

            <Link
              to="/barangays"
              className="group rounded-3xl border border-net bg-foam p-5 hover:border-lagoon"
            >
              <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-shore text-lagoon">
                <MapPin className="h-5 w-5" aria-hidden />
              </div>
              <p className="text-sm font-semibold text-link">Local Directory</p>
              <h2 className="mt-1 flex items-center gap-1 font-display text-xl font-semibold text-ink">
                The 11 Barangays of Obando
                <ArrowRight className="h-4 w-4 opacity-0 transition group-hover:opacity-100" />
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Hall locations, phone numbers, and designated evacuation
                shelters across all 11 barangays.
              </p>
            </Link>

            <Link
              to="/community-tools"
              className="group rounded-3xl border border-net bg-foam p-5 hover:border-fiesta"
            >
              <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-shore text-fiesta">
                <PhoneCall className="h-5 w-5" aria-hidden />
              </div>
              <p className="text-sm font-semibold text-fiesta">
                Emergency Assistance
              </p>
              <h2 className="mt-1 flex items-center gap-1 font-display text-xl font-semibold text-ink">
                Obando Emergency Directory
                <ArrowRight className="h-4 w-4 opacity-0 transition group-hover:opacity-100" />
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Verified dispatch hotlines for MDRRMO Rescue, Obando Police, BFP
                Fire, and RHU Health.
              </p>
            </Link>
          </div>
        </Section>

        <Section className="py-8 sm:py-12">
          <div className="mb-6 max-w-3xl">
            <p className="text-sm font-semibold text-link">
              Citizen Frontline Services
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
              Common Government Services & Applications
            </h2>
            <p className="mt-2 text-base text-muted">
              Direct access to the most requested municipal procedures at the
              Obando Municipal Hall in Brgy. Paliwas.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <article className="flex flex-col justify-between rounded-3xl border border-net bg-foam p-5">
              <div>
                <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-shore text-lagoon">
                  <Briefcase className="h-5 w-5" aria-hidden />
                </div>
                <h3 className="font-display text-lg font-semibold text-ink">
                  Business & Mayor&apos;s Permits
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Step-by-step requirements for registering a new business, BOSS
                  annual renewals, and commercial licenses through BPLO Obando.
                </p>
              </div>
              <div className="mt-4 space-y-1 border-t border-net pt-3">
                <Link
                  to="/services/business/apply-for-barangay-clearance-and-mayors-business-permits"
                  className="flex min-h-11 items-center justify-between text-sm font-semibold text-link"
                >
                  New Business Permit Guide <span aria-hidden>→</span>
                </Link>
                <Link
                  to="/forms"
                  className="flex min-h-11 items-center justify-between text-sm font-medium text-muted hover:text-link"
                >
                  Download BPLO Forms <span aria-hidden>→</span>
                </Link>
              </div>
            </article>

            <article className="flex flex-col justify-between rounded-3xl border border-net bg-foam p-5">
              <div>
                <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-shore text-lagoon">
                  <FileCheck className="h-5 w-5" aria-hidden />
                </div>
                <h3 className="font-display text-lg font-semibold text-ink">
                  Civil Registry & Records
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Certified true copies of Birth, Marriage, and Death
                  certificates, marriage licenses, and delayed registration at
                  the Municipal Civil Registrar.
                </p>
              </div>
              <div className="mt-4 space-y-1 border-t border-net pt-3">
                <Link
                  to="/forms"
                  className="flex min-h-11 items-center justify-between text-sm font-semibold text-link"
                >
                  Request Civil Certificates <span aria-hidden>→</span>
                </Link>
                <Link
                  to="/forms"
                  className="flex min-h-11 items-center justify-between text-sm font-medium text-muted hover:text-link"
                >
                  Marriage License Filing <span aria-hidden>→</span>
                </Link>
              </div>
            </article>

            <article className="flex flex-col justify-between rounded-3xl border border-net bg-foam p-5">
              <div>
                <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-shore text-fiesta">
                  <HeartPulse className="h-5 w-5" aria-hidden />
                </div>
                <h3 className="font-display text-lg font-semibold text-ink">
                  Public Health & Vaccines
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Free medical check-ups, infant immunizations, maternal care,
                  animal bite anti-rabies, and medicines at the Rural Health
                  Unit (RHU Paliwas).
                </p>
              </div>
              <div className="mt-4 space-y-1 border-t border-net pt-3">
                <Link
                  to="/services/health-services/get-free-check-ups-basic-medicines-and-vaccines"
                  className="flex min-h-11 items-center justify-between text-sm font-semibold text-link"
                >
                  RHU Clinic Hours & Vaccines <span aria-hidden>→</span>
                </Link>
                <Link
                  to="/services/health-services/access-maternal-care-and-child-immunization"
                  className="flex min-h-11 items-center justify-between text-sm font-medium text-muted hover:text-link"
                >
                  Maternal Care Program <span aria-hidden>→</span>
                </Link>
              </div>
            </article>

            <article className="flex flex-col justify-between rounded-3xl border border-net bg-foam p-5">
              <div>
                <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-shore text-lagoon">
                  <Users2 className="h-5 w-5" aria-hidden />
                </div>
                <h3 className="font-display text-lg font-semibold text-ink">
                  Social Welfare & Senior Aid
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Senior Citizen ID (OSCA), PWD cards, Solo Parent
                  accreditation, and emergency AICS financial assistance through
                  the MSWDO.
                </p>
              </div>
              <div className="mt-4 space-y-1 border-t border-net pt-3">
                <Link
                  to="/forms"
                  className="flex min-h-11 items-center justify-between text-sm font-semibold text-link"
                >
                  Senior Citizen ID Filing <span aria-hidden>→</span>
                </Link>
                <Link
                  to="/forms"
                  className="flex min-h-11 items-center justify-between text-sm font-medium text-muted hover:text-link"
                >
                  PWD ID Requirements <span aria-hidden>→</span>
                </Link>
              </div>
            </article>
          </div>
        </Section>

        <Section className="py-4">
          <div className="rounded-3xl border border-net border-l-4 border-l-fiesta bg-foam p-6 sm:p-8">
            <p className="text-sm font-semibold text-fiesta">
              Municipal Public Advisory
            </p>
            <h2 className="mt-1 font-display text-xl font-semibold text-ink sm:text-2xl">
              Annual Business One-Stop Shop (BOSS) & High Tide Advisory Notice
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted sm:text-base">
              Renewals for business permits take place at the Paliwas Municipal
              Gymnasium every January. For residents commuting during full moon
              and new moon spring tides, please review the daily astronomical
              tide advisory before traveling along riverside roads.
            </p>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <Link to="/forms" className="btn btn-solid">
                View Renewal Forms
              </Link>
              <Link to="/community-tools" className="btn btn-foam">
                Check Tide Levels
              </Link>
            </div>
          </div>
        </Section>

        <ServicesSection />

        <Section className="border-y border-net bg-foam py-10 sm:py-14">
          <div className="mb-6 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-link">Bayan ng Obando</p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
                Explore the 11 Barangays of Obando
              </h2>
              <p className="mt-2 text-base text-muted">
                From coastal fishpond communities along Manila Bay to the
                historic town center and commercial gateways.
              </p>
            </div>
            <Link
              to="/barangays"
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-link"
            >
              View Complete Barangays Directory
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {OBANDO_BARANGAYS.map(b => (
              <Link
                key={b.slug}
                to={`/barangays/${b.slug}`}
                className="block rounded-2xl border border-net bg-sand p-3.5 text-left hover:border-lagoon"
              >
                <div className="mb-1 truncate text-xs font-semibold text-link">
                  {b.classification.split('/')[0].trim()}
                </div>
                <div className="truncate font-display text-base font-semibold text-ink">
                  {b.name}
                </div>
                <div className="mt-1 truncate text-xs text-muted">
                  {b.hallAddress.split(',')[0]}
                </div>
              </Link>
            ))}
            <Link
              to="/barangays"
              className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-lagoon bg-shore p-3.5 text-center text-sm font-semibold text-link"
            >
              <span>View All 11 Barangays</span>
              <ArrowRight className="mt-1 h-4 w-4" aria-hidden />
            </Link>
          </div>
        </Section>

        <Section className="py-10 sm:py-14">
          <div className="relative overflow-hidden rounded-3xl bg-bay p-6 text-on-bay on-bay sm:p-10">
            <div className="salambao pointer-events-none absolute inset-0" />
            <div className="sun-disc" aria-hidden />
            <div className="relative max-w-2xl space-y-4">
              <p className="inline-flex items-center gap-2 text-sm font-semibold text-sun">
                <Calendar className="h-4 w-4" aria-hidden />
                Historic Cultural Heritage
              </p>
              <h2 className="font-display text-2xl font-semibold leading-tight sm:text-3xl">
                Sayaw sa Obando: Faith, Culture, and Coastal Tradition
              </h2>
              <p className="text-sm leading-relaxed text-on-bay/85 sm:text-base">
                Celebrated annually on <strong>May 17, 18, and 19</strong> at
                the historic San Pascual Baylon Parish in Brgy. Pag-asa
                (Poblacion), the Obando Fertility Dance honors patron saints San
                Pascual Baylon, Santa Clara de Asis, and Nuestra Señora de
                Salambao — drawing pilgrims from across the nation and
                celebrating the town&apos;s vibrant fishing and cultural legacy.
              </p>
              <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:flex-wrap">
                <Link to="/community-tools" className="btn btn-solid">
                  Read Pilgrim & Festival Guide
                </Link>
                <a
                  href="https://obando.gov.ph"
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-foam"
                >
                  Official Municipal Site
                  <ExternalLink className="h-4 w-4" aria-hidden />
                </a>
              </div>
            </div>
          </div>
        </Section>

        <GovernmentActivitySection />
      </div>
    </>
  );
};

export default Home;
