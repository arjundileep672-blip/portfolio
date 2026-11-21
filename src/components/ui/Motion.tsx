import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from 'react';
import gsap from 'gsap';
import { usePrefersReducedMotion } from '@/hooks/useDevice';
import { ensureScrollTrigger, MM_QUERIES } from '@/animations/scrollConfig';
import { useDepthParallax, type ParallaxTier } from '@/animations/depthParallax';
import {
  measureVisualLines,
  tokenizeSegments,
  useSplitHeadingReveal,
  type HeadingSegment,
  type MeasuredLine,
} from '@/animations/headingReveal';

/** Fade/slide in once when scrolled into view (GSAP ScrollTrigger backed, reversible). */
export function Reveal({
  children,
  delay = 0,
  y = 28,
  className = '',
  as: Tag = 'div',
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: 'div' | 'li' | 'span' | 'p';
}) {
  const ref = useRef<HTMLDivElement & HTMLLIElement & HTMLSpanElement & HTMLParagraphElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    ensureScrollTrigger();

    const mm = gsap.matchMedia();
    mm.add(MM_QUERIES.motion, () => {
      const tween = gsap.fromTo(
        el,
        { opacity: 0, y },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          delay,
          ease: 'power3.out',
          clearProps: 'willChange',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            toggleActions: 'play none none reverse',
            fastScrollEnd: true,
          },
        },
      );
      if (el.getBoundingClientRect().top <= window.innerHeight * 0.88) {
        tween.progress(1);
      }
    });
    mm.add(MM_QUERIES.reduced, () => {
      gsap.set(el, { opacity: 1, y: 0 });
    });

    return () => mm.revert();
  }, [delay, y]);

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}

export interface SplitRevealProps {
  text?: string;
  segments?: HeadingSegment[];
  lines?: string[];
  renderLine?: (line: string, lineIndex: number) => ReactNode;
  className?: string;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'div';
  delay?: number;
  id?: string;
  style?: CSSProperties;
  /** Skip attaching a ScrollTrigger (for Hero entrance timeline owned by parent). */
  manual?: boolean;
  /** Optional marker attribute value on each `[data-split-line]` element. */
  lineTag?: string;
}

/**
 * Line-by-line masked reveal for headings powered by GSAP + ScrollTrigger.
 * Measures actual wrapped visual lines, re-splits on debounced width/font changes,
 * preserves semantic HTML headings with zero aria text duplication, and respects reduced motion.
 */
