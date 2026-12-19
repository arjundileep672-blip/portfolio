import type { GalleryExhibitId } from '@/data/gallery';

/**
 * Frameless, gallery-grade generative editorial artworks representing each project's
 * real visual language without window chrome, borders, UI boxes, or text clutter.
 * Live interactive simulations mount on each dedicated `/projects/:id` page.
 */
export function ProjectPreview({ id }: { id: GalleryExhibitId }) {
  switch (id) {
    case 'satquery-ai':
      return (
        <svg
          viewBox="0 0 640 400"
          preserveAspectRatio="xMidYMid slice"
          className="block h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="sq-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#140C12" />
              <stop offset="55%" stopColor="#1B1019" />
              <stop offset="100%" stopColor="#0E080C" />
            </linearGradient>
            <radialGradient id="sq-atmo-opt" cx="38%" cy="62%" r="48%">
              <stop offset="0%" stopColor="#4F7B6C" stopOpacity="0.48" />
              <stop offset="50%" stopColor="#263C38" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#100A0E" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="sq-atmo-sar" cx="68%" cy="54%" r="46%">
              <stop offset="0%" stopColor="#9FD4FF" stopOpacity="0.34" />
              <stop offset="48%" stopColor="#23374B" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#100A0E" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="sq-limb" cx="50%" cy="115%" r="85%">
              <stop offset="0%" stopColor="#0D080C" />
              <stop offset="72%" stopColor="#181017" />
              <stop offset="88%" stopColor="#D97796" stopOpacity="0.36" />
              <stop offset="94%" stopColor="#9FD4FF" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#100A0E" stopOpacity="0" />
            </radialGradient>
            <clipPath id="sq-planet">
              <circle cx="320" cy="485" r="335" />
            </clipPath>
          </defs>

          <rect width="640" height="400" fill="url(#sq-bg)" />
          <rect width="640" height="400" fill="url(#sq-atmo-opt)" />
          <rect width="640" height="400" fill="url(#sq-atmo-sar)" />

          {/* Sweeping orbital tracks */}
          <g fill="none" strokeLinecap="round">
            <ellipse
              cx="320"
              cy="255"
              rx="290"
              ry="72"
              stroke="#9FD4FF"
              strokeOpacity="0.32"
              strokeWidth="1"
              transform="rotate(-11 320 255)"
            />
            <ellipse
              cx="320"
              cy="268"
              rx="250"
              ry="84"
              stroke="#D97796"
              strokeOpacity="0.48"
              strokeWidth="1.2"
              transform="rotate(14 320 268)"
            />
            <ellipse
              cx="320"
              cy="245"
              rx="215"
              ry="42"
              stroke="#F1E8E7"
              strokeOpacity="0.14"
              strokeWidth="0.9"
              strokeDasharray="3 7"
              transform="rotate(-4 320 245)"
            />
          </g>

          {/* Horizon sphere with Optical/SAR split texture */}
          <circle cx="320" cy="485" r="345" fill="url(#sq-limb)" />
          <g clipPath="url(#sq-planet)">
            <rect x="0" y="140" width="320" height="270" fill="#21352F" fillOpacity="0.52" />
            <rect x="320" y="140" width="320" height="270" fill="#172738" fillOpacity="0.62" />
            {/* Fine topographic contour lines */}
            {[1, 2, 3, 4, 5].map((i) => (
              <path
                key={`c-${i}`}
                d={`M -20 ${168 + i * 32} Q 180 ${136 + i * 26} 320 ${178 + i * 28} T 660 ${156 + i * 30}`}
                fill="none"
                stroke={i % 2 === 0 ? '#9FD4FF' : '#D97796'}
                strokeOpacity={0.14 + i * 0.04}
                strokeWidth="1"
              />
            ))}
            {/* Dual-sensor split meridian */}
            <line x1="320" y1="140" x2="320" y2="400" stroke="#F1E8E7" strokeOpacity="0.45" strokeWidth="1" />
          </g>

          {/* Subtle planetary horizon rim glow */}
          <circle
            cx="320"
            cy="485"
            r="335"
            fill="none"
            stroke="#D97796"
            strokeOpacity="0.38"
            strokeWidth="1.2"
          />

          {/* Orbital reasoning nodes along upper arc */}
          <path
            d="M 88 122 C 195 62, 445 58, 558 118"
            fill="none"
            stroke="#D97796"
            strokeOpacity="0.42"
            strokeWidth="1"
          />
          {[
            [88, 122, 2.2],
            [140, 99, 2.2],
            [194, 83, 2.8],
            [250, 74, 2.2],
            [308, 71, 4.5],
            [365, 74, 2.2],
            [420, 81, 2.8],
            [471, 93, 2.2],
            [518, 105, 2.2],
            [558, 118, 3],
          ].map(([cx, cy, r], i) => (
            <g key={i}>
              {r > 3.5 && (
                <circle cx={cx} cy={cy} r={r * 3.2} fill="#D97796" fillOpacity="0.16" />
              )}
              <circle cx={cx} cy={cy} r={r} fill={i === 4 ? '#F1E8E7' : i % 2 === 0 ? '#D97796' : '#9FD4FF'} />
            </g>
          ))}

          {/* Target reticle over split meridian */}
          <circle cx="320" cy="245" r="22" fill="none" stroke="#F1E8E7" strokeOpacity="0.5" strokeWidth="0.9" />
          <circle cx="320" cy="245" r="3" fill="#D97796" />
        </svg>
      );

    case 'wire':
      return (
        <svg
          viewBox="0 0 400 500"
          preserveAspectRatio="xMidYMid slice"
          className="block h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="wr-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1B0F17" />
              <stop offset="50%" stopColor="#12090F" />
              <stop offset="100%" stopColor="#0D070B" />
            </linearGradient>
            <radialGradient id="wr-core" cx="50%" cy="48%" r="44%">
              <stop offset="0%" stopColor="#D97796" stopOpacity="0.34" />
              <stop offset="55%" stopColor="#321B28" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#100A0E" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="wr-beam" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#D97796" stopOpacity="0" />
              <stop offset="50%" stopColor="#F1E8E7" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#D97796" stopOpacity="0" />
            </linearGradient>
          </defs>

          <rect width="400" height="500" fill="url(#wr-bg)" />
          <rect width="400" height="500" fill="url(#wr-core)" />

          {/* Vertical ephemeral relay filaments */}
          {[148, 174, 200, 226, 252].map((x, i) => (
            <line
              key={x}
              x1={x}
              y1={i === 2 ? 24 : 76}
              x2={x}
              y2={i === 2 ? 476 : 424}
              stroke={i === 2 ? 'url(#wr-beam)' : '#D97796'}
              strokeOpacity={i === 2 ? 0.85 : 0.14}
              strokeWidth={i === 2 ? 1.4 : 0.8}
            />
          ))}

          {/* Concentric SHA-256 phase rings */}
          {[54, 88, 122, 156, 188].map((r, i) => (
            <circle
              key={r}
              cx="200"
              cy="245"
              r={r}
              fill="none"
              stroke={i % 2 === 0 ? '#D97796' : '#F1E8E7'}
              strokeOpacity={0.34 - i * 0.05}
              strokeWidth={i === 0 ? 1.2 : 0.8}
              strokeDasharray={i % 2 === 1 ? '2 8' : undefined}
            />
          ))}

          {/* Intersecting X25519 elliptic wave ribbons */}
          <g fill="none">
            {[-28, -14, 0, 14, 28].map((offset, i) => (
              <path
                key={offset}
                d={`M -20 ${245 + offset} C 90 ${95 + offset}, 310 ${395 - offset}, 420 ${245 - offset}`}
                stroke={i === 2 ? '#F1E8E7' : '#D97796'}
                strokeOpacity={i === 2 ? 0.52 : 0.22}
                strokeWidth={i === 2 ? 1.3 : 0.9}
              />
            ))}
          </g>

          {/* Twin paired key nodes */}
          <circle cx="118" cy="245" r="5" fill="#F1E8E7" />
          <circle cx="118" cy="245" r="14" fill="#F1E8E7" fillOpacity="0.1" />
          <circle cx="282" cy="245" r="5" fill="#D97796" />
          <circle cx="282" cy="245" r="14" fill="#D97796" fillOpacity="0.16" />
          <circle cx="200" cy="245" r="3.5" fill="#D97796" />
        </svg>
      );

    case 'resnet':
      return (
        <svg
          viewBox="0 0 640 360"
          preserveAspectRatio="xMidYMid slice"
          className="block h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="rn-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#120A10" />
              <stop offset="100%" stopColor="#1C0F18" />
            </linearGradient>
            <radialGradient id="rn-glow" cx="50%" cy="38%" r="55%">
              <stop offset="0%" stopColor="#D97796" stopOpacity="0.22" />
              <stop offset="55%" stopColor="#9FD4FF" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#100A0E" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect width="640" height="360" fill="url(#rn-bg)" />
          <rect width="640" height="360" fill="url(#rn-glow)" />

          {/* Sweeping feed-forward light filaments */}
          {[148, 184, 220, 256].map((y, row) => (
            <path
              key={y}
              d={`M 68 ${y} C 210 ${y + (row % 2 === 0 ? -18 : 18)}, 430 ${y + (row % 2 === 0 ? 18 : -18)}, 572 ${y}`}
              fill="none"
              stroke="#9FD4FF"
              strokeOpacity="0.22"
              strokeWidth="0.9"
            />
          ))}

          {/* 7 architectural depth planes */}
          {[82, 160, 238, 320, 402, 480, 558].map((x, idx) => (
            <g key={x}>
              <rect
                x={x - 10}
                y={120}
                width={20}
                height={176}
                fill={idx === 2 || idx === 4 ? '#D97796' : '#F1E8E7'}
                fillOpacity={idx === 2 || idx === 4 ? 0.12 : 0.04}
                stroke={idx === 2 || idx === 4 ? '#D97796' : '#553245'}
                strokeOpacity={idx === 2 || idx === 4 ? 0.55 : 0.35}
                strokeWidth="0.9"
              />
              {[148, 184, 220, 256].map((y) => (
                <circle
                  key={`${x}-${y}`}
                  cx={x}
                  cy={y}
                  r={idx === 2 || idx === 4 ? 3.8 : 2.6}
                  fill={idx === 2 || idx === 4 ? '#D97796' : idx % 2 === 1 ? '#9FD4FF' : '#F1E8E7'}
                  fillOpacity={0.9}
                />
              ))}
            </g>
          ))}

          {/* Luminous residual identity skip highways */}
          <path d="M 82 120 Q 160 22 238 120" fill="none" stroke="#D97796" strokeOpacity="0.82" strokeWidth="1.8" />
          <path d="M 82 120 Q 160 38 238 120" fill="none" stroke="#F1E8E7" strokeOpacity="0.26" strokeWidth="0.9" />
          <path d="M 238 120 Q 320 14 402 120" fill="none" stroke="#D97796" strokeOpacity="0.82" strokeWidth="1.8" />
          <path d="M 238 120 Q 320 32 402 120" fill="none" stroke="#F1E8E7" strokeOpacity="0.26" strokeWidth="0.9" />
          <path d="M 402 120 Q 480 48 558 120" fill="none" stroke="#9FD4FF" strokeOpacity="0.45" strokeWidth="1.1" strokeDasharray="3 6" />
        </svg>
      );

    case 'shader-lab':
      return (
        <svg
          viewBox="0 0 640 400"
          preserveAspectRatio="xMidYMid slice"
          className="block h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="sl-bg" cx="50%" cy="48%" r="62%">
              <stop offset="0%" stopColor="#2C1725" />
              <stop offset="55%" stopColor="#140B11" />
              <stop offset="100%" stopColor="#0C070A" />
            </radialGradient>
            <radialGradient id="sl-core" cx="50%" cy="50%" r="36%">
              <stop offset="0%" stopColor="#D97796" stopOpacity="0.42" />
              <stop offset="48%" stopColor="#B79CFF" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#100A0E" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect width="640" height="400" fill="url(#sl-bg)" />
          <rect width="640" height="400" fill="url(#sl-core)" />

          {/* Harmonic Fresnel contour shells */}
          {Array.from({ length: 11 }, (_, i) => {
            const angle = i * 16.3;
            const rx = 148 - i * 6;
            const ry = 54 + i * 5;
            const stroke = i % 3 === 0 ? '#D97796' : i % 3 === 1 ? '#F1E8E7' : '#B79CFF';
            return (
              <ellipse
                key={i}
                cx="320"
                cy="200"
                rx={rx}
                ry={ry}
                fill="none"
                stroke={stroke}
                strokeOpacity={0.58 - i * 0.035}
                strokeWidth={i === 0 ? 1.5 : 0.9}
                transform={`rotate(${angle} 320 200)`}
              />
            );
          })}

          <circle cx="320" cy="200" r="18" fill="#100A0E" stroke="#D97796" strokeOpacity="0.5" strokeWidth="1" />
          <circle cx="320" cy="200" r="4" fill="#F1E8E7" />
        </svg>
      );
  }
}
