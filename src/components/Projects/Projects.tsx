import { lazy, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, ArrowUpRight, ChevronDown, Lock } from 'lucide-react';
import { scheduleScrollRefresh } from '@/animations/scrollConfig';
import { ContourBackdrop } from '@/components/editorial/ContourBackdrop';
import { SimulationPlate } from '@/components/editorial/SimulationPlate';
import { Magnetic, ParallaxLayer, SectionTag, SplitReveal } from '@/components/ui/Motion';
import { SceneFrame } from '@/components/SceneFrame/SceneFrame';
import { experimentalProjects, projects, type Project, type ProjectStatus } from '@/data/projects';
import { useUnbound } from '@/context/UnboundContext';
import type { SatelliteLabInspectItem, SatelliteLabProps } from '@/scenes/types';

const SatelliteLab = lazy(() => import('@/scenes/SatelliteLab'));

const statusLabel: Record<ProjectStatus, string> = {
  live: 'Live',
  'in-progress': 'In progress',
  planned: 'Planned',
  idea: 'Idea',
};

export function StatusPill({ status }: { status: ProjectStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-2 border px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider ${
        status === 'live'
          ? 'border-noir-rose/70 text-noir-rose'
          : status === 'in-progress'
          ? 'border-noir-rose/55 text-noir-rose'
          : 'border-noir-line text-noir-ivory/70'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          status === 'live' || status === 'in-progress' ? 'animate-pulseDot bg-noir-rose' : 'bg-noir-muted'
        }`}
        aria-hidden
      />
      {statusLabel[status]}
    </span>
  );
}

function FeaturedProject({ p }: { p: Project }) {
  const { scrollTo } = useUnbound();
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [inspectedItem, setInspectedItem] = useState<SatelliteLabInspectItem | null>(null);

  useEffect(() => {
    scheduleScrollRefresh(480);
  }, [detailsOpen]);

  const oneLiner =
    p.id === 'satquery-ai'
      ? 'Multimodal Optical & SAR satellite intelligence with explainable multi-agent VQA.'
      : p.summary;

  return (
    <article aria-labelledby={`p-${p.id}`} className="relative">
      <div className="section-pad grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <div className="flex items-start gap-4 sm:gap-6">
            <span
              className="select-none font-display font-black leading-[0.82] tracking-tightest text-outline"
              style={{ fontSize: 'clamp(3.8rem, 10vw, 8.8rem)' }}
              aria-hidden
            >
              {p.index}
            </span>
            <div className="flex flex-wrap items-center gap-2.5 pt-1 sm:gap-3">
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-noir-rose">
                P/{p.index}
              </span>
              <StatusPill status={p.status} />
              {p.context && (
                <span className="border border-noir-wineLine bg-noir-deep/75 px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-noir-ivory/90">
                  {p.context}
                </span>
              )}
            </div>
          </div>

          <SplitReveal
            id={`p-${p.id}`}
            as="h3"
            text={p.title}
            className="mt-5 font-display font-black uppercase leading-[0.86] tracking-tightest"
            style={{ fontSize: 'clamp(2.1rem, 6.2vw, 6.4rem)' }}
          />
        </div>

        <div className="flex flex-col gap-5 border-noir-wineLine/80 lg:col-span-5 lg:border-l lg:pl-8">
          <p className="text-base leading-snug text-noir-ivory/90 sm:text-lg">{oneLiner}</p>

          <ul className="flex flex-wrap gap-1.5" aria-label="Core stack">
            {p.stack.slice(0, 6).map((t) => (
              <li key={t} className="chip !border-noir-wineLine !bg-noir-deep/60 !text-[10px]">
                {t}
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center gap-2.5">
            {p.scene === 'satellite' && (
              <Magnetic
                onClick={() => scrollTo(`lab-${p.id}`)}
                cursor="Simulate"
                className="ub-cta-primary group h-11 justify-center gap-2.5 px-5 font-mono text-xs font-semibold uppercase tracking-[0.14em]"
              >
                <span>Explore Simulation</span>
                <ArrowDown
                  size={14}
                  className="transition-transform group-hover:translate-y-0.5"
                  aria-hidden
                />
              </Magnetic>
            )}

            <button
              type="button"
              onClick={() => setDetailsOpen((v) => !v)}
              aria-expanded={detailsOpen}
              aria-controls={`spec-${p.id}`}
              className="ub-btn min-h-[44px] gap-2 px-4"
              data-cursor={detailsOpen ? 'Close' : 'Dossier'}
            >
              <span>Technical Dossier</span>
              <ChevronDown
                size={15}
                className={`transition-transform duration-300 ${detailsOpen ? 'rotate-180 text-noir-rose' : ''}`}
                aria-hidden
              />
            </button>

            {p.links.demo.href && (
              <Magnetic
                href={p.links.demo.href}
                external
                cursor="Visit"
                ariaLabel={`Open ${p.title} live demo (opens in new tab)`}
                className="ub-cta-secondary h-11 gap-2 px-4 font-mono text-xs uppercase tracking-[0.14em]"
              >
                <span>{p.links.demo.label}</span>
                <ArrowUpRight size={14} aria-hidden />
              </Magnetic>
            )}

            {p.links.source.href && (
              <Magnetic
                href={p.links.source.href}
                external
                cursor="Code"
                className="ub-cta-secondary h-11 gap-2 px-4 font-mono text-xs uppercase tracking-[0.14em]"
              >
                <span>{p.links.source.label}</span>
                <ArrowUpRight size={14} aria-hidden />
              </Magnetic>
            )}
          </div>
        </div>
      </div>

      {/* On-Demand Technical Dossier (closed by default) */}
      <div className="section-pad mt-8">
        <AnimatePresence initial={false}>
          {detailsOpen && (
            <motion.div
              id={`spec-${p.id}`}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
              className="overflow-hidden border-y border-noir-wineLine"
            >
              <div className="grid gap-px bg-noir-wineLine md:grid-cols-2">
                <div className="bg-noir-deep/90 p-6 sm:p-8">
                  <p className="ub-label text-noir-rose">00 // Overview</p>
                  <p className="mt-3 text-[15px] leading-relaxed text-noir-ivory/85">
                    {p.description}
                  </p>
                </div>
                <div className="flex flex-col justify-between gap-4 bg-noir-deep/90 p-6 sm:p-8">
                  <div>
                    <p className="ub-label text-noir-rose">01 // Problem Statement</p>
                    <p className="mt-3 text-[14.5px] leading-relaxed text-noir-ivory/80">
                      {p.problemStatement}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid gap-px border-t border-noir-wineLine bg-noir-wineLine md:grid-cols-2">
                {p.proposedSolution && (
                  <div className="bg-noir-deep/90 p-6 sm:p-8">
                    <p className="ub-label text-noir-rose">02 // Proposed Solution</p>
                    <p className="mt-3 text-[14.5px] leading-relaxed text-noir-ivory/80">
                      {p.proposedSolution}
                    </p>

                    <p className="ub-label mt-8">03 // Core Capabilities</p>
                    <ol className="mt-3 divide-y divide-noir-line/70">
                      {p.features.map((f, i) => (
                        <li
                          key={f}
                          className="flex gap-3.5 py-2 text-[14px] leading-snug text-noir-ivory/85"
                        >
                          <span className="font-mono text-xs text-noir-rose">
                            {String(i + 1).padStart(2, '0')}
                          </span>
                          <span>{f}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                <div className="flex flex-col justify-between gap-6 bg-noir-deep/90 p-6 sm:p-8">
                  {p.architecturePipeline && (
                    <div>
                      <p className="ub-label">04 // Multi-Agent Processing Pipeline</p>
                      <div className="mt-4 flex flex-wrap items-center gap-1.5">
                        {p.architecturePipeline.map((stage, idx) => (
                          <span key={stage} className="inline-flex items-center gap-1.5">
                            <span className="border border-noir-line bg-noir-bg px-2.5 py-1 font-mono text-[11px] text-noir-ivory">
                              <span className="mr-1 text-noir-rose">{idx + 1}.</span>
                              {stage}
                            </span>
                            {idx < p.architecturePipeline!.length - 1 && (
                              <span className="font-mono text-xs text-noir-rose" aria-hidden>
                                →
                              </span>
                            )}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <p className="ub-label">05 // Full Technology Stack</p>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {p.stack.map((t) => (
                        <li key={t} className="chip">
                          {t}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap gap-3 border-t border-noir-line/70 pt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-noir-muted">
                    {!p.links.demo.href && (
                      <span className="inline-flex items-center gap-1.5">
                        <Lock size={12} aria-hidden /> Live deployment · in development
                      </span>
                    )}
                    {!p.links.source.href && (
                      <span className="inline-flex items-center gap-1.5">
                        <Lock size={12} aria-hidden /> Source · not yet published
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Full-Scale Interactive 3D Simulation Showcase */}
      {p.scene === 'satellite' && (
        <div id={`lab-${p.id}`} className="section-pad mt-8 outline-none">
          <p className="sr-only" aria-live="polite">
            {inspectedItem ? `Selected ${inspectedItem.title}: ${inspectedItem.detail}` : ''}
          </p>

          <SimulationPlate
            plate="03"
            title="SATQUERY AI // SATELLITE LAB"
            spec="OPTICAL · SAR · 10-STAGE AGENT GRAPH"
          >
            <SceneFrame<SatelliteLabProps>
              scene={SatelliteLab}
              sceneProps={{ project: p, onSelectItem: setInspectedItem }}
              label="SATQUERY AI Satellite Intelligence Lab"
              description="An interactive 3D Earth with orbiting optical and SAR satellites, selectable geographic regions, Optical versus SAR comparison modes, explainable AI overlays, and a 10-node multi-agent processing pipeline."
              fallback={
                <div className="absolute inset-0 flex items-center justify-center p-8 text-center">
                  <p className="max-w-md text-bone/70">
                    3D Satellite Intelligence Lab requires WebGL. SATQUERY AI combines Optical and SAR
                    satellite imagery with a 10-stage multi-agent VQA pipeline.
                  </p>
                </div>
              }
              className="h-[78svh] min-h-[540px] border border-line bg-ink sm:h-[86svh] sm:min-h-[640px]"
            />
          </SimulationPlate>
        </div>
      )}
    </article>
  );
}

const showcaseIndex = [
  {
    index: '02',
    title: 'ResNet Signal Lab',
    meta: 'Deep Learning · CVPR 2016 · 3D Topology',
    target: 'research',
  },
  {
    index: '03',
    title: 'Procedural Shader Lab',
    meta: 'WebGL2 · GLSL · Procedural Geometry',
    target: 'experiments',
  },
] as const;

export function Projects() {
  const { scrollTo } = useUnbound();
  return (
    <section
      id="projects"
      data-surface="dark"
      aria-labelledby="projects-title"
      className="relative overflow-hidden border-t border-noir-wineLine/80 bg-transparent py-20 text-noir-ivory outline-none sm:py-28"
    >
      <ParallaxLayer layer="bg" bleed className="pointer-events-none absolute inset-0">
        <ContourBackdrop variant="dark" seed={4} density="sparse" className="opacity-45" />
      </ParallaxLayer>

      <ParallaxLayer
        layer="mid"
        className="pointer-events-none absolute right-[19vw] top-24 hidden select-none lg:block"
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-noir-muted/45">
          SYS // SATQUERY·OBS — 01
        </span>
      </ParallaxLayer>

      <ParallaxLayer
        layer="fg"
        className="pointer-events-none absolute right-[4vw] top-8 hidden select-none lg:block"
      >
        <span className="font-display text-[15rem] font-black leading-none tracking-tightest text-outline opacity-25">
          01
        </span>
      </ParallaxLayer>

      <div className="section-pad relative z-10">
        <SectionTag index="03" label="Selected Work" />
        <SplitReveal id="projects-title" text="Selected systems." className="display-lg mt-8" />
      </div>

      <div className="relative z-10 mt-12 space-y-20">
        {projects.map((p) => (
          <FeaturedProject key={p.id} p={p} />
        ))}
      </div>

      {/* Asymmetric Exhibition Index linking to remaining live simulations */}
      <div className="section-pad relative z-10 mt-16">
        <ul className="divide-y divide-noir-wineLine/80 border-y border-noir-wineLine/80">
          {showcaseIndex.map((item) => (
            <li key={item.index}>
              <button
                type="button"
                onClick={() => scrollTo(item.target)}
                className="group flex w-full flex-col justify-between gap-3 py-6 text-left transition-colors hover:bg-noir-deep/45 sm:flex-row sm:items-center sm:px-3"
                data-cursor="Explore"
              >
                <div className="flex flex-wrap items-baseline gap-4 sm:gap-8">
                  <span className="font-mono text-xs text-noir-rose">{item.index}</span>
                  <span className="font-display text-2xl font-bold tracking-[-0.03em] text-noir-ivory transition-colors group-hover:text-noir-rose sm:text-4xl">
                    {item.title}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-6 sm:justify-end">
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-noir-muted">
                    {item.meta}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.14em] text-noir-rose">
                    Explore
                    <ArrowUpRight
                      size={14}
                      className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </span>
                </div>
              </button>
            </li>
          ))}

          {experimentalProjects.map((p, idx) => (
            <li
              key={p.id}
              className="flex flex-col justify-between gap-3 py-6 sm:flex-row sm:items-center sm:px-3"
            >
              <div className="flex flex-wrap items-baseline gap-4 sm:gap-8">
                <span className="font-mono text-xs text-noir-rose">
                  {String(idx + 4).padStart(2, '0')}
                </span>
                <span className="font-display text-2xl font-bold tracking-[-0.03em] text-noir-ivory sm:text-3xl">
                  {p.title}
                </span>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm text-noir-muted">{p.summary}</span>
                <StatusPill status={p.status} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
