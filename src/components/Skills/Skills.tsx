import { lazy, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { scheduleScrollRefresh } from '@/animations/scrollConfig';
import { ContourBackdrop } from '@/components/editorial/ContourBackdrop';
import { SimulationPlate } from '@/components/editorial/SimulationPlate';
import { ParallaxLayer, SectionTag, SplitReveal } from '@/components/ui/Motion';
import { SceneFrame } from '@/components/SceneFrame/SceneFrame';
import { allSkills, skillCategories, type Skill } from '@/data/skills';
import type { SkillsUniverseProps } from '@/scenes/types';

const SkillsUniverse = lazy(() => import('@/scenes/SkillsUniverse'));

interface ArcPath {
  id: string;
  d: string;
  x2: number;
  y2: number;
}

function NodeMap({
  selected,
  onSelect,
}: {
  selected: Skill | null;
  onSelect: (skill: Skill | null) => void;
}) {
  const [hovered, setHovered] = useState<Skill | null>(null);
  const [arcs, setArcs] = useState<ArcPath[]>([]);
  const matrixRef = useRef<HTMLDivElement>(null);
  const chipRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const active = selected ?? hovered;

  const connectedSkills = useMemo(() => {
    if (!active) return [];
    const outgoing = new Set(active.related ?? []);
    return allSkills.filter(
      (s) => s.id !== active.id && (outgoing.has(s.id) || (s.related ?? []).includes(active.id)),
    );
  }, [active]);

  const connectedIds = useMemo(() => new Set(connectedSkills.map((s) => s.id)), [connectedSkills]);
  const activeCategory = active
    ? skillCategories.find((c) => c.id === active.category)
    : undefined;

  useLayoutEffect(() => {
    const compute = () => {
      const container = matrixRef.current;
      if (!container || !active || connectedSkills.length === 0) {
        setArcs([]);
        return;
      }
      const originEl = chipRefs.current[active.id];
      if (!originEl) {
        setArcs([]);
        return;
      }
      const box = container.getBoundingClientRect();
      const oRect = originEl.getBoundingClientRect();
      const x1 = oRect.left + oRect.width / 2 - box.left;
      const y1 = oRect.top + oRect.height / 2 - box.top;

      const next: ArcPath[] = [];
      connectedSkills.forEach((rel, idx) => {
        const targetEl = chipRefs.current[rel.id];
        if (!targetEl) return;
        const tRect = targetEl.getBoundingClientRect();
        const x2 = tRect.left + tRect.width / 2 - box.left;
        const y2 = tRect.top + tRect.height / 2 - box.top;
        const dx = x2 - x1;
        const dy = y2 - y1;
        const dist = Math.hypot(dx, dy) || 1;
        const bend = Math.min(44, dist * 0.16) * (idx % 2 === 0 ? 1 : -1);
        const cx = (x1 + x2) / 2 - (dy / dist) * bend;
        const cy = (y1 + y2) / 2 + (dx / dist) * bend;
        next.push({
          id: `${active.id}-${rel.id}`,
          d: `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`,
          x2,
          y2,
        });
      });
      setArcs(next);
    };

    compute();
    const container = matrixRef.current;
    if (!container) return;
    const ro = new ResizeObserver(compute);
    ro.observe(container);
    return () => ro.disconnect();
  }, [active, connectedSkills]);

  return (
    <div className="border border-noir-line bg-noir-deep">
      {/* Live Inspector Bar */}
      <div
        className="flex min-h-[76px] flex-col justify-between gap-3 border-b border-noir-line bg-noir-bg/90 px-4 py-4 sm:flex-row sm:items-center sm:px-6"
      >
        {active ? (
          <>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className="inline-block h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: activeCategory?.color ?? '#D97796' }}
                  aria-hidden
                />
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-noir-secondary">
                  {activeCategory?.label}
                </span>
                <span className="font-display text-base font-semibold text-noir-ivory sm:text-lg">
                  {active.name}
                </span>
                {selected?.id === active.id && (
                  <span className="border border-noir-rose/60 px-2 py-0.5 font-mono text-[11px] uppercase tracking-[0.12em] text-noir-rose">
                    Pinned
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-noir-ivory/85">{active.description}</p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {connectedSkills.length > 0 && (
                <>
                  <span className="mr-1 font-mono text-[11px] uppercase tracking-[0.14em] text-noir-secondary">
                    Linked:
                  </span>
                  {connectedSkills.map((rel) => (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => onSelect(rel)}
                      className="ub-btn !min-h-[34px] border-noir-rose/55 !px-2.5 !py-1 !text-[11px] text-noir-rose hover:border-noir-rose"
                    >
                      ↳ {rel.name}
                    </button>
                  ))}
                </>
              )}
              {selected && (
                <button
                  type="button"
                  onClick={() => onSelect(null)}
                  aria-label="Clear selected skill"
                  className="ub-btn !min-h-[34px] !px-2.5 !py-1 !text-[11px]"
                >
                  Clear
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="flex w-full items-center justify-between gap-4">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-noir-secondary">
              Hover, tap, or tab to any technology node to trace cluster links
            </span>
            <span className="hidden font-mono text-[11px] uppercase tracking-[0.18em] text-noir-rose sm:inline">
              {allSkills.length} ACTIVE NODES
            </span>
          </div>
        )}
      </div>

      {/* Clustered Interactive Node Matrix with Live SVG Connection Arcs */}
      <div ref={matrixRef} className="relative grid gap-px bg-noir-line sm:grid-cols-2 lg:grid-cols-3">
        {arcs.length > 0 && (
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[15] h-full w-full overflow-visible"
          >
            {arcs.map((arc) => (
              <g key={arc.id}>
                <path
                  d={arc.d}
                  pathLength={1}
                  fill="none"
                  stroke="#D97796"
                  strokeWidth={1.35}
                  strokeOpacity={0.78}
                  className="skills-arc"
                />
                <circle cx={arc.x2} cy={arc.y2} r={2.5} fill="#E9A3B8" />
              </g>
            ))}
          </svg>
        )}

        {skillCategories.map((c) => (
          <div key={c.id} className="bg-noir-deep p-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-noir-line/70 pb-3">
              <h3
                className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em]"
                style={{ color: c.color }}
              >
                <span
                  className="inline-block h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: c.color }}
                  aria-hidden
                />
                {c.label}
              </h3>
              <span className="font-mono text-[11px] text-noir-muted">
                {String(c.skills.length).padStart(2, '0')}
              </span>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {c.skills.map((s) => {
                const isSelected = selected?.id === s.id;
                const isCurrent = active?.id === s.id;
                const isLinked = connectedIds.has(s.id);
                const isDimmed = Boolean(active && !isCurrent && !isLinked);

                return (
                  <button
                    key={s.id}
                    ref={(el) => {
                      chipRefs.current[s.id] = el;
                    }}
                    type="button"
                    onMouseEnter={() => setHovered(s)}
                    onMouseLeave={() => setHovered((prev) => (prev?.id === s.id ? null : prev))}
                    onFocus={() => setHovered(s)}
                    onBlur={() => setHovered((prev) => (prev?.id === s.id ? null : prev))}
                    onClick={() => onSelect(isSelected ? null : s)}
                    aria-pressed={isSelected}
                    className={`relative z-20 inline-flex min-h-[44px] items-center gap-2 border px-3 py-1.5 font-mono text-xs tracking-wide transition-all duration-200 sm:min-h-[38px] ${
                      isCurrent
                        ? 'border-noir-rose bg-noir-rose font-semibold text-noir-deep'
                        : isLinked
                        ? 'border-noir-rose/80 bg-[#2b1521] text-noir-rose'
                        : isDimmed
                        ? 'border-noir-line/80 bg-noir-deep text-noir-ivory/70 hover:text-noir-ivory'
                        : 'border-noir-line bg-noir-bg text-noir-ivory hover:border-noir-ivory/50'
                    }`}
                  >
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: isCurrent ? '#100A0E' : c.color }}
                      aria-hidden
                    />
                    <span>{s.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Skills() {
  const [selected, setSelected] = useState<Skill | null>(null);
  const [view, setView] = useState<'universe' | 'map'>('map');

  useEffect(() => {
    scheduleScrollRefresh(80);
  }, [view]);

  return (
    <section
      id="skills"
      data-surface="dark"
      aria-labelledby="skills-title"
      className="relative overflow-hidden border-t border-noir-line bg-transparent py-20 text-noir-ivory outline-none sm:py-28"
    >
      <ParallaxLayer layer="bg" bleed className="pointer-events-none absolute inset-0">
        <ContourBackdrop variant="dark" seed={3} density="sparse" className="opacity-50" />
      </ParallaxLayer>

      <ParallaxLayer
        layer="fg"
        className="pointer-events-none absolute right-[4vw] top-8 hidden select-none lg:block"
      >
        <span className="font-display text-[14rem] font-black leading-none tracking-tightest text-outline opacity-30">
          03
        </span>
      </ParallaxLayer>

      <div className="section-pad relative z-10">
        <SectionTag index="03" label="Stack" annotation="21 NODES · 6 CLUSTERS" />
        <div className="mt-8 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <SplitReveal
            id="skills-title"
            text="Technology map."
            className="display-lg max-w-[14ch]"
          />
          <div className="flex gap-2" role="group" aria-label="Skills view">
            <button
              type="button"
              className="ub-btn"
              aria-pressed={view === 'map'}
              onClick={() => setView('map')}
            >
              Node Map
            </button>
            <button
              type="button"
              className="ub-btn"
              aria-pressed={view === 'universe'}
              onClick={() => setView('universe')}
            >
              3D Constellation
            </button>
          </div>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {selected ? `Selected ${selected.name}: ${selected.description}` : ''}
      </p>

      <div className="section-pad relative z-10 mt-10">
        {view === 'universe' ? (
          <SimulationPlate
            plate="03"
            title="SKILLS CONSTELLATION"
            spec="WEBGL2 · 6 CLUSTERS · 21 NODES"
          >
            <SceneFrame<SkillsUniverseProps>
              scene={SkillsUniverse}
              sceneProps={{ skills: skillCategories, onSelectSkill: setSelected }}
              label="Skills universe"
              description="A 3D network of skill nodes grouped into clusters: programming, frontend, backend, database, AI and ML, and tools. An interactive 2D Node Map of the same skills is available with the Node Map button."
              fallback={
                <div className="absolute inset-0 overflow-y-auto p-4 sm:p-6" data-lenis-prevent>
                  <NodeMap selected={selected} onSelect={setSelected} />
                </div>
              }
              className="h-[76svh] min-h-[520px] border border-line bg-ink sm:h-[82svh] sm:min-h-[600px]"
            />
          </SimulationPlate>
        ) : (
          <NodeMap selected={selected} onSelect={setSelected} />
        )}
      </div>
    </section>
  );
}
