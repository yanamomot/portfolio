import type { TourBeat, TourData } from '@/components/tour/types';
import { captureImage, captureRegion, captureSize, regionUnion, type CaptureRegions } from '@/components/tour/capture';
import capture from '../../../../public/tours/reports/regions.json';

/*
 * The five beats of the reports tour over the real report screens, captured live:
 * the REPORTS list (overview), the worker report of week 23 with its extra-pay mark (focus
 * 1), EXTRA PRICES with the daily threshold per role (focus 2), PRODUCTION over a year loading in chunks (focus 3),
 * then CLOSERS with a red worker name → FIX MATTSIZE FOR → the name normal (event). Callouts describe what each capture shows. Every box is one the capture measured from the product's DOM (regions.json): the beats name them and add no
 * coordinates. The captures are 1920 wide but of different heights, so each carries its own size.
 */
export const CAPTURE = capture as CaptureRegions;

/** The regions.json boxes the beats read, as [capture beat, region name]. */
const NAMED = {
  list: ['overview-list', 'list'],
  listClaim: ['overview-list', 'claim-list'],
  bonusClaim: ['focus', 'claim-extra-pay'],
  extraPayColumn: ['focus', 'extra-pay-column'],
  bonusDay: ['focus', 'band-bonus-day'],
  extraPay: ['focus', 'band-extra-pay'],
  prices: ['focus-threshold', 'prices'],
  thresholdClaim: ['focus-threshold', 'claim-threshold'],
  thresholdRule: ['focus-threshold', 'band-threshold-rule'],
  thresholdValues: ['focus-threshold', 'band-threshold-values'],
  loader: ['focus-loading', 'loader'],
  loadingClaim: ['focus-loading', 'claim-loading'],
  period: ['focus-loading', 'period'],
  worker: ['event-before', 'worker'],
  nameBefore: ['event-before', 'band-worker-name'],
  errorDay: ['event-before', 'band-error-day'],
  modal: ['event-fix', 'modal'],
  fixTitle: ['event-fix', 'band-fix-title'],
  fixSize: ['event-fix', 'band-fix-size'],
  workerAfter: ['event-after', 'worker'],
  nameAfter: ['event-after', 'band-worker-name'],
  sizeAfter: ['event-after', 'band-size'],
} as const satisfies Record<string, readonly [string, string]>;

const named = (key: keyof typeof NAMED) => captureRegion(CAPTURE, NAMED[key][0], NAMED[key][1]);

/** The screen the tour sits on: the REPORTS list, the eight reports. */
export const BASE_IMAGE = captureImage(CAPTURE, 'overview-list');
/** Focus 1: the worker report of week 23, a builder over the threshold with the extra-pay mark. */
export const WEEK_IMAGE = captureImage(CAPTURE, 'focus');
/** Focus 2: EXTRA PRICES, the daily threshold per role. */
export const PRICES_IMAGE = captureImage(CAPTURE, 'focus-threshold');
/** Focus 3: PRODUCTION over a year, loading in chunks with CANCEL. */
export const LOADING_IMAGE = captureImage(CAPTURE, 'focus-loading');
/** The event, first: CLOSERS, the worker with a mattress without a size is red. */
export const CLOSERS_IMAGE = captureImage(CAPTURE, 'event-before');
/** The event, then: FIX MATTSIZE FOR with ITEMNO and SIZE*. */
export const FIX_IMAGE = captureImage(CAPTURE, 'event-fix');
/** The event, last: the same week after the fix, the name normal. */
export const FIXED_IMAGE = captureImage(CAPTURE, 'event-after');

/** The states layered over the base list, in the order the tour shows them (each stays under the next). */
const LAYER_IMAGES = [WEEK_IMAGE, PRICES_IMAGE, LOADING_IMAGE, CLOSERS_IMAGE, FIX_IMAGE, FIXED_IMAGE] as const;

/** Each capture's own size: the screens are all 1920 wide, but a list, a table and a dialog page differ in height. */
export const SIZES = Object.fromEntries(
  [BASE_IMAGE, ...LAYER_IMAGES].map((i) => [i, captureSize(CAPTURE, i)]),
) as Record<string, { width: number; height: number }>;

const SCREEN = SIZES[BASE_IMAGE];
export const SCREEN_WIDTH = SCREEN.width;
export const SCREEN_HEIGHT = SCREEN.height;
/** Where the screenshots live (public/). */
export const CAPTURE_BASE = '/tours/reports';

