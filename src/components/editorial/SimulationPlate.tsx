import { useRef, type CSSProperties, type ReactNode } from 'react';
import { useProjectExpansion } from '@/animations/projectExpansion';

interface SimulationPlateProps {
  plate: string;
  title: string;
  spec: string;
  caption?: string;
  /** Subtle contextual interaction hint displayed safely in the lower frame strip (never over controls). */
  hint?: string;
  children: ReactNode;
  className?: string;
}

/**
 * Editorial exhibition frame around an interactive WebGL SceneFrame.
 * Chrome and framing bezel follow Burgundy Noir (`border-noir-wineLine`, `text-noir-rose`),
 * while the inner `<SceneFrame>` maintains strict `[data-scene-frame]` darkroom isolation.
 * Expands smoothly on scroll via `--plate-inset` (`clip-path`) without transforming `<Canvas>`.
 */
export function SimulationPlate({
  plate,
  title,
  spec,
  caption,
  hint,
  children,
  className = '',
}: SimulationPlateProps) {
  const plateRef = useRef<HTMLDivElement>(null);
  useProjectExpansion(plateRef);

  const showFooter = Boolean(caption || hint);

  return (
    <div
      ref={plateRef}
      data-plate=""
      data-surface="dark"
      style={{ '--plate-inset': '0%' } as CSSProperties}
      className={`relative bg-noir-deep text-noir-ivory ${className}`}
    >
      <div
        data-plate-chrome=""
        style={{ marginInline: 'var(--plate-inset, 0%)' }}
        className="flex flex-wrap items-center justify-between gap-2 border border-b-0 border-noir-wineLine/90 bg-noir-elevated/30 px-4 py-2 sm:px-5"
      >
        <span className="inline-flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.2em]">
          <span className="h-1.5 w-1.5 shrink-0 bg-noir-rose" aria-hidden />
          <span className="text-noir-rose">{plate}</span>
          <span className="text-noir-wineLine" aria-hidden>/</span>
          <span className="text-noir-ivory">{title}</span>
        </span>
        <span className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-noir-secondary sm:inline">
          {spec}
        </span>
      </div>

      {/* Viewport aperture: clips symmetrically via --plate-inset with zero transforms on children */}
      <div className="relative bg-ink">
        <div
          data-plate-aperture=""
          style={{ clipPath: 'inset(0 var(--plate-inset, 0%) 0 var(--plate-inset, 0%))' }}
        >
          {children}
        </div>

        {/* Synchronized perimeter frame + corner registration ticks (non-interactive) */}
        <div
          aria-hidden="true"
          style={{ left: 'var(--plate-inset, 0%)', right: 'var(--plate-inset, 0%)' }}
          className="pointer-events-none absolute inset-y-0 z-20 border-x border-noir-wineLine/90"
        >
          <span className="absolute -left-px -top-px h-2.5 w-2.5 border-l border-t border-noir-rose/85" />
          <span className="absolute -right-px -top-px h-2.5 w-2.5 border-r border-t border-noir-rose/85" />
          <span className="absolute -bottom-px -left-px h-2.5 w-2.5 border-b border-l border-noir-rose/85" />
          <span className="absolute -bottom-px -right-px h-2.5 w-2.5 border-b border-r border-noir-rose/85" />
        </div>
      </div>

      {showFooter && (
        <div
          data-plate-chrome=""
          style={{ marginInline: 'var(--plate-inset, 0%)' }}
          className="flex flex-wrap items-center justify-between gap-2 border border-t-0 border-noir-wineLine/90 bg-noir-deep/95 px-4 py-2 sm:px-5"
        >
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-noir-secondary">
            {caption ?? hint}
          </span>
          <span className="hidden items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-noir-secondary sm:inline-flex">
            <span className="text-noir-rose" aria-hidden>+</span>
            <span>{caption && hint ? hint : 'INTERACTIVE // LIVE SIMULATION'}</span>
          </span>
        </div>
      )}
    </div>
  );
}
