import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import Section from '../ui/Section';
import SectionHeading from '../ui/SectionHeading';
import { PhotoCredit } from '../ui/PhotoFigure';
import HistoryTimeline from '../heritage/HistoryTimeline';
import { PHOTOS } from '../../data/photos';
import {
  HERITAGE_HIGHLIGHTS,
  HOME_MILESTONE_YEARS,
  MILESTONES,
} from '../../data/discover';
import { useBilingual } from '../../lib/bilingual';

export default function HistorySection() {
  const { t } = useTranslation('common');
  const { pick } = useBilingual();
  const milestones = MILESTONES.filter(item =>
    HOME_MILESTONE_YEARS.includes(item.year)
  );

  return (
    <Section tone="surface" labelledBy="history-heading">
      <SectionHeading
        id="history-heading"
        kicker={t('home.history.kicker')}
        title={t('home.history.title')}
        subtitle={t('home.history.subtitle')}
        action={
          <Link to="/discover#history" className="btn btn-outline">
            {t('home.history.cta')}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        }
      />
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <HistoryTimeline milestones={milestones} />
        </div>
        <ul className="grid gap-4 sm:grid-cols-3 lg:col-span-6 lg:grid-cols-1">
          {HERITAGE_HIGHLIGHTS.map(item => {
            const photo = PHOTOS[item.photo];
            return (
              <li key={item.title.en}>
                <article className="card card-lift relative flex h-full flex-col overflow-hidden lg:flex-row">
                  <div className="aspect-[4/3] shrink-0 overflow-hidden bg-subtle lg:aspect-auto lg:w-44">
                    <img
                      src={photo.srcSmall}
                      width={photo.height > photo.width ? 480 : 640}
                      height={
                        photo.height > photo.width
                          ? Math.round((480 * photo.height) / photo.width)
                          : Math.round((640 * photo.height) / photo.width)
                      }
                      alt={pick(photo.alt)}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <p className="kicker !text-[0.68rem]">
                      {pick(item.kicker)}
                    </p>
                    <h3 className="mt-1 font-display text-lg font-bold text-ink">
                      <Link
                        to={item.href}
                        className="after:absolute after:inset-0 hover:text-link"
                      >
                        {pick(item.title)}
                      </Link>
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted">
                      {pick(item.body)}
                    </p>
                    <PhotoCredit
                      photo={photo}
                      className="relative z-10 mt-auto pt-3 text-[11px] text-muted"
                    />
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </Section>
  );
}
