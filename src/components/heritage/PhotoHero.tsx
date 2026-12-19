import type { ReactNode } from 'react';
import type { Photo } from '../../data/photos';
import { useBilingual } from '../../lib/bilingual';
import { PhotoCredit } from '../ui/PhotoFigure';
import Wave from '../ui/Wave';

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
    <section className="relative overflow-hidden bg-bay on-bay">
      <img
        src={photo.src}
        srcSet={`${photo.srcSmall} 640w, ${photo.src} ${photo.width}w`}
        sizes="100vw"
        width={photo.width}
        height={photo.height}
        alt={pick(photo.alt)}
        fetchPriority="high"
        className="absolute inset-0 h-full w-full object-cover object-[60%_center]"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-bay via-bay/80 to-bay/35 lg:bg-gradient-to-r lg:from-bay lg:via-bay/80 lg:to-bay/10"
        aria-hidden
      />
      <div className="relative mx-auto flex min-h-[30rem] max-w-6xl flex-col justify-end px-4 pb-24 pt-16 sm:px-6 lg:min-h-[34rem] lg:justify-center lg:pb-28">
        <div className="max-w-2xl">
          <p className="kicker !text-sun">{kicker}</p>
          <h1 className="mt-3 font-display text-[2.3rem] font-semibold leading-[1.08] tracking-tight text-on-bay sm:text-5xl lg:text-6xl">
            {title}
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-on-bay/90 sm:text-lg">
            {subtitle}
          </p>
          {children && (
            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              {children}
            </div>
          )}
        </div>
      </div>
      <PhotoCredit
        photo={photo}
        tone="dark"
        className="absolute bottom-14 right-4 z-10 max-w-[80%] text-right text-[11px] text-on-bay/80 sm:bottom-16 sm:right-6"
      />
      <Wave className="absolute bottom-0 left-0 h-12 w-full sm:h-16" />
    </section>
  );
}
