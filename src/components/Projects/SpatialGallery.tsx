import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import { ArrowUpRight, Move, RotateCcw } from 'lucide-react';
import { GALLERY_EXHIBITS, type GalleryExhibitId, type GalleryExhibitItem } from '@/data/gallery';
import { useUnbound } from '@/context/UnboundContext';
import { usePrefersReducedMotion } from '@/hooks/useDevice';
import { ProjectPreview } from './ProjectPreviews';

const PAN_LIMIT_X = 280;
const PAN_LIMIT_Y = 180;
const DRAG_THRESHOLD_PX = 7;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function FloatingPanel({
  item,
  isHovered,
  onHover,
  onLeave,
  onOpen,
  wasDraggedRef,
  reduced,
  buttonRef,
}: {
  item: GalleryExhibitItem;
  isHovered: boolean;
  onHover: () => void;
  onLeave: () => void;
  onOpen: (id: GalleryExhibitId) => void;
  wasDraggedRef: React.MutableRefObject<boolean>;
  reduced: boolean;
  buttonRef: (el: HTMLButtonElement | null) => void;
}) {
  const { placement } = item;

  const panelStyle: CSSProperties = {
    width: `${placement.width}px`,
    transform: `translate3d(calc(-50% + ${placement.x}px), calc(-50% + ${placement.y}px), ${
      isHovered ? placement.z + 52 : placement.z
    }px) rotateY(${isHovered ? 0 : placement.rotateY}deg) rotateX(${
      isHovered ? 0 : placement.rotateX
    }deg) scale(${isHovered ? 1.03 : 1})`,
    zIndex: isHovered ? 30 : Math.round(placement.z + 20),
    transition:
      'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.35s ease, box-shadow 0.45s ease',
    '--float-amp': `${placement.floatAmp}px`,
    '--float-dur': `${placement.floatDuration}s`,
    '--float-delay': `${placement.floatDelay}s`,
  } as CSSProperties;

  return (
    <div
      className="pointer-events-none absolute left-1/2 top-1/2"
      style={panelStyle}
    >
      <div className={reduced ? '' : 'gallery-float'}>
        <button
          ref={buttonRef}
          type="button"
          onMouseEnter={onHover}
          onMouseLeave={onLeave}
          onFocus={onHover}
          onBlur={onLeave}
          onClick={() => {
            if (wasDraggedRef.current) return;
            onOpen(item.id);
          }}
          data-exhibit-panel={item.id}
          data-cursor="Open"
          aria-label={`Open ${item.title} (${item.number}) — ${item.oneLiner}`}
          className={`pointer-events-auto group block w-full overflow-hidden border text-left transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-noir-rose ${
            isHovered
              ? 'border-noir-rose bg-noir-wine/90 shadow-[0_28px_70px_rgba(16,10,14,0.88),0_0_0_1px_rgba(217,119,150,0.28)]'
              : 'border-noir-wineLine/90 bg-noir-deep/95 shadow-[0_18px_48px_rgba(16,10,14,0.72)]'
          }`}
        >
          {/* Minimal Chrome Bar */}
          <div className="flex items-center justify-between gap-2 border-b border-noir-wineLine/75 bg-noir-bg/85 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.18em]">
            <span className="inline-flex items-center gap-2">
              <span className="text-noir-rose">{item.number}</span>
              <span className="text-noir-wineLine" aria-hidden>/</span>
              <span className="text-noir-secondary">{item.category}</span>
            </span>
            <span className="text-noir-ivory/75">{item.statusLabel}</span>
          </div>

          {/* Lightweight Preview Stage (zero heavy WebGL in gallery) */}
          <div className="relative w-full overflow-hidden bg-noir-deep" style={{ aspectRatio: placement.aspect }}>
            <ProjectPreview id={item.id} />
            <div
              className={`pointer-events-none absolute inset-0 bg-gradient-to-t from-noir-deep/80 via-transparent to-transparent transition-opacity duration-300 ${
                isHovered ? 'opacity-90' : 'opacity-45'
              }`}
              aria-hidden
            />
            <span
              className={`pointer-events-none absolute right-3 top-3 inline-flex items-center gap-1 border border-noir-rose/70 bg-noir-deep/90 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.16em] text-noir-rose transition-all duration-300 ${
                isHovered ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0'
              }`}
            >
              <span>Open Exhibit</span>
              <ArrowUpRight size={11} aria-hidden />
            </span>
          </div>

          {/* Concise Editorial Caption */}
          <div className="flex items-end justify-between gap-3 px-4 py-3.5">
            <div className="min-w-0">
              <h3 className="truncate font-display text-lg font-bold uppercase tracking-[-0.03em] text-noir-ivory transition-colors group-hover:text-noir-rose">
                {item.title}
              </h3>
              <p className="mt-0.5 truncate font-mono text-[10px] uppercase tracking-[0.14em] text-noir-secondary">
                {item.accentNote} · {item.hint}
              </p>
            </div>
            <ArrowUpRight
              size={16}
              className="shrink-0 text-noir-rose transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden
            />
          </div>
        </button>
      </div>
    </div>
  );
}

