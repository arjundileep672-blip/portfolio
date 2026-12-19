import { lazy, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, ArrowUpRight, ChevronDown, Lock } from 'lucide-react';
import { scheduleScrollRefresh } from '@/animations/scrollConfig';
import { ContourBackdrop } from '@/components/editorial/ContourBackdrop';
import { SimulationPlate } from '@/components/editorial/SimulationPlate';
import { ProjectExhibit } from '@/components/Projects/ProjectExhibit';
import { SatqueryVqaRunner } from '@/components/Projects/SatqueryVqaRunner';
import { Magnetic, ParallaxLayer, SectionTag, SplitReveal } from '@/components/ui/Motion';
import { SceneFrame } from '@/components/SceneFrame/SceneFrame';
import { experimentalProjects, projects, type Project, type ProjectStatus } from '@/data/projects';
import { useUnbound } from '@/context/UnboundContext';
import type {
  SatelliteLabCommand,
  SatelliteLabInspectItem,
  SatelliteLabProps,
  SatelliteSensorMode,
} from '@/scenes/types';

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
          : 'border-noir-wineLine text-noir-ivory/75'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          status === 'live' || status === 'in-progress'
            ? 'animate-pulseDot bg-noir-rose'
            : 'bg-noir-secondary'
        }`}
        aria-hidden
      />
      {statusLabel[status]}
    </span>
  );
}

const exhibitDirectory = [
  { index: '001', label: 'SATQUERY AI', target: 'lab-satquery-ai' },
  { index: '002', label: 'ResNet Signal Lab', target: 'research' },
  { index: '003', label: 'Procedural Shader Lab', target: 'experiments' },
] as const;

function FeaturedProject({ p, idx }: { p: Project; idx: number }) {
  const { scrollTo } = useUnbound();
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [inspectedItem, setInspectedItem] = useState<SatelliteLabInspectItem | null>(null);
  const [satCommand, setSatCommand] = useState<SatelliteLabCommand | null>(null);
  const [satSensorMode, setSatSensorMode] = useState<SatelliteSensorMode>('optical');
  const [satRegionId, setSatRegionId] = useState<string>('roi-delta');

  const handleSatCommand = (cmd: SatelliteLabCommand) => {
    setSatCommand(cmd);
    setSatSensorMode(cmd.sensorMode);
    setSatRegionId(cmd.regionId);
  };

  useEffect(() => {
    scheduleScrollRefresh(480);
  }, [detailsOpen]);

  const oneLiner =
    p.id === 'satquery-ai'
      ? 'Interactive Optical & SAR geospatial intelligence with explainable multi-agent VQA.'
      : p.summary;

  const conciseStack =
    p.id === 'satquery-ai'
      ? ['Optical & SAR', 'Multimodal VQA', 'FastAPI', 'Multi-Agent']
      : p.stack.slice(0, 4);

  const stage =
    p.scene === 'satellite' ? (
      <>
        <p className="sr-only" aria-live="polite">
          {inspectedItem ? `Selected ${inspectedItem.title}: ${inspectedItem.detail}` : ''}
        </p>

        <SimulationPlate
          plate={`00${idx + 1}`}
          title="SATQUERY AI // SATELLITE LAB"
          spec="OPTICAL · SAR · 10-STAGE AGENT GRAPH"
          hint="DRAG TO ORBIT · CLICK TO ZOOM · INSPECT ROI & AGENT NODES"
        >
          <SceneFrame<SatelliteLabProps>
            scene={SatelliteLab}
            sceneProps={{
              project: p,
              onSelectItem: setInspectedItem,
              externalCommand: satCommand,
              onSensorModeChange: setSatSensorMode,
              onRegionChange: setSatRegionId,
            }}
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
            className="h-[70svh] min-h-[500px] border border-line bg-ink sm:h-[76svh] lg:h-[78svh] lg:min-h-[580px] xl:h-[82svh] xl:min-h-[620px]"
          />
        </SimulationPlate>

        <SatqueryVqaRunner
          onCommand={handleSatCommand}
          activeSensorMode={satSensorMode}
          activeRegionId={satRegionId}
        />
      </>
    ) : null;

  const actions = (
    <>
      {p.scene === 'satellite' && (
        <Magnetic
          onClick={() => scrollTo(`lab-${p.id}`)}
          cursor="Explore"
          className="ub-cta-primary group h-11 w-full justify-center gap-2.5 px-5 font-mono text-xs font-semibold uppercase tracking-[0.14em] sm:w-auto lg:w-full"
        >
          <span>Explore Project</span>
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
        className="ub-btn min-h-[44px] w-full justify-between gap-2 px-4 sm:w-auto lg:w-full"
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
    </>
  );

  const dossier = (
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
                    {p.architecturePipeline.map((stageName, sIdx) => (
                      <span key={stageName} className="inline-flex items-center gap-1.5">
                        <span className="border border-noir-line bg-noir-bg px-2.5 py-1 font-mono text-[11px] text-noir-ivory">
                          <span className="mr-1 text-noir-rose">{sIdx + 1}.</span>
                          {stageName}
                        </span>
                        {sIdx < p.architecturePipeline!.length - 1 && (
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

              <div className="flex flex-wrap gap-3 border-t border-noir-line/70 pt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-noir-secondary">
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
  );

  return (
    <ProjectExhibit
      stageId={p.scene === 'satellite' ? `lab-${p.id}` : undefined}
      exhibitNumber={`00${idx + 1}`}
      totalExhibits="003"
      eyebrow={`PROJECT 00${idx + 1}`}
      title={p.title}
      titleId={`p-${p.id}`}
      titleAs="h3"
      statusBadge={<StatusPill status={p.status} />}
      contextTag={p.context}
      oneLiner={oneLiner}
      techLabels={conciseStack}
      actions={actions}
      stage={stage}
      dossier={dossier}
      nextExhibit={{ index: '002', label: 'ResNet Signal Lab', targetId: 'research' }}
      onNavigate={scrollTo}
      layout="stage-right"
    />
  );
}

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
        <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-noir-secondary/45">
          GALLERY // 001–003 · LIVE
        </span>
      </ParallaxLayer>

      <ParallaxLayer
        layer="fg"
        className="pointer-events-none absolute right-[4vw] top-8 hidden select-none lg:block"
      >
        <span className="font-display text-[15rem] font-black leading-none tracking-tightest text-outline opacity-25">
          02
        </span>
      </ParallaxLayer>

      <div className="section-pad relative z-10">
        <SectionTag index="02" label="Selected Work" annotation="GALLERY // 003 LIVE EXHIBITS" />
        <SplitReveal id="projects-title" text="Engineering gallery." className="display-lg mt-6" />

        {/* Architectural Exhibition Directory Strip */}
        <nav aria-label="Exhibition index" className="mt-8 border-y border-noir-wineLine/80 py-3">
          <ul className="flex flex-wrap items-center gap-2 sm:gap-3">
            {exhibitDirectory.map((item) => (
              <li key={item.index}>
                <button
                  type="button"
                  onClick={() => scrollTo(item.target)}
                  className="ub-btn !min-h-[38px] border-noir-wineLine/90 bg-noir-deep/75 !px-3 !py-1.5 !text-[10px] hover:border-noir-roseHover hover:bg-noir-elevated/45"
                  data-cursor="Inspect"
                >
                  <span className="text-noir-rose">{item.index}</span>
                  <span className="text-noir-wineLine" aria-hidden>/</span>
                  <span>{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="relative z-10 mt-12 space-y-20">
        {projects.map((p, idx) => (
          <FeaturedProject key={p.id} p={p} idx={idx} />
        ))}
      </div>

      {experimentalProjects.length > 0 && (
        <div className="section-pad relative z-10 mt-16">
          <ul className="divide-y divide-noir-wineLine/80 border-y border-noir-wineLine/80">
            {experimentalProjects.map((p, idx) => (
              <li
                key={p.id}
                className="flex flex-col justify-between gap-3 py-6 sm:flex-row sm:items-center sm:px-3"
              >
                <div className="flex flex-wrap items-baseline gap-4 sm:gap-8">
                  <span className="font-mono text-xs text-noir-rose">
                    {String(idx + 4).padStart(3, '0')}
                  </span>
                  <span className="font-display text-2xl font-bold tracking-[-0.03em] text-noir-ivory sm:text-3xl">
                    {p.title}
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-noir-secondary">{p.summary}</span>
                  <StatusPill status={p.status} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
