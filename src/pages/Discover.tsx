import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import {
  CalendarDays,
  Camera,
  ExternalLink,
  History,
  Landmark as LandmarkIcon,
  MapPin,
  PartyPopper,
  Sparkles,
} from 'lucide-react';
import SEO from '../components/SEO';
import Section from '../components/ui/Section';
import SectionHeading from '../components/ui/SectionHeading';
import PhotoFigure from '../components/ui/PhotoFigure';
import PhotoHero from '../components/heritage/PhotoHero';
import HistoryTimeline from '../components/heritage/HistoryTimeline';
import PhotoCredits from '../components/heritage/PhotoCredits';
import { PHOTOS } from '../data/photos';
import {
  COASTAL_FACTS,
  FIESTA_DAYS,
  FIESTA_TIPS,
  GALLERY,
  LANDMARKS,
  MILESTONES,
} from '../data/discover';
import { useBilingual } from '../lib/bilingual';

function mapsSearchUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export default function Discover() {
  const { t } = useTranslation('common');
  const { pick } = useBilingual();

  const jumps = [
    { href: '#landmarks', label: t('discover.jump.landmarks'), icon: MapPin },
    { href: '#fiesta', label: t('discover.jump.fiesta'), icon: PartyPopper },
    { href: '#history', label: t('discover.jump.history'), icon: History },
    { href: '#gallery', label: t('discover.jump.gallery'), icon: Camera },
    {
      href: '#photo-credits',
      label: t('discover.jump.credits'),
      icon: Sparkles,
    },
  ];

  return (
    <>
      <SEO
        title={t('discover.seoTitle')}
        description={t('discover.seoDescription')}
        image={PHOTOS['obando-church-facade'].src}
      />
      <PhotoHero
        photo={PHOTOS['obando-church-facade']}
        kicker={t('discover.kicker')}
        title={t('discover.title')}
        subtitle={t('discover.subtitle')}
      >
        <a href="#fiesta" className="btn btn-solid">
          <CalendarDays className="h-4 w-4" aria-hidden />
          {t('discover.ctaFiesta')}
        </a>
        <a href="#landmarks" className="btn btn-foam">
          <MapPin className="h-4 w-4 text-lagoon" aria-hidden />
          {t('discover.ctaLandmarks')}
        </a>
      </PhotoHero>

      <nav
        aria-label={t('discover.jump.label')}
        className="border-b border-net/70 bg-sand"
      >
        <ul className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 py-3 sm:px-6">
          {jumps.map(({ href, label, icon: Icon }) => (
            <li key={href} className="shrink-0">
              <a
                href={href}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-net bg-foam px-3.5 text-sm font-semibold text-ink hover:border-lagoon hover:text-link"
              >
                <Icon className="h-4 w-4 text-lagoon" aria-hidden />
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <Section
        id="landmarks"
        labelledBy="landmarks-title"
        className="scroll-mt-28"
      >
        <SectionHeading
          id="landmarks-title"
          kicker={t('discover.landmarks.kicker')}
          title={t('discover.landmarks.title')}
          subtitle={t('discover.landmarks.subtitle')}
        />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {LANDMARKS.map(place => (
            <li key={place.id}>
              <article className="card card-lift flex h-full flex-col overflow-hidden">
                <PhotoFigure
                  photo={PHOTOS[place.photo]}
                  className="p-3 pb-0"
                  aspect="aspect-[4/3]"
                  sizes="(min-width: 1024px) 270px, (min-width: 640px) 45vw, 92vw"
                />
                <div className="flex flex-1 flex-col p-4 pt-3">
                  <p className="kicker !text-[0.68rem]">{pick(place.place)}</p>
                  <h3 className="mt-1 font-display text-lg font-semibold leading-snug text-ink">
                    {pick(place.name)}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
                    {pick(place.body)}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-net pt-3 text-sm font-semibold">
                    <a
                      href={mapsSearchUrl(place.mapsQuery)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-link hover:underline"
                    >
                      <MapPin className="h-4 w-4" aria-hidden />
                      {t('discover.landmarks.map')}
                      <span className="sr-only"> {t('a11y.newTab')}</span>
                    </a>
                    {place.barangaySlug && (
                      <Link
                        to={`/barangays/${place.barangaySlug}`}
                        className="text-link hover:underline"
                      >
                        {t('discover.landmarks.barangay')}
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        id="fiesta"
        tone="foam"
        labelledBy="fiesta-title"
        className="scroll-mt-28"
      >
        <SectionHeading
          id="fiesta-title"
          kicker={t('discover.fiesta.kicker')}
          title={t('discover.fiesta.title')}
          subtitle={t('discover.fiesta.subtitle')}
        />
        <ol className="grid gap-5 lg:grid-cols-3">
          {FIESTA_DAYS.map(day => (
            <li key={day.saint}>
              <article className="card card-lift flex h-full flex-col overflow-hidden">
                <PhotoFigure
                  photo={PHOTOS[day.photo]}
                  className="p-3 pb-0"
                  sizes="(min-width: 1024px) 360px, 92vw"
                />
                <div className="flex flex-1 flex-col p-5 pt-3">
                  <div className="flex items-center gap-2">
                    <span className="pill bg-fiesta text-white">
                      {t('discover.fiesta.day', { day: day.day })}
                    </span>
                    <span className="font-display text-lg font-semibold text-ink">
                      {pick(day.date)}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-xl font-semibold text-ink">
                    {day.saint}
                  </h3>
                  <p className="text-sm font-semibold text-link">
                    {pick(day.role)}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {pick(day.body)}
                  </p>
                </div>
              </article>
            </li>
          ))}
        </ol>

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-5">
          <div className="card p-5 sm:p-6 lg:col-span-3">
            <h3 className="font-display text-xl font-semibold text-ink">
              {t('discover.fiesta.tipsTitle')}
            </h3>
            <ul className="mt-4 space-y-3">
              {FIESTA_TIPS.map(tip => (
                <li
                  key={tip.en}
                  className="flex gap-3 text-sm leading-relaxed text-ink"
                >
                  <span
                    className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-sun"
                    aria-hidden
                  />
                  {pick(tip)}
                </li>
              ))}
            </ul>
            <p className="mt-5 rounded-xl bg-sand p-3 text-sm text-muted">
              {t('discover.fiesta.schedule')}
            </p>
          </div>
          <PhotoFigure
            photo={PHOTOS['fiesta-churchyard']}
            className="lg:col-span-2"
            aspect="aspect-[3/2]"
            sizes="(min-width: 1024px) 420px, 92vw"
          />
        </div>
      </Section>

      <Section id="history" labelledBy="history-title" className="scroll-mt-28">
        <SectionHeading
          id="history-title"
          kicker={t('discover.history.kicker')}
          title={t('discover.history.title')}
          subtitle={t('discover.history.subtitle')}
        />
        <dl className="mb-10 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {COASTAL_FACTS.map(fact => (
            <div key={fact.label.en} className="card p-4">
              <dt className="sr-only">{pick(fact.label)}</dt>
              <dd className="font-display text-3xl font-semibold text-lagoon">
                {fact.value}
              </dd>
              <dd className="mt-1 text-sm leading-snug text-muted">
                {pick(fact.label)}
              </dd>
            </div>
          ))}
        </dl>
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <HistoryTimeline milestones={MILESTONES} />
          </div>
          <aside className="space-y-6 lg:col-span-5">
            <div className="card p-5">
              <div className="flex items-center gap-2">
                <LandmarkIcon className="h-5 w-5 text-lagoon" aria-hidden />
                <h3 className="font-display text-lg font-semibold text-ink">
                  {t('discover.history.coastalTitle')}
                </h3>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {t('discover.history.coastalBody')}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <PhotoFigure
                photo={PHOTOS['town-nhc-marker']}
                aspect="aspect-[3/4]"
                sizes="(min-width: 1024px) 220px, 45vw"
              />
              <PhotoFigure
                photo={PHOTOS['church-nhi-marker']}
                aspect="aspect-[3/4]"
                sizes="(min-width: 1024px) 220px, 45vw"
              />
            </div>
            <PhotoFigure
              photo={PHOTOS['paco-fishponds']}
              aspect="aspect-[16/10]"
              sizes="(min-width: 1024px) 460px, 92vw"
            />
            <p className="text-xs leading-relaxed text-muted">
              {t('discover.history.sources')}{' '}
              <a
                href="https://en.wikipedia.org/wiki/Obando,_Bulacan"
                target="_blank"
                rel="noreferrer"
                className="text-link hover:underline"
              >
                Wikipedia
              </a>
              {' · '}
              <a
                href="https://en.wikipedia.org/wiki/Obando_Fertility_Rites"
                target="_blank"
                rel="noreferrer"
                className="text-link hover:underline"
              >
                Obando Fertility Rites
              </a>
              {' · '}
              <a
                href="https://en.wikipedia.org/wiki/Obando_Church"
                target="_blank"
                rel="noreferrer"
                className="text-link hover:underline"
              >
                Obando Church
              </a>
            </p>
          </aside>
        </div>
      </Section>

      <Section
        id="gallery"
        tone="foam"
        labelledBy="gallery-title"
        className="scroll-mt-28"
      >
        <SectionHeading
          id="gallery-title"
          kicker={t('discover.gallery.kicker')}
          title={t('discover.gallery.title')}
          subtitle={t('discover.gallery.subtitle')}
        />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {GALLERY.map(id => (
            <li key={id}>
              <PhotoFigure
                photo={PHOTOS[id]}
                caption={pick(PHOTOS[id].alt)}
                sizes="(min-width: 1024px) 360px, (min-width: 640px) 45vw, 92vw"
              />
            </li>
          ))}
        </ul>
      </Section>

      <Section
        id="photo-credits"
        labelledBy="credits-title"
        className="scroll-mt-28"
      >
        <SectionHeading
          id="credits-title"
          kicker={t('photos.kicker')}
          title={t('photos.title')}
        />
        <PhotoCredits />
        <p className="mt-6 text-sm text-muted">
          <a
            href="https://commons.wikimedia.org/wiki/Category:Obando,_Bulacan"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-link hover:underline"
          >
            {t('photos.commons')}
            <ExternalLink className="h-3.5 w-3.5" aria-hidden />
          </a>
        </p>
      </Section>
    </>
  );
}