export function SplitReveal({
  text,
  segments,
  lines: explicitLines,
  renderLine,
  className = '',
  as: Tag = 'h2',
  delay = 0,
  id,
  style,
  manual = false,
  lineTag,
}: SplitRevealProps) {
  const ref = useRef<HTMLHeadingElement & HTMLParagraphElement & HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  const resolvedSegments = useMemo<HeadingSegment[]>(
    () => segments ?? (text ? [{ text }] : []),
    [segments, text],
  );

  const plainText = useMemo(
    () =>
      explicitLines
        ? explicitLines.join(' ')
        : resolvedSegments.map((s) => s.text).join(''),
    [explicitLines, resolvedSegments],
  );

  const tokens = useMemo(() => tokenizeSegments(resolvedSegments), [resolvedSegments]);
  const [measuredLines, setMeasuredLines] = useState<MeasuredLine[] | null>(null);
  const lastWidthRef = useRef<number>(-1);

  // Re-split when source copy changes.
  useEffect(() => {
    if (!explicitLines && !reduced) {
      setMeasuredLines(null);
    }
  }, [plainText, explicitLines, reduced]);

  // Synchronous DOM line measurement before browser paint.
  useLayoutEffect(() => {
    if (explicitLines || reduced) return;
    const el = ref.current;
    if (!el || measuredLines !== null) return;

    lastWidthRef.current = el.getBoundingClientRect().width;
    const grouped = measureVisualLines(el, tokens);
    setMeasuredLines(grouped.length ? grouped : [[{ text: plainText, leadingSpace: false }]]);
  }, [explicitLines, reduced, measuredLines, tokens, plainText]);

  // Debounced ResizeObserver + font-ready recalculation on real container width/metric changes.
  useEffect(() => {
    if (explicitLines || reduced) return;
    const el = ref.current;
    if (!el) return;

    let cancelled = false;
    let timer: number | undefined;

    const ro = new ResizeObserver((entries) => {
      const nextWidth = entries[0]?.contentRect.width ?? el.getBoundingClientRect().width;
      if (Math.abs(nextWidth - lastWidthRef.current) < 2) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (!cancelled) setMeasuredLines(null);
      }, 140);
    });
    ro.observe(el);

    if (document.fonts && document.fonts.status !== 'loaded') {
      document.fonts.ready.then(() => {
        if (!cancelled) setMeasuredLines(null);
      });
    }

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      ro.disconnect();
    };
  }, [explicitLines, reduced]);

  const lineKey = useMemo(() => {
    if (reduced) return '';
    if (explicitLines) return explicitLines.join('\n');
    if (!measuredLines) return '';
    return measuredLines.map((row) => row.map((c) => c.text).join('')).join('\n');
  }, [reduced, explicitLines, measuredLines]);

  useSplitHeadingReveal(ref, { manual, delay, lineKey });

  // Under reduced motion, render clean static inline segments with zero split wrappers.
  if (reduced) {
    return (
      <Tag ref={ref} id={id} className={className} style={style}>
        {explicitLines
          ? explicitLines.map((line, i) => (
              <span key={i} className="block">
                {renderLine ? renderLine(line, i) : line}
              </span>
            ))
          : resolvedSegments.map((seg, i) =>
              seg.className ? (
                <span key={i} className={seg.className}>
                  {seg.text}
                </span>
              ) : (
                <Fragment key={i}>{seg.text}</Fragment>
              ),
            )}
      </Tag>
    );
  }

  // Explicit lines mode (e.g. two-line display headlines).
  if (explicitLines) {
    return (
      <Tag ref={ref} id={id} className={className} style={style} aria-label={plainText}>
        {explicitLines.map((line, idx) => (
          <span
            key={idx}
            aria-hidden="true"
            className="block overflow-hidden pt-[0.08em] -mt-[0.08em] pb-[0.14em] -mb-[0.14em]"
          >
            <span data-split-line="" data-hero={lineTag} className="block">
              {renderLine ? renderLine(line, idx) : line}
            </span>
          </span>
        ))}
      </Tag>
    );
  }

  return (
    <Tag ref={ref} id={id} className={className} style={style} aria-label={plainText}>
      {measuredLines === null ? (
        <span aria-hidden="true">
          {resolvedSegments.map((seg, sIdx) => {
            const segTokens = tokens.filter((t) => t.segmentIdx === sIdx);
            const leadSpaceOutside = segTokens[0]?.leadingSpace && sIdx > 0;
            const inner = segTokens.map((tok, tIdx) => (
              <Fragment key={tIdx}>
                {tIdx > 0 && tok.leadingSpace ? ' ' : ''}
                <span data-split-word="" className="inline">
                  {tok.word}
                </span>
              </Fragment>
            ));
            return (
              <Fragment key={sIdx}>
                {leadSpaceOutside ? ' ' : ''}
                {seg.className ? <span className={seg.className}>{inner}</span> : inner}
              </Fragment>
            );
          })}
        </span>
      ) : (
        <span aria-hidden="true">
          {measuredLines.map((row, lineIdx) => (
            <span
              key={`${lineIdx}-${row.length}`}
              className="block overflow-hidden pt-[0.08em] -mt-[0.08em] pb-[0.14em] -mb-[0.14em]"
            >
              <span data-split-line="" data-hero={lineTag} className="block">
                {row.map((chunk, chunkIdx) => (
                  <Fragment key={chunkIdx}>
                    {chunk.leadingSpace ? ' ' : ''}
                    {chunk.className ? (
                      <span className={chunk.className}>{chunk.text}</span>
                    ) : (
                      chunk.text
                    )}
                  </Fragment>
                ))}
              </span>
            </span>
          ))}
        </span>
      )}
    </Tag>
  );
}

