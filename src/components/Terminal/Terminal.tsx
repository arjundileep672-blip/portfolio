import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useUnbound } from '@/context/UnboundContext';
import { usePrefersReducedMotion } from '@/hooks/useDevice';
import { completions, execute, type Line } from './commands';

interface Entry { id: number; cmd?: string; lines: Line[]; }

const toneClass: Record<string, string> = {
  out: 'text-noir-ivory/85',
  muted: 'text-noir-muted',
  accent: 'text-noir-rose',
  error: 'text-[#FF6B8A]',
  cmd: 'text-noir-ivory',
};

const WELCOME: Line[] = [
  { text: 'ARJUN / CONSOLE — v1.0', tone: 'accent' },
  { text: 'Type `help` or select a quick command.', tone: 'muted' },
];

/** Prints lines one by one for a typing feel; completes immediately if superseded by a new command. */
function TypedLines({ lines, animate }: { lines: Line[]; animate: boolean }) {
  const [count, setCount] = useState(animate ? 0 : lines.length);
  useEffect(() => {
    if (!animate || count >= lines.length) return;
    const t = setTimeout(() => setCount((c) => c + 1), 20);
    return () => clearTimeout(t);
  }, [count, animate, lines.length]);
  const visibleCount = animate ? count : lines.length;
  return (
    <>
      {lines.slice(0, visibleCount).map((l, i) => (
        <div key={i} className={`whitespace-pre-wrap break-words ${toneClass[l.tone ?? 'out']}`}>
          {l.href ? (
            <a
              href={l.href}
              target={l.href.startsWith('mailto:') ? undefined : '_blank'}
              rel="noopener noreferrer"
              className="underline decoration-noir-line underline-offset-4 hover:text-noir-rose hover:decoration-noir-rose"
            >
              {l.text}
            </a>
          ) : (
            l.text || '\u00A0'
          )}
        </div>
      ))}
    </>
  );
}