export function SpatialGallery() {
  const { openProject, galleryPan, setGalleryPan, lastClosedProjectId, clearLastClosedProject } =
    useUnbound();
  const reduced = usePrefersReducedMotion();

  const [hoveredId, setHoveredId] = useState<GalleryExhibitId | null>(null);
  const [dragging, setDragging] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const panLayerRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const panRef = useRef({ x: galleryPan.x, y: galleryPan.y });
  const velRef = useRef({ x: 0, y: 0 });
  const pointerState = useRef({
    active: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    lastX: 0,
    lastY: 0,
    axisLocked: null as 'h' | 'v' | null,
  });
  const wasDraggedRef = useRef(false);
  const rafRef = useRef<number>(0);

  const applyPanTransform = useCallback(() => {
    const el = panLayerRef.current;
    if (!el) return;
    el.style.transform = `translate3d(${panRef.current.x.toFixed(1)}px, ${panRef.current.y.toFixed(1)}px, 0)`;
  }, []);

  // Sync saved pan position & restore keyboard focus after closing a project page
  useEffect(() => {
    panRef.current = { x: galleryPan.x, y: galleryPan.y };
    applyPanTransform();
  }, [galleryPan.x, galleryPan.y, applyPanTransform]);

  useEffect(() => {
    if (!lastClosedProjectId) return;
    const btn = panelRefs.current[lastClosedProjectId];
    if (btn) {
      btn.focus({ preventScroll: true });
    }
    clearLastClosedProject();
  }, [lastClosedProjectId, clearLastClosedProject]);

  // Smooth inertial damping loop (only runs while velocity is non-trivial)
  const startInertia = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const step = () => {
      velRef.current.x *= 0.91;
      velRef.current.y *= 0.91;
      panRef.current.x = clamp(panRef.current.x + velRef.current.x, -PAN_LIMIT_X, PAN_LIMIT_X);
      panRef.current.y = clamp(panRef.current.y + velRef.current.y, -PAN_LIMIT_Y, PAN_LIMIT_Y);
      applyPanTransform();

      if (Math.abs(velRef.current.x) > 0.25 || Math.abs(velRef.current.y) > 0.25) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = 0;
        setGalleryPan({ x: panRef.current.x, y: panRef.current.y });
      }
    };
    rafRef.current = requestAnimationFrame(step);
  }, [applyPanTransform, setGalleryPan]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    wasDraggedRef.current = false;
    pointerState.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      originX: panRef.current.x,
      originY: panRef.current.y,
      lastX: e.clientX,
      lastY: e.clientY,
      axisLocked: null,
    };
    velRef.current = { x: 0, y: 0 };
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const p = pointerState.current;
    if (!p.active) return;

    const dxTotal = e.clientX - p.startX;
    const dyTotal = e.clientY - p.startY;
    const dist = Math.hypot(dxTotal, dyTotal);

    if (dist < DRAG_THRESHOLD_PX) return;

    // On touch devices, yield vertical swipes to normal page scroll
    if (e.pointerType === 'touch' && p.axisLocked === null) {
      p.axisLocked = Math.abs(dyTotal) > Math.abs(dxTotal) ? 'v' : 'h';
    }
    if (p.axisLocked === 'v') {
      p.active = false;
      return;
    }

    if (!dragging) setDragging(true);
    wasDraggedRef.current = true;
    const dx = e.clientX - p.lastX;
    const dy = e.clientY - p.lastY;
    p.lastX = e.clientX;
    p.lastY = e.clientY;
    velRef.current = { x: dx, y: dy };
    panRef.current = {
      x: clamp(p.originX + dxTotal, -PAN_LIMIT_X, PAN_LIMIT_X),
      y: clamp(p.originY + dyTotal, -PAN_LIMIT_Y, PAN_LIMIT_Y),
    };
    applyPanTransform();
  };

  const endPointer = () => {
    if (!pointerState.current.active) return;
    pointerState.current.active = false;
    setDragging(false);
    if (wasDraggedRef.current) {
      if (!reduced) {
        startInertia();
      } else {
        setGalleryPan({ x: panRef.current.x, y: panRef.current.y });
      }
      window.setTimeout(() => {
        wasDraggedRef.current = false;
      }, 60);
    }
  };

  const handleResetView = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    panRef.current = { x: 0, y: 0 };
    velRef.current = { x: 0, y: 0 };
    setGalleryPan({ x: 0, y: 0 });
    applyPanTransform();
  };

  const handleKeyNav = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next = GALLERY_EXHIBITS[(idx + 1) % GALLERY_EXHIBITS.length];
      panelRefs.current[next.id]?.focus();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = GALLERY_EXHIBITS[(idx - 1 + GALLERY_EXHIBITS.length) % GALLERY_EXHIBITS.length];
      panelRefs.current[prev.id]?.focus();
    }
  };

  const handleOpen = (id: GalleryExhibitId) => {
    setGalleryPan({ x: panRef.current.x, y: panRef.current.y });
    openProject(id);
  };

  return (
    <div className="space-y-6">
      {/* Desktop / Large Tablet Free-Exploration Spatial Stage */}
      <div
        ref={stageRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endPointer}
        onPointerCancel={endPointer}
        onPointerLeave={endPointer}
        className={`relative hidden h-[820px] w-full overflow-hidden border border-noir-wineLine/90 bg-[radial-gradient(ellipse_75%_65%_at_50%_48%,rgba(50,27,40,0.45)_0%,rgba(22,13,19,0.92)_62%,#100A0E_100%)] select-none lg:block ${
          dragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        style={{ perspective: '1300px', touchAction: 'pan-y' }}
        aria-label="Floating spatial project gallery — drag to explore or select a project"
      >
        {/* Subtle Architectural Coordinate Hairlines */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(217,119,150,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(217,119,150,0.18) 1px, transparent 1px)',
            backgroundSize: '120px 120px',
          }}
        />

        {/* Panned 3D Spatial Layer */}
        <div
          ref={panLayerRef}
          className="absolute inset-0"
          style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}
        >
          {GALLERY_EXHIBITS.map((item, idx) => (
            <div key={item.id} onKeyDown={(e) => handleKeyNav(e, idx)}>
              <FloatingPanel
                item={item}
                isHovered={hoveredId === item.id}
                onHover={() => setHoveredId(item.id)}
                onLeave={() => setHoveredId((prev) => (prev === item.id ? null : prev))}
                onOpen={handleOpen}
                wasDraggedRef={wasDraggedRef}
                reduced={reduced}
                buttonRef={(el) => {
                  panelRefs.current[item.id] = el;
                }}
              />
            </div>
          ))}
        </div>

        {/* Minimal Floating Gallery HUD (bottom corners, never blocking panels) */}
        <div className="pointer-events-none absolute bottom-4 left-5 right-5 z-40 flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-2 border border-noir-wineLine/80 bg-noir-deep/85 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-noir-secondary backdrop-blur-sm">
            <Move size={12} className="text-noir-rose" aria-hidden />
            Drag space to explore · Click panel to open exhibit
          </span>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleResetView();
            }}
            className="ub-btn pointer-events-auto !min-h-[34px] !px-3 !py-1 !text-[10px]"
          >
            <RotateCcw size={12} aria-hidden />
            <span>Reset View</span>
          </button>
        </div>
      </div>

      {/* Tablet & Mobile Asymmetric Touch Gallery (zero overflow, crisp tap targets) */}
      <div className="grid gap-5 sm:grid-cols-2 lg:hidden">
        {GALLERY_EXHIBITS.map((item, idx) => (
          <button
            key={`mobile-${item.id}`}
            type="button"
            onClick={() => handleOpen(item.id)}
            data-exhibit-panel-mobile={item.id}
            className={`group flex flex-col overflow-hidden border border-noir-wineLine/90 bg-noir-deep/95 text-left transition-colors hover:border-noir-rose focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-noir-rose ${
              idx === 0 ? 'sm:col-span-2' : ''
            }`}
          >
            <div className="flex items-center justify-between gap-2 border-b border-noir-wineLine/75 bg-noir-bg/85 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.18em]">
              <span className="inline-flex items-center gap-2">
                <span className="text-noir-rose">{item.number}</span>
                <span className="text-noir-wineLine" aria-hidden>/</span>
                <span className="text-noir-secondary">{item.category}</span>
              </span>
              <span className="text-noir-ivory/75">{item.statusLabel}</span>
            </div>

            <div className="relative aspect-[16/10] w-full overflow-hidden bg-noir-deep">
              <ProjectPreview id={item.id} />
            </div>

            <div className="flex flex-1 items-end justify-between gap-3 p-4">
              <div className="min-w-0">
                <h3 className="font-display text-xl font-bold uppercase tracking-[-0.03em] text-noir-ivory group-hover:text-noir-rose">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-noir-secondary">
                  {item.oneLiner}
                </p>
              </div>
              <ArrowUpRight size={16} className="shrink-0 text-noir-rose" aria-hidden />
            </div>
          </button>
        ))}
      </div>

      {/* Semantic Accessible Index Fallback (always 1-click access for keyboard/SR/fast nav) */}
      <nav aria-label="Project directory" className="border-y border-noir-wineLine/80 py-3">
        <ul className="flex flex-wrap items-center gap-2 sm:gap-3">
          {GALLERY_EXHIBITS.map((item) => (
            <li key={`dir-${item.id}`}>
              <button
                type="button"
                onClick={() => handleOpen(item.id)}
                className="ub-btn !min-h-[38px] border-noir-wineLine/90 bg-noir-deep/75 !px-3 !py-1.5 !text-[10px] hover:border-noir-roseHover hover:bg-noir-elevated/45"
                data-cursor="Open"
              >
                <span className="text-noir-rose">{item.number}</span>
                <span className="text-noir-wineLine" aria-hidden>/</span>
                <span>{item.shortTitle}</span>
                <ArrowUpRight size={11} className="text-noir-secondary" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
