import type { KeyboardEvent } from 'react';
import { Link, useSearchParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Building2,
  ExternalLink,
  Info,
  Map,
  MessageSquare,
  Phone,
  Waves,
} from 'lucide-react';
import TideWeatherWidget from '../components/tools/TideWeatherWidget';
import EvacuationMap from '../components/tools/EvacuationMap';
import BetterGovHotlines from '../components/tools/BetterGovHotlines';
import Section from '../components/ui/Section';
import Breadcrumbs from '../components/ui/Breadcrumbs';
import PageHeader from '../components/ui/PageHeader';
import PhotoFigure from '../components/ui/PhotoFigure';
import SEO from '../components/SEO';
import { PHOTOS } from '../data/photos';
import { FIESTA_DAYS, FIESTA_TIPS } from '../data/discover';
import { type Bi, useBilingual } from '../lib/bilingual';
import { cn } from '../lib/utils';

type ToolTab = 'tide' | 'map' | 'hotlines' | 'heritage';
const TABS: ToolTab[] = ['tide', 'map', 'hotlines', 'heritage'];
const TAB_ICONS = {
  tide: Waves,
  map: Map,
  hotlines: Phone,
  heritage: BookOpen,
};

interface TideLevel {
  level: Bi;
  title: Bi;
  body: Bi;
  tone: string;
}

const TIDE_LEVELS: TideLevel[] = [
  {
    level: { en: 'Normal tide (< 1.0 m)', fil: 'Normal na tide (< 1.0 m)' },
    title: { en: 'Roads passable', fil: 'Madadaanan ang kalsada' },
    body: {
      en: 'Main national and municipal roads (J.P. Rizal St., the Paliwas corridor) stay dry and open to light vehicles.',
      fil: 'Tuyo at bukas sa magagaang sasakyan ang mga pangunahing kalsada (J.P. Rizal St., Paliwas corridor).',
    },
    tone: 'border-l-lagoon',
  },
  {
    level: {
      en: 'Moderate tide (1.0–1.4 m)',
      fil: 'Katamtamang tide (1.0–1.4 m)',
    },
    title: {
      en: 'Caution for low cars',
      fil: 'Mag-ingat ang mabababang kotse',
    },
    body: {
      en: 'Gutter- to ankle-deep water along the rivers in Tawiran, Paco, and Salambao. Plan another route.',
      fil: 'Tubig hanggang gutter o bukung-bukong sa tabing-ilog ng Tawiran, Paco, at Salambao. Maghanap ng ibang ruta.',
    },
    tone: 'border-l-sun',
  },
  {
    level: {
      en: 'Spring or storm tide (> 1.5 m)',
      fil: 'Spring o storm tide (> 1.5 m)',
    },
    title: { en: 'Flood advisory', fil: 'Abiso sa baha' },
    body: {
      en: 'Widespread road flooding. Coastal barangays may need boats. Follow MDRRMO Obando bulletins.',
      fil: 'Malawakang baha sa kalsada. Maaaring kailanganin ng bangka sa mga barangay sa baybayin. Sundan ang abiso ng MDRRMO Obando.',
    },
    tone: 'border-l-fiesta',
  },
];

interface Hotline {
  title: Bi;
  tel: string;
  desc: Bi;
}

