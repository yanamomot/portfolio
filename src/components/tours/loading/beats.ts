import type { TourBeat, TourData } from '@/components/tour/types';
import { captureImage, captureRegion, captureSize, regionUnion, type CaptureRegions } from '@/components/tour/capture';
import capture from '../../../../public/tours/loading/regions.json';

/*
 * The four beats of the loading tour over the real pallet and Mattress Check screens, captured live:
 * the pallet list (overview), one pallet with its mattress cards (focus 1), the Mattress
 * Check batch window on truck 2 with four rows still WAITING SERVER (focus 2), then the five rows resolved on their
 * own, one yellow THIS MATTRESS IS BACKORDERED (event). Callouts describe what each capture shows. Every box is one the capture measured
 * from the product's DOM (regions.json): the beats name them and add no coordinates.
 */
export const CAPTURE = capture as CaptureRegions;

/** The regions.json boxes the beats read, as [capture beat, region name]. */
const NAMED = {
  pallets: ['overview', 'pallets'],
  pallet: ['focus-pallet', 'pallet'],
  palletClaim: ['focus-pallet', 'claim-card'],
  palletMeta: ['focus-pallet', 'band-card-meta'],
  palletId: ['focus-pallet', 'band-pallet-id'],
  batch: ['focus-batch', 'batch'],
  truck: ['focus-batch', 'truck'],
  statusesClaim: ['focus-batch', 'claim-statuses'],
  statusesBand: ['focus-batch', 'band-statuses'],
  truckCounts: ['focus-batch', 'band-truck-counts'],
  batchBefore: ['event-before', 'batch'],
  statusesBefore: ['event-before', 'claim-statuses'],
  batchAfter: ['event-after', 'batch'],
  truckAfter: ['event-after', 'truck'],
  statusesAfter: ['event-after', 'claim-statuses'],
  backorder: ['event-after', 'band-backorder'],
  truckCountsAfter: ['event-after', 'band-truck-counts'],
} as const satisfies Record<string, readonly [string, string]>;

const named = (key: keyof typeof NAMED) => captureRegion(CAPTURE, NAMED[key][0], NAMED[key][1]);

/** The middle `keep` of `rows` evenly stacked rows of a region (the batch window's status column). */
function middleRows(r: { x: number; y: number; width: number; height: number }, rows: number, keep: number) {
  const row = r.height / rows;
  return { x: r.x, y: Math.round(r.y + ((rows - keep) / 2) * row), width: r.width, height: Math.round(keep * row) };
}

/** The screen the tour sits on: the loading screen (batch window and truck box). */
export const BASE_IMAGE = captureImage(CAPTURE, 'focus-batch');
/** Focus 1: one pallet (PL-414) with its mattress cards. */
export const PALLET_IMAGE = captureImage(CAPTURE, 'focus-pallet');
/** The event, then: every row resolved, one yellow THIS MATTRESS IS BACKORDERED, truck 20 / 0 / 20. */
export const DONE_IMAGE = captureImage(CAPTURE, 'event-after');

const SCREEN = captureSize(CAPTURE, BASE_IMAGE);
export const SCREEN_WIDTH = SCREEN.width;
export const SCREEN_HEIGHT = SCREEN.height;
/** Where the screenshots live (public/). */
export const CAPTURE_BASE = '/tours/loading';

export const CALLOUTS = {
  overview: 'The truck box keeps the count: 17 loaded, 3 remaining, target 20.',
  pallet: 'Pallet PL-414 opens to a card for every mattress on it.',
  batch: 'In batch mode scans don’t wait for each other: four rows still say WAITING SERVER, and each resolves on its own.',
  event: 'This old backorder label still scans, but its row flashes yellow: the sticker needs reprinting.',
} as const;

const EVENT_BEAT = 'event';

/** Every state is a capture of the whole page: each cross-fades over the one before it. */
export const FULL_SCREEN = { x: 0, y: 0, width: SCREEN_WIDTH, height: SCREEN_HEIGHT };

/** The cross-fade of each state (CapturedScreen.module.css, 260 ms): Replay only once it has played. */
const CHANGE_MS = 260;

export const BEATS: TourBeat[] = [
  {
    id: 'overview',
    kind: 'overview',
    // the whole loading screen: the batch window and, bottom left, the truck box LOADED / REMAINING / TARGET
    region: FULL_SCREEN,
    callout: CALLOUTS.overview,
  },
  {
    id: 'pallet',
    // free screen round the lit claim and its crops up to the nearest text, per side (design px, read from
    // the capture's text boxes)
    stackPad: { top: 14, right: 16, bottom: 16, left: 16 },
    kind: 'focus',
    // the pallet's mattress cards and its id (PL-414, left of them)
    region: regionUnion(named('pallet'), named('palletId')),
    // the claim: the first mattress card
    focusPart: named('palletClaim'),
    // a phone: the pallet id above the card's ID / CUSTOMER / TRUCK lines
    stackRegion: [named('palletId'), named('palletMeta')],
    callout: CALLOUTS.pallet,
  },
  {
    id: 'batch',
    kind: 'focus',
    // the batch window and the truck box with its counts
    region: regionUnion(named('batch'), named('truck')),
    // the claim: the column of answers (GOOD SCAN, WAITING SERVER)
    focusPart: named('statusesClaim'),
    // a phone: the answers above the truck's LOADED / REMAINING / TARGET
    stackRegion: [named('statusesBand'), named('truckCounts')],
    callout: CALLOUTS.batch,
  },
  {
    id: EVENT_BEAT,
    // free screen round the lit claim and its crops up to the nearest text, per side (design px, read from
    // the capture's text boxes)
    stackPad: { top: 16, right: 16, bottom: 7, left: 16 },
    kind: 'event',
    // the batch window and the truck box as measured on the resolved capture
    region: regionUnion(named('batchAfter'), named('truckAfter')),
    // the claim: the column of answers, before and after, with the yellow backorder answer
    focusPart: regionUnion(named('statusesBefore'), named('statusesAfter')),
    // a phone: the backorder answer above the truck counts (20 / 0 / 20)
    stackRegion: [named('backorder'), named('truckCountsAfter')],
    // the yellow answer is 26 px display type, 389 px wide: on a 320 px phone it is shown whole at the column's scale
    // (>= 0.64: 17 px on screen) instead of cut after BACKORDE; in the camera it stays above 15 px
    minScale: 0.6,
    // a still (the compact card): the middle three of the five row statuses, GOOD SCAN round the yellow backorder
    // flash, at every width (all five made it the tallest crop of its row and left its neighbours in empty wells)
    still: { region: middleRows(named('statusesAfter'), 5, 3) },
    eventMs: CHANGE_MS,
    callout: CALLOUTS.event,
  },
];

/** What lays the tour out (TourData): loaded with the page, so every box has its size before the screen (Tour.tsx, its own chunk) is in. */
export const TOUR_DATA: TourData = {
  label: 'Carts, pallets, loading and the shipping gateway',
  designWidth: SCREEN_WIDTH,
  designHeight: SCREEN_HEIGHT,
  beats: BEATS,
};
