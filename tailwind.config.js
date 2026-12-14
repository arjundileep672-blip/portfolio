/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        /* Preserved darkroom tokens used by untouched src/scenes/** WebGL simulations */
        ink: { DEFAULT: '#080A08', 2: '#111411', 3: '#181C17' },
        bone: '#F2F2EA',
        acid: { DEFAULT: '#C5FF55', dim: '#8FBF3A' },
        muted: '#858B80',
        line: '#282D27',
        paper: {
          DEFAULT: '#ECECE4',
          2: '#E1E1D7',
          ink: '#0A0C0A',
          muted: '#565C52',
          line: '#C8C8BD',
          accent: '#365300',
        },
        /* Burgundy Noir + Warm Ivory editorial exhibition palette */
        noir: {
          bg: '#160D13',
          plum: '#1B0F17',
          wine: '#321B28',
          elevated: '#422B38',
          burgundy: '#1E1019',
          deep: '#100A0E',
          ivory: '#F1E8E7',
          ivory2: '#E6D9D8',
          rose: '#D97796',
          roseHover: '#E9A3B8',
          roseDim: '#B85D7A',
          roseDeep: '#8C3051',
          text: '#24141D',
          secondary: '#BFAEB6',
          muted: '#BFAEB6',
          ivoryMuted: '#634857',
          line: '#422836',
          wineLine: '#553245',
          ivoryLine: '#D1BEC5',
        },
      },
      fontFamily: {
        display: ['Unbounded', 'system-ui', 'sans-serif'],
        sans: ['"Inter Tight"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      letterSpacing: { tightest: '-0.06em' },
      keyframes: {
        blink: { '0%,49%': { opacity: '1' }, '50%,100%': { opacity: '0' } },
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
        pulseDot: { '0%,100%': { opacity: '1' }, '50%': { opacity: '0.3' } },
        scrollcue: {
          '0%': { transform: 'translateY(-100%)', opacity: '0' },
          '30%': { opacity: '1' },
          '100%': { transform: 'translateY(280%)', opacity: '0' },
        },
      },
      animation: {
        blink: 'blink 1s steps(1) infinite',
        marquee: 'marquee 40s linear infinite',
        pulseDot: 'pulseDot 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