const MUNICIPAL_HOTLINES: Hotline[] = [
  {
    title: { en: 'Obando Rescue / MDRRMO', fil: 'Obando Rescue / MDRRMO' },
    tel: '(02) 8281-5816',
    desc: {
      en: 'Disaster response, flood rescue, ambulance',
      fil: 'Tugon sa sakuna, rescue sa baha, ambulansiya',
    },
  },
  {
    title: {
      en: 'Obando Police Station (PNP)',
      fil: 'Obando Police Station (PNP)',
    },
    tel: '(02) 8292-2043',
    desc: {
      en: 'Peace and order, emergency patrols',
      fil: 'Kapayapaan at kaayusan, patrol sa emerhensiya',
    },
  },
  {
    title: {
      en: 'Bureau of Fire Protection (BFP Obando)',
      fil: 'Bureau of Fire Protection (BFP Obando)',
    },
    tel: '(02) 8299-7996',
    desc: {
      en: 'Fires and hazardous chemical response',
      fil: 'Sunog at tugon sa mapanganib na kemikal',
    },
  },
  {
    title: {
      en: 'Obando Rural Health Unit (RHU)',
      fil: 'Obando Rural Health Unit (RHU)',
    },
    tel: '(02) 8332-2744',
    desc: {
      en: 'Free consultations, vaccines, maternal care',
      fil: 'Libreng konsulta, bakuna, pangangalaga sa ina',
    },
  },
  {
    title: {
      en: 'Mayor’s Office / Public Information',
      fil: 'Tanggapan ng Mayor / Impormasyon',
    },
    tel: '(02) 8277-1356',
    desc: {
      en: 'Municipal administration and citizen help',
      fil: 'Pangangasiwa ng bayan at tulong sa mamamayan',
    },
  },
];

const NATIONAL_HOTLINES: Hotline[] = [
  {
    title: {
      en: 'National Emergency Hotline',
      fil: 'National Emergency Hotline',
    },
    tel: '911',
    desc: { en: 'Nationwide dispatch', fil: 'Pambansang dispatch' },
  },
  {
    title: { en: 'MERALCO', fil: 'MERALCO' },
    tel: '16211',
    desc: {
      en: 'Power outages, downed lines, sparking transformers',
      fil: 'Brownout, bumagsak na kawad, kumikislap na transformer',
    },
  },
  {
    title: { en: 'Maynilad Water', fil: 'Maynilad Water' },
    tel: '1626',
    desc: {
      en: 'Water interruptions, low pressure, leaks',
      fil: 'Walang tubig, mahinang tulo, tagas',
    },
  },
  {
    title: { en: 'Philippine Red Cross', fil: 'Philippine Red Cross' },
    tel: '143',
    desc: {
      en: 'Blood, disaster relief, first aid',
      fil: 'Dugo, tulong sa sakuna, first aid',
    },
  },
  {
    title: { en: 'DILG Public Assistance', fil: 'DILG Public Assistance' },
    tel: '(02) 8876-3454',
    desc: {
      en: 'Local government concerns and inquiries',
      fil: 'Usapin at tanong tungkol sa pamahalaang lokal',
    },
  },
];

