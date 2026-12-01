/* The nine modules: ids, my share of today's code (git blame over main) and the "how it works" lines the deep modules carry. */

export type ModuleId = 'recipe' | 'orders' | 'planner' | 'labels' | 'materials' | 'floor' | 'loading' | 'documents' | 'reports';

export const MODULE_SHARE: Record<ModuleId, number> = {
    recipe: 77,
    orders: 70,
    planner: 88,
    labels: 88,
    floor: 75,
    materials: 85,
    loading: 92,
    documents: 14,
    reports: 77,
  };

export const MODULE_TECH: Partial<Record<ModuleId, string[]>> = {
  recipe: [
      'A recipe sets the materials for every mattress of a model.',
      'Viewing and creating a recipe use one editor.',
      'Each mattress type’s production route now comes from its attributes, not a manual pick.',
  ],
  planner: [
      '34 components, 92% of their commits are mine.',
  ],
  floor: [
      'One app-wide scanner listener and 51 command barcodes, scanned or tapped; the system ones (scanner test, log out, call for help) work on any screen.',
      "In fast batch scanning the sound dropped out, because one shared audio element per sound can’t replay while it is playing. Now every scan gets its own.",
      'The office view says why a scan failed: not in this route, out of sequence, already scanned.',
  ],
};
