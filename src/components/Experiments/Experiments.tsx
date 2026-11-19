import { lazy } from 'react';
import { ContourBackdrop } from '@/components/editorial/ContourBackdrop';
import { SimulationPlate } from '@/components/editorial/SimulationPlate';
import { SectionTag, SplitReveal } from '@/components/ui/Motion';
import { SceneFrame } from '@/components/SceneFrame/SceneFrame';
import type { PlaygroundProps } from '@/scenes/types';

const Playground = lazy(() => import('@/scenes/Playground'));

export function Experiments() {
  return (
    <section
      id="experiments"
      data-surface="dark"
      aria-labelledby="experiments-title"
      className="relative overflow-hidden border-t border-line bg-ink text-bone py-24 outline-none sm:py-32"
    >
      <ContourBackdrop variant="dark" seed={6} density="sparse" className="opacity-55" />

      <div className="section-pad relative z-10">
        <SectionTag
          index="05"
          label="Shader & Geometry Lab"
          annotation="GPU // REALTIME SYNTHESIS"
        />
        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-end">
          <SplitReveal
            id="experiments-title"
            text="Procedural synthesis."
            className="display-lg lg:col-span-8"
          />
          <p className="text-[14px] leading-relaxed text-bone/65 lg:col-span-4">
            Real-time geometry, material, and noise synthesis running directly on the GPU.
          </p>
        </div>
      </div>

      <div className="section-pad relative z-10 mt-12">
        <SimulationPlate
          plate="PLATE 05"
          title="PROCEDURAL SHADER & GEOMETRY LAB"
          spec="WEBGL2 · 5 GEOMETRIES · 5 MATERIALS · 3 LIGHTING PRESETS"
          caption="Switch geometries, materials, and lighting · Click the 3D specimen to trigger a deformation wave"
        >
          <SceneFrame<PlaygroundProps>
            scene={Playground}
            sceneProps={{}}
            label="Playground"
            description="A procedural 3D playground: choose between torus knot, icosahedron, deformed sphere and particle geometry, change material and lighting, and adjust rotation speed and deformation."
            fallback={
              <div className="absolute inset-0 flex items-center justify-center p-8 text-center text-bone/70">
                The playground needs WebGL, which isn't available in this browser.
              </div>
            }
            className="h-[72svh] min-h-[500px] border border-line bg-ink sm:h-[82svh] sm:min-h-[600px]"
          />
        </SimulationPlate>
      </div>
    </section>
  );
}
