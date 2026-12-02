/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary: {
          DEFAULT: '#315EF5',
          hover: '#244BD8',
          light: '#EEF3FF',
        },
        navy: {
          DEFAULT: '#172033',
          muted: '#475569',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          warm: '#FAF9F6',
          subtle: '#F8FAFC',
        },
      },
      boxShadow: {
        card: '0 1px 3px rgba(23, 32, 51, 0.04), 0 1px 2px rgba(23, 32, 51, 0.03)',
        elevated: '0 10px 30px -10px rgba(23, 32, 51, 0.10)',
      },
      borderRadius: {
        card: '14px',
      },
    },
  },
  plugins: [],
};
