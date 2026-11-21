import { useEffect, type RefObject } from 'react';
import { ensureScrollTrigger, scheduleScrollRefresh } from './scrollConfig';
import { initColorTransitions } from './colorTransitions';

/**
 * Coordinates global ScrollTrigger orchestration for the application stage:
 * registers ScrollTrigger, initializes atmospheric Burgundy Noir transitions,
 * and refreshes geometry measurements once custom fonts finish loading.
 */
export function useScrollAnimations(stageRef: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    ensureScrollTrigger();
    const cleanupColor = initColorTransitions(stage);

    let cancelled = false;
    if (document.fonts && document.fonts.status !== 'loaded') {
      document.fonts.ready.then(() => {
        if (!cancelled) scheduleScrollRefresh(60);
      });
    }

    return () => {
      cancelled = true;
      cleanupColor();
    };
  }, [stageRef]);
}
