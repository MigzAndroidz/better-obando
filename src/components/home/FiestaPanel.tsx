import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { CalendarDays, Compass } from 'lucide-react';
import Section from '../ui/Section';
import PhotoFigure from '../ui/PhotoFigure';
import { PHOTOS } from '../../data/photos';
import { FIESTA_DAYS } from '../../data/discover';
import { useBilingual } from '../../lib/bilingual';

export default function FiestaPanel() {
  const { t } = useTranslation('common');
  const { pick } = useBilingual();
  return (
    <Section labelledBy="fiesta-heading">
      <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <p className="kicker inline-flex items-center gap-2 !text-fiesta">
            <CalendarDays className="h-4 w-4" aria-hidden />
            {t('home.fiesta.kicker')}
          </p>
          <h2
            id="fiesta-heading"
            className="mt-2 font-display text-[2rem] font-semibold leading-tight tracking-tight text-ink sm:text-4xl"
          >
            {t('home.fiesta.title')}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted">
            {t('home.fiesta.body')}
          </p>
          <ol className="mt-6 space-y-2">
            {FIESTA_DAYS.map(day => (
              <li
                key={day.saint}
                className="flex items-center gap-3 rounded-2xl border border-net bg-foam px-3 py-2.5"
              >
                <span className="inline-flex h-11 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-fiesta text-white">
                  <span className="text-[10px] font-semibold uppercase leading-none tracking-wider">
                    {pick(day.date).split(' ')[0]}
                  </span>
                  <span className="font-display text-lg font-semibold leading-none">
                    {pick(day.date).split(' ')[1]}
                  </span>
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold text-ink">
                    {day.saint}
                  </span>
                  <span className="block text-sm text-muted">
                    {pick(day.role)}
                  </span>
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <Link to="/discover#fiesta" className="btn btn-solid">
              <Compass className="h-4 w-4" aria-hidden />
              {t('home.fiesta.cta')}
            </Link>
            <Link to="/discover" className="btn btn-foam">
              {t('home.fiesta.discover')}
            </Link>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 lg:col-span-7">
          <PhotoFigure
            photo={PHOTOS['fiesta-crowd']}
            className="col-span-2"
            aspect="aspect-[16/9]"
            sizes="(min-width: 1024px) 640px, 92vw"
          />
          <PhotoFigure
            photo={PHOTOS['san-pascual-baylon-procession']}
            aspect="aspect-[4/3]"
            sizes="(min-width: 1024px) 310px, 45vw"
          />
          <PhotoFigure
            photo={PHOTOS['our-lady-of-salambao']}
            aspect="aspect-[4/3]"
            sizes="(min-width: 1024px) 310px, 45vw"
          />
        </div>
      </div>
    </Section>
  );
}