export default function CommunityTools() {
  const { t } = useTranslation('common');
  const { pick } = useBilingual();
  const [params, setParams] = useSearchParams();
  const requested = params.get('tool') as ToolTab | null;
  const activeTab: ToolTab =
    requested && TABS.includes(requested) ? requested : 'tide';

  const selectTab = (tab: ToolTab) => {
    setParams(tab === 'tide' ? {} : { tool: tab }, { replace: true });
  };

  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    const index = TABS.indexOf(activeTab);
    let next: ToolTab | null = null;
    if (event.key === 'ArrowRight') next = TABS[(index + 1) % TABS.length];
    if (event.key === 'ArrowLeft')
      next = TABS[(index - 1 + TABS.length) % TABS.length];
    if (event.key === 'Home') next = TABS[0];
    if (event.key === 'End') next = TABS[TABS.length - 1];
    if (!next) return;
    event.preventDefault();
    selectTab(next);
    document.getElementById(`tool-tab-${next}`)?.focus();
  };

  return (
    <>
      <SEO
        title={pick({
          en: 'Community tools - Obando, Bulacan',
          fil: 'Mga kasangkapan ng komunidad - Obando, Bulacan',
        })}
        description="High tide and flood advisories, an evacuation map, emergency hotlines, and a guide to the Obando fertility dance for residents of Obando, Bulacan."
        keywords="Obando community tools, high tide obando, obando flood advisory, obando hotlines, obando fertility dance guide"
      />
      <Section className="py-10 sm:py-12">
        <Breadcrumbs className="mb-6" />
        <PageHeader
          kicker={pick({ en: 'Civic tools', fil: 'Mga kasangkapang sibiko' })}
          title={pick({
            en: 'Obando community tools',
            fil: 'Mga kasangkapan ng komunidad',
          })}
        >
          {pick({
            en: 'Everyday help for a bay town: tide and flood watch, where to evacuate, who to call, and how to join the May fiesta.',
            fil: 'Pang-araw-araw na tulong para sa bayang baybayin: bantay sa tide at baha, saan lilikas, sino ang tatawagan, at paano makiisa sa pista tuwing Mayo.',
          })}
        </PageHeader>

        <div
          className="mb-8 flex overflow-x-auto border-b border-net"
          role="tablist"
          aria-label={t('tools.tabs')}
        >
          {TABS.map(id => {
            const Icon = TAB_ICONS[id];
            const selected = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                id={`tool-tab-${id}`}
                aria-selected={selected}
                aria-controls={`tool-panel-${id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => selectTab(id)}
                onKeyDown={onTabKey}
                className={cn(
                  'flex min-h-12 items-center gap-2 whitespace-nowrap border-b-2 px-4 text-sm font-semibold',
                  selected
                    ? 'border-lagoon text-link'
                    : 'border-transparent text-muted hover:text-ink'
                )}
              >
                <Icon className="h-4 w-4" aria-hidden />
                {t(`tools.${id}`)}
              </button>
            );
          })}
        </div>

        {activeTab === 'tide' && (
          <div
            className="space-y-6"
            role="tabpanel"
            id="tool-panel-tide"
            aria-labelledby="tool-tab-tide"
          >
            <TideWeatherWidget />
            <div className="card flex items-start gap-3 border-l-4 border-l-sun p-5 sm:p-6">
              <AlertTriangle
                className="mt-0.5 h-6 w-6 shrink-0 text-sun"
                aria-hidden
              />
              <div>
                <h3 className="mb-1 font-semibold text-ink">
                  {pick({
                    en: 'Why sunny days can still flood',
                    fil: 'Bakit bumabaha kahit maaraw',
                  })}
                </h3>
                <p className="text-sm leading-relaxed text-muted">
                  {pick({
                    en: 'Obando borders Manila Bay and sits on the Paliwas and Marilao river systems. Astronomical high tides often reach low roads in Binuangan, Tawiran, Salambao, and Lawa even without rain.',
                    fil: 'Kahangganan ng Obando ang Manila Bay at nasa sistema ito ng ilog Paliwas at Marilao. Madalas umabot ang astronomical high tide sa mababang kalsada ng Binuangan, Tawiran, Salambao, at Lawa kahit walang ulan.',
                  })}
                </p>
              </div>
            </div>

            <ul className="grid gap-4 md:grid-cols-3">
              {TIDE_LEVELS.map(level => (
                <li
                  key={level.level.en}
                  className={cn('card border-l-4 p-5', level.tone)}
                >
                  <p className="kicker !text-muted">{pick(level.level)}</p>
                  <h4 className="mt-2 font-semibold text-ink">
                    {pick(level.title)}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {pick(level.body)}
                  </p>
                </li>
              ))}
            </ul>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="card p-5 sm:p-6">
                <h4 className="mb-3 flex items-center gap-2 font-semibold text-ink">
                  <Info className="h-4 w-4 text-link" aria-hidden />
                  {pick({
                    en: 'Where to get live bulletins',
                    fil: 'Saan makakukuha ng live na abiso',
                  })}
                </h4>
                <ul className="space-y-2 text-sm text-muted">
                  <li>
                    <strong className="text-ink">MDRRMO Obando:</strong>{' '}
                    {pick({
                      en: 'Facebook updates and hotline',
                      fil: 'Update sa Facebook at hotline',
                    })}{' '}
                    <a
                      href="tel:+63282815816"
                      className="font-mono font-semibold text-link"
                    >
                      (02) 8281-5816
                    </a>
                  </li>
                  <li>
                    <strong className="text-ink">NAMRIA:</strong>{' '}
                    {pick({
                      en: 'Manila Bay tide tables',
                      fil: 'Talaan ng tide sa Manila Bay',
                    })}
                  </li>
                  <li>
                    <strong className="text-ink">PAGASA:</strong>{' '}
                    {pick({
                      en: 'Rainfall warnings and monsoon advisories',
                      fil: 'Babala sa ulan at abiso sa habagat',
                    })}
                  </li>
                </ul>
              </div>
              <Link
                to="/transparency?category=flood"
                className="card card-lift group flex flex-col p-5 sm:p-6"
              >
                <span className="icon-tile mb-3" aria-hidden>
                  <Building2 className="h-5 w-5" />
                </span>
                <span className="font-semibold text-ink group-hover:text-link">
                  {pick({
                    en: 'Flood-control projects in Obando',
                    fil: 'Mga proyektong kontra-baha sa Obando',
                  })}
                </span>
                <span className="mt-1 text-sm leading-relaxed text-muted">
                  {pick({
                    en: 'See every DPWH river wall, dike, and pumping station contract on record, with progress and cost.',
                    fil: 'Tingnan ang bawat kontrata ng DPWH sa pader sa ilog, dike, at pumping station, kasama ang progreso at halaga.',
                  })}
                </span>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-link">
                  {pick({
                    en: 'Open the dashboard',
                    fil: 'Buksan ang dashboard',
                  })}
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </span>
              </Link>
            </div>
          </div>
        )}

        {activeTab === 'map' && (
          <div
            role="tabpanel"
            id="tool-panel-map"
            aria-labelledby="tool-tab-map"
          >
            <EvacuationMap />
          </div>
        )}

        {activeTab === 'hotlines' && (
          <div
            className="space-y-6"
            role="tabpanel"
            id="tool-panel-hotlines"
            aria-labelledby="tool-tab-hotlines"
          >
            <div className="grid gap-6 md:grid-cols-2">
              <HotlineList
                title={pick({
                  en: 'Municipal emergency services',
                  fil: 'Serbisyong pang-emerhensiya ng bayan',
                })}
                items={MUNICIPAL_HOTLINES}
                alert
              />
              <HotlineList
                title={pick({
                  en: 'Utility and national hotlines',
                  fil: 'Hotline ng utility at pambansa',
                })}
                items={NATIONAL_HOTLINES}
              />
            </div>
            <BetterGovHotlines />
          </div>
        )}

        {activeTab === 'heritage' && (
          <div
            className="space-y-8"
            role="tabpanel"
            id="tool-panel-heritage"
            aria-labelledby="tool-tab-heritage"
          >
            <div className="card grid gap-6 overflow-hidden p-5 sm:p-6 lg:grid-cols-5 lg:items-center">
              <div className="lg:col-span-3">
                <p className="kicker !text-fiesta">
                  {pick({
                    en: 'Every May 17, 18, and 19',
                    fil: 'Tuwing Mayo 17, 18, at 19',
                  })}
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
                  {pick({
                    en: 'The Obando fertility dance',
                    fil: 'Ang Sayaw sa Obando',
                  })}
                </h2>
                <p className="mt-3 leading-relaxed text-muted">
                  {pick({
                    en: 'For three days, devotees dance the fandango behind the town’s patron saints, from the San Pascual Baylón Parish and National Shrine of Our Lady of Salambao through the town proper. It is one of the best-known folk Catholic traditions in the country.',
                    fil: 'Tatlong araw na sumasayaw ng fandango ang mga deboto kasunod ng mga patron ng bayan, mula sa Parokya ni San Pascual Baylón at Pambansang Dambana ng Mahal na Birhen ng Salambao sa buong kabayanan. Isa ito sa pinakakilalang tradisyong Katolikong-bayan sa bansa.',
                  })}
                </p>
                <Link to="/discover#fiesta" className="btn btn-solid mt-5">
                  {pick({
                    en: 'Full 3-day fiesta guide',
                    fil: 'Buong gabay sa 3-araw na pista',
                  })}
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
              <PhotoFigure
                photo={PHOTOS['fiesta-banners']}
                className="lg:col-span-2"
                sizes="(min-width: 1024px) 420px, 92vw"
              />
            </div>

            <ol className="grid gap-5 md:grid-cols-3">
              {FIESTA_DAYS.map(day => (
                <li key={day.saint}>
                  <article className="card card-lift flex h-full flex-col overflow-hidden">
                    <PhotoFigure
                      photo={PHOTOS[day.photo]}
                      className="p-3 pb-0"
                      sizes="(min-width: 768px) 360px, 92vw"
                    />
                    <div className="flex flex-1 flex-col p-5 pt-3">
                      <p className="pill w-fit bg-fiesta text-white">
                        {pick(day.date)}
                      </p>
                      <h3 className="mt-3 font-display text-lg font-semibold text-ink">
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

            <div className="grid gap-5 lg:grid-cols-3">
              <div className="card p-5 sm:p-6 lg:col-span-2">
                <h3 className="font-semibold text-ink">
                  {pick({
                    en: 'Tips for devotees and visitors',
                    fil: 'Payo sa mga deboto at bisita',
                  })}
                </h3>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
                  {FIESTA_TIPS.map(tip => (
                    <li key={tip.en} className="flex gap-2">
                      <span
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sun"
                        aria-hidden
                      />
                      {pick(tip)}
                    </li>
                  ))}
                </ul>
              </div>
              <PhotoFigure
                photo={PHOTOS['museo-de-la-parroquia']}
                caption={pick({
                  en: 'Museo de la Parroquia, on the church grounds.',
                  fil: 'Museo de la Parroquia, sa bakuran ng simbahan.',
                })}
                sizes="(min-width: 1024px) 360px, 92vw"
              />
            </div>
          </div>
        )}

        <div className="on-bay mt-12 flex flex-col items-start justify-between gap-6 rounded-3xl bg-bay p-6 text-on-bay sm:p-8 md:flex-row md:items-center">
          <div>
            <h3 className="mb-1 font-display text-xl font-semibold">
              {pick({
                en: 'Have an idea for a new Obando tool?',
                fil: 'May ideya para sa bagong kasangkapan?',
              })}
            </h3>
            <p className="max-w-xl text-sm text-on-bay/80 sm:text-base">
              {pick({
                en: 'Better Obando is built by volunteers. Share public data, correct a hotline, or help build a feature.',
                fil: 'Gawa ng mga boluntaryo ang Better Obando. Magbahagi ng pampublikong datos, itama ang hotline, o tumulong gumawa ng feature.',
              })}
            </p>
          </div>
          <a
            href="https://bettergov.ph/join-us"
            target="_blank"
            rel="noreferrer"
            className="btn btn-solid shrink-0"
          >
            <MessageSquare className="h-4 w-4" aria-hidden />
            {pick({ en: 'Join or suggest', fil: 'Sumali o magmungkahi' })}
            <ExternalLink className="h-3.5 w-3.5" aria-hidden />
          </a>
        </div>
      </Section>
    </>
  );
}

function HotlineList({
  title,
  items,
  alert,
}: {
  title: string;
  items: Hotline[];
  alert?: boolean;
}) {
  const { pick } = useBilingual();
  return (
    <div
      className={cn('card p-5 sm:p-6', alert && 'border-t-4 border-t-fiesta')}
    >
      <h3
        className={cn(
          'mb-4 flex items-center gap-2 font-semibold',
          alert ? 'text-fiesta' : 'text-link'
        )}
      >
        <Phone className="h-5 w-5" aria-hidden />
        {title}
      </h3>
      <ul className="space-y-2">
        {items.map(item => (
          <li
            key={item.tel}
            className="rounded-xl border border-net bg-shore/60 px-3 py-2.5"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-semibold text-ink">
                {pick(item.title)}
              </span>
              <a
                href={`tel:${item.tel.replace(/[^0-9]/g, '')}`}
                className="inline-flex min-h-9 shrink-0 items-center font-mono text-sm font-bold text-link hover:underline"
              >
                {item.tel}
              </a>
            </div>
            <p className="text-xs text-muted">{pick(item.desc)}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
