/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        obsidian: {
          DEFAULT: '#09090B',
          elevated: '#111114',
          surface: '#16161A',
          hover: '#1D1D22',
        },
        accent: {
          DEFAULT: '#F59E0B',
          light: '#D97706',
          soft: 'rgba(245, 158, 11, 0.12)',
        },
      },
      letterSpacing: {
        display: '-0.03em',
        tightish: '-0.015em',
      },
      boxShadow: {
        ambient: '0 24px 60px -15px rgba(0, 0, 0, 0.45), 0 8px 20px -8px rgba(0, 0, 0, 0.25)',
        'ambient-light': '0 20px 50px -16px rgba(15, 23, 42, 0.08), 0 4px 14px -4px rgba(15, 23, 42, 0.04)',
        dock: '0 20px 50px -12px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255, 255, 255, 0.08) inset',
        'dock-light': '0 20px 50px -12px rgba(15, 23, 42, 0.14), 0 0 0 1px rgba(255, 255, 255, 0.8) inset',
      },
    },
  },
  plugins: [],
};
