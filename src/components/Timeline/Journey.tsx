import { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll } from 'framer-motion';
import { ContourBackdrop } from '@/components/editorial/ContourBackdrop';
import { ParallaxLayer, SectionTag, SplitReveal } from '@/components/ui/Motion';
import { milestones, type Milestone } from '@/data/timeline';

type FilterState = 'all' | Milestone['state'];

const FILTERS: { id: FilterState; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'done', label: 'Done' },
  { id: 'now', label: 'Now' },
  { id: 'next', label: 'Next' },
];

const stateLabel = { done: 'Done', now: 'Now', next: 'Next' } as const;

export function Journey() {
  const [filter, setFilter] = useState<FilterState>('all');
  const [openId, setOpenId] = useState<string | null>(null);
  const reduce = useReducedMotion();
  const spineRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({
    target: spineRef,
    offset: ['start 75%', 'end 65%'],
  });

  const list = milestones.filter((m) => filter === 'all' || m.state === filter);

  return (
    <section
      id="journey"
      data-surface="light"
      aria-labelledby="journey-title"
      className="relative overflow-hidden border-t border-paper-line bg-paper section-pad py-20 text-paper-ink outline-none sm:py-28"
    >
      <ParallaxLayer distance={28} className="pointer-events-none absolute inset-0">
        <ContourBackdrop variant="light" seed={7} density="sparse" />
      </ParallaxLayer>

      <div className="relative z-10">
        <SectionTag index="06" label="Trajectory" surface="light" />
        <div className="mt-8 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <SplitReveal id="journey-title" text="Progression." className="display-lg text-paper-ink" />

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter progression by state">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                className="ub-btn min-h-[40px] px-3.5"
                aria-pressed={filter === f.id}
                onClick={() => setFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <ol ref={spineRef} className="relative mt-12">
          <span
            className="absolute bottom-0 left-[7px] top-0 w-px bg-paper-line md:left-1/2"
            aria-hidden
          />
          {!reduce && (
            <motion.span
              className="absolute bottom-0 left-[7px] top-0 w-px origin-top bg-paper-accent md:left-1/2"
              style={{ scaleY: scrollYProgress }}
              aria-hidden
            />
          )}

          {list.map((m, i) => {
            const left = i % 2 === 0;
            const open = openId === m.id;
            return (
              <motion.li
                key={m.id}
                layout
                initial={reduce ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-8% 0px' }}
                transition={{ duration: 0.65, delay: 0.03 * i }}
                className={`relative pb-9 pl-10 md:w-1/2 md:pl-0 ${
                  left ? 'md:pr-14 md:text-right' : 'md:ml-auto md:pl-14'
                }`}
              >
                <span
                  className={`absolute left-0 top-2 h-[15px] w-[15px] border ${
                    m.state === 'now'
                      ? 'border-paper-ink bg-acid'
                      : m.state === 'done'
                      ? 'border-paper-ink bg-paper-ink'
                      : 'border-dashed border-paper-muted bg-paper'
                  } ${left ? 'md:left-auto md:-right-[7px]' : 'md:-left-[8px]'}`}
                  aria-hidden
                />
                <button
                  type="button"
                  onClick={() => setOpenId(open ? null : m.id)}
                  aria-expanded={open}
                  className="group w-full text-left md:text-inherit"
                  style={{ textAlign: 'inherit' }}
                  data-cursor={open ? 'Close' : 'Read'}
                >
                  <span className={`flex flex-wrap items-center gap-2.5 ${left ? 'md:justify-end' : ''}`}>
                    <span className="ub-label">{m.category}</span>
                    <span
                      className={`font-mono text-[10px] uppercase tracking-widest ${
                        m.state === 'now'
                          ? 'bg-paper-ink px-1.5 py-0.5 text-acid'
                          : 'text-paper-muted'
                      }`}
                    >
                      · {stateLabel[m.state]}
                    </span>
                    {m.period && (
                      <span className="font-mono text-[10px] text-paper-muted">· {m.period}</span>
                    )}
                  </span>
                  <span className="mt-1.5 block font-display text-2xl font-medium tracking-[-0.03em] text-paper-ink transition-colors group-hover:text-paper-accent sm:text-3xl">
                    {m.title}
                  </span>
                </button>
                <motion.p
                  initial={false}
                  animate={{ height: open ? 'auto' : 0, opacity: open ? 1 : 0 }}
                  className="overflow-hidden text-[14.5px] leading-relaxed text-paper-ink/75"
                >
                  <span className="block pt-2.5">{m.description}</span>
                </motion.p>
              </motion.li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
