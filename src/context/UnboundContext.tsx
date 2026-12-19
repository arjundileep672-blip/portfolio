import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import Lenis from 'lenis';
import { isGalleryExhibitId, type GalleryExhibitId } from '@/data/gallery';
import { usePrefersReducedMotion } from '@/hooks/useDevice';
import { connectLenisToScrollTrigger, scheduleScrollRefresh } from '@/animations/scrollConfig';

export interface GalleryPan {
  x: number;
  y: number;
}

function readProjectIdFromPath(): GalleryExhibitId | null {
  if (typeof window === 'undefined') return null;
  const match = window.location.pathname.match(/^\/projects\/([^/]+)\/?$/);
  if (!match) return null;
  const candidate = match[1];
  return isGalleryExhibitId(candidate) ? candidate : null;
}

interface UnboundState {
  /** Smoothly scroll to a section id (or 'top'). */
  scrollTo: (id: string) => void;
  heroResetSignal: number;
  resetHero: () => void;
  secretSignal: number;
  unleash: () => void;
  paletteOpen: boolean;
  setPaletteOpen: (v: boolean) => void;
  terminalOpen: boolean;
  setTerminalOpen: (v: boolean) => void;
  menuOpen: boolean;
  setMenuOpen: (v: boolean) => void;
  activeProjectId: GalleryExhibitId | null;
  openProject: (id: GalleryExhibitId) => void;
  closeProject: () => void;
  lastClosedProjectId: GalleryExhibitId | null;
  clearLastClosedProject: () => void;
  galleryPan: GalleryPan;
  setGalleryPan: (pan: GalleryPan) => void;
  toast: (msg: string) => void;
  toastMsg: string | null;
  loaded: boolean;
  setLoaded: (v: boolean) => void;
  lenis: Lenis | null;
}

const Ctx = createContext<UnboundState | null>(null);

export function UnboundProvider({ children }: { children: ReactNode }) {
  const reduced = usePrefersReducedMotion();
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const [heroResetSignal, setHeroReset] = useState(0);
  const [secretSignal, setSecret] = useState(0);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeProjectId, setActiveProjectId] = useState<GalleryExhibitId | null>(readProjectIdFromPath);
  const [lastClosedProjectId, setLastClosedProjectId] = useState<GalleryExhibitId | null>(null);
  const [galleryPan, setGalleryPan] = useState<GalleryPan>({ x: 0, y: 0 });
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(true);
  const toastTimer = useRef<number>();
  const savedScrollY = useRef<number>(0);

  useEffect(() => {
    if (reduced) return;
    const l = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      prevent: (node) => !!node.closest?.('[data-lenis-prevent]'),
    });
    const disconnect = connectLenisToScrollTrigger(l);
    setLenis(l);
    return () => {
      disconnect();
      l.destroy();
      setLenis(null);
    };
  }, [reduced]);

  // Sync browser Back/Forward navigation with focused project pages
  useEffect(() => {
    const onPopState = () => {
      const nextId = readProjectIdFromPath();
      setActiveProjectId((prev) => {
        if (prev && !nextId) {
          setLastClosedProjectId(prev);
        }
        return nextId;
      });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Lock scroll while loading / palette / console drawer / mobile menu / focused project page is open.
  useEffect(() => {
    const lock = !loaded || paletteOpen || terminalOpen || menuOpen || activeProjectId !== null;
    if (lenis) (lock ? lenis.stop() : lenis.start());
    document.documentElement.style.overflow = lock ? 'hidden' : '';
    if (!lock) scheduleScrollRefresh(140);
  }, [loaded, paletteOpen, terminalOpen, menuOpen, activeProjectId, lenis]);

  // Toggle console drawer with Ctrl+` / Cmd+` outside form fields.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && (e.key === '`' || e.code === 'Backquote')) {
        const target = e.target as HTMLElement | null;
        if (
          target &&
          (target.tagName === 'TEXTAREA' || (target.tagName === 'INPUT' && target.id !== 'terminal-input'))
        ) {
          return;
        }
        e.preventDefault();
        setPaletteOpen(false);
        setTerminalOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const openProject = useCallback(
    (id: GalleryExhibitId) => {
      window.dispatchEvent(new CustomEvent('unbound:cursor', { detail: null }));
      if (!activeProjectId) {
        savedScrollY.current = window.scrollY;
      }
      setActiveProjectId(id);
      setLastClosedProjectId(null);
      const targetPath = `/projects/${id}`;
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ projectId: id }, '', targetPath);
      }
    },
    [activeProjectId],
  );

  const closeProject = useCallback(() => {
    window.dispatchEvent(new CustomEvent('unbound:cursor', { detail: null }));
    setActiveProjectId((prev) => {
      if (prev) setLastClosedProjectId(prev);
      return null;
    });
    if (window.location.pathname.startsWith('/projects/')) {
      window.history.pushState({}, '', '/#projects');
    }
    window.setTimeout(() => {
      if (savedScrollY.current > 0) {
        window.scrollTo({ top: savedScrollY.current, behavior: 'auto' });
      }
      scheduleScrollRefresh(180);
    }, 60);
  }, []);

  const clearLastClosedProject = useCallback(() => setLastClosedProjectId(null), []);

  const scrollTo = useCallback(
    (id: string) => {
      if (activeProjectId !== null) {
        setActiveProjectId(null);
        if (window.location.pathname.startsWith('/projects/')) {
          window.history.pushState({}, '', id === 'top' || id === 'home' ? '/' : `/#${id}`);
        }
        window.setTimeout(() => {
          const t = id === 'top' || id === 'home' ? 0 : document.getElementById(id);
          if (t === null) return;
          if (t === 0) window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
          else (t as HTMLElement).scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
        }, 80);
        return;
      }
      const target = id === 'top' || id === 'home' ? 0 : document.getElementById(id);
      if (target === null) return;
      if (lenis) lenis.scrollTo(target as number | HTMLElement, { offset: 0, duration: 1.4 });
      else if (target === 0) window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
      else (target as HTMLElement).scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
      // Move focus for keyboard / screen-reader users.
      const el = target === 0 ? document.getElementById('home') : (target as HTMLElement);
      el?.setAttribute('tabindex', '-1');
      el?.focus({ preventScroll: true });
    },
    [lenis, reduced, activeProjectId],
  );

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 2800);
  }, []);

  const resetHero = useCallback(() => setHeroReset((n) => n + 1), []);
  const unleash = useCallback(() => {
    setSecret((n) => n + 1);
    toast('ARJUN // UNLEASHED — limits removed.');
    console.log('%cARJUN // UNLEASHED', 'color:#D97796;font:700 14px monospace');
  }, [toast]);

  const value = useMemo(
    () => ({
      scrollTo,
      heroResetSignal,
      resetHero,
      secretSignal,
      unleash,
      paletteOpen,
      setPaletteOpen,
      terminalOpen,
      setTerminalOpen,
      menuOpen,
      setMenuOpen,
      activeProjectId,
      openProject,
      closeProject,
      lastClosedProjectId,
      clearLastClosedProject,
      galleryPan,
      setGalleryPan,
      toast,
      toastMsg,
      loaded,
      setLoaded,
      lenis,
    }),
    [
      scrollTo,
      heroResetSignal,
      resetHero,
      secretSignal,
      unleash,
      paletteOpen,
      terminalOpen,
      menuOpen,
      activeProjectId,
      openProject,
      closeProject,
      lastClosedProjectId,
      clearLastClosedProject,
      galleryPan,
      toast,
      toastMsg,
      loaded,
      lenis,
    ],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useUnbound() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useUnbound must be used within UnboundProvider');
  return c;
}
