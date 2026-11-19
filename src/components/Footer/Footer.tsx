import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { ContourBackdrop } from '@/components/editorial/ContourBackdrop';
import { navItems, site, socialHref } from '@/data/site';
import { useUnbound } from '@/context/UnboundContext';

export function Footer() {
  const { scrollTo } = useUnbound();
  const year = new Date().getFullYear();

  const sections = [
    ...navItems,
    { id: 'journey', label: 'Trajectory' },
    { id: 'terminal', label: 'Console' },
  ];

  const channels = site.socials.filter((s) => socialHref(s));

  return (
    <footer
      data-surface="light"
      className="relative overflow-hidden border-t border-paper-line bg-paper text-paper-ink section-pad pb-8 pt-16 sm:pt-24"
    >
      <ContourBackdrop variant="light" seed={9} density="sparse" className="opacity-65" />

      <div className="relative z-10">
        {/* Top Editorial Colophon Grid */}
        <div className="grid gap-10 border-b border-paper-line pb-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="inline-block bg-paper-ink px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.2em] text-acid">
              ARJUN // EDITION 01
            </p>
            <p className="mt-4 font-display text-lg font-bold tracking-[-0.02em] text-paper-ink">
              {site.creator}
            </p>
            <p className="mt-1 font-mono text-xs uppercase tracking-[0.14em] text-paper-muted">
              {site.role}
            </p>
            <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.16em] text-paper-muted">
              {site.tagline}
            </p>
          </div>

          <nav aria-label="Footer" className="md:col-span-4">
            <p className="ub-label mb-4">Index</p>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5">
              {sections.map((n) => (
                <li key={n.id}>
                  <a
                    href={`#${n.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollTo(n.id);
                    }}
                    className="link-underline font-mono text-xs uppercase tracking-[0.16em] text-paper-ink/75 hover:text-paper-ink"
                  >
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex flex-col justify-between gap-6 md:col-span-4 md:items-end">
            <div className="w-full md:text-right">
              <p className="ub-label mb-3">Channels</p>
              <ul className="flex flex-wrap gap-x-5 gap-y-2 md:justify-end">
                {channels.map((s) => {
                  const href = socialHref(s)!;
                  return (
                    <li key={s.id}>
                      <a
                        href={href}
                        target={s.id === 'email' ? undefined : '_blank'}
                        rel="noopener noreferrer"
                        className="link-underline inline-flex items-center gap-1 font-mono text-xs uppercase tracking-[0.14em] text-paper-ink hover:text-paper-accent"
                      >
                        {s.label} <ArrowUpRight size={12} aria-hidden />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => scrollTo('top')}
              className="ub-btn group h-12 self-start md:self-end"
              aria-label="Back to top"
              data-cursor="Top"
            >
              Back to top{' '}
              <ArrowUp size={14} className="transition-transform group-hover:-translate-y-0.5" aria-hidden />
            </button>
          </div>
        </div>

        {/* Monumental Edge-to-Edge Wordmark */}
        <div className="overflow-hidden py-8 sm:py-12" aria-hidden>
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
        <div className="flex flex-col justify-between gap-3 border-t border-paper-line pt-6 sm:flex-row">
          <p className="font-mono text-[11px] text-paper-muted">
            © {year} ARJUN — designed &amp; engineered by {site.creator}.
          </p>
          <p className="font-mono text-[11px] text-paper-muted">
            <span className="hidden sm:inline">Psst — ↑↑↓↓←→←→BA · </span>Ctrl K for commands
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
