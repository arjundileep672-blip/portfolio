import { useEffect, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ensureScrollTrigger, MM_QUERIES } from './scrollConfig';

/**
 * Orchestrates the closing monumental Footer reveal:
 * the oversized ARJUN wordmark rises cleanly into frame while decorative
 * radial burgundy/rose lighting intensifies behind it. Contact and navigation
 * links remain immediately accessible with zero entrance delay.
 */
export function useFooterReveal(
  footerRef: RefObject<HTMLElement | null>,
  wordmarkRef: RefObject<HTMLElement | null>,
  glowRef: RefObject<HTMLElement | null>,
): void {
  useEffect(() => {
    const footer = footerRef.current;
    const wordmark = wordmarkRef.current;
    const glow = glowRef.current;
    if (!footer || !wordmark) return;

    ensureScrollTrigger();

    const mm = gsap.matchMedia();

    const runReveal = (offsetY: number, duration: number, startGlowOp: number, endGlowOp: number) => {
      const triggerCfg: ScrollTrigger.Vars = {
        trigger: footer,
        start: 'top 85%',
        toggleActions: 'play none none reverse',
        fastScrollEnd: true,
      };

      const wordTween = gsap.fromTo(
        wordmark,
        { y: offsetY, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration,
          ease: 'power3.out',
          clearProps: 'willChange',
          scrollTrigger: triggerCfg,
        },
      );

      let glowTween: gsap.core.Tween | null = null;
      if (glow) {
        glowTween = gsap.fromTo(
          glow,
          { opacity: startGlowOp, scale: 0.94 },
          {
            opacity: endGlowOp,
            scale: 1,
            duration: duration + 0.15,
            ease: 'power2.out',
            clearProps: 'willChange',
            scrollTrigger: triggerCfg,
          },
        );
      }

      if (footer.getBoundingClientRect().top <= window.innerHeight * 0.85) {
        wordTween.progress(1);
        glowTween?.progress(1);
      }
    };

    mm.add(MM_QUERIES.desktop, () => runReveal(88, 1.3, 0.18, 1));
    mm.add(MM_QUERIES.tablet, () => runReveal(64, 1.15, 0.2, 0.9));
    mm.add(MM_QUERIES.mobile, () => runReveal(44, 0.95, 0.25, 0.85));
    mm.add(MM_QUERIES.reduced, () => {
      gsap.set(wordmark, { clearProps: 'transform', opacity: 1 });
      if (glow) gsap.set(glow, { opacity: 0.65, clearProps: 'transform' });
    });

    ScrollTrigger.refresh();

    return () => {
      mm.revert();
    };
  }, [footerRef, wordmarkRef, glowRef]);
}
