import { lazyScreen } from '@/components/tour/lazyScreen';
import type { TextBoxes } from '@/components/tour/edges';
import type { TourConfig } from '@/components/tour/types';
import { TOUR_DATA as documents } from '@/components/tours/documents/beats';
import { TOUR_DATA as floor } from '@/components/tours/floor/beats';
import { TOUR_DATA as labels } from '@/components/tours/labels/beats';
import { TOUR_DATA as loading } from '@/components/tours/loading/beats';
import { TOUR_DATA as materials } from '@/components/tours/materials/beats';
import { TOUR_DATA as orders } from '@/components/tours/orders/beats';
import { TOUR_DATA as planner } from '@/components/tours/planner/beats';
import { TOUR_DATA as recipe } from '@/components/tours/recipes/beats';
import { TOUR_DATA as reports } from '@/components/tours/reports/beats';
import type { ModuleId } from '@/content/case/modules';

/*
 * Each module's tour: its data (beats, callouts, design size) loads with the page, so every stop's frame (camera,
 * crops, captions) is in the first HTML at its final size; only its screen is its own chunk, streamed into that frame. With JavaScript off the frames stand empty and the page keeps
 * its layout, so an anchor lands where it does on the running page. Its text boxes (where the camera window and the
 * step badge must not cut or cover text) are their own chunk too, loaded when the tour nears the viewport.
 */
export const TOURS: Record<ModuleId, TourConfig> = {
  recipe: {
    ...recipe,
    renderScreen: lazyScreen(() => import('@/components/tours/recipes/Tour').then((m) => m.RecipesScreen)),
    loadText: () => import('../../../public/tours/recipes/text.json').then((m) => m.default as Record<string, TextBoxes>),
  },
  orders: {
    ...orders,
    renderScreen: lazyScreen(() => import('@/components/tours/orders/Tour').then((m) => m.OrdersScreen)),
    loadText: () => import('../../../public/tours/orders/text.json').then((m) => m.default as Record<string, TextBoxes>),
  },
  planner: {
    ...planner,
    renderScreen: lazyScreen(() => import('@/components/tours/planner/Tour').then((m) => m.PlannerScreen)),
    loadText: () => import('../../../public/tours/planner/text.json').then((m) => m.default as Record<string, TextBoxes>),
  },
  labels: {
    ...labels,
    renderScreen: lazyScreen(() => import('@/components/tours/labels/Tour').then((m) => m.LabelsScreen)),
    loadText: () => import('../../../public/tours/labels/text.json').then((m) => m.default as Record<string, TextBoxes>),
  },
  materials: {
    ...materials,
    renderScreen: lazyScreen(() => import('@/components/tours/materials/Tour').then((m) => m.MaterialsScreen)),
    loadText: () => import('../../../public/tours/materials/text.json').then((m) => m.default as Record<string, TextBoxes>),
  },
  floor: {
    ...floor,
    renderScreen: lazyScreen(() => import('@/components/tours/floor/Tour').then((m) => m.FloorScreen)),
    loadText: () => import('../../../public/tours/floor/text.json').then((m) => m.default as Record<string, TextBoxes>),
  },
  loading: {
    ...loading,
    renderScreen: lazyScreen(() => import('@/components/tours/loading/Tour').then((m) => m.LoadingScreen)),
    loadText: () => import('../../../public/tours/loading/text.json').then((m) => m.default as Record<string, TextBoxes>),
  },
  documents: {
    ...documents,
    renderScreen: lazyScreen(() => import('@/components/tours/documents/Tour').then((m) => m.DocumentsScreen)),
    loadText: () => import('../../../public/tours/documents/text.json').then((m) => m.default as Record<string, TextBoxes>),
  },
  reports: {
    ...reports,
    renderScreen: lazyScreen(() => import('@/components/tours/reports/Tour').then((m) => m.ReportsScreen)),
    loadText: () => import('../../../public/tours/reports/text.json').then((m) => m.default as Record<string, TextBoxes>),
  },
};
