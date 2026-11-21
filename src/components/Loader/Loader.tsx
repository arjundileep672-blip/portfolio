import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { useUnbound } from '@/context/UnboundContext';
import { usePrefersReducedMotion } from '@/hooks/useDevice';

const LETTERS = 'ARJUN'.split('');

/** Tiny 2D particle field — cheap, no WebGL needed during load; static under reduced motion. */
function Particles({ reduced }: { reduced: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext('2d');
    if (!c || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio, 2);
    const resize = () => {
      c.width = window.innerWidth * dpr;
      c.height = window.innerHeight * dpr;
    };
    resize();

    const pts = Array.from({ length: window.innerWidth < 700 ? 40 : 90 }, () => ({
      x: Math.random(),
      y: Math.random(),
      v: 0.0004 + Math.random() * 0.0012,
      r: Math.random() * 1.4 + 0.3,
      a: Math.random(),
    }));

    const renderFrame = (step: boolean) => {
      ctx.clearRect(0, 0, c.width, c.height);
      for (const p of pts) {
        if (step) {
          p.y -= p.v;
          if (p.y < 0) p.y = 1;
        }
        ctx.fillStyle = `rgba(217,119,150,${0.15 + p.a * 0.45})`;
        ctx.fillRect(p.x * c.width, p.y * c.height, p.r * dpr, p.r * dpr);
      }
    };

    if (reduced) {
      renderFrame(false);
      const onResize = () => {
        resize();
        renderFrame(false);
      };
      window.addEventListener('resize', onResize);
      return () => window.removeEventListener('resize', onResize);
    }

    let raf = 0;
    const draw = () => {
      renderFrame(true);
      raf = requestAnimationFrame(draw);
    };
    draw();
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [reduced]);
  return <canvas ref={ref} className="absolute inset-0 h-full w-full" aria-hidden />;
}

export function Loader() {
  const { loaded, setLoaded } = useUnbound();
  const reduced = usePrefersReducedMotion();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let done = 0;
    const tasks: Promise<unknown>[] = [
      document.fonts?.ready ?? Promise.resolve(),
      import('@/scenes/HeroScene').catch(() => null),
      new Promise((r) => setTimeout(r, reduced ? 150 : 450)),
    ];
    tasks.forEach((t) => t.then(() => setProgress(Math.round((++done / tasks.length) * 100))));
    const finish = () => setTimeout(() => setLoaded(true), reduced ? 50 : 220);
    const cap = setTimeout(() => { setProgress(100); finish(); }, 3500);
    Promise.all(tasks).then(() => { clearTimeout(cap); finish(); });
    return () => clearTimeout(cap);
  }, [setLoaded, reduced]);

  return (
    <AnimatePresence>
      {!loaded && (
        <motion.div
          key="loader"
          className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-noir-bg ${
            loaded ? 'pointer-events-none' : ''
          }`}
          exit={reduced ? { opacity: 0 } : { clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: reduced ? 0.15 : 0.6, ease: [0.76, 0, 0.24, 1] }}
          role="status"
          aria-live="polite"
          aria-label={`Loading ARJUN, ${progress} percent`}
        >
          <Particles reduced={reduced} />
          <div className="relative flex overflow-hidden font-display text-[16vw] font-black leading-none tracking-tightest sm:text-[10vw]" aria-hidden>
            {LETTERS.map((l, i) => (
              <motion.span
                key={i}
                className={i === 2 ? 'text-noir-rose' : 'text-noir-ivory'}
                initial={reduced ? false : { y: '105%' }}
                animate={{ y: '0%' }}
                transition={{ delay: 0.05 * i, duration: 0.8, ease: [0.2, 0.7, 0.2, 1] }}
              >
                {l}
              </motion.span>
            ))}
          </div>
          <div className="relative mt-8 flex w-[min(320px,70vw)] items-center gap-4">
            <div className="h-px flex-1 bg-noir-line">
              <motion.div className="h-px bg-noir-rose" animate={{ width: `${progress}%` }} transition={{ duration: 0.35 }} />
            </div>
            <span className="w-10 text-right font-mono text-[11px] tabular-nums text-noir-muted">{String(progress).padStart(3, '0')}</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
