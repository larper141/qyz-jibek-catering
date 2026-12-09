/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#F5EFE6',
        ivory: '#FBF7F1',
        beige: '#EADFCE',
        sand: '#D8C6B0',
        gold: {
          DEFAULT: '#C39D63',
          light: '#E2C58F',
          dark: '#99743D',
          muted: '#EFE3CD',
        },
        wine: '#942325',
        espresso: '#261B17',
        cocoa: '#4A352C',
        umber: '#766458',
        obsidian: '#1F1411',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Jost"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        luxury: '0 22px 55px -18px rgba(38, 27, 23, 0.14)',
        'luxury-sm': '0 10px 30px -12px rgba(38, 27, 23, 0.10)',
        gold: '0 14px 36px -10px rgba(195, 157, 99, 0.38)',
      },
      transitionTimingFunction: {
        luxury: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(22px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slow-zoom': {
          '0%': { transform: 'scale(1.06)' },
          '100%': { transform: 'scale(1)' },
        },
        float: {
          '0%, 100%': { transform: 'translate(-50%, 0px)' },
          '50%': { transform: 'translate(-50%, -10px)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '0.82', transform: 'scale(1)' },
          '50%': { opacity: '0.96', transform: 'scale(1.03)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.9s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'slow-zoom': 'slow-zoom 14s ease-out forwards',
        float: 'float 7s ease-in-out infinite',
        marquee: 'marquee 32s linear infinite',
        'pulse-soft': 'pulse-soft 6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
