import { useState } from 'react';
import { ContourBackdrop } from '@/components/editorial/ContourBackdrop';
import { Reveal, SectionTag, SplitReveal } from '@/components/ui/Motion';
import { site } from '@/data/site';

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
  const [active, setActive] = useState(0);

  return (
    <section
      id="about"
      data-surface="light"
      aria-labelledby="about-title"
      className="relative overflow-hidden border-t border-paper-line bg-paper text-paper-ink section-pad py-24 outline-none sm:py-32 lg:py-40"
    >
      <ContourBackdrop variant="light" seed={2} density="sparse" />

      <div className="relative z-10 grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <div className="lg:sticky lg:top-28">
            <SectionTag index="01" label="Identity" surface="light" />
            <Reveal delay={0.1} className="mt-10 hidden lg:block">
              <div
                className="font-display text-[9rem] font-black leading-none text-outline-paper"
                aria-hidden
              >
                AD
              </div>
              <div className="mt-6 border-t border-paper-line pt-4">
                <p className="ub-label">{site.creator}</p>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-paper-ink/80">
                  {site.role}
                </p>
                <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.18em] text-paper-muted">
                  PROFILE // AI · SYSTEMS · WEBGL
                </p>
              </div>
            </Reveal>
          </div>
        </div>

        <div className="lg:col-span-9">
          <div className="mb-6 flex justify-end lg:hidden">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-paper-muted">
              PROFILE // AI · SYSTEMS · WEBGL
            </span>
          </div>

          <SplitReveal
            id="about-title"
            text="Curiosity, engineered."
            as="h2"
            className="display-lg max-w-[14ch] text-paper-ink"
          />

          <div className="mt-12 grid gap-10 md:grid-cols-2 lg:mt-16">
            <Reveal>
              <p className="text-xl leading-relaxed text-paper-ink sm:text-2xl">
                I'm{' '}
                <span className="bg-acid px-1.5 py-0.5 font-medium text-paper-ink">
                  Arjun Dileep
                </span>{' '}
                — building at the intersection of machine intelligence, systems architecture, and
                interactive computation.
              </p>
            </Reveal>
            <Reveal delay={0.1} className="space-y-4 text-[15px] leading-relaxed text-paper-ink/75">
              <p>
                From reproducing foundational deep-learning papers to architecting multi-agent
                geospatial pipelines, I focus on work where mathematics meets tangible software.
              </p>
            </Reveal>
          </div>

          {/* Interactive interest index */}
          <div className="mt-20 grid gap-8 border-t border-paper-line pt-10 md:grid-cols-12">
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
                      className="group flex w-full items-baseline justify-between gap-4 py-4 text-left"
                      data-cursor="Read"
                    >
                      <span
                        className={`font-display text-2xl font-medium tracking-[-0.03em] transition-all duration-500 sm:text-4xl ${
                          isActive
                            ? 'translate-x-3 text-paper-ink'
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

          {/* Architectural principles ledger */}
          <div className="mt-20 grid grid-cols-2 gap-px border border-paper-line bg-paper-line lg:grid-cols-4">
            {principles.map(([t, d], i) => (
              <Reveal key={t} delay={i * 0.08} className="bg-paper p-5 sm:p-7">
                <p className="font-mono text-[11px] font-medium text-paper-accent">
                  /{String(i + 1).padStart(2, '0')}
                </p>
                <p className="mt-6 font-display text-lg font-medium text-paper-ink sm:text-xl">
                  {t}
                </p>
                <p className="mt-2 text-sm text-paper-muted">{d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
