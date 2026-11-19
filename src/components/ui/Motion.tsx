import { motion, useInView, useReducedMotion } from 'framer-motion';
import { useRef, type ReactNode, type MouseEvent } from 'react';

/** Fade/slide in once when scrolled into view. */
export function Reveal({ children, delay = 0, y = 28, className = '', as = 'div' }: { children: ReactNode; delay?: number; y?: number; className?: string; as?: 'div' | 'li' | 'span' | 'p' }) {
  const reduce = useReducedMotion();
  const M = motion[as] as typeof motion.div;
  return (
    <M
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.9, delay, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {children}
    </M>
  );
}

/** Word-by-word masked reveal for headings. Observes the outer heading rather than the translated child spans. */
export function SplitReveal({ text, className = '', as: Tag = 'h2', delay = 0, id }: { text: string; className?: string; as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'div'; delay?: number; id?: string }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLHeadingElement & HTMLParagraphElement & HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 'some' });
  const words = text.split(' ');
  return (
    <Tag ref={ref} id={id} className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-top" aria-hidden>
          <motion.span
            className="inline-block"
            initial={reduce ? false : { y: '110%' }}
            animate={reduce || inView ? { y: '0%' } : { y: '110%' }}
            transition={{ duration: 0.9, delay: delay + i * 0.06, ease: [0.2, 0.7, 0.2, 1] }}
          >
            {w}
            {i < words.length - 1 ? '\u00A0' : ''}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

export function SectionTag({
  index,
  label,
  surface = 'dark',
  annotation,
}: {
  index: string;
  label: string;
  surface?: 'dark' | 'light';
  annotation?: string;
}) {
  const light = surface === 'light';
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <span
          className={`font-mono text-[11px] ${
            light ? 'bg-paper-ink px-1.5 py-0.5 text-acid' : 'text-acid'
          }`}
        >
          {index}
        </span>
        <span className={`h-px w-10 ${light ? 'bg-paper-line' : 'bg-line'}`} />
        <span className={`ub-label ${light ? '!text-paper-muted' : ''}`}>{label}</span>
      </div>
      {annotation && (
        <span
          className={`font-mono text-[10px] uppercase tracking-[0.18em] ${
            light ? 'text-paper-muted' : 'text-muted'
          }`}
        >
          {annotation}
        </span>
      )}
    </div>
  );
}

type MagneticProps = {
  children: ReactNode;
  className?: string;
  href?: string;
  onClick?: () => void;
  cursor?: string;
  ariaLabel?: string;
  external?: boolean;
  disabled?: boolean;
};

/** Button/link that leans toward the pointer. */
export function Magnetic({ children, className = '', href, onClick, cursor, ariaLabel, external, disabled }: MagneticProps) {
  const ref = useRef<HTMLElement>(null);
  const move = (e: MouseEvent) => {
    const el = ref.current;
    if (!el || disabled) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width / 2) * 0.25;
    const y = (e.clientY - r.top - r.height / 2) * 0.35;
    el.style.transform = `translate(${x}px, ${y}px)`;
  };
  const leave = () => {
    if (ref.current) ref.current.style.transform = '';
  };
  const common = {
    className: `inline-flex items-center transition-transform duration-300 ease-out ${className}`,
    onMouseMove: move,
    onMouseLeave: leave,
    'data-cursor': cursor,
    'aria-label': ariaLabel,
  };
  if (href && !disabled) {
    return (
      <a ref={ref as React.RefObject<HTMLAnchorElement>} href={href} {...common} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        {children}
      </a>
    );
  }
  return (
    <button ref={ref as React.RefObject<HTMLButtonElement>} type="button" onClick={onClick} disabled={disabled} {...common}>
      {children}
    </button>
  );
}
