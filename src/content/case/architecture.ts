/* Architecture diagrams' copy. Checked against the frontend repository before drawing. */

export const architecture = {
  tabs: { flow: 'Data flow', app: 'App and bundles', realtime: 'Realtime' },
  flow: ['Order', 'Recipe version', 'Truck plan', 'Print queue', 'Shop-floor scans', 'Loading', 'Documents', 'Reports'],
  /** Steps of `flow` that live on a realtime channel. */
  live: ['Truck plan', 'Print queue', 'Shop-floor scans'],
  audiences: [
    { name: 'Login', text: 'A bundle of its own' },
    { name: 'Office', text: 'Orders, recipes, planner, reports' },
    { name: 'Kiosk', text: 'Scanning screens for the shop floor' },
  ],
  layers: [
    { name: 'Channels', text: 'One live channel per screen, plus one for the session', short: 'one per screen' },
    { name: 'Retry', text: 'Scans retry with visible attempts', short: 'visible attempts' },
    { name: 'Timers', text: 'Run in a worker thread, off the screen’s thread', short: 'in a worker thread' },
    { name: 'Permissions', text: 'Come from the server as data', short: 'data from the server' },
  ],
} as const;
