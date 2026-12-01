import type { ReactNode } from 'react';
import type { CropRegion } from '@/components/erp-kit';
import type { TextBoxes } from './edges';

/** The screen before or after the stop's one event. */
export type TourPhase = 'before' | 'after';

/**
 * Where a screen is shown: in the camera (scaled up to MAX_ZOOM), or as a stack crop at `scale` (screen px per
 * design px), so a captured screen can pick the smallest image that stays sharp there. `eager`: the camera is in view
 * (or about to be), so its captures, the next beat's included, load at once instead of lazily; also fetched ahead of
 * being shown (a dialog's warm-up): the camera's image loads at once, every view's placeholder is preloaded. Camera
 * `scale`: the largest scale the tour shows its screen at in this camera, so the right image width is fetched.
 */
export type ScreenView = { mode: 'camera'; eager?: boolean; scale?: number } | { mode: 'stack'; scale: number; eager?: boolean };

/** A length on each side of a box (design px unless said otherwise). */
export interface Sides {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

/** One camera position over the screen, with its callout. */
export interface TourBeat {
  id: string;
  kind: 'overview' | 'focus' | 'event';
  /** The part of the screen the camera frames, in design pixels. */
  region: CropRegion;
  /**
   * The part shown on the static stack when `region` does not fit there at the 0.75 floor (a phone). Without it
   * the region keeps its left part, cut through whatever lies there (development warns). A list of regions is
   * shown as bands stacked in one framed crop, all at one scale (e.g. a row's name above a column further right).
   */
  stackRegion?: CropRegion | CropRegion[];
  /**
   * Screen kept round each stack cut, in design px, instead of STACK_PAD (16): for a region whose neighbours sit
   * closer than that (dense forms), so the surround never slices them. Per side where the free screen differs (the
   * room up to the nearest text, read from the capture's text boxes).
   */
  stackPad?: number | Sides;
  /**
   * Event beat: how long its own change plays after it starts (ms, default 0). The tour counts as ended, and offers
   * Replay, only once that change is over.
   */
  eventMs?: number;
  /**
   * What the camera frames, when it is more than the lit `region` (context kept in view beside or above it, e.g.
   * the field whose choice fills the lit row). Defaults to `region`; the lit window is always `region`.
   */
  frame?: CropRegion;
  /**
   * The part of the region that matters most, framed and lit instead of the whole region when the camera is too
   * small to show the region at the legibility floor (LEGIBLE_SCALE). Without it, such a width shows the static stack.
   */
  focusPart?: CropRegion;
  /**
   * The claim a static stack crop shows when it fits, instead of `focusPart`: for a claim the camera widens round a
   * neighbour that only the camera's other states show whole (the stack shows one state, where it is half hidden).
   */
  stackClaim?: CropRegion;
  /**
   * The legibility floor of this beat's claim instead of LEGIBLE_SCALE (0.8), for a claim that is giant display text
   * (>= 160 design px type, e.g. a kiosk's full-screen answer): the floor then keeps the type >= 60 px on screen
   * (type px x minScale >= 60). On the static stack such a claim is shown whole, scaled to the column, never cut.
   */
  minScale?: number;
  /**
   * Free screen round the lit region (or focusPart) up to its nearest neighbour, in design px, as measured on the
   * capture. The lit frame's 12 px padding shrinks where it would reach past it at the beat's scale, so the outline
   * passes between elements instead of striking a neighbour's text or box (dense real screens). Without it: 12 px.
   * Per side where the room differs.
   */
  cueRoom?: number | Sides;
  /**
   * The beat as a still picture, when its stack cut is not one fixed strip: one region, in design px, shown with
   * STACK_PAD round it and never narrowed, so the cut is the same at every width (the server render reserves the box
   * the client keeps) and is one legible detail (stackPad applies). `phase` is the screen state it shows (default:
   * 'after' for the event, 'before' otherwise), e.g. 'before' for the stopped job.
   * A list of regions is shown as bands stacked in one crop at one scale, like a list stackRegion (e.g. a row's name
   * above its cell further right, when the row between them is too wide for the legibility floor).
   */
  still?: {
    region: CropRegion | CropRegion[];
    phase?: TourPhase;
    /** What the still shows, when it is not the beat's callout. */
    alt?: string;
    /**
     * The screen round each band (design px), when it differs from the beat's stackPad: a still is cut by meaning, its
     * pad staying inside the element's own surface (no edge of a neighbour).
     */
    pad?: number | Sides;
    /**
     * The largest scale the still is shown at (default 1:1): a whole screen whose answer is giant type (the kiosk's
     * curtain) is shown at the size of the stop's proof, not as wide as the column.
     */
    maxScale?: number;
  };
  /** Camera zoom for this beat instead of the default framing (still capped at 1.25 and by the camera). */
  zoom?: number;
  /**
   * How long the lit frame (and the spotlight round it) stays once the camera has landed, in ms; without it, while the
   * beat lasts. For an event whose later state is a different screen under the same place (a dialog that closes onto
   * the report rows it fixed): the frame names the dialog, not the rows.
   */
  litMs?: number;
  /**
   * The text boxes round this beat (flat [x, y, w, h, ...], design px): the camera window is snapped so no edge cuts
   * one, and the step badge stands where it covers none (tour/edges.ts). Attached from the stop's text.json.
   */
  text?: TextBoxes;
  callout: string;
}

export interface ScreenTourProps {
  /** Accessible name of the tour (the stop title). */
  label: string;
  /** 1920 unless the screen is a kiosk or tablet. */
  designWidth: number;
  designHeight: number;
  /**
   * The camera's shape (width / height) when it is not the screen's: a tall screen (the recipe editor, 1920 × 1932)
   * gets a landscape camera, so a focus beat's window holds a block of the form, not a square of it whose lower half
   * is the next rows. The overview is then shown whole, centred.
   */
  cameraRatio?: number;
  /** Exactly one 'overview' first, exactly one 'event' last. */
  beats: TourBeat[];
  /**
   * The real screen; 'after' from the event beat on. `beat`: the id of the beat the camera has landed on (it
   * changes on arrival, never mid-move; on the static stack, the crop's own beat), for a screen whose state
   * belongs to one beat (a list that opens once the camera is there). It may suspend (a screen in its own chunk:
   * lazyScreen): every tour renders it inside a Suspense in the screen's own box, whose size the data decides, so
   * nothing round the box moves while the screen loads.
   */
  renderScreen: (phase: TourPhase, beat: string, view: ScreenView) => ReactNode;
  /** The stop's text boxes, loaded with the tour (see TextLoader); without it the camera never snaps. */
  loadText?: TextLoader;
}

/**
 * Loads a stop's text boxes by beat id (public/tours/<stop>/text.json): its own chunk, fetched when the tour is near
 * the viewport or its dialog opens, never in the page's first load. Until it is in, the camera frames without snapping.
 */
export type TextLoader = () => Promise<Record<string, TextBoxes>>;

/** What a tour's screen component takes: renderScreen's arguments. */
export interface ScreenProps {
  phase: TourPhase;
  beat: string;
  view: ScreenView;
}

/** What lays a tour out: its beats and callouts and the design size every box is sized from. Small: it loads with the page. */
export type TourData = Pick<ScreenTourProps, 'label' | 'designWidth' | 'designHeight' | 'beats' | 'cameraRatio'>;

/** A tour's content, its data and its screen. */
export type TourConfig = TourData & Pick<ScreenTourProps, 'renderScreen' | 'loadText'>;
