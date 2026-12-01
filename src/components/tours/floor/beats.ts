import type { TourBeat, TourData } from '@/components/tour/types';
import { captureImage, captureRegion, captureSize, regionUnion, type CaptureRegions } from '@/components/tour/capture';
import capture from '../../../../public/tours/floor/regions.json';

/*
 * The four beats of the shop-floor tour over the real screens, captured live: the week calendar (overview), the office Mattress Check answering NOT IN WORKFLOW
 * (focus), the black builder kiosk idle (focus), then the kiosk answering GOOD SCAN and THE MATTRESS ALREADY SCANNED
 * (event; the kiosk has only these two answers). Callouts describe what each capture shows. Every box is one the capture measured
 * from the product's DOM (regions.json): the beats name them and add no coordinates.
 */
export const CAPTURE = capture as CaptureRegions;

/** The regions.json boxes the beats read, as [capture beat, region name]. */
const NAMED = {
  calendar: ['calendar', 'calendar'],
  officeAnswer: ['event-not-in-workflow', 'answer'],
  officeStatus: ['event-not-in-workflow', 'band-status'],
  officeTruckCounts: ['event-not-in-workflow', 'band-truck-counts'],
  kioskAnswer: ['focus', 'answer'],
  kioskFields: ['focus', 'claim-kiosk-fields'],
  kioskBarcode: ['focus', 'band-kiosk-barcode'],
  kioskStep: ['focus', 'band-kiosk-step'],
  curtain: ['event-kiosk-good', 'curtain'],
  curtainText: ['event-kiosk-good', 'claim-curtain-text'],
  curtainTextAlreadyScanned: ['event-kiosk-already-scanned', 'claim-curtain-text'],
} as const satisfies Record<string, readonly [string, string]>;

const named = (key: keyof typeof NAMED) => captureRegion(CAPTURE, NAMED[key][0], NAMED[key][1]);

/** The screen the tour sits on: the week calendar of the shop floor. */
export const BASE_IMAGE = captureImage(CAPTURE, 'calendar');
/** Focus 1: the office Mattress Check answering NOT IN WORKFLOW. */
export const OFFICE_IMAGE = captureImage(CAPTURE, 'event-not-in-workflow');
/** Focus 2: the black builder kiosk, idle (SCAN TO START). */
export const KIOSK_IMAGE = captureImage(CAPTURE, 'focus');
/** The event, in turn: the kiosk's GOOD SCAN, then THE MATTRESS ALREADY SCANNED. */
export const ANSWER_IMAGES = [captureImage(CAPTURE, 'event-kiosk-good'), captureImage(CAPTURE, 'event-kiosk-already-scanned')] as const;

/** What each state over the calendar shows (alt text: the frame, not the caption). */
export const ALTS = {
  [OFFICE_IMAGE]: 'Office Mattress Check: the scan answered NOT IN WORKFLOW',
  [KIOSK_IMAGE]: 'Builder’s kiosk, black, idle on SCAN TO START',
  [ANSWER_IMAGES[0]]: 'Builder’s kiosk: full-screen green GOOD SCAN',
  [ANSWER_IMAGES[1]]: 'Builder’s kiosk: full-screen yellow THE MATTRESS ALREADY SCANNED',
} as const;

const SCREEN = captureSize(CAPTURE, BASE_IMAGE);
export const SCREEN_WIDTH = SCREEN.width;
export const SCREEN_HEIGHT = SCREEN.height;
/** Where the screenshots live (public/). */
export const CAPTURE_BASE = '/tours/floor';

export const CALLOUTS = {
  office: 'The office view refuses this scan and names the reason: the step is not in this mattress’s route.',
  overview: 'Builders, closers and gluers scan a badge, then each mattress, at every station.',
  focus: 'The builder’s kiosk is idle on SCAN TO START, showing the item, the mattress type and the step.',
  event: 'Every answer fills the kiosk screen. Here it is GOOD SCAN and THE MATTRESS ALREADY SCANNED; it can also say ITEM NOT FOUND or SHORT CODE.',
} as const;

const EVENT_BEAT = 'event';

/** Every state is a capture of the whole page: each cross-fades over the one before it. */
export const FULL_SCREEN = { x: 0, y: 0, width: SCREEN_WIDTH, height: SCREEN_HEIGHT };

/**
 * The cross-fade of each state (CapturedScreen.module.css, 260 ms) and how long GOOD SCAN is held before THE MATTRESS
 * ALREADY SCANNED(pacing: the two answers stay on screen about as long as each other).
 */
const CHANGE_MS = 260;
export const HOLD_MS = 3000;

/** The office answer: its title as measured and the reason line under it (text box read from the capture). */
const OFFICE_CLAIM = regionUnion(named('officeStatus'), { x: 75, y: 553, width: 262, height: 14 });

/**
 * The kiosk still's scale: GOOD SCAN's 201 px type (claim-curtain-text) at 40 px, the page's h2 step (--t-h2), so the
 * answer reads at a glance and is never louder than a section's heading; the 1920 px screen is then 382 px wide, the
 * width of the Recipes and Truck planner stills (about 350 and 410 px at 1:1).
 */
const KIOSK_STILL_SCALE = 40 / named('curtainText').height;

export const BEATS: TourBeat[] = [
  {
    id: 'overview',
    kind: 'overview',
    // the week calendar as measured
    region: named('calendar'),
    callout: CALLOUTS.overview,
  },
  {
    id: 'office',
    kind: 'focus',
    // the office answer column as measured
    region: named('officeAnswer'),
    // the claim: the answer title (NOT IN WORKFLOW) with its reason under it, "The barcode is not in this workflow."
    // (the reason's text box from the office-not-in-workflow capture: the lit frame must not strike it)
    focusPart: OFFICE_CLAIM,
    // a phone: the answer title and its reason
    stackRegion: OFFICE_CLAIM,
    callout: CALLOUTS.office,
  },
  {
    id: 'focus',
    kind: 'focus',
    // the kiosk's answer area: item and mattress-type bars, the barcode prompt and the step
    region: named('kioskAnswer'),
    // the claim: the ITEM and MATTYPE bars (the full-width bars would make the claim 1250 wide)
    focusPart: named('kioskFields'),
    // a phone: the prompt, the bars and the step as bands of one crop
    stackRegion: [named('kioskBarcode'), named('kioskFields'), named('kioskStep')],
    callout: CALLOUTS.focus,
  },
  {
    id: EVENT_BEAT,
    kind: 'event',
    // the kiosk's full-screen curtain
    region: named('curtain'),
    // the claim: the giant answer text, wherever GOOD SCAN and THE MATTRESS ALREADY SCANNED put it
    focusPart: regionUnion(named('curtainText'), named('curtainTextAlreadyScanned')),
    // 165 px type: the floor that keeps it >= 60 px on screen (165 x 0.4 = 66), shown whole on a phone
    minScale: 0.4,
    // a still (the route's Shop floor stop): the whole kiosk screen with its answer, a device's screen in its frame at
    // the size of the other deep stops' proofs, not a band of green across the page
    still: { region: FULL_SCREEN, maxScale: KIOSK_STILL_SCALE },
    eventMs: CHANGE_MS + HOLD_MS + CHANGE_MS,
    callout: CALLOUTS.event,
  },
];

/** What lays the tour out (TourData): loaded with the page, so every box has its size before the screen (Tour.tsx, its own chunk) is in. */
export const TOUR_DATA: TourData = {
  label: 'Shop floor',
  designWidth: SCREEN_WIDTH,
  designHeight: SCREEN_HEIGHT,
  beats: BEATS,
};
