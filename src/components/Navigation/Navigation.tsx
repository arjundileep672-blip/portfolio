import { AnimatePresence, motion } from 'framer-motion';
import { Command, Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ensureScrollTrigger, MM_QUERIES } from '@/animations/scrollConfig';
import { navItems } from '@/data/site';
import { usePrefersReducedMotion } from '@/hooks/useDevice';
import { useActiveSection } from '@/hooks/useInView';
import { useUnbound } from '@/context/UnboundContext';

const ids = navItems.map((n) => n.id);

export function Navigation() {
  const { scrollTo, setPaletteOpen, loaded } = useUnbound();
  const active = useActiveSection(ids);
  const reduced = usePrefersReducedMotion();
  const progressRef = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  useEffect(() => {
    const bar = progressRef.current;
    if (!bar) return;
    ensureScrollTrigger();

    const mm = gsap.matchMedia();
    mm.add(MM_QUERIES.motion, () => {
      gsap.fromTo(
        bar,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: document.documentElement,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.15,
            invalidateOnRefresh: true,
          },
        },
      );
    });
    mm.add(MM_QUERIES.reduced, () => {
      gsap.set(bar, { scaleX: 0 });
    });

    return () => mm.revert();
  }, []);

  useEffect(() => {
    if (!open) return;
    const on = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    scrollTo(id);
  };

  return (
    <motion.header
      data-surface="dark"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 pt-3 section-pad sm:pt-4"
      initial={reduced ? false : { y: -80, opacity: 0 }}
      animate={loaded ? { y: 0, opacity: 1 } : {}}
      transition={{ duration: 0.8, delay: 0.3, ease: [0.2, 0.7, 0.2, 1] }}
    >
      <nav
        aria-label="Primary"
        className={`pointer-events-auto relative mx-auto flex h-12 items-center justify-between gap-4 border px-3 text-noir-ivory transition-colors duration-300 sm:px-4 ${
          scrolled ? 'border-noir-line bg-noir-deep/95' : 'border-noir-line/85 bg-noir-deep/90'
        }`}
      >
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            go('home');
          }}
          className="group flex items-center gap-2 font-display text-sm font-bold tracking-[-0.02em] text-noir-ivory"
          data-cursor="Home"
        >
          <span
            className="inline-block h-2 w-2 bg-noir-rose transition-transform duration-500 group-hover:rotate-45"
            aria-hidden
          />
          ARJUN
        </a>

        <ul className="hidden items-center gap-1 lg:flex">
          {navItems.slice(1).map((n) => (
            <li key={n.id} className="relative">
              <a
                href={`#${n.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  go(n.id);
                }}
                aria-current={active === n.id ? 'location' : undefined}
                className={`relative block px-3 py-2 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors ${
                  active === n.id ? 'text-noir-ivory' : 'text-noir-muted hover:text-noir-ivory'
                }`}
              >
                {active === n.id && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-x-3 -bottom-px h-px bg-noir-rose"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                {n.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="ub-btn !min-h-[36px] !px-2.5"
            aria-label="Open command palette (Ctrl+K)"
            data-cursor="⌘K"
          >
            <Command size={13} aria-hidden />
            <span className="hidden sm:inline">Ctrl K</span>
          </button>
          <button
            type="button"
            className="ub-btn !min-h-[40px] !px-2.5 lg:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>

        <span
          ref={progressRef}
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left bg-noir-rose"
          style={{ transform: 'scaleX(0)' }}
        />
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            data-lenis-prevent
            className="pointer-events-auto fixed inset-0 top-0 -z-10 flex flex-col justify-between overflow-y-auto bg-noir-bg px-5 pb-8 pt-20 text-noir-ivory sm:px-6 sm:pb-10 sm:pt-24 lg:hidden"
            initial={reduced ? false : { clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
          >
            <ul className="my-auto flex flex-col">
              {navItems.map((n, i) => (
                <motion.li
                  key={n.id}
                  initial={reduced ? false : { opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.05 }}
                  className="border-b border-noir-line"
                >
                  <a
                    href={`#${n.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      go(n.id);
                    }}
                    className={`flex items-baseline justify-between py-2.5 font-display text-2xl font-bold tracking-[-0.03em] sm:py-3 sm:text-4xl ${
                      active === n.id ? 'text-noir-rose' : 'text-noir-ivory'
                    }`}
                  >
                    {n.label}
                    <span className="font-mono text-xs text-noir-muted">0{i}</span>
                  </a>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