export function Terminal() {
  const { scrollTo, unleash, terminalOpen, setTerminalOpen } = useUnbound();
  const reduced = usePrefersReducedMotion();
  const [entries, setEntries] = useState<Entry[]>([{ id: 0, lines: WELCOME }]);
  const [value, setValue] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [hIndex, setHIndex] = useState<number | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const nextId = useRef(1);

  useEffect(() => {
    if (!terminalOpen) return;
    const el = scroller.current;
    if (el) el.scrollTop = el.scrollHeight;
  });

  useEffect(() => {
    if (terminalOpen) {
      lastFocus.current = document.activeElement as HTMLElement | null;
      const t = setTimeout(() => input.current?.focus({ preventScroll: true }), 40);
      return () => clearTimeout(t);
    }
    lastFocus.current?.focus?.({ preventScroll: true });
  }, [terminalOpen]);

  useEffect(() => {
    if (!terminalOpen) return;
    const onEscape = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setTerminalOpen(false);
      }
    };
    window.addEventListener('keydown', onEscape);
    return () => window.removeEventListener('keydown', onEscape);
  }, [terminalOpen, setTerminalOpen]);

  const navigateFromConsole = (id: string) => {
    setTerminalOpen(false);
    setTimeout(() => scrollTo(id), 80);
  };

  const run = (raw: string) => {
    const cmd = raw.trim();
    const newHistory = cmd ? [...history, cmd] : history;
    if (cmd) setHistory(newHistory);
    setHIndex(null);
    setValue('');
    const res = execute(cmd, { goto: navigateFromConsole, unleash, history: newHistory });
    if (res === 'clear') { setEntries([]); return; }
    setEntries((e) => [...e, { id: nextId.current++, cmd: raw, lines: res }]);
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') { e.preventDefault(); run(value); }
    else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!history.length) return;
      const i = hIndex === null ? history.length - 1 : Math.max(0, hIndex - 1);
      setHIndex(i); setValue(history[i]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (hIndex === null) return;
      const i = hIndex + 1;
      if (i >= history.length) { setHIndex(null); setValue(''); } else { setHIndex(i); setValue(history[i]); }
    } else if (e.key === 'Tab') {
      const c = completions(value.trim());
      if (value.trim() && c.length === 1) { e.preventDefault(); setValue(c[0] + ' '); }
      else if (value.trim() && c.length > 1) { e.preventDefault(); setEntries((en) => [...en, { id: nextId.current++, cmd: value, lines: [{ text: c.join('  '), tone: 'muted' }] }]); }
    } else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); setEntries([]); }
  };

  const quick = ['help', 'whoami', 'neofetch', 'projects', 'skills', 'clear'];

  return (
    <AnimatePresence>
      {terminalOpen && (
        <motion.div
          className="fixed inset-0 z-[155] flex items-end justify-center bg-noir-deep/75 px-3 pb-3 pt-12 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0.01 : 0.2 }}
          onMouseDown={(e) => e.target === e.currentTarget && setTerminalOpen(false)}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="System console"
            data-surface="dark"
            data-lenis-prevent
            initial={reduced ? false : { y: 20, opacity: 0, scale: 0.985 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={reduced ? undefined : { y: 12, opacity: 0, scale: 0.985 }}
            transition={{ duration: 0.25, ease: [0.2, 0.7, 0.2, 1] }}
            className="ub-panel flex max-h-[86svh] w-full max-w-3xl flex-col overflow-hidden bg-noir-deep text-noir-ivory shadow-2xl shadow-black/75"
          >
            {/* Drawer Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-noir-line bg-noir-bg/95 px-4 py-3 sm:px-5">
              <div className="flex items-center gap-3">
                <span className="h-2 w-2 bg-noir-rose" aria-hidden />
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-noir-ivory">
                  ARJUN / CONSOLE
                </span>
                <span className="hidden font-mono text-[10px] uppercase tracking-[0.16em] text-noir-muted sm:inline">
                  tty1 · Ctrl `
                </span>
              </div>

              <div className="flex items-center gap-2">
                <div className="hidden flex-wrap gap-1.5 sm:flex" aria-label="Quick commands">
                  {quick.map((q) => (
                    <button
                      key={q}
                      type="button"
                      className="ub-btn !min-h-[30px] !px-2 !py-0.5 !text-[10px]"
                      onClick={() => {
                        run(q);
                        input.current?.focus({ preventScroll: true });
                      }}
                    >
                      {q}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setTerminalOpen(false)}
                  className="ub-btn !min-h-[34px] !px-2.5 !py-1 !text-[10px]"
                  aria-label="Close console"
                >
                  <X size={14} aria-hidden />
                  <span className="hidden sm:inline">Esc</span>
                </button>
              </div>
            </div>

            {/* Mobile Quick Commands Strip */}
            <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-b border-noir-line bg-noir-bg/60 px-4 py-2 sm:hidden" aria-label="Quick commands">
              {quick.map((q) => (
                <button
                  key={q}
                  type="button"
                  className="ub-btn !min-h-[32px] shrink-0 !px-2.5 !py-1 !text-[10px]"
                  onClick={() => {
                    run(q);
                    input.current?.focus({ preventScroll: true });
                  }}
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Console Output & Prompt */}
            <div
              ref={scroller}
              data-lenis-prevent
              onClick={() => input.current?.focus({ preventScroll: true })}
              className="h-[52svh] min-h-[280px] overflow-y-auto px-4 py-4 font-mono text-[12.5px] leading-[1.7] sm:h-[420px] sm:px-5 sm:text-[13px]"
              role="log"
              aria-live="polite"
              aria-label="Terminal output"
            >
              {entries.map((en, idx) => (
                <div key={en.id} className="mb-2">
                  {en.cmd !== undefined && (
                    <div>
                      <span className="text-noir-rose">arjun@system</span>
                      <span className="text-noir-muted">:~$</span>{' '}
                      <span className="text-noir-ivory">{en.cmd}</span>
                    </div>
                  )}
                  <TypedLines
                    lines={en.lines}
                    animate={!reduced && idx === entries.length - 1 && en.id !== 0}
                  />
                </div>
              ))}
              <div className="flex items-center">
                <label htmlFor="terminal-input" className="shrink-0">
                  <span className="text-noir-rose">arjun@system</span>
                  <span className="text-noir-muted">:~$</span>&nbsp;
                </label>
                <div className="relative flex-1">
                  <input
                    id="terminal-input"
                    ref={input}
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    onKeyDown={onKey}
                    autoComplete="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    aria-label="Terminal command input"
                    className="peer w-full bg-transparent text-base text-noir-ivory caret-transparent outline-none disabled:opacity-100 sm:text-[13px]"
                    style={{ cursor: 'text' }}
                  />
                  <span aria-hidden className="pointer-events-none absolute top-0 whitespace-pre text-transparent">
                    {value}
                    <span className="ml-px inline-block h-[1.1em] w-[0.6em] translate-y-[0.2em] animate-blink bg-noir-rose" />
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
