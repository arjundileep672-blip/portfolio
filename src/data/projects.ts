export type ProjectStatus = 'live' | 'in-progress' | 'planned' | 'idea';

export interface ProjectLink {
  label: string;
  /** Leave as null until a real URL exists — the UI renders it as "not yet published". */
  href: string | null;
}

export interface Project {
  id: string;
  index: string;
  title: string;
  context?: string;
  headline?: string;
  supportingText?: string;
  category: string;
  status: ProjectStatus;
  summary: string;
  description: string;
  problemStatement?: string;
  proposedSolution?: string;
  features: string[];
  architecturePipeline?: string[];
  stack: string[];
  links: { demo: ProjectLink; source: ProjectLink };
  scene?: 'satellite' | 'wire';
}

/**
 * Primary projects.
 */
export const projects: Project[] = [
  {
    id: 'satquery-ai',
    index: '01',
    title: 'SATQUERY AI',
    context: 'SIH26167 — ISRO Problem Statement',
    headline: 'UNDERSTANDING EARTH THROUGH INTELLIGENT SATELLITE IMAGERY.',
    supportingText: 'An exploration of multimodal AI that transforms satellite imagery into explainable geospatial intelligence.',
    category: 'Multimodal AI / Remote Sensing / Geospatial Intelligence',
    status: 'in-progress',
    summary:
      'A multimodal remote-sensing assistant designed to help users investigate satellite imagery through natural-language questions.',
    description:
      'SATQUERY AI combines optical and SAR (Synthetic Aperture Radar) satellite imagery with visual question answering, geospatial analysis, explainability, and multi-agent processing to transform Earth observation data into structured, traceable insights.',
    problemStatement:
      'Interpreting multi-sensor Earth observation data requires domain expertise across optical spectral bands and radar backscatter. Analysts need a natural-language interface that can reason over both optical and all-weather SAR imagery while providing verifiable spatial evidence rather than opaque black-box answers.',
    proposedSolution:
      'A multi-agent geospatial VQA architecture that routes natural-language queries through a central Planner and Tool Registry to specialized VQA/image processing tools and Vision-Language Model (VLM) adapters, normalizing multimodal evidence into structured answers with full execution traces and visual attention overlays.',
    features: [
      'Optical satellite imagery interpretation (land-use, vegetation, water, built-up areas)',
      'SAR (Synthetic Aperture Radar) all-weather backscatter analysis',
      'Optical vs. SAR multimodal comparison & sensor fusion concepts',
      'Natural-language Visual Question Answering (VQA) over geospatial regions',
      'Geospatial coordinate & region-of-interest querying',
      'Explainable AI (XAI) attention & spatial evidence attribution',
      'Multi-agent tool planning, evidence normalization, and execution trace logging',
    ],
    architecturePipeline: [
      'React WebGIS',
      'FastAPI',
      'Planner',
      'Tool Registry',
      'VQA / Image Processing',
      'VLM Adapter',
      'Evidence Normalization',
      'Structured Result',
      'Trace',
      'UI',
    ],
    stack: [
      'Python',
      'FastAPI',
      'React',
      'TypeScript',
      'Tailwind CSS',
      'Vision-Language Models (VLM)',
      'Multimodal VQA',
      'Agentic AI',
      'WebGIS',
      'Remote Sensing (Optical & SAR)',
    ],
    links: {
      demo: { label: 'Live demo', href: null },
      source: { label: 'Source code', href: null },
    },
    scene: 'satellite',
  },
  {
    id: 'wire',
    index: '02',
    title: 'Wire',
    context: 'E2EE Terminal Messenger',
    headline: 'END-TO-END ENCRYPTED MESSAGING. ZERO SERVER STORAGE.',
    supportingText: 'Pair and chat across networks from the command line without accounts or a backend database.',
    category: 'Applied Cryptography / Distributed Systems / CLI',
    status: 'live',
    summary:
      'An end-to-end encrypted terminal messenger built in Python that lets users pair and chat across networks without accounts or server-side storage.',
    description:
      'Wire encrypts messages and photo attachments client-side using libsodium (X25519 key exchange and XSalsa20-Poly1305 authenticated encryption), paired with 60-digit safety-number verification and key-change protection. Local SQLite storage handles per-contact history, offline message queuing, automatic reconnection, and encrypted delivery receipts. Its containerized Docker WebSocket relay derives isolated multi-tenant rooms cryptographically from SHA-256 token hashes in memory—routing traffic with zero disk persistence, zero plaintext exposure, and seamless recovery across server restarts.',
    problemStatement:
      'Most messaging tools require phone numbers, persistent server databases, or central account graphs—exposing metadata and storing message histories outside the user’s control.',
    proposedSolution:
      'A zero-account terminal client backed by a stateless containerized WebSocket relay. Cryptographic room isolation derives channels from SHA-256 token hashes strictly in memory while all plaintext history, queuing, and delivery state live inside local SQLite on each peer.',
    features: [
      'Client-side X25519 key exchange & XSalsa20-Poly1305 authenticated encryption via PyNaCl (libsodium)',
      'Encrypted text messages and photo attachments with per-message random nonces',
      '60-digit safety-number verification and automatic key-change protection warnings',
      'Local SQLite persistence for per-contact history, offline queuing, and encrypted delivery receipts',
      'Automatic WebSocket reconnection and seamless recovery across relay restarts',
      'Containerized Docker relay deriving isolated multi-tenant rooms from SHA-256 token hashes in memory',
    ],
    architecturePipeline: [
      'Textual TUI',
      'Safety Number Check',
      'X25519 + XSalsa20-Poly1305',
      'Local SQLite Queue',
      'SHA-256 Room Hash',
      'Docker WS Relay (RAM)',
      'Encrypted Delivery Receipt',
    ],
    stack: [
      'Python',
      'asyncio',
      'websockets',
      'Textual',
      'PyNaCl',
      'libsodium',
      'SQLite',
      'Docker',
    ],
    links: {
      demo: { label: 'Live demo', href: null },
      source: { label: 'Source code', href: null },
    },
    scene: 'wire',
  },
];

/**
 * Experimental / future projects. Add entries here — they appear in the
 * "Experiments queue" automatically. Do not mark anything as live until it is.
 */
export const experimentalProjects: Project[] = [];
