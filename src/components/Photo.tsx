import { PHOTOS, type PhotoSlug } from '../data/photos'

type Props = {
  slug: PhotoSlug
  className?: string
  /** `sizes` attribute; defaults to a half-viewport panel. */
  sizes?: string
  /** Above-the-fold images load eagerly with high priority. */
  priority?: boolean
  /** Decorative images (the copy beside them already says it) get an empty alt. */
  decorative?: boolean
  /** Scroll parallax strength (fraction of the image height it drifts). */
  parallax?: number
}

/** A real photograph, served as responsive WebP (800w / 1600w). */
export function Photo({ slug, className, sizes = '(max-width: 820px) 100vw, 50vw', priority, decorative, parallax }: Props) {
  const p = PHOTOS[slug]
  const base = `/assets/photos/${slug}`
  return (
    <img
      className={className}
      src={`${base}-1600.webp`}
      srcSet={`${base}-800.webp 800w, ${base}-1600.webp 1600w`}
      sizes={sizes}
      width={p.w}
      height={p.h}
      alt={decorative ? '' : p.alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
      draggable={false}
      data-parallax={parallax}
    />
  )
}
