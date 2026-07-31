/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef4ff',
          100: '#dbe6fe',
          200: '#bdd1fe',
          300: '#8fb2fd',
          400: '#5a8bfa',
          500: '#3566f2',
          600: '#2447e6',
          700: '#1d37c2',
          800: '#1c319b',
          900: '#1c2f7a',
        },
      },
    },
  },
  plugins: [],
}
