import { useRef } from 'react';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useFooterReveal } from '@/animations/footerReveal';
import { ContourBackdrop } from '@/components/editorial/ContourBackdrop';
import { ParallaxLayer } from '@/components/ui/Motion';
import { navItems, site, socialHref } from '@/data/site';
import { useUnbound } from '@/context/UnboundContext';

export function Footer() {
  const { scrollTo, setTerminalOpen } = useUnbound();
  const year = new Date().getFullYear();

  const footerRef = useRef<HTMLElement>(null);
  const wordmarkRef = useRef<HTMLParagraphElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useFooterReveal(footerRef, wordmarkRef, glowRef);

  const directLinks = site.socials.filter((s) => Boolean(socialHref(s)));

  return (
    <footer
      id="site-footer"
      ref={footerRef}
      data-surface="dark"
      className="relative overflow-hidden border-t border-noir-line bg-transparent section-pad pb-8 pt-12 text-noir-ivory sm:pt-16"
    >
      <ParallaxLayer layer="bg" bleed className="pointer-events-none absolute inset-0">
        <ContourBackdrop variant="dark" seed={9} density="sparse" className="opacity-55" />
      </ParallaxLayer>

      {/* Atmospheric burgundy/rose uplight behind monumental closing wordmark */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[72%]"
        style={{
          background:
            'radial-gradient(ellipse 72% 85% at 50% 95%, rgba(217, 119, 150, 0.16) 0%, rgba(50, 27, 40, 0.28) 46%, transparent 78%)',
        }}
      />

      <div className="relative z-10">
        {/* Streamlined Architectural Colophon & Immediate Contact Row */}
        <div className="flex flex-col justify-between gap-6 border-b border-noir-line pb-8 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-display text-sm font-bold tracking-[-0.02em] text-noir-ivory">
              {site.creator}
            </span>
            <span className="text-noir-line" aria-hidden>/</span>
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-noir-muted">
              {site.role}
            </span>
          </div>

          <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2">
            {navItems.map((n) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo(n.id);
                }}
                className="link-underline font-mono text-[11px] uppercase tracking-[0.16em] text-noir-ivory/75 hover:text-noir-rose"
              >
                {n.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => setTerminalOpen(true)}
              className="link-underline font-mono text-[11px] uppercase tracking-[0.16em] text-noir-ivory/75 hover:text-noir-rose"
              data-cursor="Console"
            >
              Console
            </button>
          </nav>

          <div className="flex flex-wrap items-center gap-4">
            {directLinks.map((s) => {
              const href = socialHref(s)!;
              const isEmail = s.id === 'email';
              return (
                <a
                  key={s.id}
                  href={href}
                  target={isEmail ? undefined : '_blank'}
                  rel={isEmail ? undefined : 'noopener noreferrer'}
                  className="link-underline inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.16em] text-noir-rose hover:text-noir-ivory"
                >
                  <span>{s.label}</span>
                  <ArrowUpRight size={12} aria-hidden />
                </a>
              );
            })}

            <button
              type="button"
              onClick={() => scrollTo('top')}
              className="ub-btn group min-h-[40px] self-start px-3.5 lg:self-auto"
              aria-label="Back to top"
              data-cursor="Top"
            >
              Back to top{' '}
              <ArrowUp size={13} className="transition-transform group-hover:-translate-y-0.5" aria-hidden />
            </button>
          </div>
        </div>

        {/* Monumental Edge-to-Edge Wordmark */}
        <div className="overflow-hidden py-6 sm:py-10" aria-hidden>
          <p
            ref={wordmarkRef}
            className="select-none whitespace-nowrap font-display font-black uppercase leading-[0.82] tracking-tightest text-noir-ivory"
            style={{ fontSize: 'clamp(2.65rem, 16.8vw, 21rem)' }}
          >
            AR
            <span className="inline-block bg-noir-rose px-[0.04em] text-noir-deep">J</span>
            UN
          </p>
        </div>

        {/* Bottom Fine Print Hairline */}
        <div className="flex flex-col justify-between gap-2 border-t border-noir-line pt-5 sm:flex-row">
          <p className="font-mono text-[11px] text-noir-muted">
            © {year} ARJUN — {site.creator}.
          </p>
          <p className="font-mono text-[11px] text-noir-muted">
            Ctrl K for commands
          </p>
        </div>
      </div>
    </footer>
  );
}

export function Toast() {
  const { toastMsg } = useUnbound();
  return (
    <div className="pointer-events-none fixed bottom-5 left-1/2 z-[120] -translate-x-1/2" role="status" aria-live="polite">
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            className="border border-noir-rose/60 bg-noir-deep px-4 py-3 font-mono text-xs uppercase tracking-[0.14em] text-noir-rose"
          >
            {toastMsg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
