import { lazy } from 'react';
import { ArrowDown } from 'lucide-react';
import { ContourBackdrop } from '@/components/editorial/ContourBackdrop';
import { SimulationPlate } from '@/components/editorial/SimulationPlate';
import { ProjectExhibit } from '@/components/Projects/ProjectExhibit';
import { Magnetic, ParallaxLayer, SectionTag } from '@/components/ui/Motion';
import { SceneFrame } from '@/components/SceneFrame/SceneFrame';
import { useUnbound } from '@/context/UnboundContext';
import type { PlaygroundProps } from '@/scenes/types';

const Playground = lazy(() => import('@/scenes/Playground'));

const specs = ['WebGL2', 'GLSL', '5 Geometries', 'Realtime GPU'] as const;

export function Experiments() {
  const { scrollTo } = useUnbound();

  const stage = (
    <SimulationPlate
      plate="003"
      title="PROCEDURAL SHADER LAB"
      spec="5 GEOMETRIES · 5 MATERIALS · 3 LIGHTS"
      hint="DRAG TO ORBIT · CLICK SPECIMEN TO PULSE · TUNE PARAMETERS"
    >
      <SceneFrame<PlaygroundProps>
        scene={Playground}
        sceneProps={{}}
        label="Playground"
        description="A procedural 3D playground: choose between torus knot, icosahedron, deformed sphere and particle geometry, change material and lighting, and adjust rotation speed and deformation."
        fallback={
          <div className="absolute inset-0 flex items-center justify-center p-8 text-center text-bone/70">
            The playground needs WebGL, which isn&apos;t available in this browser.
          </div>
        }
        className="h-[72svh] min-h-[520px] border border-line bg-ink sm:h-[82svh] sm:min-h-[600px]"
      />
    </SimulationPlate>
  );

  const actions = (
    <Magnetic
      onClick={() => scrollTo('terminal')}
      cursor="Console"
      className="ub-cta-primary group h-11 justify-center gap-2.5 px-5 font-mono text-xs font-semibold uppercase tracking-[0.14em]"
    >
      <span>Open Direct Shell</span>
      <ArrowDown
        size={14}
        className="transition-transform group-hover:translate-y-0.5"
        aria-hidden
      />
    </Magnetic>
  );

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
        className="pointer-events-none absolute right-[4vw] top-8 hidden select-none lg:block"
      >
        <span className="font-display text-[13rem] font-black leading-none tracking-tightest text-outline opacity-30">
          05
        </span>
      </ParallaxLayer>

      <div className="section-pad relative z-10 mb-8">
        <SectionTag index="05" label="Shader Lab" annotation="EXHIBIT 003 / 003 · GPU REALTIME" />
      </div>

      <ProjectExhibit
        exhibitNumber="003"
        totalExhibits="003"
        eyebrow="EXHIBIT 003"
        title="Shader Lab."
        titleId="experiments-title"
        titleAs="h2"
        oneLiner="Real-time procedural geometry, Fresnel shaders, and interactive lighting sandbox."
        techLabels={specs}
        actions={actions}
        stage={stage}
        prevExhibit={{ index: '002', label: 'ResNet Signal Lab', targetId: 'research' }}
        onNavigate={scrollTo}
        layout="stage-wide"
        className="relative z-10"
      />
    </section>
  );
}
