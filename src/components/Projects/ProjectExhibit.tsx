import type { ReactNode } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { SplitReveal } from '@/components/ui/Motion';

export type ProjectExhibitLayout = 'stage-right' | 'stage-left' | 'stage-wide';

export interface ExhibitNavLink {
  index: string;
  label: string;
  targetId: string;
}

export interface ProjectExhibitProps {
  id?: string;
  stageId?: string;
  exhibitNumber: string;
  totalExhibits: string;
  eyebrow: string;
  title: string;
  titleId: string;
  titleAs?: 'h2' | 'h3';
  subtitle?: string;
  statusBadge?: ReactNode;
  contextTag?: string;
  oneLiner: string;
  formula?: string;
  techLabels: readonly string[];
  actions: ReactNode;
  stage: ReactNode;
  dossier?: ReactNode;
  prevExhibit?: ExhibitNavLink;
  nextExhibit?: ExhibitNavLink;
  onNavigate?: (targetId: string) => void;
  layout: ProjectExhibitLayout;
  className?: string;
}

/**
 * Reusable editorial gallery frame pairing a project's concise technical identity
 * with its full-scale interactive simulation stage. Supports three intentional desktop
 * compositions (`stage-right`, `stage-left`, `stage-wide`) while collapsing to clean,
 * simulation-first vertical rhythm on tablet and mobile.
 */
