/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        zinc: {
          950: '#09090B',
          900: '#121215',
          850: '#18181B',
          800: '#27272A',
          700: '#3F3F46',
          400: '#A1A1AA',
        },
        brand: {
          500: '#6366F1', // Indigo accent
          600: '#4F46E5',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}
