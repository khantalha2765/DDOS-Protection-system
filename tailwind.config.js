module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          500: 'rgb(var(--color-primary)',
        },
        secondary: {
          600: 'rgb(var(--color-secondary))',
        }
      }
    },
  },
  plugins: [],
}