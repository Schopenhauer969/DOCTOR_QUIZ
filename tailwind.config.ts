import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter Variable"', "ui-sans-serif", "system-ui", "sans-serif"],
        display: ['"Fraunces Variable"', "ui-serif", "Georgia", "serif"],
      },
      colors: {
        bg: "rgb(var(--bg) / <alpha-value>)",
        surface: "rgb(var(--surface) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        muted: "rgb(var(--muted) / <alpha-value>)",
        line: "rgb(var(--line) / <alpha-value>)",
        violet: {
          400: "#a78bfa", 500: "#8b5cf6", 600: "#7c3aed", 700: "#6d28d9",
        },
        teal: {
          300: "#5eead4", 400: "#2dd4bf", 500: "#14b8a6", 600: "#0d9488",
        },
        good: "rgb(var(--good) / <alpha-value>)",
        bad: "rgb(var(--bad) / <alpha-value>)",
      },
      boxShadow: {
        glow: "0 0 0 1px rgb(var(--line) / 0.6), 0 10px 40px -12px rgb(124 58 237 / 0.35)",
        card: "0 1px 0 0 rgb(255 255 255 / 0.04) inset, 0 20px 50px -24px rgb(0 0 0 / 0.5)",
      },
      keyframes: {
        float1: { "0%,100%": { transform: "translate3d(0,0,0) scale(1)" }, "50%": { transform: "translate3d(6%,8%,0) scale(1.12)" } },
        float2: { "0%,100%": { transform: "translate3d(0,0,0) scale(1)" }, "50%": { transform: "translate3d(-8%,-6%,0) scale(1.08)" } },
        shake: {
          "0%,100%": { transform: "translateX(0)" },
          "20%": { transform: "translateX(-7px)" }, "40%": { transform: "translateX(6px)" },
          "60%": { transform: "translateX(-4px)" }, "80%": { transform: "translateX(3px)" },
        },
        shimmer: { "100%": { transform: "translateX(100%)" } },
      },
      animation: {
        float1: "float1 22s ease-in-out infinite",
        float2: "float2 28s ease-in-out infinite",
        shake: "shake 0.45s cubic-bezier(.36,.07,.19,.97)",
      },
    },
  },
  plugins: [],
};
export default config;
