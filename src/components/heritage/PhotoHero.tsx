import type { ReactNode } from 'react';
import type { Photo } from '../../data/photos';
import { useBilingual } from '../../lib/bilingual';
import { PhotoCredit } from '../ui/PhotoFigure';

export default function PhotoHero({
  photo,
  kicker,
  title,
  subtitle,
  children,
}: {
  photo: Photo;
  kicker: string;
  title: string;
  subtitle: string;
  children?: ReactNode;
}) {
  const { pick } = useBilingual();
  return (
    <section className="border-b border-line bg-surface">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-12 lg:gap-10 lg:py-14">
        <div className="min-w-0 lg:col-span-6">
          <p className="kicker">{kicker}</p>
          <h1 className="mt-3 text-balance font-display text-[2.15rem] font-extrabold leading-[1.1] tracking-tight text-ink sm:text-5xl">
            {title}
          </h1>
          <span className="sun-rule mt-4" aria-hidden />
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            {subtitle}
          </p>
          {children && (
            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              {children}
            </div>
          )}
        </div>
        <figure className="min-w-0 lg:col-span-6">
          <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-line bg-subtle shadow-sm">
            <img
              src={photo.src}
              srcSet={`${photo.srcSmall} 640w, ${photo.src} ${photo.width}w`}
              sizes="(min-width: 1024px) 560px, 92vw"
              width={photo.width}
              height={photo.height}
              alt={pick(photo.alt)}
              fetchPriority="high"
              className="h-full w-full object-cover"
            />
          </div>
          <figcaption className="mt-2 text-right text-xs text-muted">
            <PhotoCredit photo={photo} />
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
