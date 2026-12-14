import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { scheduleScrollRefresh } from '@/animations/scrollConfig';
import { ContourBackdrop } from '@/components/editorial/ContourBackdrop';
import { ParallaxLayer, SectionRule, SectionTag, SplitReveal } from '@/components/ui/Motion';

import { milestones, type Milestone } from '@/data/timeline';

type FilterState = 'all' | Milestone['state'];

const TRAJECTORY_FILTERS: { id: FilterState; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'done', label: 'Done' },
  { id: 'now', label: 'Now' },
  { id: 'next', label: 'Next' },
];

const stateLabel: Record<Milestone['state'], string> = { done: 'Done', now: 'Now', next: 'Next' };

const interests = [
  { k: 'Artificial Intelligence', note: 'Perception, reasoning & autonomous action.' },
  { k: 'Machine Learning', note: 'Statistical structure beneath high-dimensional data.' },
  { k: 'Deep Learning', note: 'Residual architectures & representation depth.' },
  { k: 'Agentic Systems', note: 'Multi-step planning, tool orchestration & VQA.' },
  { k: 'Systems Engineering', note: 'Resilient, high-throughput software architecture.' },
  { k: 'Spatial WebGL', note: 'Real-time shaders, physics & procedural geometry.' },
];

const principles = [
  ['First Principles', 'Deconstruct before building.'],
  ['Reproduce', 'Read the paper. Write the math.'],
  ['Prototype', 'Test hypotheses in code.'],
  ['Ship', 'Precision in production.'],
];

