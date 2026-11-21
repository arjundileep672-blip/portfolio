import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ensureScrollTrigger, MM_QUERIES } from './scrollConfig';

interface AtmoStop {
  id: string;
  bg: string;
  glow: string;
  glowOpacity: number;
}

const DARK_ATMO_STOPS: AtmoStop[] = [
  { id: 'home', bg: '#160D13', glow: 'rgba(217, 119, 150, 0.12)', glowOpacity: 0.6 },
  { id: 'skills', bg: '#1B0F17', glow: 'rgba(217, 119, 150, 0.09)', glowOpacity: 0.45 },
  { id: 'projects', bg: '#321B28', glow: 'rgba(217, 119, 150, 0.18)', glowOpacity: 0.85 },
  { id: 'research', bg: '#1E1019', glow: 'rgba(217, 119, 150, 0.12)', glowOpacity: 0.55 },
  { id: 'experiments', bg: '#160D13', glow: 'rgba(217, 119, 150, 0.10)', glowOpacity: 0.5 },
  { id: 'terminal', bg: '#140B11', glow: 'rgba(217, 119, 150, 0.08)', glowOpacity: 0.35 },
  { id: 'contact', bg: '#100A0E', glow: 'rgba(217, 119, 150, 0.13)', glowOpacity: 0.65 },
  { id: 'site-footer', bg: '#100A0E', glow: 'rgba(217, 119, 150, 0.16)', glowOpacity: 0.75 },
];

function applyAtmoVars(stage: HTMLElement, bg: string, glow: string, glowOpacity: number): void {
  const op = glowOpacity.toFixed(3);
  stage.style.setProperty('--atmo-bg', bg);
  stage.style.setProperty('--atmo-glow', glow);
  stage.style.setProperty('--atmo-glow-opacity', op);
  document.documentElement.style.setProperty('--atmo-bg', bg);
  document.documentElement.style.setProperty('--atmo-glow', glow);
  document.documentElement.style.setProperty('--atmo-glow-opacity', op);
}

/**
 * Coordinates smooth Burgundy Noir atmospheric color & ambient lighting transitions across
 * sections as visitors scroll down or back up, keeping light Warm Ivory sections on their own
 * accessible surface variables and disabling scrubs under reduced motion.
 */
export function initColorTransitions(stage: HTMLElement): () => void {
  ensureScrollTrigger();

  const mm = gsap.matchMedia();

  const setupTransitions = (scrubTime: number, start: string, end: string, glowScale: number) => {
    const activeStops = DARK_ATMO_STOPS.map((stop) => ({
      stop,
      el: document.getElementById(stop.id),
    })).filter((item): item is { stop: AtmoStop; el: HTMLElement } => Boolean(item.el));

    if (!activeStops.length) return;

    const states = activeStops.slice(1).map((currItem, idx) => ({
      prev: activeStops[idx].stop,
      curr: currItem.stop,
      el: currItem.el,
      proxy: { p: 0 },
    }));

    const reconcile = () => {
      let chosenPrev = activeStops[0].stop;
      let chosenCurr = activeStops[0].stop;
      let chosenP = 0;

      for (let i = states.length - 1; i >= 0; i--) {
        if (states[i].proxy.p > 0.001) {
          chosenPrev = states[i].prev;
          chosenCurr = states[i].curr;
          chosenP = states[i].proxy.p;
          break;
        }
      }

      const bg = gsap.utils.interpolate(chosenPrev.bg, chosenCurr.bg, chosenP);
      const glow = gsap.utils.interpolate(chosenPrev.glow, chosenCurr.glow, chosenP);
      const glowOp =
        gsap.utils.interpolate(chosenPrev.glowOpacity, chosenCurr.glowOpacity, chosenP) * glowScale;
      applyAtmoVars(stage, bg, glow, glowOp);
    };

    reconcile();

    states.forEach((st) => {
      gsap.fromTo(
        st.proxy,
        { p: 0 },
        {
          p: 1,
          ease: 'none',
          immediateRender: false,
          onUpdate: reconcile,
          scrollTrigger: {
            trigger: st.el,
            start,
            end,
            scrub: scrubTime,
            invalidateOnRefresh: true,
            onRefresh: (self) => {
              st.proxy.p = self.progress;
              reconcile();
            },
          },
        },
      );
    });

    // Subtle Warm Ivory tonal settle for light editorial sections (#about, #journey)
    const ivorySections = Array.from(
      stage.querySelectorAll<HTMLElement>('[data-surface="light"]'),
    );
    ivorySections.forEach((sec) => {
      const ivProxy = { p: 0 };
      const updateIvory = () => {
        const bg = gsap.utils.interpolate('#E7DCDC', '#F1E8E7', ivProxy.p);
        sec.style.setProperty('--ivory-bg', bg);
      };
      gsap.fromTo(
        ivProxy,
        { p: 0 },
        {
          p: 1,
          ease: 'none',
          immediateRender: false,
          onUpdate: updateIvory,
          scrollTrigger: {
            trigger: sec,
            start: 'top 88%',
            end: 'top 35%',
            scrub: 0.45,
            invalidateOnRefresh: true,
            onRefresh: (self) => {
              ivProxy.p = self.progress;
              updateIvory();
            },
          },
        },
      );
    });
  };

  mm.add(MM_QUERIES.desktop, () => setupTransitions(0.6, 'top 75%', 'top 20%', 1));
  mm.add(MM_QUERIES.tablet, () => setupTransitions(0.55, 'top 76%', 'top 25%', 0.9));
  mm.add(MM_QUERIES.mobile, () => setupTransitions(0.4, 'top 80%', 'top 35%', 0.72));
  mm.add(MM_QUERIES.reduced, () => {
    const first = DARK_ATMO_STOPS[0];
    applyAtmoVars(stage, first.bg, first.glow, 0.45);
    stage.querySelectorAll<HTMLElement>('[data-surface="light"]').forEach((sec) => {
      sec.style.setProperty('--ivory-bg', '#F1E8E7');
    });
  });

  ScrollTrigger.refresh();

  return () => {
    mm.revert();
  };
}
