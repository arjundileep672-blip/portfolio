import { lazy, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { ContourBackdrop } from '@/components/editorial/ContourBackdrop';
import { SimulationPlate } from '@/components/editorial/SimulationPlate';
import { ParallaxLayer, SectionTag, SplitReveal } from '@/components/ui/Motion';
import { SceneFrame } from '@/components/SceneFrame/SceneFrame';
import { notebook, research, statusMeta, type ResearchEntry, type ResearchStatus } from '@/data/research';
import type { NeuralNetworkProps, NeuronInfo } from '@/scenes/types';

const NeuralNetwork = lazy(() => import('@/scenes/NeuralNetwork'));

const lightBadgeTone: Record<ResearchStatus, string> = {
  studying: 'border-paper-ink/35 bg-transparent text-paper-ink',
  'in-progress': 'border-paper-ink bg-acid font-medium text-paper-ink',
  completed: 'border-paper-ink bg-paper-ink text-acid',
};

export function StatusBadge({ status }: { status: ResearchStatus }) {
  const m = statusMeta[status];
  return (
    <span
      className={`inline-flex items-center border px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider ${lightBadgeTone[status]}`}
    >
      {m.label}
    </span>
  );
}

/** SVG diagram of a residual block: y = F(x) + x (high-contrast archival print styling). */
function ResidualBlockDiagram() {
  return (
    <figure className="border border-paper-line bg-paper-2/60 p-5">
      <svg viewBox="0 0 360 250" className="h-auto w-full" role="img" aria-labelledby="rb-title rb-desc">
        <title id="rb-title">Residual block diagram</title>
        <desc id="rb-desc">
          Input x passes through two weight layers with a ReLU between them to produce F of x. An
          identity shortcut carries x around the layers and is added to F of x, followed by a ReLU.
        </desc>
        <defs>
          <marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 0L10 5L0 10z" fill="#565C52" />
          </marker>
          <marker id="arA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 0L10 5L0 10z" fill="#365300" />
          </marker>
        </defs>
        <g fontFamily="JetBrains Mono, monospace" fontSize="11" fill="#0A0C0A">
          <text x="130" y="16">x</text>
          <line x1="134" y1="22" x2="134" y2="44" stroke="#565C52" markerEnd="url(#ar)" />
          <rect x="74" y="46" width="120" height="30" fill="#ECECE4" stroke="#0A0C0A" />
          <text x="96" y="65">weight layer</text>
          <line x1="134" y1="76" x2="134" y2="98" stroke="#565C52" markerEnd="url(#ar)" />
          <text x="142" y="92" fill="#565C52">relu</text>
          <rect x="74" y="100" width="120" height="30" fill="#ECECE4" stroke="#0A0C0A" />
          <text x="96" y="119">weight layer</text>
          <line x1="134" y1="130" x2="134" y2="168" stroke="#565C52" markerEnd="url(#ar)" />
          <text x="20" y="152" fill="#565C52">F(x)</text>
          <circle cx="134" cy="182" r="13" fill="#ECECE4" stroke="#365300" strokeWidth="1.4" />
          <text x="129" y="186" fill="#365300" fontWeight="600">+</text>
          <path d="M134 30 H290 V182 H150" fill="none" stroke="#365300" strokeWidth="1.4" strokeDasharray="4 4" markerEnd="url(#arA)" />
          <text x="226" y="110" fill="#365300" fontWeight="600">identity</text>
          <text x="226" y="124" fill="#365300" fontWeight="600">x</text>
          <line x1="134" y1="195" x2="134" y2="222" stroke="#565C52" markerEnd="url(#ar)" />
          <text x="142" y="214" fill="#565C52">relu</text>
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
    <p className="mt-2.5 text-[15px] leading-relaxed text-paper-ink/80">{body}</p>
  </div>
);

const List = ({ title, items }: { title: string; items: string[] }) => (
  <div>
    <p className="ub-label">{title}</p>
    <ul className="mt-2.5 space-y-2">
      {items.map((i) => (
        <li key={i} className="flex gap-3 text-[14px] leading-relaxed text-paper-ink/80">
          <span className="font-mono text-paper-accent" aria-hidden>—</span>
          {i}
        </li>
      ))}
    </ul>
  </div>
);

function ResearchDossier({ r }: { r: ResearchEntry }) {
  return (
    <div id={`rp-${r.id}`} className="border-t border-paper-line pt-10">
      <div className="grid gap-10 pb-8 lg:grid-cols-12">
        <div className="space-y-7 lg:col-span-7">
          <dl className="grid gap-x-8 gap-y-3 border border-paper-line bg-paper-2/40 p-5 sm:grid-cols-[auto_1fr]">
            <dt className="ub-label">Authors</dt>
            <dd className="text-[15px] text-paper-ink">{r.authors}</dd>
            <dt className="ub-label">Published</dt>
            <dd className="text-[15px] text-paper-ink">{r.publication}</dd>
            <dt className="ub-label">Status</dt>
            <dd className="text-[15px] text-paper-ink">{statusMeta[r.status].description}</dd>
            {r.reference && (
              <>
                <dt className="ub-label">Paper</dt>
                <dd>
                  <a
                    href={r.reference.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-underline inline-flex items-center gap-1 font-mono text-sm font-medium text-paper-ink underline decoration-paper-accent underline-offset-4"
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
            <p className="border-l-2 border-paper-ink bg-paper-ink px-5 py-4 font-mono text-xl text-acid sm:text-2xl">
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
  const [open, setOpen] = useState<string | null>(null);
  const [neuron, setNeuron] = useState<NeuronInfo | null>(null);
  const [openNoteId, setOpenNoteId] = useState<string | null>(null);

  const primary = research[0];
  const isDossierOpen = primary ? open === primary.id : false;

  return (
    <section
      id="research"
      data-surface="light"
      aria-labelledby="research-title"
      className="relative overflow-hidden border-t border-paper-line bg-paper py-20 text-paper-ink outline-none sm:py-28"
    >
      <ParallaxLayer distance={28} className="pointer-events-none absolute inset-0">
        <ContourBackdrop variant="light" seed={5} density="sparse" />
      </ParallaxLayer>

      <div className="section-pad relative z-10">
        <SectionTag index="04" label="Research" surface="light" />

        {primary && (
          <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <SplitReveal
                id="research-title"
                text={`${primary.shortTitle}.`}
                className="display-lg text-paper-ink"
              />
              <p className="mt-3 font-mono text-xs uppercase tracking-[0.16em] text-paper-muted">
                {primary.title}
              </p>
              <p className="mt-3 max-w-xl text-base leading-snug text-paper-ink/85 sm:text-lg">
                Studying identity skip connections that unlock 100+ layer gradient flow.
              </p>
            </div>

            <div className="flex flex-col gap-4 lg:col-span-5 lg:items-end">
              {primary.formula && (
                <div className="w-full border-l-2 border-paper-ink bg-paper-ink px-4 py-3 font-mono text-lg text-acid sm:w-auto sm:px-5 sm:text-xl">
                  {primary.formula}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2.5 lg:justify-end">
                <StatusBadge status={primary.status} />
                {primary.reference && (
                  <a
                    href={primary.reference.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ub-btn min-h-[40px] gap-1.5 px-3"
                  >
                    <span>{primary.reference.label}</span>
                    <ArrowUpRight size={13} aria-hidden />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(isDossierOpen ? null : primary.id)}
                  aria-expanded={isDossierOpen}
                  aria-controls={`rp-${primary.id}`}
                  className="ub-btn min-h-[40px] gap-2 px-4"
                  data-cursor={isDossierOpen ? 'Close' : 'Paper'}
                >
                  <span>Paper Dossier</span>
                  <ChevronDown
                    size={15}
                    className={`transition-transform duration-300 ${isDossierOpen ? 'rotate-180' : ''}`}
                    aria-hidden
                  />
                </button>
              </div>
            </div>
          </div>
        )}

        <AnimatePresence initial={false}>
          {primary && isDossierOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
              className="mt-10 overflow-hidden"
            >
              <ResearchDossier r={primary} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Immediate Recessed Darkroom 3D Centerpiece — Neural Network Simulation */}
      <div className="section-pad relative z-10 mt-10">
        <SimulationPlate
          plate="04"
          title="RESNET SIGNAL TOPOLOGY"
          spec="WEBGL2 · RESIDUAL SKIP GRAPH · F(X) + X"
        >
          <SceneFrame<NeuralNetworkProps>
            scene={NeuralNetwork}
            sceneProps={{ onNeuronSelect: setNeuron }}
            label="Neural network"
            description="A 3D neural network with layers of neurons, synapse lines and residual skip connections. Signals propagate through the layers. Controls allow play, pause, reset, speed and layer selection."
            fallback={
              <div className="absolute inset-0 flex items-center justify-center bg-paper p-8 text-paper-ink">
                <div className="w-full max-w-md">
                  <ResidualBlockDiagram />
                </div>
              </div>
            }
            className="h-[76svh] min-h-[520px] border border-line bg-ink sm:h-[84svh] sm:min-h-[600px]"
          />
        </SimulationPlate>
        <p className="sr-only" aria-live="polite">
          {neuron ? `Selected neuron ${neuron.neuronIndex} in ${neuron.layerName}` : ''}
        </p>
      </div>

      {/* Additional research entries if added later */}
      {research.length > 1 && (
        <div className="section-pad relative z-10 mt-12 border-t border-paper-line">
          {research.slice(1).map((r) => {
            const isOpen = open === r.id;
            return (
              <div key={r.id} className="border-b border-paper-line py-6">
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : r.id)}
                  aria-expanded={isOpen}
                  aria-controls={`rp-${r.id}`}
                  className="flex w-full items-center justify-between gap-4 text-left"
                >
                  <span className="font-display text-2xl font-bold text-paper-ink">{r.shortTitle}</span>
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
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.16em] text-paper-muted sm:inline">
            Learning records · no unverified results
          </span>
        </div>

        <ul className="grid grid-cols-1 gap-px border border-paper-line bg-paper-line sm:grid-cols-2 lg:grid-cols-4">
          {notebook.map((n) => {
            const isNoteOpen = openNoteId === n.id;
            return (
              <li key={n.id} className="bg-paper">
                <button
                  type="button"
                  onClick={() => setOpenNoteId(isNoteOpen ? null : n.id)}
                  aria-expanded={isNoteOpen}
                  className="flex h-full w-full flex-col justify-between p-5 text-left transition-colors hover:bg-paper-2/50"
                  data-cursor={isNoteOpen ? 'Close' : 'Read'}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="ub-label !text-paper-accent">{n.kind}</span>
                      <ChevronDown
                        size={14}
                        className={`shrink-0 text-paper-muted transition-transform duration-300 ${
                          isNoteOpen ? 'rotate-180 text-paper-ink' : ''
                        }`}
                        aria-hidden
                      />
                    </div>
                    <h4 className="mt-3 font-display text-lg font-medium tracking-[-0.02em] text-paper-ink">
                      {n.title}
                    </h4>
                  </div>

                  <div>
                    {n.snippet && (
                      <pre className="mt-4 overflow-x-auto bg-paper-ink px-3 py-2 font-mono text-[11px] text-acid">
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
                          className="overflow-hidden text-[13.5px] leading-relaxed text-paper-ink/80"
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
