import { lazy, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { ContourBackdrop } from '@/components/editorial/ContourBackdrop';
import { SimulationPlate } from '@/components/editorial/SimulationPlate';
import { Reveal, SectionTag, SplitReveal } from '@/components/ui/Motion';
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

function ResearchPanel({ r, open, onToggle }: { r: ResearchEntry; open: boolean; onToggle: () => void }) {
  return (
    <article className="border-t border-paper-line" aria-labelledby={`r-${r.id}`}>
      <h3 id={`r-${r.id}`}>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={`rp-${r.id}`}
          className="group grid w-full grid-cols-12 items-baseline gap-4 py-8 text-left"
          data-cursor={open ? 'Close' : 'Open'}
        >
          <span className="col-span-12 font-mono text-[11px] font-medium text-paper-accent sm:col-span-1">
            R/01
          </span>
          <span className="col-span-12 sm:col-span-8">
            <span className="block font-display text-3xl font-bold tracking-[-0.03em] text-paper-ink sm:text-5xl">
              {r.shortTitle}
            </span>
            <span className="mt-2 block text-lg text-paper-ink/70">{r.title}</span>
          </span>
          <span className="col-span-12 flex items-center justify-between gap-4 sm:col-span-3 sm:justify-end">
            <StatusBadge status={r.status} />
            <ChevronDown
              size={18}
              className={`transition-transform duration-500 ${
                open ? 'rotate-180 text-paper-ink' : 'text-paper-muted'
              }`}
              aria-hidden
            />
          </span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`rp-${r.id}`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.2, 0.7, 0.2, 1] }}
            className="overflow-hidden"
          >
            <div className="grid gap-10 pb-12 lg:grid-cols-12">
              <div className="space-y-8 lg:col-span-7">
                <dl className="grid gap-x-8 gap-y-4 border border-paper-line bg-paper-2/40 p-5 sm:grid-cols-[auto_1fr]">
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
              <div className="space-y-8 lg:col-span-5">
                <ResidualBlockDiagram />
                <List title="Methodology" items={r.methodology} />
                <List title="Architecture" items={r.architecture} />
                <List title="Personal observations" items={r.observations} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}

const Block = ({ title, body }: { title: string; body: string }) => (
  <div>
    <p className="ub-label">{title}</p>
    <p className="mt-3 text-[15px] leading-relaxed text-paper-ink/80">{body}</p>
  </div>
);

const List = ({ title, items }: { title: string; items: string[] }) => (
  <div>
    <p className="ub-label">{title}</p>
    <ul className="mt-3 space-y-2">
      {items.map((i) => (
        <li key={i} className="flex gap-3 text-[14px] leading-relaxed text-paper-ink/80">
          <span className="font-mono text-paper-accent" aria-hidden>—</span>
          {i}
        </li>
      ))}
    </ul>
  </div>
);

export function Research() {
  const [open, setOpen] = useState<string | null>(research[0]?.id ?? null);
  const [neuron, setNeuron] = useState<NeuronInfo | null>(null);
  const [noteKind, setNoteKind] = useState<string>('all');
  const kinds = ['all', ...Array.from(new Set(notebook.map((n) => n.kind)))];

  return (
    <section
      id="research"
      data-surface="light"
      aria-labelledby="research-title"
      className="relative overflow-hidden border-t border-paper-line bg-paper text-paper-ink py-24 outline-none sm:py-32"
    >
      <ContourBackdrop variant="light" seed={5} density="sparse" />

      <div className="section-pad relative z-10">
        <SectionTag
          index="04"
          label="Research lab — digital notebook"
          surface="light"
          annotation="METHODOLOGY // REPRODUCTIONS"
        />
        <div className="mt-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SplitReveal
            id="research-title"
            text="Beyond the code."
            className="display-lg text-paper-ink"
          />
          <div className="flex flex-wrap gap-3" aria-label="Status legend">
            {(Object.keys(statusMeta) as ResearchStatus[]).map((s) => (
              <div key={s} className="flex items-center gap-2">
                <StatusBadge status={s} />
                <span className="hidden text-xs text-paper-muted xl:inline">
                  {statusMeta[s].description}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-16 border-b border-paper-line">
          {research.map((r) => (
            <ResearchPanel
              key={r.id}
              r={r}
              open={open === r.id}
              onToggle={() => setOpen(open === r.id ? null : r.id)}
            />
          ))}
        </div>
      </div>

      {/* Recessed Darkroom Exhibition Plate — Neural Network Simulation */}
      <div className="section-pad relative z-10 mt-20">
        <div className="mb-5 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="ub-label !text-paper-accent">04 // Residual Network Topology</p>
            <h3 className="display-md mt-2 max-w-[20ch] text-paper-ink">
              Forward pass &amp; skip connections.
            </h3>
          </div>
          <p className="max-w-xs font-mono text-[11px] uppercase tracking-[0.14em] text-paper-muted">
            Interactive ResNet-inspired signal propagation
          </p>
        </div>

        <SimulationPlate
          plate="PLATE 04"
          title="RESNET SIGNAL TOPOLOGY"
          spec="WEBGL2 · RESIDUAL SKIP GRAPH · F(X) + X"
          caption="Play/Pause, fire signal pulses, toggle residual skip arcs, or click any 3D neuron to inspect"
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
            className="h-[72svh] min-h-[500px] border border-line bg-ink sm:h-[80svh] sm:min-h-[560px]"
          />
        </SimulationPlate>
        <p className="sr-only" aria-live="polite">
          {neuron ? `Selected neuron ${neuron.neuronIndex} in ${neuron.layerName}` : ''}
        </p>
      </div>

      {/* Engineering Notebook Ledger */}
      <div className="section-pad relative z-10 mt-24">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <h3 className="display-md text-paper-ink">Engineering notebook</h3>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter notes">
            {kinds.map((k) => (
              <button
                key={k}
                type="button"
                className="ub-btn"
                aria-pressed={noteKind === k}
                onClick={() => setNoteKind(k)}
              >
                {k}
              </button>
            ))}
          </div>
        </div>
        <motion.ul layout className="mt-10 grid gap-px border border-paper-line bg-paper-line md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {notebook
              .filter((n) => noteKind === 'all' || n.kind === noteKind)
              .map((n) => (
                <motion.li
                  key={n.id}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="bg-paper p-6 sm:p-8"
                >
                  <p className="ub-label !text-paper-accent">{n.kind}</p>
                  <h4 className="mt-4 font-display text-xl font-medium tracking-[-0.02em] text-paper-ink">
                    {n.title}
                  </h4>
                  <p className="mt-3 text-[14px] leading-relaxed text-paper-ink/75">{n.body}</p>
                  {n.snippet && (
                    <pre className="mt-5 overflow-x-auto bg-paper-ink px-3.5 py-3 font-mono text-[12px] text-acid">
                      {n.snippet}
                    </pre>
                  )}
                </motion.li>
              ))}
          </AnimatePresence>
        </motion.ul>
        <Reveal className="mt-6">
          <p className="ub-label">Notes are learning records — no unverified results are reported here.</p>
        </Reveal>
      </div>
    </section>
  );
}
