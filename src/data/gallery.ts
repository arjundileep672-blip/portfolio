export type GalleryExhibitId = 'satquery-ai' | 'wire' | 'resnet' | 'shader-lab';

export interface SpatialPlacement {
  /** Percentage offsets from the center of the open spatial canvas */
  xPct: number;
  yPct: number;
  /** Subtle depth offset (px) for CSS 3D perspective */
  z: number;
  /** Restrained 3D tilt (degrees) */
  rotateY: number;
  rotateX: number;
  /** Responsive desktop CSS width expression (dominant vs secondary vs supporting) */
  widthCss: string;
  /** Aspect ratio CSS value */
  aspect: string;
  /** Mobile horizontal strip width classes */
  mobileWidthClass: string;
  /** Low-amplitude floating motion (px, 3-7 range) */
  floatAmp: number;
  /** Distinct phase & duration so artworks never bob in unison */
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
    placement: {
      xPct: -21,
      yPct: -21,
      z: 32,
      rotateY: 3.5,
      rotateX: 1.2,
      widthCss: 'clamp(320px, 38vw, 540px)',
      aspect: '16 / 10',
      mobileWidthClass: 'w-[84vw] sm:w-[60vw]',
      floatAmp: 4,
      floatDuration: 8.2,
      floatDelay: 0,
    },
  },
  {
    id: 'wire',
    number: '002',
    title: 'Wire',
    shortTitle: 'Wire',
    category: 'Cryptography · CLI',
    status: 'live',
    statusLabel: 'Live',
    oneLiner: 'End-to-end encrypted terminal messenger with a stateless SHA-256 Docker relay.',
    tech: ['Python', 'PyNaCl', 'Textual', 'Docker'],
    route: '/projects/wire',
    placement: {
      xPct: 25,
      yPct: -19,
      z: 18,
      rotateY: -4,
      rotateX: 1,
      widthCss: 'clamp(260px, 27vw, 390px)',
      aspect: '3 / 2',
      mobileWidthClass: 'w-[82vw] sm:w-[56vw]',
      floatAmp: 6,
      floatDuration: 9.4,
      floatDelay: -2.5,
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
    placement: {
      xPct: -16,
      yPct: 28,
      z: -8,
      rotateY: 3,
      rotateX: -1.2,
      widthCss: 'clamp(280px, 29vw, 430px)',
      aspect: '16 / 9',
      mobileWidthClass: 'w-[80vw] sm:w-[54vw]',
      floatAmp: 5,
      floatDuration: 10.1,
      floatDelay: -4.2,
    },
  },
  {
    id: 'shader-lab',
    number: '004',
    title: 'Shader Lab',
    shortTitle: 'Shader Lab',
    category: 'Realtime Graphics',
    status: 'live',
    statusLabel: 'Live',
    oneLiner: 'Procedural geometry, Fresnel dispersion, and interactive GPU lighting sandbox.',
    tech: ['WebGL2', 'GLSL', '5 Geometries', 'Realtime GPU'],
    route: '/projects/shader-lab',
    placement: {
      xPct: 23,
      yPct: 27,
      z: 22,
      rotateY: -3.5,
      rotateX: -1,
      widthCss: 'clamp(220px, 21vw, 320px)',
      aspect: '16 / 10',
      mobileWidthClass: 'w-[74vw] sm:w-[46vw]',
      floatAmp: 5,
      floatDuration: 7.8,
      floatDelay: -1.4,
    },
  },
];

export function isGalleryExhibitId(id: string): id is GalleryExhibitId {
  return GALLERY_EXHIBITS.some((item) => item.id === id);
}

export function getExhibitById(id: string): GalleryExhibitItem | undefined {
  return GALLERY_EXHIBITS.find((item) => item.id === id);
}
