/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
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
