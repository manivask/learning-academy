import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f1f5fa',
          100: '#dce5f2',
          200: '#b9cbe6',
          300: '#8ba8d3',
          400: '#5d81bd',
          500: '#395d9c',
          600: '#27467e',
          700: '#1b3564',
          800: '#14294f',
          900: '#0F2040',
          950: '#091429',
        },
        sprout: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16A34A',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
        },
        teal: {
          50: '#effcfb',
          100: '#d7f7f6',
          200: '#b3efee',
          300: '#7ee1df',
          400: '#3ecbc9',
          500: '#0EA5A4',
          600: '#0c8e8d',
          700: '#0f7271',
          800: '#115b5b',
          900: '#134a4a',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        heading: ['var(--font-sora)', 'var(--font-jakarta)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 30px -12px rgba(15, 32, 64, 0.14)',
        card: '0 4px 20px -4px rgba(15, 32, 64, 0.08)',
      },
    },
  },
  plugins: [],
};

export default config;
