import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface SimulationPlateProps {
  plate: string;
  title: string;
  spec: string;
  caption?: string;
  children: ReactNode;
  className?: string;
}

/**
 * Editorial exhibition frame around an interactive WebGL SceneFrame.
 * Always enforces darkroom tokens (`data-surface="dark"`) so embedded 3D canvases and
 * internal HUD controls remain legible even inside light archival paper sections.
 * Never overlays elements on top of the SceneFrame canvas or controls.
 */
export function SimulationPlate({
  plate,
  title,
  spec,
  caption,
  children,
  className = '',
}: SimulationPlateProps) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      data-surface="dark"
      className={`relative bg-ink text-bone ${className}`}
      initial={reduce ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.06 }}
      transition={{ duration: 0.75, ease: [0.2, 0.7, 0.2, 1] }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border border-b-0 border-line bg-ink-2/90 px-4 py-2 sm:px-5">
        <span className="inline-flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.2em]">
          <span className="h-1.5 w-1.5 shrink-0 bg-acid" aria-hidden />
          <span className="text-acid">{plate}</span>
          <span className="text-line" aria-hidden>/</span>
          <span className="text-bone">{title}</span>
        </span>
        <span className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-muted sm:inline">
          {spec}
        </span>
      </div>

      {children}

      {caption && (
        <div className="flex flex-wrap items-center justify-between gap-2 border border-t-0 border-line bg-ink px-4 py-2 sm:px-5">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
            {caption}
          </span>
          <span className="hidden items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted sm:inline-flex">
            <span className="text-acid" aria-hidden>+</span>
            <span>REALTIME // INTERACTIVE</span>
          </span>
        </div>
      )}
    </motion.div>
  );
}
