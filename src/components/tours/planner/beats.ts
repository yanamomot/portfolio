import type { TourBeat, TourData } from '@/components/tour/types';
import { captureImage, captureRegion, captureSize, regionUnion, type CaptureRegions } from '@/components/tour/capture';
import capture from '../../../../public/tours/planner/regions.json';

/*
 * The four beats of the truck planner tour over the real planner (TruckPlannerPage), captured live
 * (route #/truck-planner?trucksDate=2026-11-18, own session, the socket answered by a fake
 * server). Callouts describe what each capture shows. Every box is one the capture measured from the product's DOM (regions.json): the
 * beats name them and add no coordinates.
 */
export const CAPTURE = capture as CaptureRegions;

/** The regions.json boxes the beats read, as [capture beat, region name]. */
const NAMED = {
  grid: ['overview', 'grid'],
  header: ['focus-1', 'header'],
  headerClaim: ['focus-1', 'claim-truck-header'],
  columnHeadings: ['focus-1', 'column-headings'],
  session: ['focus-2', 'session'],
  sessionClaim: ['focus-2', 'claim-session'],
  truckBefore: ['event-before', 'truck'],
  truckRefused: ['event-refused', 'truck'],
  truckAfter: ['event-after', 'truck'],
  truckHeaderClaim: ['event-after', 'claim-truck-header'],
  capacityTooltip: ['event-after', 'capacity-tooltip'],
} as const satisfies Record<string, readonly [string, string]>;

const named = (key: keyof typeof NAMED) => captureRegion(CAPTURE, NAMED[key][0], NAMED[key][1]);

/** The screen every beat shows: the plan of the day. */
export const BASE_IMAGE = captureImage(CAPTURE, 'overview');
/** Focus 1: the app's currency tooltip on the event truck's header. */
export const CURRENCY_IMAGE = captureImage(CAPTURE, 'focus-1');
/** The event, first: a group of another currency held over the truck (the app's not-allowed column overlay). */
export const REFUSED_IMAGE = captureImage(CAPTURE, 'event-refused');
/** The event, then: a group of the truck's currency dropped on it, the header red with the capacity tooltip. */
export const OVERLOAD_IMAGE = captureImage(CAPTURE, 'event-after');
/** What each state over the plan shows (alt text: the frame, not the caption). */
export const ALTS = {
  [CURRENCY_IMAGE]: 'Truck header with the app’s tooltip USD truck',
  [REFUSED_IMAGE]: 'A group of another currency held over the truck, its column marked as not allowed',
  [OVERLOAD_IMAGE]: 'Truck header in red with the tooltip “The volume exceeds the truck’s capacity”',
} as const;

const SCREEN = captureSize(CAPTURE, BASE_IMAGE);
export const SCREEN_WIDTH = SCREEN.width;
export const SCREEN_HEIGHT = SCREEN.height;
/** Where the screenshots live (public/). */
export const CAPTURE_BASE = '/tours/planner';

export const CALLOUTS = {
  overview: 'Planners drag order groups onto the day’s trucks; everyone sees the plan change live.',
  currency: 'A truck takes one currency, set by its first shipment; the header’s tooltip names it, here USD.',
  session: 'Editing takes a session, with a timer and a Stop button; only one person holds it at a time.',
  event: 'A group in another currency is refused on drop; a truck over its volume turns its header red.',
} as const;

const EVENT_BEAT = 'event';

/** Focus 1 changes only the truck's header, measured with its `USD truck` tooltip. */
export const CURRENCY_CHANGE = named('header');

/** The refused drop is held on screen this long before the overloaded drop replaces it (ms). */
export const REFUSED_MS = 1200;
/** The cross-fade of each state (CapturedScreen.module.css, 260 ms). */
const CHANGE_MS = 260;

/**
 * Where the event's captures differ from the base: the truck columns as measured on each event capture, and the
 * capacity tooltip as measured on the overload capture (it rises a little above the header and hangs left over the
 * neighbouring truck's header).
 */
export const EVENT_CHANGE = regionUnion(
  named('truckBefore'),
  named('truckRefused'),
  named('truckAfter'),
  named('capacityTooltip'),
);

/** The currency claim: the header lit down to where the column-heading row under it starts (the box reaches into it). */
const CURRENCY_CLAIM = { ...named('headerClaim'), height: named('columnHeadings').y - named('headerClaim').y };

