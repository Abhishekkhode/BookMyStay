/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        premium: {
          dark: '#030712',      // Deep black/grey
          card: '#0f172a',      // Slate-900 for cards
          border: '#1e293b',    // Slate-800 for borders
          gold: {
            light: '#fde047',   // Yellow-300
            DEFAULT: '#fbbf24', // Amber-400 (Golden accent)
            dark: '#d97706',    // Amber-600
          },
          indigo: {
            light: '#818cf8',
            DEFAULT: '#6366f1',
            dark: '#4f46e5',
          }
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Outfit', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
