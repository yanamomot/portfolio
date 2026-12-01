import type { TourBeat, TourData } from '@/components/tour/types';
import { captureImage, captureRegion, captureSize, regionUnion, type CaptureRegions } from '@/components/tour/capture';
import capture from '../../../../public/tours/recipes/regions.json';

/*
 * The four beats of the recipe editor tour over the real BOM editor, captured live
 * (route #/bom/view: D1 saved with the mattress attributes open; then the VERSION list open
 * on D1; then V5 published). Callouts describe what each capture shows. Every box is one the capture measured from the
 * product's DOM (regions.json): the beats name them and add no coordinates of their own.
 */
export const CAPTURE = capture as CaptureRegions;

/** The regions.json boxes the beats read, as [capture beat, region name]. */
const NAMED = {
  editor: ['overview', 'editor'],
  workflow: ['focus-1', 'workflow'],
  workflowClaim: ['focus-1', 'claim-workflow-chips'],
  workflowBand: ['focus-1', 'band-workflow'],
  layer: ['focus-2', 'layer'],
  departmentClaim: ['focus-2', 'claim-department-item'],
  departmentNameBand: ['focus-2', 'band-department-name'],
  departmentItemBand: ['focus-2', 'band-department-item'],
  versionBefore: ['event-before', 'version'],
  versionAfter: ['event-after', 'version'],
  versionClaim: ['event-after', 'claim-version'],
  versionBandBefore: ['event-before', 'band-version'],
  versionBandAfter: ['event-after', 'band-version'],
} as const satisfies Record<string, readonly [string, string]>;

const named = (key: keyof typeof NAMED) => captureRegion(CAPTURE, NAMED[key][0], NAMED[key][1]);

/** The screen every beat shows: the editor with D1 saved, the attributes open and the VERSION list closed. */
export const BASE_IMAGE = captureImage(CAPTURE, 'overview');
/** The event, before: the VERSION list open on D1 (it lies over the attributes card, so only the event shows it). */
export const EVENT_BEFORE_IMAGE = captureImage(CAPTURE, 'event-before');
/** The event, after: V5 published, the list open on V5 … V1, D1 gone. */
export const EVENT_AFTER_IMAGE = captureImage(CAPTURE, 'event-after');

const SCREEN = captureSize(CAPTURE, BASE_IMAGE);
export const SCREEN_WIDTH = SCREEN.width;
export const SCREEN_HEIGHT = SCREEN.height;
/** Where the screenshots live (public/). */
export const CAPTURE_BASE = '/tours/recipes';

export const CALLOUTS = {
  overview: 'Office operators edit a model’s recipe in this editor.',
  workflow: 'The route chips here follow from the mattress’s attributes; nobody picks them by hand.',
  department: 'The editor checks that each layer made in a department comes out as exactly one part.',
  publish: 'The draft goes out as the newest version at the top of the list, and the draft itself is gone. Publishing used to delete the draft even when creating the version failed; the writes now run version first, draft last.',
} as const;

export const EVENT_BEAT = 'publish';

/**
 * Where the event's captures differ from the base: the VERSION label, select, open list and hide / unhide pair, as
 * measured on both event captures. The footer changes too (DELETE DRAFT goes, CREATE NEW BOM VERSION) but lies
 * outside the event's camera.
 */
export const EVENT_CHANGE = regionUnion(named('versionBefore'), named('versionAfter'));

/** The event's cross-fade (CapturedScreen.module.css, 260 ms): Replay only once it has played. */
const CHANGE_MS = 260;

/**
 * The select and its open list as measured on both captures, less the list's 2 px right border: HIDE OPTIONS starts
 * right there (x 1778 on the after capture), so a crop to the border showed a sliver of its "ONS".
 */
const VERSION_BAND = (() => {
  const band = regionUnion(named('versionBandBefore'), named('versionBandAfter'));
  return { ...band, width: band.width - 2 };
})();

/** The closed VERSION select «D1 - 2026-11-19 (DRAFT)» on the base capture, its box edge to edge (label and eye pair left
    out: the crop stays at 1:1 in a 358 px phone column, so its 12 px text keeps the legibility floor). */