export function About() {
  const [expanded, setExpanded] = useState(false);
  const [active, setActive] = useState(0);
  const [filter, setFilter] = useState<FilterState>('all');

  useEffect(() => {
    scheduleScrollRefresh(480);
  }, [expanded]);

  useEffect(() => {
    if (expanded) scheduleScrollRefresh(200);
  }, [filter, expanded]);

  const visibleMilestones =
    filter === 'all' ? milestones : milestones.filter((m) => m.state === filter);

  return (
    <section
      id="about"
      data-surface="light"
      aria-labelledby="about-title"
      className="relative overflow-hidden border-y border-noir-ivoryLine bg-[var(--ivory-bg,#F1E8E7)] text-noir-text section-pad py-24 outline-none sm:py-36 lg:py-44"
    >
      <ParallaxLayer layer="bg" bleed className="pointer-events-none absolute inset-0">
        <ContourBackdrop variant="light" seed={2} density="sparse" />
      </ParallaxLayer>

      <ParallaxLayer
        layer="mid"
        className="pointer-events-none absolute right-[18vw] top-20 hidden select-none lg:block"
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-noir-ivoryMuted/55">
          SEC // 01·ABT — SYS.ARCH
        </span>
      </ParallaxLayer>

      {/* Architectural negative-space monogram */}
      <ParallaxLayer
        layer="fg"
        className="pointer-events-none absolute -bottom-8 right-[4vw] hidden select-none lg:block"
      >
        <div
          className="font-display text-[18rem] font-black leading-none text-outline-paper opacity-60"
          aria-hidden
        >
          AD
        </div>
      </ParallaxLayer>

      <div className="relative z-10 mx-auto max-w-6xl">
        <SectionTag index="01" label="About" surface="light" />

        <SplitReveal
          id="about-title"
          as="h2"
          segments={[
            { text: 'Arjun Dileep', className: 'bg-noir-rose/25 px-1.5 py-0.5 text-noir-text' },
            { text: ' — engineering intelligent systems, deep learning research, and interactive software.' },
          ]}
          className="mt-10 max-w-[20ch] font-display font-medium leading-[1.08] tracking-[-0.035em] text-noir-text sm:mt-14"
          style={{ fontSize: 'clamp(1.75rem, 4.5vw, 3.9rem)' }}
        />

        <SectionRule surface="light" className="my-10 sm:my-12" />

        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            aria-controls="about-dossier"
            className="ub-btn min-h-[44px] gap-3 px-4"
            data-cursor={expanded ? 'Close' : 'Open'}
          >
            <span>Background &amp; Trajectory</span>
            <ChevronDown
              size={15}
              className={`transition-transform duration-300 ${expanded ? 'rotate-180' : ''}`}
              aria-hidden
            />
          </button>
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.2em] text-noir-ivoryMuted sm:inline">
            AI · SYSTEMS · WEBGL
          </span>
        </div>

        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              id="about-dossier"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
              className="overflow-hidden"
            >
              <div className="pt-12">
                <p className="max-w-2xl text-base leading-relaxed text-noir-text/80 sm:text-lg">
                  From reproducing foundational deep-learning papers to architecting multi-agent
                  geospatial pipelines, I focus on work where mathematics meets tangible software.
                </p>

                {/* Interactive domain index */}
                <div className="mt-12 grid gap-8 border-t border-noir-ivoryLine pt-10 md:grid-cols-12">
                  <div className="md:col-span-4">
                    <p className="ub-label">Domains</p>
                    <p
                      className="mt-4 min-h-[3.5em] max-w-xs font-mono text-sm leading-relaxed text-noir-text"
                      aria-live="polite"
                    >
                      <span className="mr-1.5 font-bold text-noir-roseDeep" aria-hidden>
                        →
                      </span>
                      {interests[active].note}
                    </p>
                  </div>
                  <ul className="md:col-span-8">
                    {interests.map((it, i) => {
                      const isActive = active === i;
                      return (
                        <li key={it.k} className="border-b border-noir-ivoryLine">
                          <button
                            type="button"
                            onMouseEnter={() => setActive(i)}
                            onFocus={() => setActive(i)}
                            onClick={() => setActive(i)}
                            aria-pressed={isActive}
                            className="group flex w-full items-baseline justify-between gap-4 py-3.5 text-left"
                            data-cursor="Read"
                          >
                            <span
                              className={`font-display text-xl font-medium tracking-[-0.03em] transition-all duration-300 sm:text-3xl ${
                                isActive
                                  ? 'translate-x-2 text-noir-text'
                                  : 'text-noir-text/35 group-hover:text-noir-text/75'
                              }`}
                            >
                              {it.k}
                            </span>
                            <span
                              className={`font-mono text-[11px] transition-colors ${
                                isActive
                                  ? 'bg-noir-text px-1.5 py-0.5 text-noir-rose'
                                  : 'text-noir-ivoryMuted'
                              }`}
                            >
                              0{i + 1}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                {/* Principles ledger */}
                <div className="mt-14 grid grid-cols-2 gap-px border border-noir-ivoryLine bg-noir-ivoryLine lg:grid-cols-4">
                  {principles.map(([t, d], i) => (
                    <div key={t} className="bg-[var(--ivory-bg,#F1E8E7)] p-5 sm:p-6">
                      <p className="font-mono text-[11px] font-medium text-noir-roseDeep">
                        /{String(i + 1).padStart(2, '0')}
                      </p>
                      <p className="mt-5 font-display text-lg font-medium text-noir-text sm:text-xl">
                        {t}
                      </p>
                      <p className="mt-1.5 text-sm text-noir-ivoryMuted">{d}</p>
                    </div>
                  ))}
                </div>

                {/* Engineering Trajectory (folded from standalone Journey section) */}
                <div className="mt-14 border-t border-noir-ivoryLine pt-10">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                      <p className="ub-label">Engineering Trajectory</p>
                      <p className="mt-2 font-display text-xl font-medium tracking-[-0.02em] text-noir-text sm:text-2xl">
                        Learning &amp; build progression
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter trajectory milestones">
                      {TRAJECTORY_FILTERS.map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setFilter(f.id)}
                          aria-pressed={filter === f.id}
                          className="ub-btn !min-h-[36px] !px-3 !py-1 !text-[10px]"
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <ol className="mt-6 grid gap-px border border-noir-ivoryLine bg-noir-ivoryLine sm:grid-cols-2">
                    {visibleMilestones.map((m, i) => (
                      <li
                        key={m.id}
                        className="flex flex-col justify-between gap-3 bg-[var(--ivory-bg,#F1E8E7)] p-5 sm:p-6"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-noir-ivoryMuted">
                            {String(i + 1).padStart(2, '0')} · {m.category}
                          </span>
                          <span
                            className={`border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                              m.state === 'now'
                                ? 'border-noir-text bg-noir-text text-noir-rose'
                                : 'border-noir-ivoryLine text-noir-ivoryMuted'
                            }`}
                          >
                            {stateLabel[m.state]}
                          </span>
                        </div>
                        <div>
                          <h3 className="font-display text-base font-medium tracking-[-0.02em] text-noir-text sm:text-lg">
                            {m.title}
                          </h3>
                          <p className="mt-1.5 text-sm leading-relaxed text-noir-ivoryMuted">
                            {m.description}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
