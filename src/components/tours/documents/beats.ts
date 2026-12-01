import type { TourBeat, TourData } from '@/components/tour/types';
import { captureImage, captureRegion, captureSize, regionUnion, type CaptureRegions } from '@/components/tour/capture';
import capture from '../../../../public/tours/documents/regions.json';

/*
 * The three beats of the documents tour over the real bill-of-lading screens, captured live: the BOL list of one truck opened to its three customer BOLs (overview), the shop-floor
 * BILL OF LADING window with BOL V1 / V2 / V3 (focus), then SIGN ALL → DRAW YOUR SIGNATURE and the list after SIGN
 * DONE (event). Callouts describe what each capture shows. Every box is one the capture measured from the product's DOM
 * (regions.json): the beats name them and add no coordinates. The captures are 1920 wide but of different heights (a
 * window, a dialog, a list), so each carries its own size.
 */
export const CAPTURE = capture as CaptureRegions;

/** The regions.json boxes the beats read, as [capture beat, region name]. */
const NAMED = {
  list: ['overview', 'list'],
  bolsClaim: ['overview', 'claim-bols'],
  modal: ['focus', 'modal'],
  templatesClaim: ['focus', 'claim-templates'],
  templatesBand: ['focus', 'band-templates'],
  popup: ['event-before', 'popup'],
  popupClaim: ['event-before', 'claim-popup'],
  detail: ['event-after', 'detail'],
  signedClaim: ['event-after', 'claim-signed'],
} as const satisfies Record<string, readonly [string, string]>;

const named = (key: keyof typeof NAMED) => captureRegion(CAPTURE, NAMED[key][0], NAMED[key][1]);

/** The screen the tour sits on: the BOL list, the truck opened to its three customer BOLs (one already signed). */
export const BASE_IMAGE = captureImage(CAPTURE, 'overview');
/** Focus: the shop-floor BILL OF LADING window, BOL V1 / V2 / V3 on every row. */
export const TEMPLATES_IMAGE = captureImage(CAPTURE, 'focus');
/** The event, first: SIGN ALL → DRAW YOUR SIGNATURE, one signature drawn. */
export const SIGNATURE_IMAGE = captureImage(CAPTURE, 'event-before');
/** The event, then: after SIGN DONE every BOL of the truck SIGNED-VIEW with its sign date. */
export const SIGNED_IMAGE = captureImage(CAPTURE, 'event-after');

/** Each capture's own size: the screens are all 1920 wide, but a window, a dialog and a list differ in height. */
export const SIZES = Object.fromEntries(
  [BASE_IMAGE, TEMPLATES_IMAGE, SIGNATURE_IMAGE, SIGNED_IMAGE].map((i) => [i, captureSize(CAPTURE, i)]),
) as Record<string, { width: number; height: number }>;

const SCREEN = SIZES[BASE_IMAGE];
export const SCREEN_WIDTH = SCREEN.width;
export const SCREEN_HEIGHT = SCREEN.height;
/** Where the screenshots live (public/). */
export const CAPTURE_BASE = '/tours/documents';

export const CALLOUTS = {
  overview: 'This truck has three customer bills of lading, one already signed on a tablet.',
  focus: 'The shop-floor window for shipping documents.',
  event: 'One drawn signature signs every document on the truck; the signature itself is a teammate’s.',
} as const;

export const EVENT_BEAT = 'event';

/** The cross-fade of each state (CapturedScreen.module.css, 260 ms) and how long the drawn signature is held. */
const CHANGE_MS = 260;
export const HOLD_MS = 2400;

/**
 * The middle of the signature dialog, top to bottom: the drawn signature is its widest content (x 797, 302 wide on
 * the signature capture) and the title and buttons sit inside that span, so 8 px either side of it is the narrowest
 * crop that keeps every text run and the whole signature (the dialog itself is too wide for a 280 px phone column).
 */
const SIGNATURE_DRAWING = { x: 797, width: 302 };
const SIGNATURE_BAND = {
  ...named('popup'),
  x: SIGNATURE_DRAWING.x - 8,
  width: SIGNATURE_DRAWING.width + 16,
};

export const BEATS: TourBeat[] = [
  {
    id: 'overview',
    kind: 'overview',
    // the BOL list as measured: the truck row opened to its three customer BOLs
    region: named('list'),
    callout: CALLOUTS.overview,
  },
  {
    id: 'focus',
    kind: 'focus',
    // the BILL OF LADING window
    region: named('modal'),
    // the claim: the BOL V1 / V2 / V3 buttons of the truck's rows
    focusPart: named('templatesClaim'),
    // a phone: the same buttons, whole
    stackRegion: named('templatesBand'),
    callout: CALLOUTS.focus,
  },
  {
    id: EVENT_BEAT,
    // free screen round the lit claim and its crops up to the nearest text, per side (design px, read from
    // the capture's text boxes)
    cueRoom: { top: 18, right: 5, bottom: 10, left: 18 },
    // the stack and the still show the signature dialog (the frame the caption names), from its own edges
    stackPad: 0,
    kind: 'event',
    // from the signature dialog to the opened truck row on the list after SIGN DONE
    region: regionUnion(named('popup'), named('detail')),
    // the claim: the signature dialog with the signed BOLs (status through sign date) they produce
    focusPart: regionUnion(named('popupClaim'), named('signedClaim')),
    // a phone: the middle of the DRAW YOUR SIGNATURE dialog, its title, the drawn signature, CLEAR and SIGN DONE
    stackRegion: SIGNATURE_BAND,
    // a still (the compact card, a phone): the same middle of the dialog
    still: { region: SIGNATURE_BAND },
    eventMs: CHANGE_MS + HOLD_MS + CHANGE_MS,
    callout: CALLOUTS.event,
  },
];

/** What lays the tour out (TourData): loaded with the page, so every box has its size before the screen (Tour.tsx, its own chunk) is in. */
export const TOUR_DATA: TourData = {
  label: 'Shipping documents',
  designWidth: SCREEN_WIDTH,
  designHeight: SCREEN_HEIGHT,
  beats: BEATS,
};
