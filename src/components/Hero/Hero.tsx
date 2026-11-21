import { lazy, useEffect, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import gsap from 'gsap';
import { ArrowDown } from 'lucide-react';
import { SceneFrame } from '@/components/SceneFrame/SceneFrame';
import { ContourBackdrop } from '@/components/editorial/ContourBackdrop';
import { Magnetic } from '@/components/ui/Motion';
import { useUnbound } from '@/context/UnboundContext';
import { useFinePointer, usePrefersReducedMotion } from '@/hooks/useDevice';
import type { HeroSceneProps } from '@/scenes/types';

const HeroScene = lazy(() => import('@/scenes/HeroScene'));

function HeroFallback() {
  return (
    <div className="absolute inset-0 flex items-center justify-center lg:justify-end lg:pr-[10vw]" aria-hidden>
      <div className="relative h-[52vmin] w-[52vmin] rounded-full border border-line">
        <div className="absolute inset-[12%] rounded-full border border-acid/40" />
        <div className="absolute inset-[30%] rounded-full bg-acid/10" />
      </div>
    </div>
  );
}

/**
 * Architectural coordinate grid with fine-pointer cursor spotlight.
 * Caches bounding rect on mount/resize and batches updates via requestAnimationFrame.
 */
function CursorSpotlightGrid({ interactive }: { interactive: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !interactive) return;

    let rect = el.getBoundingClientRect();
    let raf = 0;
    let clientX = rect.left + rect.width * 0.7;
    let clientY = rect.top + rect.height * 0.48;

    const updateRect = () => {
      rect = el.getBoundingClientRect();
    };

    const flush = () => {
      raf = 0;
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      el.style.setProperty('--spot-x', `${x}px`);
      el.style.setProperty('--spot-y', `${y}px`);
    };

    const onMove = (e: PointerEvent) => {
      clientX = e.clientX;
      clientY = e.clientY;
      if (!raf) raf = requestAnimationFrame(flush);
    };

    window.addEventListener('resize', updateRect, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('resize', updateRect);
      window.removeEventListener('pointermove', onMove);
    };
  }, [interactive]);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={
        {
          '--spot-x': '70%',
          '--spot-y': '48%',
        } as React.CSSProperties
      }
      aria-hidden
    >
      <ContourBackdrop variant="dark" seed={1} density="sparse" className="opacity-55" />

      <div className="grid-lines absolute inset-0 opacity-15 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_78%)]" />

      {interactive && (
        <div
          className="grid-lines-acid absolute inset-0"
          style={{
            maskImage:
              'radial-gradient(280px circle at var(--spot-x) var(--spot-y), black 0%, rgba(0,0,0,0.4) 50%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(280px circle at var(--spot-x) var(--spot-y), black 0%, rgba(0,0,0,0.4) 50%, transparent 100%)',
          }}
        />
      )}
    </div>
  );
}

export function Hero() {
  const { loaded, heroResetSignal, secretSignal, scrollTo } = useUnbound();
  const fine = useFinePointer();
  const reduced = usePrefersReducedMotion();
  const root = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: root, offset: ['start start', 'end start'] });
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '-28%']);
  const fade = useTransform(scrollYProgress, [0, 0.72], [1, 0]);
  const sceneScale = useTransform(scrollYProgress, [0, 1], [1, 0.9]);

  useEffect(() => {
    if (!loaded || !root.current || reduced) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      tl.from('[data-hero="char"]', { yPercent: 115, duration: 1.35, stagger: 0.045 })
        .from('[data-hero="line"]', { yPercent: 110, opacity: 0, duration: 1.0 }, '-=0.95')
        .from('[data-hero="fade"]', { opacity: 0, y: 14, duration: 0.85 }, '-=0.75');
    }, root);
    return () => ctx.revert();
  }, [loaded, reduced]);

  const interactiveSpotlight = fine && !reduced;

  return (
    <section
      id="home"
      ref={root}
      data-surface="dark"
      aria-labelledby="hero-title"
      className="relative min-h-[100svh] overflow-hidden bg-ink text-bone outline-none lg:h-[100svh] lg:min-h-[640px]"
    >
      <CursorSpotlightGrid interactive={interactiveSpotlight} />

      {/* Dominant Interactive 3D Liquid-Chrome Sculpture */}
      <motion.div
        className="absolute inset-0"
        style={{
          scale: reduced ? 1 : sceneScale,
          maskImage:
            'linear-gradient(to bottom, transparent 0px, transparent 84px, black 170px, black 90%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0px, transparent 84px, black 170px, black 90%, transparent 100%)',
        }}
      >
        <SceneFrame<HeroSceneProps>
          scene={HeroScene}
          sceneProps={{ resetSignal: heroResetSignal, secretSignal }}
          label="Hero sculpture"
          description="A procedural liquid-chrome sculpture that deforms with your pointer. Drag to rotate, click it to transform, double-click to reset."
          fallback={<HeroFallback />}
          className="h-full w-full"
          hint={false}
        />
      </motion.div>

      {/* Subtle bottom-left scrim so letterforms read cleanly without masking the 3D scene */}
      <div
        className="pointer-events-none absolute inset-0 z-[5] bg-[radial-gradient(ellipse_55%_45%_at_18%_78%,rgba(8,10,8,0.72)_0%,rgba(8,10,8,0.28)_55%,transparent_85%)]"
        aria-hidden
      />

      {/* Visual-First Minimal Hero Overlay */}
      <motion.div
        style={reduced ? undefined : { y: textY, opacity: fade }}
        className="pointer-events-none relative z-10 flex min-h-[100svh] flex-col justify-end section-pad pb-32 pt-24 sm:pb-12 lg:h-full"
      >
        <div>
          <h1
            id="hero-title"
            className="relative select-none font-display font-black uppercase leading-[0.82] tracking-tightest"
            style={{ fontSize: 'clamp(3.3rem, 15.5vw, 17rem)' }}
            aria-label="ARJUN"
          >
            <span className="flex overflow-hidden" aria-hidden>
              {'ARJUN'.split('').map((c, i) => (
                <span
                  key={i}
                  data-hero="char"
                  className={`inline-block ${i === 2 ? 'text-acid' : 'text-bone'}`}
                >
                  {c}
                </span>
              ))}
            </span>
          </h1>

          <div className="mt-5 flex flex-col items-start gap-5 sm:mt-6 sm:gap-6">
            <p className="overflow-hidden font-mono text-[11px] uppercase tracking-[0.28em] text-bone/80 sm:text-xs">
              <span data-hero="line" className="block">
                AI / ML · SOFTWARE ENGINEERING
              </span>
            </p>

            <div data-hero="fade" className="pointer-events-auto">
              <Magnetic
                onClick={() => scrollTo('projects')}
                cursor="Explore"
                className="ub-cta-primary group h-12 justify-center gap-3 px-6 font-mono text-xs font-semibold uppercase tracking-[0.16em]"
              >
                <span>EXPLORE WORK</span>
                <ArrowDown
                  size={14}
                  className="transition-transform duration-300 group-hover:translate-y-0.5"
                  aria-hidden
                />
              </Magnetic>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
