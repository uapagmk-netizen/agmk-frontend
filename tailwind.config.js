/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class', // <--- ENG ASOSIY QATOR! (html tegiga 'dark' tushsa ishlaydi)
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        corpBlue: '#1e3a5f',
        corpGold: '#c5a059',
      },
    },
  },
  plugins: [],
}