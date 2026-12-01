/* Sandbox copy. The scan answers themselves come from src/erp/model/scan.ts. */

export const sandbox = {
  caption: 'Schematic, not the real screen; the routes, answers and waits are real.',
  /** Beside the weak Wi-Fi switch, shown while it is on. */
  weakNote: 'Here the second attempt always succeeds.',
  routeLabel: 'Route',
  routes: { W1: 'W1 · 4 steps', W5: 'W5 · 7 steps', W00: 'W00 · pillows, 2 steps' },
  network: 'Simulate weak Wi-Fi',
  others: 'Scan any other station',
  scanNext: 'Scan next step',
  reset: 'Reset',
  shipped: 'Shipped. The route is done.',
  idle: 'Scan to start',
  scanning: 'Scanning',
} as const;
