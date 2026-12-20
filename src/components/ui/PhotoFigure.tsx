import { LICENSE_URLS, type Photo } from '../../data/photos';
import { useBilingual } from '../../lib/bilingual';
import { cn } from '../../lib/utils';

export function PhotoCredit({
  photo,
  className,
  tone = 'light',
}: {
  photo: Photo;
  className?: string;
  tone?: 'light' | 'dark';
}) {
  const { isFilipino } = useBilingual();
  const linkClass =
    tone === 'dark'
      ? 'underline decoration-white/40 underline-offset-2 hover:decoration-white'
      : 'underline decoration-line underline-offset-2 hover:text-link hover:decoration-link';
  return (
    <span className={className}>
      {isFilipino ? 'Larawan: ' : 'Photo: '}
      <a
        href={photo.page}
        target="_blank"
        rel="noreferrer"
        className={linkClass}
      >
        {photo.artist}
      </a>
      {' · '}
      <a
        href={LICENSE_URLS[photo.license]}
        target="_blank"
        rel="noreferrer license"
        className={linkClass}
      >
        {photo.license}
      </a>
    </span>
  );
}

export default function PhotoFigure({
  photo,
  className,
  imageClassName,
  aspect = 'aspect-[4/3]',
  sizes = '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw',
  priority = false,
  caption,
}: {
  photo: Photo;
  className?: string;
  imageClassName?: string;
  aspect?: string;
  sizes?: string;
  priority?: boolean;
  caption?: string;
}) {
  const { pick } = useBilingual();
  const smallWidth = photo.height > photo.width ? 480 : 640;
  return (
    <figure className={cn('min-w-0', className)}>
      <div className={cn('overflow-hidden rounded-2xl bg-subtle', aspect)}>
        <img
          src={photo.src}
          srcSet={`${photo.srcSmall} ${smallWidth}w, ${photo.src} ${photo.width}w`}
          sizes={sizes}
          width={photo.width}
          height={photo.height}
          alt={pick(photo.alt)}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : undefined}
          className={cn('h-full w-full object-cover', imageClassName)}
        />
      </div>
      <figcaption className="mt-2 text-xs leading-snug text-muted">
        {caption && (
          <span className="block text-sm font-medium text-ink">{caption}</span>
        )}
        <PhotoCredit photo={photo} />
      </figcaption>
    </figure>
  );
}
