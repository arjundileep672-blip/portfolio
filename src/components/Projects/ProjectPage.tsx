import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Lock } from 'lucide-react';
import { GALLERY_EXHIBITS, getExhibitById, type GalleryExhibitId } from '@/data/gallery';
import { projects, type Project } from '@/data/projects';
import { notebook, research } from '@/data/research';
import { useUnbound } from '@/context/UnboundContext';
import { usePrefersReducedMotion } from '@/hooks/useDevice';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { SceneFrame } from '@/components/SceneFrame/SceneFrame';
import { SatqueryVqaRunner } from '@/components/Projects/SatqueryVqaRunner';
import { ResNetGradientLab } from '@/components/Research/ResNetGradientLab';
import type {
  NeuralNetworkProps,
  NeuronInfo,
  PlaygroundProps,
  SatelliteLabCommand,
  SatelliteLabInspectItem,
  SatelliteLabProps,
  SatelliteSensorMode,
} from '@/scenes/types';

const SatelliteLab = lazy(() => import('@/scenes/SatelliteLab'));
const NeuralNetwork = lazy(() => import('@/scenes/NeuralNetwork'));
const Playground = lazy(() => import('@/scenes/Playground'));
const WireSimulator = lazy(() => import('@/components/Projects/WireSimulator'));

