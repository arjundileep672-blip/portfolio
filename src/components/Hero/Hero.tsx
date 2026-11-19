import { lazy, useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import gsap from 'gsap';
import { ArrowDown, ArrowUpRight, RotateCcw } from 'lucide-react';
import { SceneFrame } from '@/components/SceneFrame/SceneFrame';
import { ContourBackdrop } from '@/components/editorial/ContourBackdrop';
import { Magnetic } from '@/components/ui/Motion';
import { useUnbound } from '@/context/UnboundContext';
import { useFinePointer, usePrefersReducedMotion } from '@/hooks/useDevice';
import { site } from '@/data/site';
import type { HeroInteraction, HeroSceneProps } from '@/scenes/types';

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

/** Live pointer readout — throttled via rAF and active on fine pointers only. */
function PointerReadout({ enabled }: { enabled: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!enabled) return;
    let raf = 0;
    let latestX = 0;
    let latestY = 0;

    const flush = () => {
      raf = 0;
      if (!ref.current) return;
      const x = (latestX / Math.max(1, window.innerWidth)) * 2 - 1;
      const y = -((latestY / Math.max(1, window.innerHeight)) * 2 - 1);
      ref.current.textContent = `${x >= 0 ? '+' : ''}${x.toFixed(2)} / ${y >= 0 ? '+' : ''}${y.toFixed(2)}`;
    };

    const onMove = (e: PointerEvent) => {
      latestX = e.clientX;
      latestY = e.clientY;
      if (!raf) raf = requestAnimationFrame(flush);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
    };
  }, [enabled]);

  return <span ref={ref} className="tabular-nums">+0.00 / +0.00</span>;
}

const GRID_COORDS = [
  { id: 'c1', top: '18%', left: '14%', label: 'SEC-01 // +14.08, +82.40' },
  { id: 'c2', top: '24%', left: '46%', label: 'GRID-A2 // +46.12, +76.10' },
  { id: 'c3', top: '22%', left: '78%', label: 'ORB-N4 // +78.44, +78.90' },
  { id: 'c4', top: '48%', left: '18%', label: 'VEC-04 // +18.02, +52.00' },
  { id: 'c5', top: '44%', left: '54%', label: 'AXS-00 // +54.00, +56.00' },
  { id: 'c6', top: '56%', left: '84%', label: 'GEO-R8 // +84.19, +44.20' },
  { id: 'c7', top: '76%', left: '34%', label: 'SYS-B7 // +34.60, +24.15' },
  { id: 'c8', top: '74%', left: '66%', label: 'LAT-C9 // +66.05, +26.80' },
] as const;

/**
 * Architectural coordinate grid with fine-pointer cursor spotlight.
 * Caches bounding rect on mount/resize and batches updates via requestAnimationFrame.
 */
