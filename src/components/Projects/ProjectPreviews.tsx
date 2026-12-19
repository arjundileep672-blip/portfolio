import type { GalleryExhibitId } from '@/data/gallery';

/**
 * Lightweight, zero-WebGL architectural previews for each floating panel in the
 * Spatial Gallery. Actual interactive 3D scenes and live simulators mount only
 * when a visitor opens a project's dedicated page.
 */
export function ProjectPreview({ id }: { id: GalleryExhibitId }) {
  switch (id) {
    case 'satquery-ai':
      return (
        <svg viewBox="0 0 400 250" className="h-full w-full" aria-hidden="true">
          <defs>
            <radialGradient id="sat-glow" cx="50%" cy="52%" r="48%">
              <stop offset="0%" stopColor="#D97796" stopOpacity="0.24" />
              <stop offset="65%" stopColor="#321B28" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#100A0E" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="400" height="250" fill="#100A0E" />
          <rect width="400" height="250" fill="url(#sat-glow)" />
          {/* Orbital ellipses */}
          <ellipse cx="200" cy="130" rx="148" ry="42" fill="none" stroke="#9FD4FF" strokeOpacity="0.45" strokeDasharray="4 4" transform="rotate(-14 200 130)" />
          <ellipse cx="200" cy="130" rx="134" ry="52" fill="none" stroke="#D97796" strokeOpacity="0.55" transform="rotate(22 200 130)" />
          {/* Earth globe silhouette */}
          <circle cx="200" cy="130" r="66" fill="#1B0F17" stroke="#553245" strokeWidth="1.2" />
          <clipPath id="earth-clip"><circle cx="200" cy="130" r="65" /></clipPath>
          <g clipPath="url(#earth-clip)">
            {/* Optical vs SAR split hemispheres */}
            <rect x="134" y="64" width="66" height="132" fill="#21312A" fillOpacity="0.65" />
            <rect x="200" y="64" width="66" height="132" fill="#16212C" fillOpacity="0.85" />
            <line x1="200" y1="64" x2="200" y2="196" stroke="#D97796" strokeWidth="1.5" />
            <path d="M150 112 Q178 96 196 118 T238 114" fill="none" stroke="#9FD4FF" strokeOpacity="0.4" strokeWidth="1.2" />
            <path d="M148 148 Q182 132 214 152 T252 142" fill="none" stroke="#D97796" strokeOpacity="0.45" strokeWidth="1.2" />
          </g>
          {/* Satellites */}
          <rect x="64" y="102" width="10" height="6" fill="#D97796" />
          <rect x="316" y="150" width="10" height="6" fill="#9FD4FF" />
          {/* 10-stage agent spline */}
          <path d="M40 52 Q120 26 200 44 T360 38" fill="none" stroke="#D97796" strokeOpacity="0.7" />
          {[40, 75, 111, 146, 182, 217, 253, 288, 324, 360].map((cx, i) => (
            <circle key={cx} cx={cx} cy={i % 2 === 0 ? 44 : 38} r={i === 5 ? 4 : 2.5} fill={i === 5 ? '#F1E8E7' : '#D97796'} />
          ))}
          <text x="18" y="232" fontFamily="JetBrains Mono, monospace" fontSize="9" fill="#BFAEB6" letterSpacing="1.5">OPTICAL / SAR · 10-STAGE AGENT GRAPH</text>
        </svg>
      );

    case 'wire':
      return (
        <svg viewBox="0 0 400 290" className="h-full w-full" aria-hidden="true">
          <rect width="400" height="290" fill="#100A0E" />
          {/* Outer TUI border */}
          <rect x="20" y="22" width="360" height="246" fill="#160D13" stroke="#553245" />
          <line x1="20" y1="48" x2="380" y2="48" stroke="#422836" />
          <text x="34" y="39" fontFamily="JetBrains Mono, monospace" fontSize="10" fill="#D97796">WIRE // X25519 + XSALSA20-POLY1305</text>
          {/* Peer A & Peer B boxes */}
          <rect x="36" y="72" width="110" height="122" fill="#1C1018" stroke="#422836" />
          <text x="48" y="92" fontFamily="JetBrains Mono, monospace" fontSize="9" fill="#D97796">PEER A · TUI</text>
          <rect x="48" y="106" width="84" height="20" fill="#321B28" />
          <rect x="48" y="136" width="68" height="16" fill="#2A1822" />
          <text x="48" y="178" fontFamily="JetBrains Mono, monospace" fontSize="8" fill="#BFAEB6">SQLite queue</text>

          <rect x="254" y="72" width="110" height="122" fill="#1C1018" stroke="#422836" />
          <text x="266" y="92" fontFamily="JetBrains Mono, monospace" fontSize="9" fill="#D97796">PEER B · TUI</text>
          <rect x="266" y="106" width="84" height="20" fill="#321B28" />
          <rect x="266" y="136" width="72" height="16" fill="#2A1822" />
          <text x="266" y="178" fontFamily="JetBrains Mono, monospace" fontSize="8" fill="#BFAEB6">SQLite history</text>

          {/* Zero-Knowledge Relay Core */}
          <rect x="164" y="94" width="72" height="78" fill="#100A0E" stroke="#D97796" strokeDasharray="3 3" />
          <text x="176" y="124" fontFamily="JetBrains Mono, monospace" fontSize="8" fill="#F1E8E7">WS RELAY</text>
          <text x="178" y="138" fontFamily="JetBrains Mono, monospace" fontSize="8" fill="#D97796">SHA-256</text>
          <text x="178" y="152" fontFamily="JetBrains Mono, monospace" fontSize="8" fill="#BFAEB6">RAM ONLY</text>

          <line x1="146" y1="133" x2="164" y2="133" stroke="#D97796" />
          <line x1="236" y1="133" x2="254" y2="133" stroke="#D97796" />

          {/* Safety Number footer */}
          <rect x="36" y="212" width="328" height="36" fill="#100A0E" stroke="#422836" />
          <text x="48" y="234" fontFamily="JetBrains Mono, monospace" fontSize="9" fill="#BFAEB6" letterSpacing="1.2">94812 50319 77420 · 60-DIGIT VERIFIED</text>
        </svg>
      );

    case 'resnet':
      return (
        <svg viewBox="0 0 400 250" className="h-full w-full" aria-hidden="true">
          <rect width="400" height="250" fill="#100A0E" />
          {/* Layers */}
          {[56, 110, 164, 218, 272, 326, 360].map((x, idx) => (
            <g key={x}>
              <line x1={x} y1="90" x2={x} y2="188" stroke="#422836" strokeDasharray="3 3" />
              {[104, 128, 152, 176].map((y) => (
                <circle
                  key={y}
                  cx={x}
                  cy={y}
                  r={idx === 2 || idx === 4 ? 5.5 : 4}
                  fill={idx === 2 || idx === 4 ? '#D97796' : idx % 2 === 1 ? '#9FD4FF' : '#F1E8E7'}
                  fillOpacity="0.9"
                />
              ))}
            </g>
          ))}
          {/* Skip Connection Arcs */}
          <path d="M56 104 Q110 38 164 104" fill="none" stroke="#D97796" strokeWidth="1.8" />
          <path d="M164 104 Q218 38 272 104" fill="none" stroke="#D97796" strokeWidth="1.8" />
          <text x="90" y="64" fontFamily="JetBrains Mono, monospace" fontSize="9" fill="#D97796">+x skip</text>
          <text x="198" y="64" fontFamily="JetBrains Mono, monospace" fontSize="9" fill="#D97796">+x skip</text>
          <text x="18" y="228" fontFamily="JetBrains Mono, monospace" fontSize="9" fill="#BFAEB6" letterSpacing="1.5">∂L/∂x = ∂L/∂y · (1 + ∂F/∂x)</text>
        </svg>
      );

    case 'shader-lab':
      return (
        <svg viewBox="0 0 400 250" className="h-full w-full" aria-hidden="true">
          <defs>
            <radialGradient id="shader-glow" cx="50%" cy="48%" r="44%">
              <stop offset="0%" stopColor="#D97796" stopOpacity="0.32" />
              <stop offset="55%" stopColor="#B79CFF" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#100A0E" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="400" height="250" fill="#100A0E" />
          <rect width="400" height="250" fill="url(#shader-glow)" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <ellipse
              key={i}
              cx="200"
              cy="122"
              rx={74 - i * 8}
              ry={38 + i * 4}
              fill="none"
              stroke={i % 2 === 0 ? '#D97796' : '#F1E8E7'}
              strokeOpacity={0.62 - i * 0.08}
              strokeWidth="1.2"
              transform={`rotate(${i * 28} 200 122)`}
            />
          ))}
          <text x="18" y="230" fontFamily="JetBrains Mono, monospace" fontSize="9" fill="#BFAEB6" letterSpacing="1.5">GLSL · PROCEDURAL GEOMETRY · FRESNEL</text>
        </svg>
      );
  }
}
