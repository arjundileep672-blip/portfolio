import { useEffect, useRef } from 'react';
import { UnboundProvider, useUnbound } from '@/context/UnboundContext';
import { useScrollAnimations } from '@/animations/useScrollAnimations';
import { useKonami } from '@/hooks/useKonami';
import { Navigation } from '@/components/Navigation/Navigation';
import { Cursor } from '@/components/Cursor/Cursor';
import { CommandPalette } from '@/components/CommandPalette/CommandPalette';
import { Hero } from '@/components/Hero/Hero';
import { About } from '@/components/About/About';
import { Skills } from '@/components/Skills/Skills';
import { Projects } from '@/components/Projects/Projects';
import { ProjectPage } from '@/components/Projects/ProjectPage';
import { Terminal } from '@/components/Terminal/Terminal';
import { Contact } from '@/components/Contact/Contact';
import { Footer, Toast } from '@/components/Footer/Footer';

function Shell() {
  const { unleash, scrollTo, paletteOpen, terminalOpen, activeProjectId, menuOpen } = useUnbound();
  const stageRef = useRef<HTMLDivElement>(null);
  const navWrapRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const footerWrapRef = useRef<HTMLDivElement>(null);
  useKonami(unleash);
  useScrollAnimations(stageRef);

  // Mark background landmarks inert when a modal dialog or mobile menu covers the viewport
  useEffect(() => {
    const coverOpen = paletteOpen || terminalOpen || activeProjectId !== null;
    const bodyInert = coverOpen || menuOpen;
    if (mainRef.current) mainRef.current.inert = bodyInert;
    if (footerWrapRef.current) footerWrapRef.current.inert = bodyInert;
    if (navWrapRef.current) navWrapRef.current.inert = coverOpen;
  }, [paletteOpen, terminalOpen, activeProjectId, menuOpen]);

  useEffect(() => {
    console.log(
      '%cARJUN%c\nThink beyond. Build without limits.\nHello, fellow engineer — this site is built with React, Three.js, R3F, GSAP & Framer Motion.\nTry the Konami code, or `arjun --unleash` in the terminal.',
      'color:#D97796;font:900 28px sans-serif;letter-spacing:-2px',
      'color:#B69DA9;font:12px monospace',
    );
    // Honour deep links (#projects) shortly after initial mount.
    const hash = window.location.hash.slice(1);
    if (hash) setTimeout(() => scrollTo(hash), 150);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      id="app-stage"
      ref={stageRef}
      className="grain relative bg-[var(--atmo-bg)] text-noir-ivory"
    >
      {/* Atmospheric ambient burgundy/rose glow modulated cleanly by scroll */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          opacity: 'var(--atmo-glow-opacity, 0.6)',
          background:
            'radial-gradient(ellipse 80% 55% at 50% 24%, var(--atmo-glow, rgba(217, 119, 150, 0.12)) 0%, transparent 72%)',
        }}
      />

      <a
        href="#main"
        className="fixed left-4 top-4 z-[300] -translate-y-24 bg-noir-rose px-4 py-2 font-mono text-xs font-semibold uppercase text-noir-deep transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>
      <Cursor />
      <div ref={navWrapRef}>
        <Navigation />
      </div>
      <CommandPalette />
      <Terminal />
      <ProjectPage />
      <main id="main" ref={mainRef} className="relative z-[1]">
        <Hero />
        <About />
        <Projects />
        <Skills />
        <Contact />
      </main>
      <div ref={footerWrapRef}>
        <Footer />
      </div>
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <UnboundProvider>
      <Shell />
    </UnboundProvider>
  );
}
