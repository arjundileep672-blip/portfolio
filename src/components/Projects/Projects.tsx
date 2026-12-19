import { ContourBackdrop } from '@/components/editorial/ContourBackdrop';
import { SpatialGallery } from '@/components/Projects/SpatialGallery';
import { ParallaxLayer, SectionTag, SplitReveal } from '@/components/ui/Motion';
import type { ProjectStatus } from '@/data/projects';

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
        status === 'live' || status === 'in-progress'
          ? 'border-noir-rose/65 text-noir-rose'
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

export function Projects() {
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
        layer="fg"
        className="pointer-events-none absolute right-[4vw] top-8 hidden select-none lg:block"
      >
        <span className="font-display text-[15rem] font-black leading-none tracking-tightest text-outline opacity-25">
          02
        </span>
      </ParallaxLayer>

      <div className="section-pad relative z-10">
        <SectionTag index="02" label="Selected Work" annotation="FLOATING EXHIBITION // 004 PAGES" />
        <div className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <SplitReveal id="projects-title" text="Floating gallery." className="display-lg" />
          <p className="max-w-sm font-mono text-[11px] uppercase leading-relaxed tracking-[0.14em] text-noir-secondary">
            Explore projects spatially — select any floating panel to open its dedicated page and live simulation.
          </p>
        </div>

        <div className="mt-10">
          <SpatialGallery />
        </div>
      </div>
    </section>
  );
}
