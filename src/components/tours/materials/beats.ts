import type { TourBeat, TourData } from '@/components/tour/types';
import { captureImage, captureRegion, captureSize, regionUnion, type CaptureRegions } from '@/components/tour/capture';
import capture from '../../../../public/tours/materials/regions.json';

/*
 * The three beats of the materials tour over the real shop floor and warehouse screens, captured live
 * (department view of one truck; the warehouse lot row; the certified-material scan
 * dialog NOT SCANNED, then GOOD SCAN with OK enabled; the department after OK, stock counted down). Callouts describe what each capture shows. Every box is one the capture measured from the product's DOM (regions.json): the beats name them and add no
 * coordinates.
 */
export const CAPTURE = capture as CaptureRegions;

/** The regions.json boxes the beats read, as [capture beat, region name]. */
const NAMED = {
  department: ['overview', 'department'],
  lots: ['focus', 'lots'],
  lotClaim: ['focus', 'claim-lot-columns'],
  lotTc: ['focus', 'band-lot-tc'],
  lotIds: ['focus', 'band-lot-ids'],
  lotVendor: ['focus', 'band-lot-vendor'],
  modal: ['event-before', 'modal'],
  modalClaim: ['event-before', 'claim-modal'],
  departmentAfter: ['event-after', 'department'],
  countsClaim: ['event-after', 'claim-counts'],
  scanStatus: ['event-before', 'band-scan-status'],
  scanPcs: ['event-before', 'band-scan-pcs'],
} as const satisfies Record<string, readonly [string, string]>;

const named = (key: keyof typeof NAMED) => captureRegion(CAPTURE, NAMED[key][0], NAMED[key][1]);

/** The screen the tour sits on: the department view of the truck. */
export const BASE_IMAGE = captureImage(CAPTURE, 'overview');
/** Focus: the warehouse lot row (certificate, lot, vendor, storage, quantity, barcode). */
export const LOTS_IMAGE = captureImage(CAPTURE, 'focus');
/** The event, first: `CERTIFIED MATERIAL SCAN REQUIRED`, NOT SCANNED. */
export const SCAN_IMAGE = captureImage(CAPTURE, 'event-before');
/** The event, then: the lot scanned, `GOOD SCAN`, OK enabled. */
export const SCANNED_IMAGE = captureImage(CAPTURE, 'event-scanned');
/** The event, last: after OK, the semi-finished stock up and the raw stock counted down. */
export const PRODUCED_IMAGE = captureImage(CAPTURE, 'event-after');

const SCREEN = captureSize(CAPTURE, BASE_IMAGE);
export const SCREEN_WIDTH = SCREEN.width;
export const SCREEN_HEIGHT = SCREEN.height;
/** Where the screenshots live (public/). */
export const CAPTURE_BASE = '/tours/materials';

export const CALLOUTS = {
  overview: 'Department workers enter what they produced; certified materials are scanned first.',
  focus: 'A certified lot is received only with its certificate, lot number and vendor.',
  event: 'NOT SCANNED turns to GOOD SCAN, OK comes on, and after OK the raw-material stock counts down.',
} as const;

const EVENT_BEAT = 'event';

/** Every state is a capture of the whole page: each cross-fades over the one before it. */
export const FULL_SCREEN = { x: 0, y: 0, width: SCREEN_WIDTH, height: SCREEN_HEIGHT };

/** The cross-fade of each state (CapturedScreen.module.css, 260 ms) and how long GOOD SCAN is held before OK is pressed. */
const CHANGE_MS = 260;
export const HOLD_MS = 1400;

/**
 * The PCS row with the whole OK button: the measured band ends 18 px inside the button (it ends at x 1085 on the
 * scan capture), so a crop to it cut OK against the frame.
 */
const PCS_ROW = { ...named('scanPcs'), width: 1086 - named('scanPcs').x };

export const BEATS: TourBeat[] = [
  {
    id: 'overview',
    kind: 'overview',
    // the department view as measured: the layer row with CAN BE DONE / TO DO and the RAW SCAN button
    region: named('department'),
    callout: CALLOUTS.overview,
  },
  {
    id: 'focus',
    // free screen round the lit claim and its crops up to the nearest text, per side (design px, read from
    // the capture's text boxes)
    cueRoom: { top: 18, right: 4, bottom: 18, left: 18 },
    stackPad: { top: 16, right: 4, bottom: 16, left: 16 },
    kind: 'focus',
    // the warehouse lot table
    region: named('lots'),
    // the claim: the certificate, lot and vendor columns of the certified lot row
    focusPart: named('lotClaim'),
    // a phone: the three column groups as bands of one crop
    stackRegion: [named('lotTc'), named('lotIds'), named('lotVendor')],
    callout: CALLOUTS.focus,
  },
  {
    id: EVENT_BEAT,
    // free screen round the lit claim and its crops up to the nearest text, per side (design px, read from
    // the capture's text boxes)
    stackPad: { top: 16, right: 9, bottom: 16, left: 16 },
    kind: 'event',
    // the department as measured on the after capture: it holds the scan dialog and the counts that change
    region: named('departmentAfter'),
    // the claim: the scan dialog (NOT SCANNED → GOOD SCAN, OK) with the raw and layer counts that change after OK
    focusPart: regionUnion(named('modalClaim'), named('countsClaim')),
    // a phone: the scan status above the pcs / OK row
    stackRegion: [named('scanStatus'), PCS_ROW],
    // a still (the compact card): the lot's GOOD SCAN line above PCS and the enabled OK, as two bands of one crop (as
    // one strip it was 461 px: 11 px text in a 390 phone's card; stacked it keeps >= 12 px)
    still: { region: [named('scanStatus'), PCS_ROW] },
    eventMs: CHANGE_MS + HOLD_MS + CHANGE_MS,
    callout: CALLOUTS.event,
  },
];

/** What lays the tour out (TourData): loaded with the page, so every box has its size before the screen (Tour.tsx, its own chunk) is in. */
export const TOUR_DATA: TourData = {
  label: 'Raw materials and certified organic',
  designWidth: SCREEN_WIDTH,
  designHeight: SCREEN_HEIGHT,
  beats: BEATS,
};
