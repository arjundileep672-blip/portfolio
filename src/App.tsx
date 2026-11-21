import { useEffect, useRef } from 'react';
import { UnboundProvider, useUnbound } from '@/context/UnboundContext';
import { useScrollAnimations } from '@/animations/useScrollAnimations';
import { useKonami } from '@/hooks/useKonami';
import { Loader } from '@/components/Loader/Loader';
import { Navigation } from '@/components/Navigation/Navigation';
import { Cursor } from '@/components/Cursor/Cursor';
import { CommandPalette } from '@/components/CommandPalette/CommandPalette';
import { Hero } from '@/components/Hero/Hero';
import { About } from '@/components/About/About';
import { Skills } from '@/components/Skills/Skills';
import { Projects } from '@/components/Projects/Projects';
import { Research } from '@/components/Research/Research';
import { Experiments } from '@/components/Experiments/Experiments';
import { Journey } from '@/components/Timeline/Journey';
import { Terminal } from '@/components/Terminal/Terminal';
import { Contact } from '@/components/Contact/Contact';
import { Footer, Toast } from '@/components/Footer/Footer';

function Shell() {
  const { unleash, scrollTo } = useUnbound();
  const stageRef = useRef<HTMLDivElement>(null);
  useKonami(unleash);
  useScrollAnimations(stageRef);

  useEffect(() => {
    console.log(
      '%cARJUN%c\nThink beyond. Build without limits.\nHello, fellow engineer — this site is built with React, Three.js, R3F, GSAP & Framer Motion.\nTry the Konami code, or `arjun --unleash` in the terminal.',
      'color:#D97796;font:900 28px sans-serif;letter-spacing:-2px',
      'color:#B69DA9;font:12px monospace',
    );
    // Honour deep links (#projects) after load.
    const hash = window.location.hash.slice(1);
    if (hash) setTimeout(() => scrollTo(hash), 1200);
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
        className="sr-only fixed left-4 top-4 z-[300] bg-noir-rose px-4 py-2 font-mono text-xs uppercase text-noir-deep focus:not-sr-only"
      >
        Skip to content
      </a>
      <Loader />
      <Cursor />
      <Navigation />
      <CommandPalette />
      <main id="main" className="relative z-[1]">
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Research />
        <Experiments />
        <Journey />
        <Terminal />
        <Contact />
      </main>
      <Footer />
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
