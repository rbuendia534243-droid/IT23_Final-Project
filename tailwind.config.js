/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        umMaroon: "#7B1113",
        umDarkMaroon: "#4D0A0B",
        umDeepBg: "#140203",
        umGold: "#F59E0B",
      }
    },
  },
  plugins: [],
}