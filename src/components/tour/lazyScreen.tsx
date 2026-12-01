import { lazy, type ComponentType } from 'react';
import type { ScreenProps, TourConfig } from './types';

/**
 * A tour's renderScreen whose screen is its own chunk, loaded the first time a tour shows it. Until it is in, the
 * screen suspends; each tour catches that in a Suspense inside the screen's box (sized by the tour's data), so the
 * frame, the callouts and the page round them are laid out from the first HTML. A chunk that fails throws to the
 * stop's error boundary.
 */
export function lazyScreen(load: () => Promise<ComponentType<ScreenProps>>): TourConfig['renderScreen'] {
  const Screen = lazy(() => load().then((component) => ({ default: component })));
  return (phase, beat, view) => <Screen phase={phase} beat={beat} view={view} />;
}
