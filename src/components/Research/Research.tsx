import { lazy, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { scheduleScrollRefresh } from '@/animations/scrollConfig';
import { ContourBackdrop } from '@/components/editorial/ContourBackdrop';
import { SimulationPlate } from '@/components/editorial/SimulationPlate';
import { ProjectExhibit } from '@/components/Projects/ProjectExhibit';
import { ResNetGradientLab } from '@/components/Research/ResNetGradientLab';
import { Magnetic, ParallaxLayer, SectionTag } from '@/components/ui/Motion';
import { SceneFrame } from '@/components/SceneFrame/SceneFrame';
import { useUnbound } from '@/context/UnboundContext';
import { notebook, research, statusMeta, type ResearchEntry, type ResearchStatus } from '@/data/research';
import type { NeuralNetworkProps, NeuronInfo } from '@/scenes/types';

const NeuralNetwork = lazy(() => import('@/scenes/NeuralNetwork'));

const darkBadgeTone: Record<ResearchStatus, string> = {
  studying: 'border-noir-ivory/35 bg-transparent text-noir-ivory',
  'in-progress': 'border-noir-rose bg-noir-rose font-medium text-noir-deep',
  completed: 'border-noir-ivory bg-noir-ivory text-noir-deep',
};

export function StatusBadge({ status }: { status: ResearchStatus }) {
  const m = statusMeta[status];
  return (
    <span
      className={`inline-flex items-center border px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider ${darkBadgeTone[status]}`}
    >
      {m.label}
    </span>
  );
}

/** SVG diagram of a residual block: y = F(x) + x (dark burgundy technical diagram). */
function ResidualBlockDiagram() {
  return (
    <figure className="border border-noir-wineLine/80 bg-noir-deep/75 p-5">
      <svg viewBox="0 0 360 250" className="h-auto w-full" role="img" aria-labelledby="rb-title rb-desc">
        <title id="rb-title">Residual block diagram</title>
        <desc id="rb-desc">
          Input x passes through two weight layers with a ReLU between them to produce F of x. An
          identity shortcut carries x around the layers and is added to F of x, followed by a ReLU.
        </desc>
        <defs>
          <marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 0L10 5L0 10z" fill="#BFAEB6" />
          </marker>
          <marker id="arA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 0L10 5L0 10z" fill="#D97796" />
          </marker>
        </defs>
        <g fontFamily="JetBrains Mono, monospace" fontSize="11" fill="#F1E8E7">
          <text x="130" y="16">x</text>
          <line x1="134" y1="22" x2="134" y2="44" stroke="#BFAEB6" markerEnd="url(#ar)" />
          <rect x="74" y="46" width="120" height="30" fill="#1E1019" stroke="#BFAEB6" />
          <text x="96" y="65">weight layer</text>
          <line x1="134" y1="76" x2="134" y2="98" stroke="#BFAEB6" markerEnd="url(#ar)" />
          <text x="142" y="92" fill="#BFAEB6">relu</text>
          <rect x="74" y="100" width="120" height="30" fill="#1E1019" stroke="#BFAEB6" />
          <text x="96" y="119">weight layer</text>
          <line x1="134" y1="130" x2="134" y2="168" stroke="#BFAEB6" markerEnd="url(#ar)" />
          <text x="20" y="152" fill="#BFAEB6">F(x)</text>
          <circle cx="134" cy="182" r="13" fill="#100A0E" stroke="#D97796" strokeWidth="1.4" />
          <text x="129" y="186" fill="#D97796" fontWeight="600">+</text>
          <path d="M134 30 H290 V182 H150" fill="none" stroke="#D97796" strokeWidth="1.4" strokeDasharray="4 4" markerEnd="url(#arA)" />
          <text x="226" y="110" fill="#D97796" fontWeight="600">identity</text>
          <text x="226" y="124" fill="#D97796" fontWeight="600">x</text>
          <line x1="134" y1="195" x2="134" y2="222" stroke="#BFAEB6" markerEnd="url(#ar)" />
          <text x="142" y="214" fill="#BFAEB6">relu</text>
          <text x="100" y="242" fontWeight="600">F(x) + x</text>
        </g>
      </svg>
      <figcaption className="ub-label mt-3">Fig. — residual building block (after He et al., 2015)</figcaption>
    </figure>
  );
}

const Block = ({ title, body }: { title: string; body: string }) => (
  <div>
    <p className="ub-label">{title}</p>
    <p className="mt-2.5 text-[15px] leading-relaxed text-noir-ivory/80">{body}</p>
  </div>
);

const List = ({ title, items }: { title: string; items: string[] }) => (
  <div>
    <p className="ub-label">{title}</p>
    <ul className="mt-2.5 space-y-2">
      {items.map((i) => (
        <li key={i} className="flex gap-3 text-[14px] leading-relaxed text-noir-ivory/80">
          <span className="font-mono text-noir-rose" aria-hidden>—</span>
          {i}
        </li>
      ))}
    </ul>
  </div>
);

function ResearchDossier({ r }: { r: ResearchEntry }) {
  return (
    <div id={`rp-${r.id}`} className="border-y border-noir-wineLine py-10">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-7 lg:col-span-7">
          <dl className="grid gap-x-8 gap-y-3 border border-noir-wineLine bg-noir-deep/75 p-5 sm:grid-cols-[auto_1fr]">
            <dt className="ub-label">Authors</dt>
            <dd className="text-[15px] text-noir-ivory">{r.authors}</dd>
            <dt className="ub-label">Published</dt>
            <dd className="text-[15px] text-noir-ivory">{r.publication}</dd>
            <dt className="ub-label">Status</dt>
            <dd className="text-[15px] text-noir-ivory">{statusMeta[r.status].description}</dd>
            {r.reference && (
              <>
                <dt className="ub-label">Paper</dt>
                <dd>
                  <a
                    href={r.reference.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-underline inline-flex items-center gap-1 font-mono text-sm font-medium text-noir-ivory underline decoration-noir-rose underline-offset-4"
                  >
                    {r.reference.label} <ArrowUpRight size={13} aria-hidden />
                  </a>
                </dd>
              </>
            )}
          </dl>
          <Block title="Objective" body={r.objective} />
          <Block title="Problem" body={r.problem} />
          <Block title="Core idea — residual learning" body={r.coreIdea} />
          {r.formula && (
            <p className="border-l-2 border-noir-rose bg-noir-deep px-5 py-4 font-mono text-xl text-noir-rose sm:text-2xl">
              {r.formula}
            </p>
          )}
        </div>
        <div className="space-y-7 lg:col-span-5">
          <ResidualBlockDiagram />
          <List title="Methodology" items={r.methodology} />
          <List title="Architecture" items={r.architecture} />
          <List title="Personal observations" items={r.observations} />
        </div>
      </div>
    </div>
  );
}

export function Research() {
  const { scrollTo } = useUnbound();
  const [open, setOpen] = useState<string | null>(null);
  const [neuron, setNeuron] = useState<NeuronInfo | null>(null);
  const [openNoteId, setOpenNoteId] = useState<string | null>(null);
  const [skipEnabled, setSkipEnabled] = useState(true);
  const [passDirection, setPassDirection] = useState<'forward' | 'backward'>('forward');
  const [layerGain, setLayerGain] = useState(0.72);
  const [backpropSignal, setBackpropSignal] = useState(0);

  const handleFireBackprop = () => {
    setPassDirection('backward');
    setBackpropSignal((n) => n + 1);
  };

  useEffect(() => {
    scheduleScrollRefresh(480);
  }, [open, openNoteId]);

  const primary = research[0];
  const isDossierOpen = primary ? open === primary.id : false;

  const primaryStage = primary ? (
    <>
      <SimulationPlate
        plate="002"
        title="RESNET SIGNAL TOPOLOGY"
        spec="WEBGL2 · RESIDUAL SKIP GRAPH · F(X) + X"
        hint="DRAG TO ORBIT · CLICK NEURONS · FIRE SIGNAL"
      >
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
          label="Neural network"
          description="A 3D neural network with layers of neurons, synapse lines and residual skip connections. Signals propagate through the layers. Controls allow play, pause, reset, speed and layer selection."
          fallback={
            <div className="absolute inset-0 flex items-center justify-center bg-noir-deep p-8 text-noir-ivory">
              <div className="w-full max-w-md">
                <ResidualBlockDiagram />
              </div>
            </div>
          }
          className="h-[70svh] min-h-[500px] border border-line bg-ink sm:h-[76svh] lg:h-[78svh] lg:min-h-[580px] xl:h-[82svh] xl:min-h-[620px]"
        />
      </SimulationPlate>
      <ResNetGradientLab
        skipEnabled={skipEnabled}
        onSkipChange={setSkipEnabled}
        passDirection={passDirection}
        onPassDirectionChange={setPassDirection}
        layerGain={layerGain}
        onLayerGainChange={setLayerGain}
        onFireBackprop={handleFireBackprop}
      />
      <p className="sr-only" aria-live="polite">
        {neuron ? `Selected neuron ${neuron.neuronIndex} in ${neuron.layerName}` : ''}
      </p>
    </>
  ) : null;

  const primaryActions = primary ? (
    <>
      {primary.reference && (
        <Magnetic
          href={primary.reference.href}
          external
          cursor="Paper"
          className="ub-cta-primary h-11 w-full justify-center gap-2 px-4 font-mono text-xs font-semibold uppercase tracking-[0.14em] sm:w-auto lg:w-full"
        >
          <span>View Paper · {primary.reference.label}</span>
          <ArrowUpRight size={14} aria-hidden />
        </Magnetic>
      )}
      <button
        type="button"
        onClick={() => setOpen(isDossierOpen ? null : primary.id)}
        aria-expanded={isDossierOpen}
        aria-controls={`rp-${primary.id}`}
        className="ub-btn min-h-[44px] w-full justify-between gap-2 px-4 sm:w-auto lg:w-full"
        data-cursor={isDossierOpen ? 'Close' : 'Dossier'}
      >
        <span>Paper Dossier</span>
        <ChevronDown
          size={15}
          className={`transition-transform duration-300 ${isDossierOpen ? 'rotate-180 text-noir-rose' : ''}`}
          aria-hidden
        />
      </button>
    </>
  ) : null;

  const primaryDossier = primary ? (
    <AnimatePresence initial={false}>
      {isDossierOpen && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
          className="overflow-hidden"
        >
          <ResearchDossier r={primary} />
        </motion.div>
      )}
    </AnimatePresence>
  ) : null;

  return (
    <section
      id="research"
      data-surface="dark"
      aria-labelledby="research-title"
      className="relative overflow-hidden border-t border-noir-wineLine/80 bg-transparent py-20 text-noir-ivory outline-none sm:py-28"
    >
      <ParallaxLayer layer="bg" bleed className="pointer-events-none absolute inset-0">
        <ContourBackdrop variant="dark" seed={5} density="sparse" className="opacity-45" />
      </ParallaxLayer>

      <ParallaxLayer
        layer="fg"
        className="pointer-events-none absolute right-[4vw] top-8 hidden select-none lg:block"
      >
        <span className="font-mono text-[6.5rem] font-bold leading-none tracking-tightest text-outline opacity-25">
          F(x)+x
        </span>
      </ParallaxLayer>

      <div className="section-pad relative z-10 mb-8">
        <SectionTag index="03" label="Research" annotation="EXHIBIT 002 / 003 · DEEP LEARNING" />
      </div>

      {primary && (
        <ProjectExhibit
          exhibitNumber="002"
          totalExhibits="003"
          eyebrow="EXHIBIT 002"
          title={`${primary.shortTitle}.`}
          titleId="research-title"
          titleAs="h2"
          subtitle={primary.title}
          statusBadge={<StatusBadge status={primary.status} />}
          oneLiner="Identity skip connections unlocking 100+ layer gradient flow."
          formula={primary.formula}
          techLabels={['Deep Learning', 'CVPR 2016', 'Residual Blocks']}
          actions={primaryActions}
          stage={primaryStage}
          dossier={primaryDossier}
          prevExhibit={{ index: '001', label: 'SATQUERY AI', targetId: 'projects' }}
          nextExhibit={{ index: '003', label: 'Shader Lab', targetId: 'experiments' }}
          onNavigate={scrollTo}
          layout="stage-left"
          className="relative z-10"
        />
      )}

      {/* Additional research entries if added later */}
      {research.length > 1 && (
        <div className="section-pad relative z-10 mt-12 border-t border-noir-wineLine">
          {research.slice(1).map((r) => {
            const isOpen = open === r.id;
            return (
              <div key={r.id} className="border-b border-noir-wineLine py-6">
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : r.id)}
                  aria-expanded={isOpen}
                  aria-controls={`rp-${r.id}`}
                  className="flex w-full items-center justify-between gap-4 text-left"
                >
                  <span className="font-display text-2xl font-bold text-noir-ivory">{r.shortTitle}</span>
                  <StatusBadge status={r.status} />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden pt-6"
                    >
                      <ResearchDossier r={r} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}

      {/* Compact Visual Lab Notes Strip */}
      <div className="section-pad relative z-10 mt-14">
        <div className="mb-4 flex items-center justify-between gap-4">
          <p className="ub-label">Lab notes — tap to read</p>
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.16em] text-noir-secondary sm:inline">
            Learning records · no unverified results
          </span>
        </div>

        <ul className="grid grid-cols-1 gap-px border border-noir-wineLine bg-noir-wineLine sm:grid-cols-2 lg:grid-cols-4">
          {notebook.map((n) => {
            const isNoteOpen = openNoteId === n.id;
            return (
              <li key={n.id} className="bg-noir-deep/90">
                <button
                  type="button"
                  onClick={() => setOpenNoteId(isNoteOpen ? null : n.id)}
                  aria-expanded={isNoteOpen}
                  className="flex h-full w-full flex-col justify-between p-5 text-left transition-colors hover:bg-noir-elevated/45"
                  data-cursor={isNoteOpen ? 'Close' : 'Read'}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="ub-label !text-noir-rose">{n.kind}</span>
                      <ChevronDown
                        size={14}
                        className={`shrink-0 text-noir-secondary transition-transform duration-300 ${
                          isNoteOpen ? 'rotate-180 text-noir-ivory' : ''
                        }`}
                        aria-hidden
                      />
                    </div>
                    <h4 className="mt-3 font-display text-lg font-medium tracking-[-0.02em] text-noir-ivory">
                      {n.title}
                    </h4>
                  </div>

                  <div>
                    {n.snippet && (
                      <pre className="mt-4 overflow-x-auto border border-noir-wineLine bg-noir-bg px-3 py-2 font-mono text-[11px] text-noir-rose">
                        {n.snippet}
                      </pre>
                    )}

                    <AnimatePresence initial={false}>
                      {isNoteOpen && (
                        <motion.p
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
                          className="overflow-hidden text-[13.5px] leading-relaxed text-noir-ivory/80"
                        >
                          <span className="block pt-3">{n.body}</span>
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