export function ProjectExhibit({
  id,
  stageId,
  exhibitNumber,
  totalExhibits,
  eyebrow,
  title,
  titleId,
  titleAs = 'h3',
  subtitle,
  statusBadge,
  contextTag,
  oneLiner,
  formula,
  techLabels,
  actions,
  stage,
  dossier,
  prevExhibit,
  nextExhibit,
  onNavigate,
  layout,
  className = '',
}: ProjectExhibitProps) {
  const isWide = layout === 'stage-wide';
  const isStageLeft = layout === 'stage-left';

  const metaHeaderBlock = (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-noir-rose">
          {eyebrow}
        </span>
        <span className="font-mono text-[11px] tabular-nums tracking-[0.18em] text-noir-secondary">
          {exhibitNumber} / {totalExhibits}
        </span>
      </div>

      <div className="mt-4 flex items-baseline gap-3">
        <span
          aria-hidden="true"
          className="select-none font-display text-[clamp(2.2rem,3.6vw,3.8rem)] font-black leading-none tracking-tightest text-outline opacity-75"
        >
          {exhibitNumber}
        </span>
        {(statusBadge || contextTag) && (
          <div className="flex flex-wrap items-center gap-2">
            {statusBadge}
            {contextTag && (
              <span className="border border-noir-wineLine bg-noir-elevated/40 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-noir-ivory/90">
                {contextTag}
              </span>
            )}
          </div>
        )}
      </div>

      <SplitReveal
        id={titleId}
        as={titleAs}
        text={title}
        className={`mt-5 font-display font-black uppercase tracking-tightest text-noir-ivory ${
          isWide
            ? 'leading-[0.9] text-[clamp(2rem,4.4vw,4.2rem)]'
            : 'leading-[0.92] text-[clamp(2rem,7vw,3rem)] lg:text-[clamp(1.7rem,2.2vw,2.5rem)]'
        }`}
      />

      {subtitle && (
        <p className="mt-2.5 font-mono text-[11px] uppercase leading-relaxed tracking-[0.14em] text-noir-secondary">
          {subtitle}
        </p>
      )}

      <p className="mt-4 text-sm leading-relaxed text-noir-ivory/85 sm:text-[15px]">
        {oneLiner}
      </p>

      {formula && (
        <p className="mt-4 border-l-2 border-noir-rose bg-noir-elevated/45 px-3.5 py-2.5 font-mono text-sm text-noir-rose sm:text-base">
          {formula}
        </p>
      )}
    </div>
  );

  const pagerBlock =
    (prevExhibit || nextExhibit) && onNavigate ? (
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-noir-wineLine/65 pt-4 font-mono text-[10px] uppercase tracking-[0.16em]">
        {prevExhibit ? (
          <button
            type="button"
            onClick={() => onNavigate(prevExhibit.targetId)}
            className="group inline-flex min-h-[36px] items-center gap-1.5 text-noir-secondary transition-colors hover:text-noir-roseHover focus-visible:text-noir-roseHover"
            aria-label={`Previous exhibit ${prevExhibit.index}: ${prevExhibit.label}`}
          >
            <ArrowLeft
              size={12}
              className="transition-transform group-hover:-translate-x-0.5"
              aria-hidden
            />
            <span>
              {prevExhibit.index} {prevExhibit.label}
            </span>
          </button>
        ) : (
          <span />
        )}

        {nextExhibit && (
          <button
            type="button"
            onClick={() => onNavigate(nextExhibit.targetId)}
            className="group inline-flex min-h-[36px] items-center gap-1.5 text-noir-rose transition-colors hover:text-noir-roseHover focus-visible:text-noir-roseHover"
            aria-label={`Next exhibit ${nextExhibit.index}: ${nextExhibit.label}`}
          >
            <span>
              Next {nextExhibit.index} · {nextExhibit.label}
            </span>
            <ArrowRight
              size={12}
              className="transition-transform group-hover:translate-x-0.5"
              aria-hidden
            />
          </button>
        )}
      </div>
    ) : null;

  const techAndActionsBlock = (alignEnd = false) => (
    <div className={`flex flex-col gap-5 ${alignEnd ? 'lg:items-end lg:text-right' : ''}`}>
      <ul
        className={`flex flex-wrap gap-1.5 ${alignEnd ? 'lg:justify-end' : ''}`}
        aria-label="Key technologies"
      >
        {techLabels.slice(0, 4).map((t) => (
          <li
            key={t}
            className="chip !border-noir-wineLine !bg-noir-elevated/35 !text-[10px] !text-noir-ivory/90"
          >
            {t}
          </li>
        ))}
      </ul>

      <div className={`flex flex-wrap items-center gap-2.5 ${alignEnd ? 'lg:justify-end' : ''}`}>
        {actions}
      </div>

      {!isWide && pagerBlock}
    </div>
  );

  if (isWide) {
    return (
      <article id={id} aria-labelledby={titleId} className={`relative ${className}`}>
        <div className="section-pad">
          <div id={stageId} data-exhibit-stage="" className="w-full min-w-0 outline-none">
            {stage}
          </div>

          <div
            data-exhibit-identity=""
            className="mt-8 grid gap-6 border-t border-noir-wineLine/80 pt-7 lg:grid-cols-12 lg:items-end"
          >
            <div className="lg:col-span-6">{metaHeaderBlock}</div>
            <div className="flex flex-col gap-5 lg:col-span-6">
              {techAndActionsBlock(true)}
              {pagerBlock}
            </div>
          </div>

          {dossier && <div className="mt-8">{dossier}</div>}
        </div>
      </article>
    );
  }

  return (
    <article id={id} aria-labelledby={titleId} className={`relative ${className}`}>
      <div className="section-pad">
        <div
          className={`grid gap-7 lg:items-stretch xl:gap-9 ${
            isStageLeft
              ? 'lg:grid-cols-[minmax(0,1fr)_276px] xl:grid-cols-[minmax(0,1fr)_316px] 2xl:grid-cols-[minmax(0,1fr)_348px]'
              : 'lg:grid-cols-[276px_minmax(0,1fr)] xl:grid-cols-[316px_minmax(0,1fr)] 2xl:grid-cols-[348px_minmax(0,1fr)]'
          }`}
        >
          <div
            data-exhibit-identity=""
            className={`flex flex-col justify-between gap-7 border-t border-noir-wineLine/80 pt-5 lg:border-t-0 lg:pt-0 ${
              isStageLeft
                ? 'order-1 lg:order-2 lg:border-l lg:pl-7 xl:pl-8'
                : 'lg:border-r lg:pr-7 xl:pr-8'
            }`}
          >
            {metaHeaderBlock}
            {techAndActionsBlock(false)}
          </div>

          <div
            id={stageId}
            data-exhibit-stage=""
            className={`min-w-0 outline-none ${isStageLeft ? 'order-2 lg:order-1' : ''}`}
          >
            {stage}
          </div>
        </div>

        {dossier && <div className="mt-8">{dossier}</div>}
      </div>
    </article>
  );
}
