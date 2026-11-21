import { useMemo } from 'react';

interface ContourBackdropProps {
  variant?: 'dark' | 'light';
  seed?: number;
  density?: 'sparse' | 'medium';
  className?: string;
}

interface ContourLoop {
  d: string;
  index: boolean;
  label?: { x: number; y: number; text: string };
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Converts closed ring of points into a smooth periodic Catmull-Rom cubic Bezier SVG path. */
function smoothClosedPath(pts: Array<[number, number]>): string {
  const n = pts.length;
  if (n < 3) return '';
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return `${d} Z`;
}

/**
 * Pure-SVG deterministic generative topographic contour backdrop.
 * Zero WebGL contexts and zero JS animation loops.
 */
export function ContourBackdrop({
  variant = 'dark',
  seed = 1,
  density = 'sparse',
  className = '',
}: ContourBackdropProps) {
  const { loops, crosshairs } = useMemo(() => {
    const rand = mulberry32(seed * 9173 + 137);
    const peakCount = density === 'medium' ? 3 : 2;
    const ringsPerPeak = density === 'medium' ? 6 : 5;
    const generated: ContourLoop[] = [];
    const marks: Array<{ x: number; y: number }> = [];

    for (let p = 0; p < peakCount; p++) {
      const cx = (p === 0 ? 1040 : p === 1 ? 300 : 760) + (rand() - 0.5) * 260;
      const cy = (p === 0 ? 310 : p === 1 ? 470 : 180) + (rand() - 0.5) * 180;
      marks.push({ x: cx, y: cy });

      const phi1 = rand() * Math.PI * 2;
      const phi2 = rand() * Math.PI * 2;
      const phi3 = rand() * Math.PI * 2;
      const stretchX = 1.25 + rand() * 0.65;
      const stretchY = 0.72 + rand() * 0.36;
      const rot = (rand() - 0.5) * 0.9;
      const cosR = Math.cos(rot);
      const sinR = Math.sin(rot);

      for (let rIdx = 0; rIdx < ringsPerPeak; rIdx++) {
        const baseR = 68 + rIdx * (density === 'medium' ? 58 : 74);
        const steps = 28;
        const pts: Array<[number, number]> = [];
        for (let s = 0; s < steps; s++) {
          const theta = (s / steps) * Math.PI * 2;
          const mod =
            1 +
            0.16 * Math.sin(2 * theta + phi1) +
            0.1 * Math.cos(3 * theta + phi2) +
            0.05 * Math.sin(5 * theta + phi3);
          const lx = Math.cos(theta) * baseR * mod * stretchX;
          const ly = Math.sin(theta) * baseR * mod * stretchY;
          const x = cx + lx * cosR - ly * sinR;
          const y = cy + lx * sinR + ly * cosR;
          pts.push([x, y]);
        }
        const isIndex = rIdx === 2;
        const labelPt = pts[Math.floor(steps * 0.14)];
        generated.push({
          d: smoothClosedPath(pts),
          index: isIndex,
          label: isIndex
            ? {
                x: labelPt[0],
                y: labelPt[1],
                text: `+${(ringsPerPeak - rIdx) * 80}M`,
              }
            : undefined,
        });
      }
    }

    return { loops: generated, crosshairs: marks };
  }, [seed, density]);

  const strokeBase = variant === 'light' ? 'rgba(36, 20, 29, 0.08)' : 'rgba(241, 232, 231, 0.06)';
  const strokeAccent = variant === 'light' ? 'rgba(140, 48, 81, 0.24)' : 'rgba(217, 119, 150, 0.24)';
  const labelFill = variant === 'light' ? 'rgba(36, 20, 29, 0.3)' : 'rgba(241, 232, 231, 0.22)';

  return (
    <div
      className={`pointer-events-none absolute inset-0 select-none overflow-hidden ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 720"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        {loops.map((loop, idx) => (
          <g key={idx}>
            <path
              d={loop.d}
              fill="none"
              stroke={loop.index ? strokeAccent : strokeBase}
              strokeWidth={loop.index ? 1.05 : 0.8}
              strokeDasharray={loop.index ? '6 4' : undefined}
            />
            {loop.label && (
              <text
                x={loop.label.x}
                y={loop.label.y - 5}
                fill={labelFill}
                fontFamily="JetBrains Mono, ui-monospace, monospace"
                fontSize="9"
                letterSpacing="1.6"
              >
                {loop.label.text}
              </text>
            )}
          </g>
        ))}

        {crosshairs.map((c, idx) => (
          <g key={idx} stroke={strokeAccent} strokeWidth="0.8">
            <line x1={c.x - 8} y1={c.y} x2={c.x + 8} y2={c.y} />
            <line x1={c.x} y1={c.y - 8} x2={c.x} y2={c.y + 8} />
          </g>
        ))}
      </svg>
    </div>
  );
}
