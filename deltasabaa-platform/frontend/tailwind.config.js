/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        tactical: {
          900: '#0B1424', 800: '#111D32', 700: '#1E3454', 600: '#2A4A73', 500: '#3B6A9E',
          gold: '#B89452', 'gold-light': '#D4B87A',
          alert: '#DC2626', warning: '#F59E0B', success: '#10B981',
        }
      },
      fontFamily: { mono: ['JetBrains Mono', 'monospace'] }
    },
  },
  plugins: [],
}
