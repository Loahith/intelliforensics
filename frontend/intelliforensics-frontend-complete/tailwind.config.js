/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#050a14",
          900: "#0b1220",
          800: "#111a2e",
          700: "#1e293b",
          600: "#2b3a55",
          500: "#475569",
          400: "#7c8ea6",
          300: "#a8b6c9",
          200: "#d4dceb",
          100: "#f1f5f9",
        },
        signal: {
          DEFAULT: "#14b8a6",
          dim: "#2dd4bf",
          glow: "#5eead4",
        },
        cyber: {
          blue: "#38bdf8",
          violet: "#a78bfa",
          purple: "#8b5cf6",
        },
        danger: "#fb7185",
        warn: "#fbbf24",
      },
      fontFamily: {
        display: ["Space Grotesk", "Inter", "sans-serif"],
        body: ["Inter", "sans-serif"],
        mono: ["IBM Plex Mono", "monospace"],
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(148, 163, 184, 0.08), 0 8px 24px -8px rgba(0, 0, 0, 0.45)",
        card: "0 0 0 1px rgba(45, 212, 191, 0.22), 0 10px 30px -10px rgba(20, 184, 166, 0.28)",
        teal: "0 0 24px rgba(20, 184, 166, 0.35)",
      },
    },
  },
  plugins: [],
};