/**
 * The event claim: the event truck's header, which turns red, and the capacity tooltip beside it, as measured, from the
 * neighbour's column on: its header (TRUCK 6) sits under the tooltip's left end, so a frame starting at the tooltip
 * cut through it on the refused drop.
 */
const OVERLOAD_CLAIM = regionUnion(named('truckHeaderClaim'), named('capacityTooltip'), { ...named('capacityTooltip'), x: EVENT_CHANGE.x, width: 1 });
/** The still keeps the tooltip and the red header (the neighbour's half-hidden header is left out: a phone card is too narrow). */
const OVERLOAD_STILL = regionUnion(named('truckHeaderClaim'), named('capacityTooltip'));
/**
 * The event truck's header right of the tooltip (4253 and its badge), for a phone band: the tooltip's text ends 6 px
 * before x 1806 on the overload capture, so the band never shows a sliver of it.
 */
const HEADER_RIGHT = { ...named('truckHeaderClaim'), x: 1806, width: named('truckHeaderClaim').x + named('truckHeaderClaim').width - 1806 };

export const BEATS: TourBeat[] = [
  {
    id: 'overview',
    kind: 'overview',
    // the grid as measured: NOT PLANNED, the seven trucks, the lines panel and the legend
    region: named('grid'),
    callout: CALLOUTS.overview,
  },
  {
    id: 'currency',
    // free screen round the lit claim and its crops up to the nearest text, per side (design px, read from
    // the capture's text boxes)
    cueRoom: { top: 18, right: 18, bottom: 5, left: 6 },
    stackPad: { top: 16, right: 16, bottom: 5, left: 6 },
    kind: 'focus',
    // the truck's header with the app's tooltip `USD truck`
    region: named('header'),
    focusPart: CURRENCY_CLAIM,
    zoom: 1.25,
    callout: CALLOUTS.currency,
  },
  {
    id: 'session',
    // free screen round the lit claim and its crops up to the nearest text, per side (design px, read from
    // the capture's text boxes)
    cueRoom: { top: 18, right: 9, bottom: 4, left: 18 },
    stackPad: { top: 16, right: 9, bottom: 4, left: 16 },
    kind: 'focus',
    // STOP SESSION with SESSION EXPIRES IN under it
    region: named('session'),
    focusPart: named('sessionClaim'),
    zoom: 1.25,
    callout: CALLOUTS.session,
  },
  {
    id: EVENT_BEAT,
    // free screen round the lit claim and its crops up to the nearest text, per side (design px, read from
    // the capture's text boxes)
    cueRoom: { top: 18, right: 18, bottom: 1, left: 6 },
    // left 0: the neighbour's TRUCK 6 runs under the tooltip's left end, a pad would show a sliver of its "6"; top 8:
    // the toolbar's buttons end at y 102 on the capture, so a larger pad shows their feet as grey stubs
    stackPad: { top: 8, right: 16, bottom: 1, left: 0 },
    kind: 'event',
    // the truck columns as measured (the event truck and its neighbour, whose header the capacity tooltip covers)
    region: EVENT_CHANGE,
    // the claim: the event truck's header, under which the refused group's overlay hangs and which turns red, with the
    // capacity tooltip; the whole column would not fit the camera at the legibility floor
    focusPart: OVERLOAD_CLAIM,
    // the stack shows the overload state alone, where the tooltip hides the neighbour's header but for a "TRUCK"
    // stub: its crop starts at the tooltip, so nothing reads as covered
    stackClaim: OVERLOAD_STILL,
    // a phone: the tooltip's whole sentence above the red header, as two bands of one crop (together they are wider
    // than a phone crop)
    stackRegion: [named('capacityTooltip'), HEADER_RIGHT],
    // a still (a deep stop on a phone): the tooltip over the red header, as one strip (legible from a 314 px crop)
    still: { region: OVERLOAD_STILL },
    eventMs: REFUSED_MS + CHANGE_MS,
    callout: CALLOUTS.event,
  },
];

/** What lays the tour out (TourData): loaded with the page, so every box has its size before the screen (Tour.tsx, its own chunk) is in. */
export const TOUR_DATA: TourData = {
  label: 'Truck planner',
  designWidth: SCREEN_WIDTH,
  designHeight: SCREEN_HEIGHT,
  beats: BEATS,
};
