import type { CropRegion } from '@/components/erp-kit';
import { STACK_PAD } from '@/components/tour/ScreenTour';
import type { TourBeat, TourData } from '@/components/tour/types';
import { captureImage, captureRegion, captureSize, regionUnion, type CaptureRegions } from '@/components/tour/capture';
import capture from '../../../../public/tours/labels/regions.json';

/*
 * The four beats of the labels tour over the real print screens (PrintLablesPageStyled calendar and
 * the print list with PrintModalView), captured live (route
 * #/print/calendar-view?date=2026-47, own session, the job channel answered by a fake server: error at label 7/12
 * PAPER OUT, then complete after RETRY). Callouts describe what each capture shows. Every box is one the capture measured from the
 * product's DOM (regions.json): the beats name them and add no coordinates.
 */
export const CAPTURE = capture as CaptureRegions;

/** The regions.json boxes the beats read, as [capture beat, region name]. */
const NAMED = {
  calendar: ['overview', 'calendar'],
  panel: ['focus', 'panel'],
  panelClaim: ['focus', 'claim-modal'],
  panelTitle: ['focus', 'band-title'],
  panelStatus: ['focus', 'band-status'],
  panelAction: ['focus', 'band-action'],
  modalBefore: ['event-before', 'modal'],
  errorClaim: ['event-before', 'claim-error-retry'],
  errorTitle: ['event-before', 'band-title'],
  errorCounter: ['event-before', 'band-counter'],
  errorLine: ['event-before', 'band-error'],
  errorAction: ['event-before', 'band-action'],
  doneTitle: ['event-after', 'band-title'],
  doneCounter: ['event-after', 'band-counter'],
  doneAction: ['event-after', 'band-action'],
  modalAfter: ['event-after', 'modal'],
} as const satisfies Record<string, readonly [string, string]>;

const named = (key: keyof typeof NAMED) => captureRegion(CAPTURE, NAMED[key][0], NAMED[key][1]);

/**
 * The part of `box` right of `edge`'s right side, starting a stack pad past it, so the still's own pad ends
 * exactly on
 * that edge and never shows a sliver of it (both boxes measured: no new coordinates).
 */
const rightOf = (box: CropRegion, edge: CropRegion): CropRegion => {
  const x = edge.x + edge.width + STACK_PAD;
  return { x, y: box.y, width: box.x + box.width - x, height: box.height };
};

/** The screen the tour sits on: the week calendar (a full page, taller than the print list). */
export const BASE_IMAGE = captureImage(CAPTURE, 'overview');
/** Focus: the print list of one truck's day with the app's confirm dialog (`PRINTER ONLINE`). */
export const PANEL_IMAGE = captureImage(CAPTURE, 'focus');
/** The error beat: the job stopped at label 7 of 12 (`PRINTER UNREADY - Printer is not ready - PAPER OUT`, RETRY). */
export const ERROR_IMAGE = captureImage(CAPTURE, 'event-before');
/** The event: the job complete (12/12) after RETRY. */
export const DONE_IMAGE = captureImage(CAPTURE, 'event-after');

const SCREEN = captureSize(CAPTURE, BASE_IMAGE);
export const SCREEN_WIDTH = SCREEN.width;
export const SCREEN_HEIGHT = SCREEN.height;
/** The print list captures are viewport pages (shorter than the calendar's full page), shown at the top-left. */
export const LIST_SIZE = captureSize(CAPTURE, PANEL_IMAGE);
/** Where the screenshots live (public/). */
export const CAPTURE_BASE = '/tours/labels';

export const CALLOUTS = {
  overview: 'Print operators print labels from a week calendar laid out by truck.',
  focus: 'Progress has its own live channel; the print queue and printer control are the backend’s.',
  error: 'Here the printer runs out of paper at label 7 of 12 and the run stops with Retry.',
  event: 'After Retry the run completes: 12 of 12 labels.',
} as const;

/** The stopped job (7/12, the printer's error, RETRY): a beat of its own, so its caption has its own frame. */
const ERROR_BEAT = 'error';

const EVENT_BEAT = 'event';

