import type { CSSProperties } from 'react';

type PictureProps = {
  /** Path of an image without width and extension, e.g. `/about/portrait`. */
  base: string;
  /** Natural size of the image in CSS px; sets the box before the file arrives (CLS 0). */
  width: number;
  height: number;
  alt: string;
  sizes: string;
  /** Widths the image exists at. */
  widths: readonly [number, ...number[]];
  className?: string;
  style?: CSSProperties;
  loading?: 'lazy' | 'eager';
  fetchPriority?: 'high' | 'low' | 'auto';
};

const srcSet = (base: string, widths: readonly number[], ext: string) => widths.map((w) => `${base}-${w}.${ext} ${w}w`).join(', ');

/** An image in AVIF with a WebP fallback. Decorative when `alt` is empty. */
export function Picture({ base, width, height, alt, sizes, widths, className, style, loading = 'lazy', fetchPriority }: PictureProps) {
  return (
    <picture>
      <source type="image/avif" srcSet={srcSet(base, widths, 'avif')} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet(base, widths, 'webp')} sizes={sizes} />
      {/* a plain img: the images are pre-encoded at fixed widths, next/image would re-encode them */}
      <img className={className} style={style} src={`${base}-${widths[0]}.webp`} width={width} height={height} alt={alt} loading={loading} fetchPriority={fetchPriority} decoding="async" draggable={false} />
    </picture>
  );
}
