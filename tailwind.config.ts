import { join } from 'node:path';
import type { Config } from 'tailwindcss';

// Content globs are resolved against this file's own directory rather than the
// process cwd, so the build produces identical CSS whether Next is started from
// the project root, a monorepo root, or a parent directory.
const here = __dirname;

const config: Config = {
  content: [
    join(here, 'app/**/*.{ts,tsx}'),
    join(here, 'components/**/*.{ts,tsx}'),
    join(here, 'lib/**/*.{ts,tsx}')
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f2f5fa',
          100: '#e2e9f4',
          200: '#c6d4e9',
          300: '#9bb3d6',
          400: '#688bbe',
          500: '#466ca4',
          600: '#365489',
          700: '#2c446f',
          800: '#233757',
          900: '#111f38',
          950: '#0a1424'
        },
        found: {
          50: '#eefbf3',
          100: '#d6f5e2',
          500: '#12a150',
          600: '#0d8442',
          700: '#0b6836'
        },
        pending: {
          50: '#fff8ec',
          100: '#ffedcc',
          500: '#c77700',
          600: '#a35f00',
          700: '#7f4a00'
        },
        danger: {
          50: '#fef3f2',
          100: '#fee2e0',
          500: '#c0362c',
          600: '#9d2a22',
          700: '#7c211a'
        }
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif']
      },
      borderRadius: {
        card: '0.75rem'
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        },
        'bar-sweep': {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(400%)' }
        }
      },
      animation: {
        'fade-up': 'fade-up 260ms ease-out both',
        'bar-sweep': 'bar-sweep 1.4s ease-in-out infinite'
      }
    }
  },
  plugins: []
};

export default config;
