import { useEffect, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ensureScrollTrigger, MM_QUERIES } from './scrollConfig';

/**
 * Scroll-scrubbed cinematic expansion for WebGL simulation frames.
 * Animates a CSS custom property (`--plate-inset`) that drives a viewport
 * `clip-path` and chrome margins — keeping <SceneFrame> layout dimensions
 * constant and avoiding any CSS `transform` on WebGL canvas ancestors.
 */
export function useProjectExpansion(plateRef: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const el = plateRef.current;
    if (!el) return;

    ensureScrollTrigger();

    const mm = gsap.matchMedia();

    const attachScrub = (startInset: string) => {
      const chromeEls = Array.from(el.querySelectorAll<HTMLElement>('[data-plate-chrome]'));

      gsap.fromTo(
        el,
        { '--plate-inset': startInset },
        {
          '--plate-inset': '0%',
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            end: 'center 55%',
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        },
      );

      if (chromeEls.length) {
        gsap.fromTo(
          chromeEls,
          { opacity: 0.78 },
          {
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              end: 'center 55%',
              scrub: 0.8,
              invalidateOnRefresh: true,
            },
          },
        );
      }
    };

    mm.add(MM_QUERIES.desktop, () => attachScrub('7%'));
    mm.add(MM_QUERIES.tablet, () => attachScrub('4.5%'));
    mm.add(MM_QUERIES.mobile, () => attachScrub('2.5%'));
    mm.add(MM_QUERIES.reduced, () => {
      el.style.setProperty('--plate-inset', '0%');
      const chromeEls = el.querySelectorAll<HTMLElement>('[data-plate-chrome]');
      chromeEls.forEach((node) => gsap.set(node, { opacity: 1 }));
    });

    ScrollTrigger.refresh();

    return () => {
      mm.revert();
    };
  }, [plateRef]);
}