export function SectionTag({
  index,
  label,
  surface = 'dark',
  annotation,
}: {
  index: string;
  label: string;
  surface?: 'dark' | 'light';
  annotation?: string;
}) {
  const light = surface === 'light';
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <span
          className={`font-mono text-[11px] ${
            light ? 'bg-noir-text px-1.5 py-0.5 text-noir-rose' : 'text-noir-rose'
          }`}
        >
          {index}
        </span>
        <span className={`h-px w-10 ${light ? 'bg-noir-ivoryLine' : 'bg-noir-line'}`} />
        <span className={`ub-label ${light ? '!text-noir-ivoryMuted' : ''}`}>{label}</span>
      </div>
      {annotation && (
        <span
          className={`font-mono text-[10px] uppercase tracking-[0.18em] ${
            light ? 'text-noir-ivoryMuted' : 'text-noir-muted'
          }`}
        >
          {annotation}
        </span>
      )}
    </div>
  );
}

type MagneticProps = {
  children: ReactNode;
  className?: string;
  href?: string;
  onClick?: () => void;
  cursor?: string;
  ariaLabel?: string;
  external?: boolean;
  disabled?: boolean;
};

/** Button/link that leans toward the pointer. */
export function Magnetic({
  children,
  className = '',
  href,
  onClick,
  cursor,
  ariaLabel,
  external,
  disabled,
}: MagneticProps) {
  const ref = useRef<HTMLElement>(null);
  const move = (e: MouseEvent) => {
    const el = ref.current;
    if (!el || disabled) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width / 2) * 0.25;
    const y = (e.clientY - r.top - r.height / 2) * 0.35;
    el.style.transform = `translate(${x}px, ${y}px)`;
  };
  const leave = () => {
    if (ref.current) ref.current.style.transform = '';
  };
  const common = {
    className: `inline-flex items-center transition-transform duration-300 ease-out ${className}`,
    onMouseMove: move,
    onMouseLeave: leave,
    'data-cursor': cursor,
    'aria-label': ariaLabel,
  };
  if (href && !disabled) {
    return (
      <a
        ref={ref as React.RefObject<HTMLAnchorElement>}
        href={href}
        {...common}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {children}
      </a>
    );
  }
  return (
    <button
      ref={ref as React.RefObject<HTMLButtonElement>}
      type="button"
      onClick={onClick}
      disabled={disabled}
      {...common}
    >
      {children}
    </button>
  );
}

/** Decorative scroll-linked depth parallax layer (`bg` | `mid` | `fg`). Never wrap interactive controls or canvases. */
export function ParallaxLayer({
  children,
  layer = 'bg',
  bleed,
  className = '',
}: {
  children: ReactNode;
  layer?: ParallaxTier;
  bleed?: boolean;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<HTMLDivElement>(null);
  const useBleed = bleed ?? layer === 'bg';

  useDepthParallax(containerRef, targetRef, layer);

  return (
    <div
      ref={containerRef}
      data-parallax={layer}
      aria-hidden="true"
      className={`pointer-events-none ${className}`}
    >
      <div
        ref={targetRef}
        className={useBleed ? 'pointer-events-none absolute -inset-y-8 inset-x-0' : 'pointer-events-none h-full w-full'}
      >
        {children}
      </div>
    </div>
  );
}

/** Architectural hairline rule that draws horizontally across once when scrolled into view. */
export function SectionRule({
  surface = 'dark',
  className = '',
}: {
  surface?: 'dark' | 'light';
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const bg = surface === 'light' ? 'bg-noir-ivoryLine' : 'bg-noir-line';

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    ensureScrollTrigger();

    const mm = gsap.matchMedia();
    mm.add(MM_QUERIES.motion, () => {
      const tween = gsap.fromTo(
        el,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.9,
          ease: 'power3.out',
          clearProps: 'willChange',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            toggleActions: 'play none none reverse',
            fastScrollEnd: true,
          },
        },
      );
      if (el.getBoundingClientRect().top <= window.innerHeight * 0.9) {
        tween.progress(1);
      }
    });
    mm.add(MM_QUERIES.reduced, () => {
      gsap.set(el, { scaleX: 1 });
    });

    return () => mm.revert();
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden
      className={`h-px w-full origin-left ${bg} ${className}`}
    />
  );
}
