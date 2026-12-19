import type { GalleryExhibitId } from '@/data/gallery';

const PREVIEW_SRC: Record<GalleryExhibitId, string> = {
  'satquery-ai': '/previews/satquery-ai.png',
  wire: '/previews/wire.png',
  resnet: '/previews/resnet.png',
  'shader-lab': '/previews/shader-lab.png',
};

/**
 * Frameless gallery previews captured directly from the live working simulations.
 * Full interactive WebGL/E2EE simulations mount on each dedicated `/projects/:id` page.
 */
export function ProjectPreview({ id }: { id: GalleryExhibitId }) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[var(--gallery-bg-deep)]">
      <img
        src={PREVIEW_SRC[id]}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        draggable={false}
        className="block h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_58%,rgba(16,10,14,0.48)_100%)]"
      />
    </div>
  );
}
