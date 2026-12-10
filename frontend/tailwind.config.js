/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        obsidian: {
          950: '#07070b',
          900: '#0c0d14',
          850: '#11121c',
          800: '#161824',
          700: '#1f2233',
        },
        coral: {
          400: '#ff8a6b',
          500: '#ff6b4a',
          600: '#e85132',
        },
        brand: {
          50: '#eef2ff',
          100: '#e0e7ff',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          900: '#312e81',
        },
      },
      boxShadow: {
        glow: '0 0 40px -10px rgba(139, 92, 246, 0.35)',
        'glow-coral': '0 0 40px -10px rgba(255, 107, 74, 0.35)',
        glass: '0 24px 60px -15px rgba(0, 0, 0, 0.7)',
      },
      backgroundImage: {
        'radial-spotlight':
          'radial-gradient(60% 50% at 50% 0%, rgba(99, 102, 241, 0.16) 0%, rgba(255, 107, 74, 0.06) 45%, rgba(7, 7, 11, 0) 100%)',
      },
    },
  },
  plugins: [],
};
