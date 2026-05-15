/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'navy-bg': '#0D1B3E',
        'light-text': '#C8D8F8',
        'moringa-orange': '#E8642C',
      }
    },
  },
  plugins: [],
}
