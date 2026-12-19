import { ContourBackdrop } from '@/components/editorial/ContourBackdrop';
import { SpatialGallery } from '@/components/Projects/SpatialGallery';
import { ParallaxLayer, SectionTag, SplitReveal } from '@/components/ui/Motion';

export function Projects() {
  return (
    <section
      id="projects"
      data-surface="dark"
      aria-labelledby="projects-title"
      className="relative overflow-hidden border-t border-noir-wineLine/60 bg-transparent py-20 text-noir-ivory outline-none sm:py-28"
    >
      <ParallaxLayer layer="bg" bleed className="pointer-events-none absolute inset-0">
        <ContourBackdrop variant="dark" seed={4} density="sparse" className="opacity-35" />
      </ParallaxLayer>

      <ParallaxLayer
        layer="fg"
        className="pointer-events-none absolute right-[4vw] top-8 hidden select-none lg:block"
      >
        <span className="font-display text-[15rem] font-black leading-none tracking-tightest text-outline opacity-15">
          02
        </span>
      </ParallaxLayer>

      <div className="section-pad relative z-10">
        <SectionTag index="02" label="Selected Work" />
        <SplitReveal id="projects-title" text="Selected work." className="display-lg mt-6" />
      </div>

      {/* Full-bleed open editorial collage (zero outer box border) */}
      <div className="relative z-10 mt-6 sm:mt-8">
        <SpatialGallery />
      </div>
    </section>
  );
}
