import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#effdf5",
          100: "#d9fbe7",
          200: "#b4f5d0",
          300: "#7aeaad",
          400: "#3fd584",
          500: "#17bc66",
          600: "#0c9b52",
          700: "#0c7b44",
          800: "#0e6138",
          900: "#0d5030",
          950: "#032d1a",
        },
        ink: {
          50: "#f7f8f9",
          100: "#eef0f2",
          200: "#dde1e6",
          300: "#c2c8d0",
          400: "#9099a3",
          500: "#6b7480",
          600: "#4e5660",
          700: "#3b424c",
          800: "#272c34",
          900: "#171a20",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(16,24,40,0.04), 0 1px 3px rgba(16,24,40,0.06)",
        pop: "0 10px 30px rgba(16,24,40,0.08), 0 4px 10px rgba(16,24,40,0.06)",
      },
      borderRadius: {
        xl: "14px",
        "2xl": "20px",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