function ProjectDossier({ p }: { p: Project }) {
  return (
    <div className="mt-10 grid gap-px border border-noir-wineLine bg-noir-wineLine md:grid-cols-2">
      <div className="space-y-4 bg-noir-deep p-6 sm:p-8">
        <p className="ub-label text-noir-rose">00 // Overview</p>
        <p className="text-sm leading-relaxed text-noir-ivory/85 sm:text-[15px]">{p.description}</p>
        {p.problemStatement && (
          <>
            <p className="ub-label pt-4 text-noir-rose">01 // Problem Statement</p>
            <p className="text-sm leading-relaxed text-noir-ivory/80">{p.problemStatement}</p>
          </>
        )}
        {p.proposedSolution && (
          <>
            <p className="ub-label pt-4 text-noir-rose">02 // Architecture &amp; Approach</p>
            <p className="text-sm leading-relaxed text-noir-ivory/80">{p.proposedSolution}</p>
          </>
        )}
      </div>

      <div className="flex flex-col justify-between gap-6 bg-noir-deep p-6 sm:p-8">
        <div>
          <p className="ub-label">03 // Key Capabilities</p>
          <ol className="mt-3 divide-y divide-noir-line/70">
            {p.features.map((f, i) => (
              <li key={f} className="flex gap-3 py-2 text-sm leading-snug text-noir-ivory/85">
                <span className="font-mono text-xs text-noir-rose">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span>{f}</span>
              </li>
            ))}
          </ol>

          {p.architecturePipeline && (
            <div className="mt-6">
              <p className="ub-label">04 // Pipeline</p>
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                {p.architecturePipeline.map((stage, i) => (
                  <span key={stage} className="inline-flex items-center gap-1.5">
                    <span className="border border-noir-line bg-noir-bg px-2 py-1 font-mono text-[11px] text-noir-ivory">
                      <span className="mr-1 text-noir-rose">{i + 1}.</span>
                      {stage}
                    </span>
                    {i < p.architecturePipeline!.length - 1 && (
                      <span className="font-mono text-xs text-noir-rose" aria-hidden>→</span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div>
            <p className="ub-label">05 // Technology Stack</p>
            <ul className="mt-2.5 flex flex-wrap gap-1.5">
              {p.stack.map((t) => (
                <li key={t} className="chip">{t}</li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-noir-line/70 pt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-noir-secondary">
            {p.links.source.href ? (
              <a
                href={p.links.source.href}
                target="_blank"
                rel="noopener noreferrer"
                className="ub-cta-secondary inline-flex h-10 items-center gap-2 px-4 text-xs"
              >
                <span>{p.links.source.label}</span>
                <ArrowUpRight size={13} aria-hidden />
              </a>
            ) : (
              <span className="inline-flex items-center gap-1.5">
                <Lock size={12} aria-hidden /> Source · not yet published
              </span>
            )}
            {p.links.demo.href && (
              <a
                href={p.links.demo.href}
                target="_blank"
                rel="noopener noreferrer"
                className="ub-cta-primary inline-flex h-10 items-center gap-2 px-4 text-xs"
              >
                <span>{p.links.demo.label}</span>
                <ArrowUpRight size={13} aria-hidden />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function SatqueryExhibitBody({ project }: { project: Project }) {
  const [inspectedItem, setInspectedItem] = useState<SatelliteLabInspectItem | null>(null);
  const [satCommand, setSatCommand] = useState<SatelliteLabCommand | null>(null);
  const [satSensorMode, setSatSensorMode] = useState<SatelliteSensorMode>('optical');
  const [satRegionId, setSatRegionId] = useState<string>('roi-delta');

  const handleSatCommand = (cmd: SatelliteLabCommand) => {
    setSatCommand(cmd);
    setSatSensorMode(cmd.sensorMode);
    setSatRegionId(cmd.regionId);
  };

  return (
    <div>
      <p className="sr-only" aria-live="polite">
        {inspectedItem ? `Selected ${inspectedItem.title}: ${inspectedItem.detail}` : ''}
      </p>
      <div className="relative border border-noir-wineLine/90 bg-ink">
        <SceneFrame<SatelliteLabProps>
          scene={SatelliteLab}
          sceneProps={{
            project,
            onSelectItem: setInspectedItem,
            externalCommand: satCommand,
            onSensorModeChange: setSatSensorMode,
            onRegionChange: setSatRegionId,
          }}
          label="SATQUERY AI Satellite Intelligence Lab"
          description="An interactive 3D Earth with orbiting optical and SAR satellites, selectable geographic regions, Optical versus SAR comparison modes, explainable AI overlays, and a 10-node multi-agent processing pipeline."
          fallback={
            <div className="flex h-full items-center justify-center p-8 text-center text-bone/75">
              3D Satellite Intelligence Lab requires WebGL.
            </div>
          }
          className="h-[68svh] min-h-[480px] w-full bg-ink sm:h-[74svh]"
        />
      </div>
      <SatqueryVqaRunner
        onCommand={handleSatCommand}
        activeSensorMode={satSensorMode}
        activeRegionId={satRegionId}
      />
      <ProjectDossier p={project} />
    </div>
  );
}

function WireExhibitBody({ project }: { project: Project }) {
  return (
    <div>
      <Suspense
        fallback={
          <div className="flex h-64 items-center justify-center border border-noir-wineLine bg-noir-deep font-mono text-xs uppercase tracking-[0.2em] text-noir-secondary">
            Initialising libsodium (tweetnacl)…
          </div>
        }
      >
        <WireSimulator />
      </Suspense>
      <ProjectDossier p={project} />
    </div>
  );
}

function ResNetExhibitBody() {
  const primary = research[0];
  const [neuron, setNeuron] = useState<NeuronInfo | null>(null);
  const [skipEnabled, setSkipEnabled] = useState(true);
  const [passDirection, setPassDirection] = useState<'forward' | 'backward'>('forward');
  const [layerGain, setLayerGain] = useState(0.72);
  const [backpropSignal, setBackpropSignal] = useState(0);

  const handleFireBackprop = () => {
    setPassDirection('backward');
    setBackpropSignal((n) => n + 1);
  };

  return (
    <div>
      <p className="sr-only" aria-live="polite">
        {neuron ? `Selected neuron ${neuron.neuronIndex} in ${neuron.layerName}` : ''}
      </p>
      <div className="relative border border-noir-wineLine/90 bg-ink">
        <SceneFrame<NeuralNetworkProps>
          scene={NeuralNetwork}
          sceneProps={{
            onNeuronSelect: setNeuron,
            skipEnabled,
            onSkipChange: setSkipEnabled,
            passDirection,
            onPassDirectionChange: setPassDirection,
            layerGain,
            backpropPulseSignal: backpropSignal,
          }}
          label="ResNet Neural Network"
          description="Interactive 3D residual neural network topology showing skip connections and forward/backward signal propagation."
          fallback={
            <div className="flex h-full items-center justify-center p-8 text-center text-bone/75">
              3D Neural Network requires WebGL.
            </div>
          }
          className="h-[68svh] min-h-[480px] w-full bg-ink sm:h-[74svh]"
        />
      </div>
      <ResNetGradientLab
        skipEnabled={skipEnabled}
        onSkipChange={setSkipEnabled}
        passDirection={passDirection}
        onPassDirectionChange={setPassDirection}
        layerGain={layerGain}
        onLayerGainChange={setLayerGain}
        onFireBackprop={handleFireBackprop}
      />

      {primary && (
        <div className="mt-10 grid gap-px border border-noir-wineLine bg-noir-wineLine md:grid-cols-2">
          <div className="space-y-4 bg-noir-deep p-6 sm:p-8">
            <p className="ub-label text-noir-rose">Paper // {primary.publication}</p>
            <h3 className="font-display text-2xl font-bold text-noir-ivory">{primary.title}</h3>
            <p className="text-sm text-noir-secondary">{primary.authors}</p>
            <p className="text-sm leading-relaxed text-noir-ivory/85">{primary.coreIdea}</p>
            {primary.reference && (
              <a
                href={primary.reference.href}
                target="_blank"
                rel="noopener noreferrer"
                className="ub-cta-primary inline-flex h-10 items-center gap-2 px-4 font-mono text-xs uppercase tracking-[0.14em]"
              >
                <span>View {primary.reference.label}</span>
                <ArrowUpRight size={13} aria-hidden />
              </a>
            )}
          </div>
          <div className="space-y-4 bg-noir-deep p-6 sm:p-8">
            <p className="ub-label">Lab Notes</p>
            <ul className="space-y-3">
              {notebook.map((n) => (
                <li key={n.id} className="border border-noir-line/80 bg-noir-bg/65 p-3.5">
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-noir-rose">
                    {n.kind}
                  </span>
                  <h4 className="mt-1 font-display text-base font-medium text-noir-ivory">
                    {n.title}
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-noir-secondary">{n.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

function ShaderLabExhibitBody() {
  return (
    <div>
      <div className="relative border border-noir-wineLine/90 bg-ink">
        <SceneFrame<PlaygroundProps>
          scene={Playground}
          sceneProps={{}}
          label="Shader Lab"
          description="A procedural 3D playground: switch geometries, materials, and lighting presets including Rose Noir, Acid Lab, Studio Cool, and Editorial Mono."
          fallback={
            <div className="flex h-full items-center justify-center p-8 text-center text-bone/75">
              Shader Lab requires WebGL.
            </div>
          }
          className="h-[74svh] min-h-[520px] w-full bg-ink sm:h-[80svh]"
        />
      </div>

      <div className="mt-10 grid gap-px border border-noir-wineLine bg-noir-wineLine md:grid-cols-2">
        <div className="space-y-4 bg-noir-deep p-6 sm:p-8">
          <p className="ub-label text-noir-rose">00 // WebGL &amp; Shader Architecture</p>
          <p className="text-sm leading-relaxed text-noir-ivory/85 sm:text-[15px]">
            Interactive real-time WebGL2 sandbox built with React Three Fiber, Three.js, and Drei.
            Uses an offline procedural studio environment (Lightformer IBL) instead of external HDR
            downloads, 3-tier adaptive DPR scaling (high / balanced / low), and pointer-safe
            OrbitControls engagement that releases cleanly back to page scroll.
          </p>
          <ul className="flex flex-wrap gap-1.5 pt-2">
            {['Three.js', 'React Three Fiber', 'WebGL2', 'Adaptive DPR'].map((t) => (
              <li key={t} className="chip">{t}</li>
            ))}
          </ul>
        </div>

        <div className="space-y-4 bg-noir-deep p-6 sm:p-8">
          <p className="ub-label">01 // Real-Time Parameters</p>
          <dl className="divide-y divide-noir-line/70 text-sm">
            <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:justify-between sm:gap-4">
              <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-noir-rose">
                Geometries (5)
              </dt>
              <dd className="text-noir-ivory/85 sm:text-right">
                Torus Knot, Icosahedron, Deformed Sphere, Möbius Surface, Particle Lattice
              </dd>
            </div>
            <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:justify-between sm:gap-4">
              <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-noir-rose">
                Materials (5)
              </dt>
              <dd className="text-noir-ivory/85 sm:text-right">
                Metallic, Iridescent, Matte, Wireframe, Normal Map
              </dd>
            </div>
            <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:justify-between sm:gap-4">
              <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-noir-rose">
                Lighting Rigs (4)
              </dt>
              <dd className="text-noir-ivory/85 sm:text-right">
                Rose Noir, Acid Lab, Studio Cool, Editorial Mono
              </dd>
            </div>
            <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:justify-between sm:gap-4">
              <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-noir-rose">
                Live Uniforms
              </dt>
              <dd className="text-noir-ivory/85 sm:text-right">
                Rotation speed, vertex deformation, lighting intensity, particle density
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}

export function ProjectPage() {
  const { activeProjectId, openProject, closeProject, paletteOpen, terminalOpen, menuOpen } = useUnbound();
  const reduced = usePrefersReducedMotion();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useFocusTrap(dialogRef, activeProjectId !== null && !paletteOpen && !terminalOpen, {
    restoreFocus: false,
  });

  useEffect(() => {
    if (!activeProjectId) return;
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (e.defaultPrevented || paletteOpen || terminalOpen || menuOpen) return;
        closeProject();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeProjectId, closeProject, paletteOpen, terminalOpen, menuOpen]);

  const exhibit = activeProjectId ? getExhibitById(activeProjectId) : undefined;
  const idx = exhibit ? GALLERY_EXHIBITS.findIndex((g) => g.id === exhibit.id) : -1;
  const prevExhibit = idx >= 0 ? GALLERY_EXHIBITS[(idx - 1 + GALLERY_EXHIBITS.length) % GALLERY_EXHIBITS.length] : null;
  const nextExhibit = idx >= 0 ? GALLERY_EXHIBITS[(idx + 1) % GALLERY_EXHIBITS.length] : null;

  const renderBody = (id: GalleryExhibitId) => {
    if (id === 'satquery-ai') {
      const p = projects.find((item) => item.id === 'satquery-ai');
      return p ? <SatqueryExhibitBody project={p} /> : null;
    }
    if (id === 'wire') {
      const p = projects.find((item) => item.id === 'wire');
      return p ? <WireExhibitBody project={p} /> : null;
    }
    if (id === 'resnet') return <ResNetExhibitBody />;
    return <ShaderLabExhibitBody />;
  };

  return (
    <AnimatePresence>
      {exhibit && (
        <motion.div
          key={exhibit.id}
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={`${exhibit.title} project page`}
          data-surface="dark"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0.05 : 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[130] flex flex-col bg-noir-bg text-noir-ivory"
        >
          {/* Focused Project Sticky Top Chrome */}
          <motion.header
            initial={reduced ? false : { y: -12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: reduced ? 0.05 : 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-noir-wineLine bg-noir-deep/95 px-4 py-3 backdrop-blur-sm sm:px-8"
          >
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={closeProject}
                className="ub-btn !min-h-[38px] !px-3 !py-1.5 !text-[11px]"
              >
                <ArrowLeft size={13} aria-hidden />
                <span>Back to Gallery</span>
              </button>
              <span className="hidden font-mono text-[11px] uppercase tracking-[0.2em] text-noir-secondary sm:inline">
                <span className="text-noir-rose">{exhibit.number}</span> / 00{GALLERY_EXHIBITS.length}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {prevExhibit && (
                <button
                  type="button"
                  onClick={() => openProject(prevExhibit.id)}
                  className="ub-btn !min-h-[36px] !px-2.5 !py-1 !text-[11px]"
                  aria-label={`Previous project: ${prevExhibit.title}`}
                >
                  <ArrowLeft size={12} aria-hidden />
                  <span className="hidden md:inline">{prevExhibit.shortTitle}</span>
                </button>
              )}
              {nextExhibit && (
                <button
                  type="button"
                  onClick={() => openProject(nextExhibit.id)}
                  className="ub-btn !min-h-[36px] !px-2.5 !py-1 !text-[11px]"
                  aria-label={`Next project: ${nextExhibit.title}`}
                >
                  <span className="hidden md:inline">{nextExhibit.shortTitle}</span>
                  <ArrowRight size={12} aria-hidden />
                </button>
              )}
            </div>
          </motion.header>

          {/* Scrollable Dedicated Exhibit Content (zero transforms on WebGL canvas) */}
          <div
            ref={scrollContainerRef}
            data-lenis-prevent
            className="flex-1 overflow-y-auto px-4 pb-20 pt-8 sm:px-8 lg:px-14"
          >
            <div className="mx-auto max-w-[1440px]">
              <motion.div
                initial={reduced ? false : { y: 16, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: reduced ? 0.05 : 0.42, delay: reduced ? 0 : 0.05, ease: [0.22, 1, 0.36, 1] }}
                className="mb-8 flex flex-col justify-between gap-4 border-b border-noir-wineLine/80 pb-6 lg:flex-row lg:items-end"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em]">
                    <span className="text-noir-rose">EXHIBIT {exhibit.number}</span>
                    <span className="text-noir-wineLine" aria-hidden>/</span>
                    <span className="text-noir-secondary">{exhibit.category}</span>
                    <span className="border border-noir-rose/60 px-2 py-0.5 text-noir-rose">
                      {exhibit.statusLabel}
                    </span>
                  </div>
                  <h1 className="mt-3 font-display text-[clamp(2rem,5vw,4.5rem)] font-black uppercase leading-[0.9] tracking-tightest text-noir-ivory">
                    {exhibit.title}
                  </h1>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-noir-ivory/85 sm:text-base">
                    {exhibit.oneLiner}
                  </p>
                </div>

                <ul className="flex flex-wrap gap-1.5" aria-label="Key technologies">
                  {exhibit.tech.map((t) => (
                    <li key={t} className="chip">{t}</li>
                  ))}
                </ul>
              </motion.div>

              {renderBody(exhibit.id)}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
