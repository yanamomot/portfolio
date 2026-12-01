import type { TourBeat, TourData } from '@/components/tour/types';
import {
  captureImage,
  captureRegion,
  captureSize,
  regionIntersection,
  regionUnion,
  type CaptureRegions,
} from '@/components/tour/capture';
import capture from '../../../../public/tours/orders/regions.json';

/*
 * The four beats of the order form tour over the real order form (NewOrderPageV1), captured live
 * (route #/orders/add-order: a customer picked, three lines, then a used PO typed). Callouts describe what each capture shows. Every box is one the capture measured from the product's DOM (regions.json): the beats name them and
 * add no coordinates.
 */
export const CAPTURE = capture as CaptureRegions;

/** The regions.json boxes the beats read, as [capture beat, region name]. */
const NAMED = {
  form: ['overview', 'form'],
  customer: ['focus-1', 'customer'],
  chipsClaim: ['focus-1', 'claim-chips'],
  money: ['focus-2', 'money'],
  summaryClaim: ['focus-2', 'claim-summary'],
  summaryBand: ['focus-2', 'band-summary'],
  poBefore: ['event-before', 'po'],
  poAfter: ['event-after', 'po'],
  poWarning: ['event-after', 'po-warning'],
  orderDateAfter: ['event-after', 'order-date'],
} as const satisfies Record<string, readonly [string, string]>;

const named = (key: keyof typeof NAMED) => captureRegion(CAPTURE, NAMED[key][0], NAMED[key][1]);

/** The screen every beat shows: the form before the PO is typed. */
export const BASE_IMAGE = captureImage(CAPTURE, 'overview');
/** The event's after state: the used PO typed and the app's warning under it. */
export const AFTER_IMAGE = captureImage(CAPTURE, 'event-after');
/** What the after state shows (alt text: the frame, not the caption). */
export const ALTS = { [AFTER_IMAGE]: 'Order form with a used PO number typed and the app’s warning under it' } as const;

const SCREEN = captureSize(CAPTURE, BASE_IMAGE);
export const SCREEN_WIDTH = SCREEN.width;
export const SCREEN_HEIGHT = SCREEN.height;
/** Where the screenshots live (public/). */
export const CAPTURE_BASE = '/tours/orders';

export const CALLOUTS = {
  overview: 'Sales managers create orders here and review dealers’ quotes.',
  customer: 'Prices come from the customer’s price list.',
  totals: 'These totals are kept in integer cents, the fix for a one-cent rounding mismatch.',
  po: 'A purchase-order number already used by the customer is flagged as you type.',
} as const;

const EVENT_BEAT = 'po';

/** Where the before and after captures differ: PO NO. with its counter and warning line, as measured on both. */
export const EVENT_CHANGE = regionUnion(named('poBefore'), named('poAfter'));

/** The event's cross-fade (CapturedScreen.module.css, 260 ms): Replay only once it has played. */
const CHANGE_MS = 260;

export const BEATS: TourBeat[] = [
  {
    id: 'overview',
    kind: 'overview',
    // the form as measured, from the SH / MN tabs down to CANCEL / ORDER
    region: named('form'),
    callout: CALLOUTS.overview,
  },
  {
    id: 'customer',
    // free screen round the lit claim and its crops up to the nearest text, per side (design px, read from
    // the capture's text boxes)
    cueRoom: { top: 9, right: 18, bottom: 18, left: 18 },
    stackPad: { top: 9, right: 16, bottom: 16, left: 16 },
    kind: 'focus',
    // from BUYER NAME down to the row the buyer choice fills in
    region: named('customer'),
    // the claim: the two chips the buyer choice sets, PRICE LIST CODE and CUSTOMER CURRENCY
    focusPart: named('chipsClaim'),
    callout: CALLOUTS.customer,
  },
  {
    id: 'totals',
    kind: 'focus',
    // the money columns (BOM V … AMOUNT) over the order summary
    region: named('money'),
    // the claim: the order summary rows (ORDER SUB TOTAL … GRAND TOTAL) where they cross the money columns, i.e.
    // the totals in cents, not the line prices the grid prints without fixed decimals
    focusPart: regionIntersection(named('summaryClaim'), named('money')),
    zoom: 1.25,
    // a phone: the summary's labels and values column
    stackRegion: named('summaryBand'),
    // a still (the compact card): the same labels and values column, at every width
    still: { region: named('summaryBand') },
    callout: CALLOUTS.totals,
  },
  {
    id: EVENT_BEAT,
    // free screen round the lit claim and its crops up to the nearest text, per side (design px, read from
    // the capture's text boxes)
    cueRoom: { top: 4, right: 18, bottom: 14, left: 18 },
    stackPad: { top: 4, right: 16, bottom: 14, left: 16 },
    kind: 'event',
    // PO NO. with its counter and warning line, and ORDER DATE beside it
    region: named('poAfter'),
    // the claim: the app's warning line under the PO field, the event's point (the field stays in the camera's view)
    focusPart: named('poWarning'),
    zoom: 1.25,
    eventMs: CHANGE_MS,
    callout: CALLOUTS.po,
  },
];

/** What lays the tour out (TourData): loaded with the page, so every box has its size before the screen (Tour.tsx, its own chunk) is in. */
export const TOUR_DATA: TourData = {
  label: 'Orders and quotes',
  designWidth: SCREEN_WIDTH,
  designHeight: SCREEN_HEIGHT,
  beats: BEATS,
};
