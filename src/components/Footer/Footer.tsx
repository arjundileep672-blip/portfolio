import { ArrowUp } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { ContourBackdrop } from '@/components/editorial/ContourBackdrop';
import { ParallaxLayer } from '@/components/ui/Motion';
import { navItems, site } from '@/data/site';
import { useUnbound } from '@/context/UnboundContext';

export function Footer() {
  const { scrollTo } = useUnbound();
  const year = new Date().getFullYear();

  const sections = [
    ...navItems,
    { id: 'journey', label: 'Trajectory' },
    { id: 'terminal', label: 'Console' },
  ];

  return (
    <footer
      data-surface="light"
      className="relative overflow-hidden border-t border-paper-line bg-paper section-pad pb-8 pt-12 text-paper-ink sm:pt-16"
    >
      <ParallaxLayer distance={24} className="pointer-events-none absolute inset-0">
        <ContourBackdrop variant="light" seed={9} density="sparse" className="opacity-60" />
      </ParallaxLayer>

      <div className="relative z-10">
        {/* Streamlined Single Architectural Colophon Row */}
        <div className="flex flex-col justify-between gap-6 border-b border-paper-line pb-8 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-display text-sm font-bold tracking-[-0.02em] text-paper-ink">
              {site.creator}
            </span>
            <span className="text-paper-line" aria-hidden>/</span>
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-paper-muted">
              {site.role}
            </span>
          </div>

          <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2">
            {sections.map((n) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo(n.id);
                }}
                className="link-underline font-mono text-[11px] uppercase tracking-[0.16em] text-paper-ink/75 hover:text-paper-ink"
              >
                {n.label}
              </a>
            ))}
          </nav>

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

        {/* Monumental Edge-to-Edge Wordmark */}
        <div className="overflow-hidden py-6 sm:py-10" aria-hidden>
          <p
            className="select-none whitespace-nowrap font-display font-black uppercase leading-[0.82] tracking-tightest text-paper-ink"
            style={{ fontSize: 'clamp(3.3rem, 18.8vw, 22rem)' }}
          >
            AR
            <span className="inline-block bg-acid px-[0.04em] text-paper-ink">J</span>
            UN
          </p>
        </div>

        {/* Bottom Fine Print Hairline */}
        <div className="flex flex-col justify-between gap-2 border-t border-paper-line pt-5 sm:flex-row">
          <p className="font-mono text-[11px] text-paper-muted">
            © {year} ARJUN — {site.creator}.
          </p>
          <p className="font-mono text-[11px] text-paper-muted">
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
            className="border border-acid/60 bg-ink px-4 py-3 font-mono text-xs uppercase tracking-[0.14em] text-acid"
          >
            {toastMsg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
