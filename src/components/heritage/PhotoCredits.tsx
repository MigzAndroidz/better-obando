import { useTranslation } from 'react-i18next';
import { ALL_PHOTOS, LICENSE_URLS } from '../../data/photos';
import { useBilingual } from '../../lib/bilingual';

export default function PhotoCredits() {
  const { t } = useTranslation('common');
  const { pick } = useBilingual();
  return (
    <div>
      <p className="max-w-3xl text-sm leading-relaxed text-muted">
        {t('photos.creditsIntro')}
      </p>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ALL_PHOTOS.map(photo => (
          <li key={photo.id} className="card flex gap-3 p-3">
            <img
              src={photo.srcSmall}
              alt=""
              width={64}
              height={48}
              loading="lazy"
              decoding="async"
              className="h-12 w-16 shrink-0 rounded-lg object-cover"
            />
            <div className="min-w-0 text-xs leading-snug">
              <p className="line-clamp-2 font-semibold text-ink">
                {pick(photo.alt)}
              </p>
              <p className="mt-1 text-muted">
                <a
                  href={photo.page}
                  target="_blank"
                  rel="noreferrer"
                  className="text-link underline-offset-2 hover:underline"
                >
                  {photo.artist}
                </a>
                {' · '}
                <a
                  href={LICENSE_URLS[photo.license]}
                  target="_blank"
                  rel="noreferrer license"
                  className="text-link underline-offset-2 hover:underline"
                >
                  {photo.license}
                </a>
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
