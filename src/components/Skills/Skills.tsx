import { lazy, useEffect, useMemo, useState } from 'react';
import { scheduleScrollRefresh } from '@/animations/scrollConfig';
import { ContourBackdrop } from '@/components/editorial/ContourBackdrop';
import { SimulationPlate } from '@/components/editorial/SimulationPlate';
import { ParallaxLayer, SectionTag, SplitReveal } from '@/components/ui/Motion';
import { SceneFrame } from '@/components/SceneFrame/SceneFrame';
import { allSkills, skillCategories, type Skill } from '@/data/skills';
import type { SkillsUniverseProps } from '@/scenes/types';

const SkillsUniverse = lazy(() => import('@/scenes/SkillsUniverse'));

function NodeMap({
  selected,
  onSelect,
}: {
  selected: Skill | null;
  onSelect: (skill: Skill | null) => void;
}) {
  const [hovered, setHovered] = useState<Skill | null>(null);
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

      {/* Clustered Interactive Node Matrix */}
      <div className="grid gap-px bg-noir-line sm:grid-cols-2 lg:grid-cols-3">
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
                    type="button"
                    onMouseEnter={() => setHovered(s)}
                    onMouseLeave={() => setHovered((prev) => (prev?.id === s.id ? null : prev))}
                    onFocus={() => setHovered(s)}
                    onBlur={() => setHovered((prev) => (prev?.id === s.id ? null : prev))}
                    onClick={() => onSelect(isSelected ? null : s)}
                    aria-pressed={isSelected}
                    className={`inline-flex min-h-[44px] items-center gap-2 border px-3 py-1.5 font-mono text-xs tracking-wide transition-all duration-200 sm:min-h-[38px] ${
                      isCurrent
                        ? 'border-noir-rose bg-noir-rose font-semibold text-noir-deep'
                        : isLinked
                        ? 'border-noir-rose/80 bg-noir-rose/15 text-noir-rose'
                        : isDimmed
                        ? 'border-noir-line/80 bg-noir-bg/55 text-noir-ivory/70 hover:text-noir-ivory'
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
