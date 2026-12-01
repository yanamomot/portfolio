import type { ImgHTMLAttributes } from 'react';

type Props = {
  /** Path of a tour capture without width and extension, e.g. `/tours/planner/before`. */
  base: string;
  /** Widths the capture exists at (1280 up to 5760). */
  widths?: readonly number[];
  sizes: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  fetchPriority?: 'high' | 'low' | 'auto';
} & Pick<ImgHTMLAttributes<HTMLImageElement>, 'draggable'>;

/**
 * A real capture in AVIF and WebP; the WebP is the fallback `img`. Decorative when `alt` is empty.
 * Note: with w descriptors the browser reports naturalWidth as the `sizes` width (a 1280 px file in a 300 px slot reads
 * 300), although the real pixels are about 4x the slot.
 */
export function Picture({ base, widths = [1280], sizes, alt, className, loading = 'lazy', fetchPriority, draggable = false }: Props) {
  const set = (ext: string) => widths.map((w) => `${base}-${w}.${ext} ${w}w`).join(', ');
  return (
    <picture>
      <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
      <source type="image/webp" srcSet={set('webp')} sizes={sizes} />
      {/* a plain img: captures are pre-encoded at fixed widths */}
      <img className={className} src={`${base}-${widths[0]}.webp`} alt={alt} loading={loading} fetchPriority={fetchPriority} decoding="async" draggable={draggable} />
    </picture>
  );
}
