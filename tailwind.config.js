/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Brand palette — soft & elegant
        blush: {
          50: "#fff5f7",
          100: "#ffe0e8",
          200: "#ffb3c6",
          300: "#ff7096",
          400: "#ff4d79",
          500: "#e8184e",
          600: "#c4133f",
        },
        gold: {
          50: "#fffbeb",
          100: "#fef3c7",
          200: "#fde68a",
          300: "#fcd34d",
          400: "#fbbf24",
          500: "#d97706",
          600: "#b45309",
        },
        cream: "#fdf8f3",
        parchment: "#f5efe6",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ['"Playfair Display"', "Georgia", "serif"],
      },
      screens: {
        xs: "375px",
      },
      boxShadow: {
        soft: "0 1px 6px 0 rgba(0,0,0,0.06)",
      },
    },
  },
  plugins: [],
};