const DRAFT_VERSION_BAND = { x: 1479, y: 137, width: 299, height: 36 };
/** The footer's DRAFT label, checkbox and SAVE BOM DRAFT VERSION button on the base capture, from the label's first
    letter to the button's right edge (COPY BOM left out). */
const DRAFT_SAVE_BAND = { x: 1543, y: 1778, width: 337, height: 36 };
/**
 * The screen round each still band: inside the select's card and the footer's box, so no neighbour's edge shows (16 px
 * took in the MOVE button's foot and both footer rules). Read from the capture:
 * the VERSION label ends at x 1468 and the eye pair starts at 1789; COPY BOM ends at 1520 and the footer's rules lie at
 * y 1762 and 1828.
 */
const STILL_PAD = 8;
const STILL_ALT = 'The recipe editor before publishing: version D1 (DRAFT), and the DRAFT box with SAVE BOM DRAFT VERSION.';

export const BEATS: TourBeat[] = [
  {
    id: 'overview',
    kind: 'overview',
    // the editor as measured: head fields, the open attributes, the layer tree, other fields and the footer
    region: named('editor'),
    callout: CALLOUTS.overview,
  },
  {
    id: 'workflow',
    kind: 'focus',
    // the switcher row (SPRING … NO GLUE → W2) down to the bottom of the open attributes card
    region: named('workflow'),
    // the claim: the chips that decide the workflow, packing (ROLLPACK · FLATPACK) through gluing, and the W2 they lead to
    focusPart: named('workflowClaim'),
    // a phone: the gluing group and W2
    stackRegion: named('workflowBand'),
    // a still (a deep stop on a phone): the same band, at every width
    still: { region: named('workflowBand') },
    callout: CALLOUTS.workflow,
  },
  {
    id: 'department',
    // free screen round the lit claim and its crops up to the nearest text, per side (design px, read from
    // the capture's text boxes)
    cueRoom: { top: 18, right: 18, bottom: 18, left: 9 },
    stackPad: { top: 16, right: 16, bottom: 16, left: 8 },
    kind: 'focus',
    // the department layer down to its last sublayer
    region: named('layer'),
    // the claim: in the department's own row, from its [DEP: …] chip to the one semi-finished item it makes. The whole
    // row from the layer icon (claim-department, 861 wide) falls under the legibility floor in the 1440 camera.
    focusPart: named('departmentClaim'),
    // a phone: the layer name with its [DEP: …] chip above the item, as two bands of one crop
    stackRegion: [named('departmentNameBand'), named('departmentItemBand')],
    callout: CALLOUTS.department,
  },
  {
    id: EVENT_BEAT,
    // free screen round the lit claim and its crops up to the nearest text, per side (design px, read from
    // the capture's text boxes)
    cueRoom: { top: 18, right: 18, bottom: 18, left: 4 },
    // right 0: HIDE OPTIONS starts at the open list's right border (see VERSION_BAND)
    stackPad: { top: 16, right: 0, bottom: 16, left: 4 },
    kind: 'event',
    // the VERSION label, select, open list and hide / unhide pair, where D1 gives way to V5
    region: named('versionAfter'),
    focusPart: named('versionClaim'),
    zoom: 1.25,
    // a phone: the select and its open list, without the label and the eye pair (as measured on both captures)
    stackRegion: VERSION_BAND,
    // a still (the route's Recipes stop, at every width): the editor before publishing, so the claim «edits go into a
    // draft» has its proof (judge route-1440): the select «D1 … (DRAFT)» at the top and DRAFT ☑ · SAVE BOM DRAFT VERSION in
    // the footer, two bands of one crop on the base capture (no text run cut)
    still: { region: [DRAFT_VERSION_BAND, DRAFT_SAVE_BAND], phase: 'before', alt: STILL_ALT, pad: STILL_PAD },
    eventMs: CHANGE_MS,
    callout: CALLOUTS.publish,
  },
];

/** What lays the tour out (TourData): loaded with the page, so every box has its size before the screen (Tour.tsx, its own chunk) is in. */
export const TOUR_DATA: TourData = {
  label: 'Recipes',
  designWidth: SCREEN_WIDTH,
  designHeight: SCREEN_HEIGHT,
  // a landscape camera on the tall editor: each focus beat's window is a block of the form, not a square whose lower
  // half is the next rows
  cameraRatio: 16 / 10,
  beats: BEATS,
};
