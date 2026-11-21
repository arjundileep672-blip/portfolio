import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, Github, Linkedin, Mail } from 'lucide-react';
import { ContourBackdrop } from '@/components/editorial/ContourBackdrop';
import { Magnetic, ParallaxLayer, Reveal, SectionTag } from '@/components/ui/Motion';
import { site, socialHref } from '@/data/site';
import { useUnbound } from '@/context/UnboundContext';
import { useFinePointer, usePrefersReducedMotion } from '@/hooks/useDevice';

const icons = { email: Mail, github: Github, linkedin: Linkedin };

export function Contact() {
  const { toast } = useUnbound();
  const fine = useFinePointer();
  const reduced = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);

  const email = site.socials.find((s) => s.id === 'email');
  const emailHref = email ? socialHref(email) : null;
  const activeSocials = site.socials.filter((s) => s.id !== 'email' && socialHref(s));

  const interactive = fine && !reduced;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !interactive) return;

    let rect = el.getBoundingClientRect();
    let raf = 0;
    let clientX = rect.left + rect.width * 0.5;
    let clientY = rect.top + rect.height * 0.5;

    const updateRect = () => {
      rect = el.getBoundingClientRect();
    };

    const flush = () => {
      raf = 0;
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      el.style.setProperty('--cx', `${x}px`);
      el.style.setProperty('--cy', `${y}px`);
    };

    const onMove = (e: PointerEvent) => {
      clientX = e.clientX;
      clientY = e.clientY;
      if (!raf) raf = requestAnimationFrame(flush);
    };

    window.addEventListener('resize', updateRect, { passive: true });
    el.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('resize', updateRect);
      el.removeEventListener('pointermove', onMove);
    };
  }, [interactive]);

  const copy = async () => {
    if (!email?.value) return;
    try {
      await navigator.clipboard.writeText(email.value);
    } catch {
      const t = document.createElement('textarea');
      t.value = email.value;
      document.body.appendChild(t);
      t.select();
      document.execCommand('copy');
      t.remove();
    }
    setCopied(true);
    toast('Email copied to clipboard.');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      data-surface="dark"
      aria-labelledby="contact-title"
      style={
        {
          '--cx': '50%',
          '--cy': '48%',
        } as React.CSSProperties
      }
      className="relative flex min-h-[82svh] flex-col justify-between overflow-hidden border-t border-line bg-ink section-pad py-24 text-bone outline-none sm:py-32 lg:py-36"
    >
      <ParallaxLayer distance={32} className="pointer-events-none absolute inset-0">
        <ContourBackdrop variant="dark" seed={8} density="sparse" className="opacity-65" />
      </ParallaxLayer>

      {interactive && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 transition-opacity duration-500"
          style={{
            background:
              'radial-gradient(460px circle at var(--cx) var(--cy), rgba(197, 255, 85, 0.085) 0%, rgba(197, 255, 85, 0.02) 45%, transparent 72%)',
          }}
        />
      )}

      <div className="relative z-10 flex flex-1 flex-col justify-between gap-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <SectionTag index="08" label="Contact" />
          <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
            <span className="h-1.5 w-1.5 animate-pulseDot rounded-full bg-acid" aria-hidden />
            {site.status}
          </span>
        </div>

        {/* Monumental Interactive Display Typography */}
        <Reveal>
          <h2
            id="contact-title"
            aria-label="LET'S BUILD."
            className="select-none font-display font-black uppercase leading-[0.84] tracking-tightest"
            style={{ fontSize: 'clamp(2.85rem, 15.2vw, 16.5rem)' }}
          >
            <span className="block" aria-hidden>
              {"LET'S".split('').map((ch, idx) => (
                <span
                  key={idx}
                  className={`inline-block ${
                    interactive
                      ? 'transition-transform duration-300 ease-out hover:-translate-y-2 hover:text-acid'
                      : ''
                  }`}
                >
                  {ch}
                </span>
              ))}
            </span>
            <span className="block" aria-hidden>
              {'BUILD.'.split('').map((ch, idx) => (
                <span
                  key={idx}
                  className={`inline-block ${ch === '.' ? 'text-acid' : 'text-bone'} ${
                    interactive
                      ? 'transition-transform duration-300 ease-out hover:-translate-y-2 hover:text-acid'
                      : ''
                  }`}
                >
                  {ch}
                </span>
              ))}
            </span>
          </h2>
        </Reveal>

        {/* Essential Architectural Contact Links Only */}
        <div className="flex flex-col justify-between gap-6 border-t border-line pt-8 md:flex-row md:items-center">
          <div className="flex flex-wrap items-center gap-3">
            {emailHref && (
              <>
                <Magnetic
                  href={emailHref}
                  cursor="Write"
                  className="ub-cta-primary group h-12 max-w-full justify-center gap-2.5 px-4 font-mono text-xs font-medium uppercase tracking-[0.1em] sm:px-6 sm:text-sm sm:tracking-[0.12em]"
                >
                  <Mail size={15} className="shrink-0" aria-hidden />
                  <span className="truncate">{email!.value}</span>
                  <ArrowUpRight
                    size={15}
                    className="shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </Magnetic>
                <button
                  type="button"
                  onClick={copy}
                  className="ub-btn h-12 px-4"
                  aria-label="Copy email address"
                  data-cursor="Copy"
                >
                  {copied ? (
                    <Check size={14} className="text-acid" aria-hidden />
                  ) : (
                    <Copy size={14} aria-hidden />
                  )}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </>
            )}
          </div>

          <ul className="flex flex-wrap items-center gap-6">
            {activeSocials.map((s) => {
              const href = socialHref(s)!;
              const Icon = icons[s.id];
              return (
                <li key={s.id}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-underline group inline-flex min-h-[44px] items-center gap-2.5 font-mono text-xs uppercase tracking-[0.18em] text-bone hover:text-acid"
                    data-cursor="Open"
                    aria-label={`${s.label} (opens in new tab)`}
                  >
                    <Icon size={16} className="text-acid" aria-hidden />
                    <span>{s.label}</span>
                    <ArrowUpRight
                      size={14}
                      className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
