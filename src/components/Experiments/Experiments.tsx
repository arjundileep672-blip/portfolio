import { lazy } from 'react';
import { ContourBackdrop } from '@/components/editorial/ContourBackdrop';
import { SimulationPlate } from '@/components/editorial/SimulationPlate';
import { ParallaxLayer, SectionTag, SplitReveal } from '@/components/ui/Motion';
import { SceneFrame } from '@/components/SceneFrame/SceneFrame';
import type { PlaygroundProps } from '@/scenes/types';

const Playground = lazy(() => import('@/scenes/Playground'));

const specs = ['WebGL2', 'GLSL', '5 Geometries', '5 Materials', 'Realtime GPU'];

export function Experiments() {
  return (
    <section
      id="experiments"
      data-surface="dark"
      aria-labelledby="experiments-title"
      className="relative overflow-hidden border-t border-noir-line bg-transparent py-20 text-noir-ivory outline-none sm:py-28"
    >
      <ParallaxLayer layer="bg" bleed className="pointer-events-none absolute inset-0">
        <ContourBackdrop variant="dark" seed={6} density="sparse" className="opacity-50" />
      </ParallaxLayer>

      <ParallaxLayer
        layer="fg"
        className="pointer-events-none absolute left-[46%] top-10 hidden select-none lg:block"
      >
        <span className="font-display text-[13rem] font-black leading-none tracking-tightest text-outline opacity-30">
          05
        </span>
      </ParallaxLayer>

      <div className="section-pad relative z-10">
        <SectionTag index="05" label="Shader Lab" annotation="GPU // REALTIME" />
        <div className="mt-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SplitReveal
            id="experiments-title"
            text="Shader Lab."
            className="display-lg"
          />
          <ul className="flex flex-wrap gap-1.5" aria-label="Capabilities">
            {specs.map((item) => (
              <li key={item} className="chip !text-[10px]">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="section-pad relative z-10 mt-10">
        <SimulationPlate
          plate="05"
          title="PROCEDURAL SHADER LAB"
          spec="5 GEOMETRIES · 5 MATERIALS · 3 LIGHTS"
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
            className="h-[78svh] min-h-[540px] border border-line bg-ink sm:h-[86svh] sm:min-h-[640px]"
          />
        </SimulationPlate>
      </div>
    </section>
  );
}
