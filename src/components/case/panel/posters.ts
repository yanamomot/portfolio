import type { ModuleId } from '@/content/case/map';
import crops from './crops.json';

/** One capture of the real app (demo data) per module: the panel's poster. Files: public/tours/<folder>/<stem>-*; `h` is the
 * capture's height at its 1920 px width, so the poster's box is its real shape before the file arrives. */
export const POSTERS: Record<ModuleId, { folder: string; stem: string; h: number; alt: string }> = {
  recipe: { folder: 'recipes', stem: 'after', h: 1932, alt: 'Recipes screen of the real app on demo data: a recipe and its versions.' },
  orders: { folder: 'orders', stem: 'after', h: 1216, alt: 'Orders screen of the real app on demo data.' },
  planner: { folder: 'planner', stem: 'before', h: 1080, alt: 'Truck planner of the real app on demo data: trucks for one day.' },
  labels: { folder: 'labels', stem: 'panel', h: 1080, alt: 'Label printing screen of the real app on demo data.' },
  materials: { folder: 'materials', stem: 'lots', h: 1080, alt: 'Materials screen of the real app on demo data: certified lots.' },
  floor: { folder: 'floor', stem: 'office-good', h: 1080, alt: 'Office scan view of the real app on demo data: GOOD SCAN.' },
  loading: { folder: 'loading', stem: 'pallets', h: 1080, alt: 'Truck loading screen of the real app on demo data: pallets.' },
  documents: { folder: 'documents', stem: 'templates', h: 1226, alt: 'Shipping documents screen of the real app on demo data.' },
  reports: { folder: 'reports', stem: 'week', h: 1080, alt: 'Reports screen of the real app on demo data: one week.' },
};

/** The panel's width for a picture: 552 px in the side sheet (600 less its padding), the screen's width in the bottom sheet. */
export const POSTER_SIZES = '(min-width: 768px) 552px, calc(100vw - 32px)';

/** The small whole-frame thumbnail beside the crop is drawn at this width. */
export const THUMB_SIZES = '152px';

/** "My window": the part of the real capture the module's claim lives in, in design px of the 1920 px capture (crops.json), shown near 1:1. */
type Crop = { x: number; y: number; w: number; h: number };
export const cropOf = (id: ModuleId): Crop => crops[id];

/** `srcset` of a crop: the same capture cut at 1x, 2x and 3x of the panel's 552 px. */
export function cropSrcSet({ folder, stem }: { folder: string; stem: string }, ext: 'avif' | 'webp'): string {
  return [552, 1104, 1656].map((w) => `/tours/${folder}/${stem}-crop-${w}.${ext} ${w}w`).join(', ');
}

/** The widths of the real captures on disk (1920 is the source size, the larger ones are its 2× and 3× renders). */
const POSTER_WIDTHS = [1280, 1920, 2560, 3840] as const;

/** `srcset` of a poster's AVIF files: the browser takes the smallest one that is sharp at its density. */
export function posterSrcSet({ folder, stem }: { folder: string; stem: string }): string {
  return POSTER_WIDTHS.map((w) => `/tours/${folder}/${stem}-${w}.avif ${w}w`).join(', ');
}
