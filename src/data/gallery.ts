export type GalleryExhibitId = 'satquery-ai' | 'wire' | 'resnet' | 'shader-lab';

export interface SpatialPlacement {
  /** Percentage offsets relative to the centered spatial stage */
  x: number;
  y: number;
  /** Subtle depth offset (px) for CSS 3D perspective */
  z: number;
  /** Restrained 3D tilt (degrees) */
  rotateY: number;
  rotateX: number;
  /** Panel width on desktop (px) */
  width: number;
  /** Aspect ratio CSS value */
  aspect: string;
  /** Low-amplitude floating motion (px, 3-8 range) */
  floatAmp: number;
  /** Distinct phase & duration so panels never bob in unison */
  floatDuration: number;
  floatDelay: number;
}

export interface GalleryExhibitItem {
  id: GalleryExhibitId;
  number: string;
  title: string;
  shortTitle: string;
  category: string;
  status: 'live' | 'in-progress' | 'studying';
  statusLabel: string;
  oneLiner: string;
  tech: readonly string[];
  route: string;
  accentNote: string;
  hint: string;
  placement: SpatialPlacement;
}

export const GALLERY_EXHIBITS: GalleryExhibitItem[] = [
  {
    id: 'satquery-ai',
    number: '001',
    title: 'SATQUERY AI',
    shortTitle: 'SATQUERY AI',
    category: 'Multimodal AI · Geospatial',
    status: 'in-progress',
    statusLabel: 'In progress',
    oneLiner: 'Interactive Optical & SAR satellite VQA with a 10-stage multi-agent pipeline.',
    tech: ['Optical & SAR', 'Multimodal VQA', 'FastAPI', 'Multi-Agent'],
    route: '/projects/satquery-ai',
    accentNote: 'ISRO SIH26167',
    hint: 'WebGL Globe · VQA Trace',
    placement: {
      x: -255,
      y: -190,
      z: 36,
      rotateY: 4,
      rotateX: 1.5,
      width: 390,
      aspect: '16 / 9',
      floatAmp: 5,
      floatDuration: 7.4,
      floatDelay: 0,
    },
  },
  {
    id: 'wire',
    number: '002',
    title: 'Wire',
    shortTitle: 'Wire',
    category: 'Applied Cryptography · CLI',
    status: 'live',
    statusLabel: 'Live',
    oneLiner: 'End-to-end encrypted terminal messenger with a stateless SHA-256 Docker relay.',
    tech: ['Python', 'PyNaCl', 'Textual', 'Docker'],
    route: '/projects/wire',
    accentNote: 'X25519 · XSalsa20',
    hint: 'Live E2EE Simulator',
    placement: {
      x: 245,
      y: -175,
      z: 18,
      rotateY: -4.5,
      rotateX: 1.5,
      width: 380,
      aspect: '16 / 10',
      floatAmp: 6,
      floatDuration: 8.6,
      floatDelay: -2.1,
    },
  },
  {
    id: 'resnet',
    number: '003',
    title: 'ResNet Signal Lab',
    shortTitle: 'ResNet',
    category: 'Deep Learning Research',
    status: 'studying',
    statusLabel: 'Studying',
    oneLiner: 'Interactive 3D residual skip topology with live Plain vs. Residual gradient flow.',
    tech: ['CVPR 2016', 'F(x) + x', 'Backprop Lab', 'WebGL2'],
    route: '/projects/resnet',
    accentNote: 'arXiv:1512.03385',
    hint: '3D Graph · Gradient Lab',
    placement: {
      x: -230,
      y: 148,
      z: -12,
      rotateY: 3.5,
      rotateX: -1.5,
      width: 380,
      aspect: '16 / 9',
      floatAmp: 4,
      floatDuration: 9.2,
      floatDelay: -4.4,
    },
  },
  {
    id: 'shader-lab',
    number: '004',
    title: 'Shader Lab',
    shortTitle: 'Shader Lab',
    category: 'Realtime Graphics · WebGL2',
    status: 'live',
    statusLabel: 'Live',
    oneLiner: 'Procedural geometry, Fresnel dispersion, and interactive GPU lighting sandbox.',
    tech: ['WebGL2', 'GLSL', '5 Geometries', 'Realtime GPU'],
    route: '/projects/shader-lab',
    accentNote: 'Realtime GPU',
    hint: 'Procedural 3D Stage',
    placement: {
      x: 255,
      y: 162,
      z: 24,
      rotateY: -4,
      rotateX: -1.5,
      width: 360,
      aspect: '16 / 9',
      floatAmp: 6,
      floatDuration: 7.9,
      floatDelay: -1.3,
    },
  },
];

export function isGalleryExhibitId(id: string): id is GalleryExhibitId {
  return GALLERY_EXHIBITS.some((item) => item.id === id);
}

export function getExhibitById(id: string): GalleryExhibitItem | undefined {
  return GALLERY_EXHIBITS.find((item) => item.id === id);
}
