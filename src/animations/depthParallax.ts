import { useEffect, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ensureScrollTrigger, MM_QUERIES } from './scrollConfig';

export type ParallaxTier = 'bg' | 'mid' | 'fg';

const TIER_RANGE_PX = {
  desktop: { bg: 36, mid: 64, fg: 90 },
  tablet: { bg: 20, mid: 34, fg: 44 },
  mobile: { bg: 12, mid: 0, fg: 0 },
} as const;

function viewportScaledHalf(rangePx: number): number {
  const heightScale =
    typeof window !== 'undefined' ? Math.min(1, Math.max(0.55, window.innerHeight / 850)) : 1;
  return (rangePx * heightScale) / 2;
}

/**
 * Scroll-linked vertical parallax restricted strictly to decorative layers (`bg` | `mid` | `fg`).
 * Uses symmetrical displacement (-half -> +half px) scaled for shorter viewports,
 * reduced on tablet/mobile (disabling mid/fg on mobile), and disabled under reduced motion.
 */
export function useDepthParallax(
  containerRef: RefObject<HTMLElement | null>,
  targetRef: RefObject<HTMLElement | null>,
  layer: ParallaxTier = 'bg',
): void {
  useEffect(() => {
    const container = containerRef.current;
    const target = targetRef.current;
    if (!container || !target) return;

    ensureScrollTrigger();

    const mm = gsap.matchMedia();

    const attachParallax = (rangePx: number) => {
      if (rangePx <= 0) {
        gsap.set(target, { clearProps: 'transform' });
        return;
      }

      gsap.fromTo(
        target,
        { y: () => -viewportScaledHalf(rangePx) },
        {
          y: () => viewportScaledHalf(rangePx),
          ease: 'none',
          scrollTrigger: {
            trigger: container,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        },
      );
    };

    mm.add(MM_QUERIES.desktop, () => attachParallax(TIER_RANGE_PX.desktop[layer]));
    mm.add(MM_QUERIES.tablet, () => attachParallax(TIER_RANGE_PX.tablet[layer]));
    mm.add(MM_QUERIES.mobile, () => attachParallax(TIER_RANGE_PX.mobile[layer]));
    mm.add(MM_QUERIES.reduced, () => {
      gsap.set(target, { clearProps: 'transform' });
    });

    ScrollTrigger.refresh();

    return () => {
      mm.revert();
    };
  }, [containerRef, targetRef, layer]);
}
