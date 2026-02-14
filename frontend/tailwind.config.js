/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#f0f5ff",
          100: "#e0eaff",
          500: "#4f6ef7",
          600: "#3b5ee5",
          700: "#2d4fd3",
        },
        accent: "#f59e0b",
      },
    },
  },
  plugins: [],
};