/** The print list replaces the whole calendar screen in its top part: each state is a layer over the full list page. */
export const LIST_CHANGE = { x: 0, y: 0, width: LIST_SIZE.width, height: LIST_SIZE.height };

/** The cross-fade of each state (CapturedScreen.module.css, 260 ms): Replay only once it has played. */
const CHANGE_MS = 260;

/** The dialog as measured on the error and the done capture (the same box on both). */
const MODAL = regionUnion(named('modalBefore'), named('modalAfter'));

export const BEATS: TourBeat[] = [
  {
    id: 'overview',
    kind: 'overview',
    // the week calendar as measured: the PRINT BY ID row, the day columns and the truck tiles
    region: named('calendar'),
    callout: CALLOUTS.overview,
  },
  {
    id: 'focus',
    // free screen round the lit claim and its crops up to the nearest text, per side (design px, read from
    // the capture's text boxes)
    cueRoom: { top: 18, right: 2, bottom: 18, left: 18 },
    stackPad: { top: 16, right: 2, bottom: 16, left: 16 },
    kind: 'focus',
    // the print list's toolbar, the selected rows and the dialog
    region: named('panel'),
    // the claim: the print dialog (PRINT 12 LABELS ?, `PRINTER ONLINE`, PRINT)
    focusPart: named('panelClaim'),
    // a phone: the dialog's title, its printer status and the PRINT button, as bands of one crop
    stackRegion: [named('panelTitle'), named('panelStatus'), named('panelAction')],
    callout: CALLOUTS.focus,
  },
  {
    id: ERROR_BEAT,
    // free screen round the lit claim and its crops up to the nearest text, per side (design px, read from
    // the capture's text boxes)
    cueRoom: { top: 8, right: 12, bottom: 18, left: 18 },
    stackPad: { top: 8, right: 12, bottom: 16, left: 16 },
    kind: 'focus',
    // the dialog as measured on the stopped job: the progress `7/12`, the error line and RETRY
    region: MODAL,
    // the claim: the counter 7/12, the error line and RETRY (the camera cannot show the whole dialog at the floor); the
    // counter is part of it, so a wide stack crop shows 7/12 as the caption says, like the event's 12/12
    focusPart: regionUnion(named('errorCounter'), named('errorClaim')),
    // a phone: the title, the counter, the error line and RETRY (the stopped job)
    stackRegion: [named('errorTitle'), named('errorCounter'), named('errorLine'), named('errorAction')],
    // a still (the compact card): the printer's red PAPER OUT line, then the stopped job's right half below it (the
    // counter 7/12, "Label error: <the failed label>" and RETRY), as two bands: the red line keeps the stopped job
    // from reading as idle on a phone (review 5)
    still: { region: [named('errorLine'), regionUnion(named('errorCounter'), rightOf(named('errorClaim'), named('errorLine')))] },
    callout: CALLOUTS.error,
  },
  {
    id: EVENT_BEAT,
    // free screen round the lit claim and its crops up to the nearest text, per side (design px, read from
    // the capture's text boxes)
    cueRoom: { top: 18, right: 13, bottom: 18, left: 18 },
    stackPad: { top: 16, right: 13, bottom: 1, left: 16 },
    kind: 'event',
    // the dialog as measured: after RETRY the progress runs to 12/12
    region: MODAL,
    // the claim: the finished progress bar with 12/12 and the dialog's action (the same rows the error beat lit)
    focusPart: regionUnion(named('doneCounter'), named('errorClaim')),
    // a phone: the title, the counter 12/12 and the action
    stackRegion: [named('doneTitle'), named('doneCounter'), named('doneAction')],
    eventMs: CHANGE_MS,
    callout: CALLOUTS.event,
  },
];

/** What lays the tour out (TourData): loaded with the page, so every box has its size before the screen (Tour.tsx, its own chunk) is in. */
export const TOUR_DATA: TourData = {
  label: 'Labels and RFID',
  designWidth: SCREEN_WIDTH,
  designHeight: SCREEN_HEIGHT,
  // a landscape camera on the tall week calendar, as the recipe editor has: the dialog's stage is then as wide as the
  // other modules', not 57% of the dialog with the screen's text half the size; the overview is shown whole, centred
  cameraRatio: 16 / 10,
  beats: BEATS,
};