export const CALLOUTS = {
  overview: 'Eight reports, from production and workers to unshipped items and missing parameters.',
  week: 'Managers see each worker’s production by day; this builder passed the threshold and is marked for extra pay.',
  prices: 'An admin sets the daily threshold for extra pay, role by role.',
  loading: 'Long periods load in chunks, with progress and cancel.',
  event: 'Fixing the missing size in this dialog turns the worker’s name back to normal.',
} as const;

export const EVENT_BEAT = 'event';

/** The cross-fade of each state (CapturedScreen.module.css, 260 ms) and how long the open fix dialog is held. */
const CHANGE_MS = 260;
export const HOLD_MS = 1400;

/** The loader's progress: "Loaded 1 000 items" above CANCEL, from the loader's measured left edge to its bottom. */
const LOADING_PROGRESS = { x: named('loader').x, y: 611, width: named('loader').width, height: named('loader').y + named('loader').height - 611 };

export const BEATS: TourBeat[] = [
  {
    id: 'overview',
    kind: 'overview',
    // the REPORTS list as measured: header and the eight rows
    region: named('list'),
    callout: CALLOUTS.overview,
  },
  {
    id: 'week',
    kind: 'focus',
    // the bonus day's header and cell through the EXTRA PAY column
    region: regionUnion(named('bonusClaim'), named('extraPayColumn')),
    // the claim: the day cell with the extra-pay mark and its header
    focusPart: named('bonusClaim'),
    // a phone: the bonus day above the EXTRA PAY column
    stackRegion: [named('bonusDay'), named('extraPay')],
    callout: CALLOUTS.week,
  },
  {
    id: 'prices',
    // free screen round the lit claim and its crops up to the nearest text, per side (design px, read from
    // the capture's text boxes)
    cueRoom: { top: 18, right: 4, bottom: 18, left: 18 },
    stackPad: { top: 16, right: 4, bottom: 11, left: 10 },
    kind: 'focus',
    // the rules table of EXTRA PRICES
    region: named('prices'),
    // the claim: the threshold rows of WEEKDAYS / WEEKENDS, RULE through CLOSER ITEMS
    focusPart: named('thresholdClaim'),
    // a phone: the rule's title and description above the CLOSER ITEMS column
    stackRegion: [named('thresholdRule'), named('thresholdValues')],
    callout: CALLOUTS.prices,
  },
  {
    id: 'loading',
    kind: 'focus',
    // the loader and the period switch beside it
    region: regionUnion(named('loader'), named('period')),
    // the claim: the progress, "Loaded 1 000 items" and CANCEL (the loader's lower part: its spinner did not survive
    // the capture, so the measured loader box is mostly empty screen; its text boxes from the loading capture)
    focusPart: LOADING_PROGRESS,
    stackRegion: LOADING_PROGRESS,
    zoom: 1.25,
    callout: CALLOUTS.loading,
  },
  {
    id: EVENT_BEAT,
    // free screen round the lit claim and its crops up to the nearest text, per side (design px, read from
    // the capture's text boxes)
    cueRoom: { top: 18, right: 8, bottom: 18, left: 1 },
    // left 0: a report row's text ends 2 px before the dialog's left edge (the fix capture)
    stackPad: { top: 16, right: 3, bottom: 16, left: 0 },
    kind: 'event',
    // the worker's row before and after, and the dialog between
    region: regionUnion(named('worker'), named('modal'), named('workerAfter')),
    // the claim: the whole FIX MATTSIZE dialog as measured (title, ITEMNO, SIZE*, CANCEL and FIX); the name's
    // colour change shows on the card's still (the row and the dialog are too wide for one frame)
    focusPart: named('modal'),
    // a phone: the dialog's title above its SIZE* field with Queen (60X80) (the wide stack shows the whole dialog)
    // the camera's lit frame (and the spotlight) stays while the dialog is on screen: once it closes onto the fixed
    // report its place lies across the report's rows
    litMs: HOLD_MS,
    stackRegion: [named('fixTitle'), named('fixSize')],
    // a still (the compact card): the worker's row before the fix, as two bands: the name in red above his day with
    // the E badge (a record with no size). The row from the name to that day is 845 wide, too wide for the 0.75
    // floor in a card, so the columns between are left out.
    still: { region: [named('nameBefore'), named('errorDay')], phase: 'before' },
    eventMs: CHANGE_MS + HOLD_MS + CHANGE_MS,
    callout: CALLOUTS.event,
  },
];

/** What lays the tour out (TourData): loaded with the page, so every box has its size before the screen (Tour.tsx, its own chunk) is in. */
export const TOUR_DATA: TourData = {
  label: 'Reports and bonus pay',
  designWidth: SCREEN_WIDTH,
  designHeight: SCREEN_HEIGHT,
  beats: BEATS,
};
