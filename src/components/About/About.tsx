import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { ContourBackdrop } from '@/components/editorial/ContourBackdrop';
import { ParallaxLayer, Reveal, SectionRule, SectionTag } from '@/components/ui/Motion';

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

  return (
    <section
      id="about"
      data-surface="light"
      aria-labelledby="about-title"
      className="relative overflow-hidden border-t border-paper-line bg-paper text-paper-ink section-pad py-24 outline-none sm:py-36 lg:py-44"
    >
      <ParallaxLayer distance={32} className="pointer-events-none absolute inset-0">
        <ContourBackdrop variant="light" seed={2} density="sparse" />
      </ParallaxLayer>

      {/* Architectural negative-space monogram */}
      <ParallaxLayer
        distance={24}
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

        <Reveal className="mt-10 sm:mt-14">
          <h2
            id="about-title"
            className="max-w-[20ch] font-display font-medium leading-[1.08] tracking-[-0.035em] text-paper-ink"
            style={{ fontSize: 'clamp(1.75rem, 4.5vw, 3.9rem)' }}
          >
            <span className="bg-acid px-1.5 py-0.5 text-paper-ink">Arjun Dileep</span> — engineering
            intelligent systems, deep learning research, and interactive software.
          </h2>
        </Reveal>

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
            <span>Background &amp; Focus</span>
            <ChevronDown
              size={15}
              className={`transition-transform duration-300 ${expanded ? 'rotate-180' : ''}`}
              aria-hidden
            />
          </button>
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.2em] text-paper-muted sm:inline">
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
                <p className="max-w-2xl text-base leading-relaxed text-paper-ink/80 sm:text-lg">
                  From reproducing foundational deep-learning papers to architecting multi-agent
                  geospatial pipelines, I focus on work where mathematics meets tangible software.
                </p>

                {/* Interactive domain index */}
                <div className="mt-12 grid gap-8 border-t border-paper-line pt-10 md:grid-cols-12">
                  <div className="md:col-span-4">
                    <p className="ub-label">Domains</p>
                    <p
                      className="mt-4 min-h-[3.5em] max-w-xs font-mono text-sm leading-relaxed text-paper-ink"
                      aria-live="polite"
                    >
                      <span className="mr-1.5 font-bold text-paper-accent" aria-hidden>
                        →
                      </span>
                      {interests[active].note}
                    </p>
                  </div>
                  <ul className="md:col-span-8">
                    {interests.map((it, i) => {
                      const isActive = active === i;
                      return (
                        <li key={it.k} className="border-b border-paper-line">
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
                                  ? 'translate-x-2 text-paper-ink'
                                  : 'text-paper-ink/35 group-hover:text-paper-ink/75'
                              }`}
                            >
                              {it.k}
                            </span>
                            <span
                              className={`font-mono text-[11px] transition-colors ${
                                isActive
                                  ? 'bg-paper-ink px-1.5 py-0.5 text-acid'
                                  : 'text-paper-muted'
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
                <div className="mt-14 grid grid-cols-2 gap-px border border-paper-line bg-paper-line lg:grid-cols-4">
                  {principles.map(([t, d], i) => (
                    <div key={t} className="bg-paper p-5 sm:p-6">
                      <p className="font-mono text-[11px] font-medium text-paper-accent">
                        /{String(i + 1).padStart(2, '0')}
                      </p>
                      <p className="mt-5 font-display text-lg font-medium text-paper-ink sm:text-xl">
                        {t}
                      </p>
                      <p className="mt-1.5 text-sm text-paper-muted">{d}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
