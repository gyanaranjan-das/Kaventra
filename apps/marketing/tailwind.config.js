/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#6D3DF5',
          dark: '#15172A',
        },
      },
    },
  },
  plugins: [],
};
