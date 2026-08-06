/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        jan: '#FF6B6B', feb: '#FF8E72', mar: '#FFD93D', apr: '#6BCB77',
        may: '#4D96FF', jun: '#9B59B6', jul: '#FF6B6B', aug: '#FF8E72',
        sep: '#FFD93D', oct: '#6BCB77', nov: '#4D96FF', dec: '#9B59B6',
      },
    },
  },
  plugins: [],
}
