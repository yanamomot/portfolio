/* The 3×3 factory map: nine modules in the order a mattress meets them. Shares: git blame over main. */

import { MODULE_SHARE, MODULE_TECH, type ModuleId } from './modules';

export type { ModuleId };

/** Grid order, filled in a snake: row 1 left to right, row 2 right to left, row 3 left to right. */
export const MAP_ORDER: readonly ModuleId[] = ['recipe', 'orders', 'planner', 'labels', 'materials', 'floor', 'loading', 'documents', 'reports'];

interface MapTile {
  name: string;
  /** One line, at most 12 words. */
  line: string;
  /** The full sentence the line abbreviates; shown in the module panel. */
  detail: string;
  share: number;
  /** A module where teammates wrote most of the code. */
  partly: boolean;
  /** Panel tabs: how it works (2–4 lines) and my part (one paragraph). */
  how: string[];
  mine: string;
}

const tech = (id: ModuleId) => MODULE_TECH[id] ?? [];

export const mapTiles: Record<ModuleId, MapTile> = {
  recipe: { name: 'Recipes', line: 'Published versions never change.', detail: 'A published version never changes; edits wait in a draft.', share: MODULE_SHARE.recipe, partly: false, how: tech('recipe'), mine: 'I built the recipe editor and its versions: drafts, publishing, and a published version that never changes.' },
  orders: { name: 'Orders', line: 'Needs a published recipe.', detail: 'An order needs a published recipe; prices are computed in integer cents.', share: MODULE_SHARE.orders, partly: false, how: ['An order needs a published recipe.', 'The PO number is checked as you type.'], mine: 'I built the order screens; a one-cent mismatch made me do the price calculation in integer cents.' },
  planner: { name: 'Truck planner', line: 'Contract before the API.', detail: 'I wrote its data contract before the backend API existed.', share: MODULE_SHARE.planner, partly: false, how: tech('planner'), mine: 'I built the planner from scratch: drag and drop, live updates, one editor at a time, one currency per truck.' },
  labels: { name: 'Labels', line: 'Retry continues from the failed label.', detail: 'One failed label stops the run; Retry continues from it.', share: MODULE_SHARE.labels, partly: false, how: ['A week calendar of print runs by truck.', 'The printer is checked before a run.'], mine: 'I built the print control: batches, retry from the stop point and autoprint.' },
  materials: { name: 'Materials', line: 'Write-off after every certified scan.', detail: 'Write-off happens only after every certified material is scanned.', share: MODULE_SHARE.materials, partly: false, how: ['Certified organic lots are received, moved and written off.', 'A lot traces to its mattresses and back.'], mine: 'I built the warehouse screens and the certified-material flow on the floor.' },
  floor: { name: 'Shop floor', line: 'Scanning without looking.', detail: 'Scanning for people who never look at the screen.', share: MODULE_SHARE.floor, partly: false, how: tech('floor'), mine: 'I built the scanning flow, the black full-screen kiosks, login and the shop-floor screens.' },
  loading: { name: 'Truck loading', line: 'Loaded, remaining, target.', detail: 'One count: loaded, remaining, target.', share: MODULE_SHARE.loading, partly: false, how: ['Batch scanning onto carts, pallets and trucks.', 'An old backorder label flashes yellow.'], mine: 'I built carts, pallets, batch scanning and the loading summary.' },
  documents: { name: 'Shipping documents', line: 'Mostly teammates’ work; mine is “Sign all”.', detail: 'Mostly teammates’ work; my part is “Sign all”.', share: MODULE_SHARE.documents, partly: true, how: ['A bill of lading and packing slip per truck.', 'The driver signs once for every document.'], mine: 'My part: the “Sign all” popup and parts of the bill-of-lading screens; the PDF templates, the signature and most of the module are teammates’ work.' },
  reports: { name: 'Reports', line: 'A missing size turns the name red.', detail: 'Extra pay from scans; a missing size turns the name red.', share: MODULE_SHARE.reports, partly: false, how: ['Production by worker and by day.', 'Extra pay per role from the scans.'], mine: 'I built the worker and production reports; returns run in the same flow.' },
};
