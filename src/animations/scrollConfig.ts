import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type Lenis from 'lenis';

let pluginRegistered = false;

/**
 * Registers GSAP ScrollTrigger once and configures mobile resize resilience.
 */
export function ensureScrollTrigger(): void {
  if (typeof window === 'undefined' || pluginRegistered) return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  pluginRegistered = true;
}

ensureScrollTrigger();

/**
 * Canonical responsive + reduced-motion media queries for gsap.matchMedia().
 */
export const MM_QUERIES = {
  desktop: '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
  tablet: '(min-width: 768px) and (max-width: 1023px) and (prefers-reduced-motion: no-preference)',
  mobile: '(max-width: 767px) and (prefers-reduced-motion: no-preference)',
  motion: '(prefers-reduced-motion: no-preference)',
  reduced: '(prefers-reduced-motion: reduce)',
} as const;

let refreshTimer: number | undefined;

/**
 * Schedules a debounced ScrollTrigger.refresh() after dynamic layout height changes
 * (accordion disclosures, filter switches, view toggles, or font completion).
 */
export function scheduleScrollRefresh(delayMs = 120): void {
  if (typeof window === 'undefined') return;
  ensureScrollTrigger();
  window.clearTimeout(refreshTimer);
  refreshTimer = window.setTimeout(() => {
    ScrollTrigger.refresh();
  }, delayMs);
}

/**
 * Binds Lenis smooth scroll updates to ScrollTrigger and drives Lenis from GSAP's ticker
 * so scroll position and scroll-linked timelines stay locked to the same frame budget.
 */
export function connectLenisToScrollTrigger(lenis: Lenis): () => void {
  ensureScrollTrigger();

  const onLenisScroll = () => {
    ScrollTrigger.update();
  };

  const onTick = (timeSeconds: number) => {
    lenis.raf(timeSeconds * 1000);
  };

  lenis.on('scroll', onLenisScroll);
  gsap.ticker.add(onTick);
  gsap.ticker.lagSmoothing(0);

  return () => {
    lenis.off('scroll', onLenisScroll);
    gsap.ticker.remove(onTick);
  };
}
