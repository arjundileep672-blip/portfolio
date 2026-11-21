import { useEffect, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ensureScrollTrigger, MM_QUERIES } from './scrollConfig';

export interface HeadingSegment {
  text: string;
  className?: string;
}

export interface WordToken {
  word: string;
  segmentIdx: number;
  className?: string;
  leadingSpace: boolean;
}

export interface LineChunk {
  text: string;
  className?: string;
  leadingSpace: boolean;
}

export type MeasuredLine = LineChunk[];

/**
 * Tokenizes one or more styled text segments into word tokens while preserving
 * inter-segment spacing and per-segment styling metadata.
 */
export function tokenizeSegments(segments: HeadingSegment[]): WordToken[] {
  const tokens: WordToken[] = [];
  let pendingSpace = false;

  segments.forEach((seg, segmentIdx) => {
    const parts = seg.text.split(/(\s+)/);

    for (const part of parts) {
      if (!part) continue;
      if (/^\s+$/.test(part)) {
        pendingSpace = true;
      } else {
        tokens.push({
          word: part,
          segmentIdx,
          className: seg.className,
          leadingSpace: pendingSpace,
        });
        pendingSpace = false;
      }
    }
  });

  return tokens;
}

/**
 * Groups measured `[data-split-word]` DOM elements into visual lines by vertical
 * position (`getBoundingClientRect().top` within 5px tolerance), merging adjacent
 * words from the same styling segment into a single inline chunk per line.
 */
export function measureVisualLines(
  container: HTMLElement,
  tokens: WordToken[],
): MeasuredLine[] {
  const wordEls = Array.from(container.querySelectorAll<HTMLElement>('[data-split-word]'));
  if (!wordEls.length || wordEls.length !== tokens.length) return [];

  const rows: WordToken[][] = [];
  let currentTop: number | null = null;
  let currentRow: WordToken[] = [];

  wordEls.forEach((el, idx) => {
    const top = el.getBoundingClientRect().top;
    if (currentTop === null || Math.abs(top - currentTop) <= 5) {
      if (currentTop === null) currentTop = top;
      currentRow.push(tokens[idx]);
    } else {
      rows.push(currentRow);
      currentTop = top;
      currentRow = [tokens[idx]];
    }
  });

  if (currentRow.length) rows.push(currentRow);

  return rows.map((row) => {
    const chunks: LineChunk[] = [];
    let activeSeg = -1;

    row.forEach((tok, tokIdx) => {
      const spaceNeeded = tokIdx > 0 && tok.leadingSpace;
      if (tok.segmentIdx === activeSeg && chunks.length > 0) {
        const last = chunks[chunks.length - 1];
        last.text += `${spaceNeeded ? ' ' : ''}${tok.word}`;
      } else {
        chunks.push({
          text: tok.word,
          className: tok.className,
          leadingSpace: spaceNeeded,
        });
        activeSeg = tok.segmentIdx;
      }
    });

    return chunks;
  });
}

export interface SplitHeadingOptions {
  /** Skip scroll animation and leave lines immediately visible (e.g., when a parent timeline owns entrance). */
  manual?: boolean;
  delay?: number;
  /** Re-run key when measured lines change. */
  lineKey: string;
}

/**
 * Applies GSAP ScrollTrigger masked line-by-line upward reveal to `[data-split-line]` elements
 * inside the heading ref. Uses `gsap.matchMedia()` for desktop/tablet/mobile/reduced-motion
 * and keeps already-passed headings visible on refresh/resize while remaining reversible scrolling up.
 */
export function useSplitHeadingReveal(
  headingRef: RefObject<HTMLElement | null>,
  { manual = false, delay = 0, lineKey }: SplitHeadingOptions,
): void {
  useEffect(() => {
    const el = headingRef.current;
    if (!el || manual || !lineKey) return;

    ensureScrollTrigger();

    const mm = gsap.matchMedia();

    const runReveal = (offsetY: number, duration: number, stagger: number, start: string) => {
      const lines = Array.from(el.querySelectorAll<HTMLElement>('[data-split-line]'));
      if (!lines.length) return;

      const tween = gsap.fromTo(
        lines,
        { yPercent: offsetY, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration,
          delay,
          stagger,
          ease: 'power3.out',
          clearProps: 'willChange',
          scrollTrigger: {
            trigger: el,
            start,
            toggleActions: 'play none none reverse',
            fastScrollEnd: true,
          },
        },
      );

      // If initialized while already scrolled past the trigger start (e.g. deep-link or resize),
      // settle cleanly in the revealed state while still allowing upward scroll to reverse.
      const triggerPct = parseFloat(start.split(' ')[1] ?? '85') / 100;
      if (el.getBoundingClientRect().top <= window.innerHeight * triggerPct) {
        tween.progress(1);
      }
    };

    mm.add(MM_QUERIES.desktop, () => runReveal(112, 1.05, 0.13, 'top 85%'));
    mm.add(MM_QUERIES.tablet, () => runReveal(105, 0.95, 0.11, 'top 86%'));
    mm.add(MM_QUERIES.mobile, () => runReveal(100, 0.85, 0.08, 'top 88%'));
    mm.add(MM_QUERIES.reduced, () => {
      const lines = Array.from(el.querySelectorAll<HTMLElement>('[data-split-line]'));
      if (lines.length) gsap.set(lines, { yPercent: 0, opacity: 1 });
    });

    ScrollTrigger.refresh();

    return () => {
      mm.revert();
    };
  }, [headingRef, manual, delay, lineKey]);
}