function CursorSpotlightGrid({ interactive }: { interactive: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reticleCoordRef = useRef<HTMLSpanElement>(null);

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
      if (reticleCoordRef.current) {
        const gx = Math.floor(x / 80);
        const gy = Math.floor(y / 80);
        reticleCoordRef.current.textContent = `[${String(gx).padStart(2, '0')}:${String(gy).padStart(2, '0')}] ${(x / Math.max(1, rect.width)).toFixed(3)} / ${(y / Math.max(1, rect.height)).toFixed(3)}`;
      }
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
      {/* Generative topographic contour field */}
      <ContourBackdrop variant="dark" seed={1} density="sparse" className="opacity-70" />

      {/* Base architectural hairline grid */}
      <div className="grid-lines absolute inset-0 opacity-20 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_78%)]" />

      {/* Cursor-revealed acid grid + intersection nodes + technical coordinates (fine pointers only) */}
      {interactive && (
        <div
          className="grid-lines-acid absolute inset-0"
          style={{
            maskImage:
              'radial-gradient(280px circle at var(--spot-x) var(--spot-y), black 0%, rgba(0,0,0,0.4) 50%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(280px circle at var(--spot-x) var(--spot-y), black 0%, rgba(0,0,0,0.4) 50%, transparent 100%)',
          }}
        >
          {GRID_COORDS.map((c) => (
            <div
              key={c.id}
              className="absolute flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-acid/75"
              style={{ top: c.top, left: c.left }}
            >
              <span className="inline-block h-1 w-1 bg-acid" />
              <span>{c.label}</span>
            </div>
          ))}

          <div
            className="hidden items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-acid/85 lg:flex"
            style={{
              position: 'absolute',
              left: 'calc(var(--spot-x) + 18px)',
              top: 'calc(var(--spot-y) + 18px)',
            }}
          >
            <span className="h-1.5 w-1.5 border border-acid/80" />
            <span ref={reticleCoordRef} className="tabular-nums">
              [08:05] 0.700 / 0.480
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export function Hero() {
  const { loaded, heroResetSignal, secretSignal, resetHero, scrollTo } = useUnbound();
  const fine = useFinePointer();
  const reduced = usePrefersReducedMotion();
  const root = useRef<HTMLElement>(null);
  const [lastAction, setLastAction] = useState<string>('IDLE');
  const { scrollYProgress } = useScroll({ target: root, offset: ['start start', 'end start'] });
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '-35%']);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const sceneScale = useTransform(scrollYProgress, [0, 1], [1, 0.88]);

  useEffect(() => {
    if (!loaded || !root.current || reduced) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      tl.from('[data-hero="char"]', { yPercent: 115, duration: 1.4, stagger: 0.045 })
        .from('[data-hero="line"]', { yPercent: 110, opacity: 0, duration: 1.1, stagger: 0.08 }, '-=1.0')
        .from('[data-hero="fade"]', { opacity: 0, y: 14, duration: 0.9, stagger: 0.06 }, '-=0.8')
        .from('[data-hero="rule"]', { scaleX: 0, transformOrigin: 'left', duration: 1.2 }, '-=1.1');
    }, root);
    return () => ctx.revert();
  }, [loaded, reduced]);

  const onInteract = (t: HeroInteraction) =>
    setLastAction(t === 'transform' ? 'MORPH' : t === 'reset' ? 'RESET' : 'OVERDRIVE');

  const interactiveSpotlight = fine && !reduced;

  return (
    <section
      id="home"
      ref={root}
      data-surface="dark"
      aria-labelledby="hero-title"
      className="relative min-h-[100svh] overflow-hidden bg-ink text-bone outline-none lg:h-[100svh] lg:min-h-[640px]"
    >
      {/* Topographic Contours & Architectural Grid */}
      <CursorSpotlightGrid interactive={interactiveSpotlight} />

      {/* 3D Sculpture Canvas with explicit cross-browser top/bottom mask so rings never collide with navbar */}
      <motion.div
        className="absolute inset-0"
        style={{
          scale: reduced ? 1 : sceneScale,
          maskImage:
            'linear-gradient(to bottom, transparent 0px, transparent 84px, black 175px, black 88%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0px, transparent 84px, black 175px, black 88%, transparent 100%)',
        }}
      >
        <SceneFrame<HeroSceneProps>
          scene={HeroScene}
          sceneProps={{ resetSignal: heroResetSignal, secretSignal, onInteract }}
          label="Hero sculpture"
          description="A procedural liquid-chrome sculpture that deforms with your pointer. Drag to rotate, click it to transform, double-click to reset."
          fallback={<HeroFallback />}
          className="h-full w-full"
          hint={false}
        />
      </motion.div>

      {/* Clean directional scrim behind left-side typography so letterforms read sharply against the 3D scene */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 z-[5] w-full bg-[radial-gradient(ellipse_62%_55%_at_24%_64%,rgba(8,10,8,0.84)_0%,rgba(8,10,8,0.42)_54%,transparent_84%)]"
        aria-hidden
      />

      {/* Editorial Overlay Typography */}
      <motion.div
        style={reduced ? undefined : { y: textY, opacity: fade }}
        className="pointer-events-none relative z-10 flex min-h-[100svh] flex-col justify-between section-pad pb-20 pt-20 sm:pb-8 sm:pt-24 lg:h-full"
      >
        {/* Minimal Colophon & Telemetry Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line/70 pb-3">
          <div className="flex flex-wrap items-center gap-4">
            <div
              data-hero="fade"
              className="inline-flex items-center gap-2.5 border border-line bg-ink px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-bone/85"
            >
              <span className="h-1.5 w-1.5 shrink-0 animate-pulseDot rounded-full bg-acid" aria-hidden />
              <span>{site.status}</span>
            </div>
            <span data-hero="fade" className="hidden font-mono text-[10px] uppercase tracking-[0.2em] text-muted sm:inline">
              ARJUN // ED. 01 · INTERACTIVE WEBGL
            </span>
          </div>
          <div
            data-hero="fade"
            className="hidden items-center gap-4 font-mono text-[10px] uppercase tracking-[0.18em] text-muted md:flex"
            aria-hidden
          >
            <PointerReadout enabled={interactiveSpotlight} />
            <span className="text-line">/</span>
            <span>
              SYS <span className="text-acid">{lastAction}</span>
            </span>
          </div>
        </div>

        {/* Center/Bottom Editorial Composition */}
        <div className="mt-10 sm:mt-0">
          <p data-hero="fade" className="ub-label mb-3 tracking-[0.24em] text-bone/70 sm:mb-4">
            {site.creator} &nbsp;—&nbsp; {site.role}
          </p>

          <h1
            id="hero-title"
            className="relative select-none font-display font-black uppercase leading-[0.83] tracking-tightest"
            style={{ fontSize: 'clamp(3.1rem, 13.4vw, 14.8rem)' }}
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

          <div data-hero="rule" className="my-5 flex items-center sm:my-6" aria-hidden>
            <span className="h-px w-8 bg-acid" />
            <span className="h-px flex-1 bg-line" />
          </div>

          <div className="grid gap-5 lg:grid-cols-12 lg:items-end lg:gap-6">
            <div className="lg:col-span-6">
              <p className="overflow-hidden font-display text-base font-medium uppercase leading-tight tracking-[-0.02em] text-bone sm:text-2xl">
                <span data-hero="line" className="block">
                  Think beyond. <span className="text-acid">Build without limits.</span>
                </span>
              </p>
              <p data-hero="fade" className="mt-2.5 max-w-md text-sm leading-relaxed text-bone/70 sm:text-[15px]">
                {site.headline}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 lg:col-span-6 lg:justify-end">
              <div data-hero="fade" className="pointer-events-auto w-full sm:w-auto">
                <Magnetic
                  onClick={() => scrollTo('projects')}
                  cursor="Explore"
                  className="ub-cta-primary group h-11 w-full justify-center gap-3 px-6 font-mono text-xs font-semibold uppercase tracking-[0.15em] sm:h-12 sm:w-auto"
                >
                  <span>Explore Work</span>
                  <ArrowDown size={14} className="transition-transform duration-300 group-hover:translate-y-0.5" aria-hidden />
                </Magnetic>
              </div>
              <div data-hero="fade" className="pointer-events-auto flex-1 sm:flex-initial">
                <Magnetic
                  onClick={() => scrollTo('contact')}
                  cursor="Say hi"
                  className="ub-cta-secondary group h-11 w-full justify-center gap-3 px-5 font-mono text-xs uppercase tracking-[0.15em] sm:h-12 sm:w-auto sm:px-6"
                >
                  <span>Get in Touch</span>
                  <ArrowUpRight
                    size={14}
                    className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </Magnetic>
              </div>
              <div data-hero="fade" className="pointer-events-auto">
                <button
                  type="button"
                  onClick={resetHero}
                  className="ub-cta-secondary inline-flex h-11 items-center justify-center px-3.5 sm:h-12"
                  aria-label="Reset 3D camera"
                  title="Reset 3D camera"
                  data-cursor="Reset"
                >
                  <RotateCcw size={13} aria-hidden />
                </button>
              </div>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-6 sm:mt-7">
            <button
              type="button"
              data-hero="fade"
              onClick={() => scrollTo('about')}
              className="pointer-events-auto group flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted hover:text-bone"
              aria-label="Scroll to About section"
            >
              <span className="relative block h-7 w-[1px] overflow-hidden bg-line">
                <span className="absolute left-0 top-0 h-2.5 w-full animate-[scrollcue_1.8s_ease-in-out_infinite] bg-acid" />
              </span>
              Scroll
            </button>
            <span data-hero="fade" className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-muted sm:inline">
              PLATE 01 // LIQUID-CHROME SCULPTURE
            </span>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
