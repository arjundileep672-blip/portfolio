import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { GALLERY_EXHIBITS, type GalleryExhibitId, type GalleryExhibitItem } from '@/data/gallery';
import { useUnbound } from '@/context/UnboundContext';
import { usePrefersReducedMotion } from '@/hooks/useDevice';
import { ProjectPreview } from './ProjectPreviews';

const PAN_LIMIT_X = 220;
const PAN_LIMIT_Y = 140;
const DRAG_THRESHOLD_PX = 8;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function FloatingArtwork({
  item,
  isHovered,
  anyHovered,
  onHover,
  onLeave,
  onOpen,
  wasDraggedRef,
  reduced,
  buttonRef,
}: {
  item: GalleryExhibitItem;
  isHovered: boolean;
  anyHovered: boolean;
  onHover: () => void;
  onLeave: () => void;
  onOpen: (id: GalleryExhibitId) => void;
  wasDraggedRef: React.MutableRefObject<boolean>;
  reduced: boolean;
  buttonRef: (el: HTMLButtonElement | null) => void;
}) {
  const { placement } = item;
  const dimmed = anyHovered && !isHovered;
  const depthPx = Math.round(((placement.z + 20) / 52) * 14);

  const wrapperStyle: CSSProperties = {
    left: `calc(50% + ${placement.xPct}%)`,
    top: `calc(50% + ${placement.yPct}%)`,
    width: placement.widthCss,
    transform: `translate3d(-50%, -50%, ${
      isHovered ? placement.z + 38 : placement.z
    }px) rotateY(${isHovered ? 0 : placement.rotateY}deg) rotateX(${
      isHovered ? 0 : placement.rotateX
    }deg) scale(${isHovered ? 1.028 : dimmed ? 0.985 : 1})`,
    opacity: dimmed ? 0.65 : 1,
    zIndex: isHovered ? 30 : Math.round(placement.z + 20),
    transition:
      'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
    '--float-amp': `${placement.floatAmp}px`,
    '--float-dur': `${placement.floatDuration}s`,
    '--float-delay': `${placement.floatDelay}s`,
  } as CSSProperties;

  return (
    <div className="pointer-events-none absolute" style={wrapperStyle}>
      <div className={reduced ? '' : 'gallery-float'}>
        <div
          style={
            reduced
              ? undefined
              : {
                  transform: `translate3d(calc(var(--gx, 0) * ${depthPx}px), calc(var(--gy, 0) * ${Math.round(depthPx * 0.65)}px), 0)`,
                }
          }
        >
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
          aria-label={`Open ${item.title} — ${item.oneLiner}`}
          className="pointer-events-auto group block w-full text-left focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-8 focus-visible:outline-noir-rose"
        >
          {/* Frameless artwork surface (zero border, zero header chrome) */}
          <div
            className="relative w-full overflow-hidden bg-[var(--gallery-bg-deep)] shadow-[0_32px_90px_rgba(16,10,14,0.82)] ring-1 ring-noir-rose/0 transition-[box-shadow,ring-color] duration-500 group-hover:shadow-[0_40px_110px_rgba(16,10,14,0.92)] group-hover:ring-noir-rose/55"
            style={{ aspectRatio: placement.aspect }}
          >
            <ProjectPreview id={item.id} />
          </div>

          {/* Unboxed minimal caption below artwork */}
          <div className="mt-3 flex flex-col gap-0.5">
            <h3 className="font-display text-base font-medium tracking-[-0.025em] text-noir-ivory transition-colors duration-300 group-hover:text-noir-rose xl:text-lg">
              {item.title}
            </h3>
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-noir-secondary transition-colors duration-300 group-hover:text-noir-ivory">
              {item.category}
            </span>
          </div>
        </button>
        </div>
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
  const [isPanned, setIsPanned] = useState(
    () => Math.abs(galleryPan.x) > 6 || Math.abs(galleryPan.y) > 6,
  );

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
  });
  const wasDraggedRef = useRef(false);
  const rafRef = useRef<number>(0);
  const parallaxTargetRef = useRef({ x: 0, y: 0 });
  const parallaxCurrentRef = useRef({ x: 0, y: 0 });
  const parallaxRafRef = useRef<number>(0);

  const stepParallax = useCallback(() => {
    const el = stageRef.current;
    const cur = parallaxCurrentRef.current;
    const tgt = parallaxTargetRef.current;
    cur.x += (tgt.x - cur.x) * 0.08;
    cur.y += (tgt.y - cur.y) * 0.08;
    if (el) {
      el.style.setProperty('--gx', cur.x.toFixed(4));
      el.style.setProperty('--gy', cur.y.toFixed(4));
    }
    if (Math.abs(tgt.x - cur.x) > 0.002 || Math.abs(tgt.y - cur.y) > 0.002) {
      parallaxRafRef.current = requestAnimationFrame(stepParallax);
    } else {
      parallaxRafRef.current = 0;
    }
  }, []);

  const syncPanState = useCallback(
    (commit: boolean) => {
      const el = panLayerRef.current;
      if (el) {
        el.style.transform = `translate3d(${panRef.current.x.toFixed(1)}px, ${panRef.current.y.toFixed(1)}px, 0)`;
      }
      if (commit) {
        setGalleryPan({ x: panRef.current.x, y: panRef.current.y });
        setIsPanned(Math.abs(panRef.current.x) > 6 || Math.abs(panRef.current.y) > 6);
      }
    },
    [setGalleryPan],
  );

  useEffect(() => {
    panRef.current = { x: galleryPan.x, y: galleryPan.y };
    syncPanState(false);
    setIsPanned(Math.abs(galleryPan.x) > 6 || Math.abs(galleryPan.y) > 6);
  }, [galleryPan.x, galleryPan.y, syncPanState]);

  useEffect(() => {
    if (!lastClosedProjectId) return;
    const btn = panelRefs.current[lastClosedProjectId];
    if (btn) {
      btn.focus({ preventScroll: true });
    }
    clearLastClosedProject();
  }, [lastClosedProjectId, clearLastClosedProject]);

  const startInertia = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const step = () => {
      velRef.current.x *= 0.9;
      velRef.current.y *= 0.9;
      panRef.current.x = clamp(panRef.current.x + velRef.current.x, -PAN_LIMIT_X, PAN_LIMIT_X);
      panRef.current.y = clamp(panRef.current.y + velRef.current.y, -PAN_LIMIT_Y, PAN_LIMIT_Y);
      syncPanState(false);

      if (Math.abs(velRef.current.x) > 0.25 || Math.abs(velRef.current.y) > 0.25) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = 0;
        syncPanState(true);
      }
    };
    rafRef.current = requestAnimationFrame(step);
  }, [syncPanState]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (parallaxRafRef.current) cancelAnimationFrame(parallaxRafRef.current);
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
    };
    velRef.current = { x: 0, y: 0 };
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    // Update subtle mouse-depth parallax when hovering without dragging on fine pointers
    if (!reduced && e.pointerType === 'mouse' && !pointerState.current.active && stageRef.current) {
      const rect = stageRef.current.getBoundingClientRect();
      parallaxTargetRef.current = {
        x: clamp(((e.clientX - rect.left) / rect.width - 0.5) * 2, -1, 1),
        y: clamp(((e.clientY - rect.top) / rect.height - 0.5) * 2, -1, 1),
      };
      if (!parallaxRafRef.current) {
        parallaxRafRef.current = requestAnimationFrame(stepParallax);
      }
    }

    const p = pointerState.current;
    if (!p.active) return;

    const dxTotal = e.clientX - p.startX;
    const dyTotal = e.clientY - p.startY;
    if (Math.hypot(dxTotal, dyTotal) < DRAG_THRESHOLD_PX) return;

    if (!dragging) setDragging(true);
    wasDraggedRef.current = true;
    velRef.current = { x: e.clientX - p.lastX, y: e.clientY - p.lastY };
    p.lastX = e.clientX;
    p.lastY = e.clientY;
    panRef.current = {
      x: clamp(p.originX + dxTotal, -PAN_LIMIT_X, PAN_LIMIT_X),
      y: clamp(p.originY + dyTotal, -PAN_LIMIT_Y, PAN_LIMIT_Y),
    };
    syncPanState(false);
  };

  const endPointer = () => {
    if (!pointerState.current.active) return;
    pointerState.current.active = false;
    setDragging(false);
    if (wasDraggedRef.current) {
      if (!reduced) {
        startInertia();
      } else {
        syncPanState(true);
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
    syncPanState(true);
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
    syncPanState(true);
    openProject(id);
  };

  const onPointerLeave = () => {
    if (!reduced) {
      parallaxTargetRef.current = { x: 0, y: 0 };
      if (!parallaxRafRef.current) {
        parallaxRafRef.current = requestAnimationFrame(stepParallax);
      }
    }
    endPointer();
  };

  return (
    <div>
      {/* Desktop: Unboxed Atmospheric Floating Editorial Collage */}
      <div
        ref={stageRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endPointer}
        onPointerCancel={endPointer}
        onPointerLeave={onPointerLeave}
        className={`relative hidden h-[min(86svh,840px)] min-h-[700px] w-full overflow-hidden select-none lg:block ${
          dragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        style={{
          perspective: '1400px',
          background:
            'radial-gradient(ellipse 68% 58% at 50% 48%, rgba(50,27,40,0.34) 0%, rgba(22,13,19,0.06) 65%, transparent 100%)',
        }}
        aria-label="Floating editorial project collage"
      >
        {/* Panned 3D Spatial Layer */}
        <div
          ref={panLayerRef}
          className="absolute inset-0"
          style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}
        >
          {GALLERY_EXHIBITS.map((item, idx) => (
            <div key={item.id} onKeyDown={(e) => handleKeyNav(e, idx)}>
              <FloatingArtwork
                item={item}
                isHovered={hoveredId === item.id}
                anyHovered={hoveredId !== null}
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

        {/* Whisper-minimal Reset View action (only visible after panning) */}
        {isPanned && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleResetView();
            }}
            className="link-underline absolute bottom-6 right-10 z-40 font-mono text-[11px] uppercase tracking-[0.18em] text-noir-secondary transition-colors hover:text-noir-rose"
          >
            Reset view
          </button>
        )}
      </div>

      {/* Tablet & Mobile: Frameless Horizontal Snap-Scroll Editorial Strip */}
      <div
        className="no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto px-4 pb-6 pt-4 sm:px-8 lg:hidden"
        aria-label="Project previews"
      >
        {GALLERY_EXHIBITS.map((item) => (
          <button
            key={`mobile-${item.id}`}
            type="button"
            onClick={() => handleOpen(item.id)}
            data-exhibit-panel-mobile={item.id}
            className={`group shrink-0 snap-center text-left focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-noir-rose ${item.placement.mobileWidthClass}`}
          >
            <div
              className="relative w-full overflow-hidden bg-[var(--gallery-bg-deep)] shadow-[0_24px_60px_rgba(16,10,14,0.78)]"
              style={{ aspectRatio: item.placement.aspect }}
            >
              <ProjectPreview id={item.id} />
            </div>
            <div className="mt-3 flex flex-col gap-0.5">
              <h3 className="font-display text-lg font-medium tracking-[-0.025em] text-noir-ivory group-hover:text-noir-rose">
                {item.title}
              </h3>
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-noir-secondary">
                {item.category}
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* Quiet Accessible Typographic Index (zero borders, instant keyboard/SR access) */}
      <nav aria-label="All projects" className="section-pad mt-4 sm:mt-6">
        <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11px] uppercase tracking-[0.18em] text-noir-muted/80">
          {GALLERY_EXHIBITS.map((item, i) => (
            <li key={`idx-${item.id}`} className="inline-flex items-center gap-5">
              <button
                type="button"
                onClick={() => handleOpen(item.id)}
                className="link-underline py-1 transition-colors hover:text-noir-rose focus-visible:text-noir-rose"
              >
                {item.shortTitle}
              </button>
              {i < GALLERY_EXHIBITS.length - 1 && (
                <span className="text-noir-wineLine" aria-hidden>
                  ·
                </span>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
