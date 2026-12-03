/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        maroon: {
          50: '#fdf2f4',
          100: '#fbe6e9',
          200: '#f5cfd6',
          300: '#eca7b4',
          400: '#df748b',
          500: '#cc4564',
          600: '#ab2a4b',
          700: '#8a1c39',
          800: '#6b111f',
          900: '#4a0e17',
          950: '#2b060c',
        },
        gold: {
          100: '#fbf3d5',
          200: '#f6e3a8',
          300: '#f0cf72',
          400: '#e8b948',
          500: '#d4af37',
          600: '#b88b23',
          700: '#92691b',
          800: '#76521b',
        },
        ivory: {
          50: '#fffdf9',
          100: '#fdf8ee',
          200: '#f7ebd4',
          300: '#eedab2',
        },
      },
      fontFamily: {
        display: ['"Cinzel Decorative"', '"Cormorant Garamond"', 'serif'],
        serif: ['"Cormorant Garamond"', '"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        gujaratiSerif: ['"Noto Serif Gujarati"', '"Noto Sans Gujarati"', 'serif'],
        gujaratiSans: ['"Noto Sans Gujarati"', '"Anek Gujarati"', 'sans-serif'],
        anek: ['"Anek Gujarati"', '"Noto Sans Gujarati"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
