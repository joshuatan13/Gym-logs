/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          900: "#0a0a0d",
          800: "#101015",
          700: "#16161d",
          600: "#1d1d26",
          500: "#272732",
        },
        line: "#2a2a35",
        fog: {
          DEFAULT: "#e9e9ef",
          dim: "#9a9aa8",
          faint: "#6b6b79",
        },
        lime: {
          DEFAULT: "#cdff4a",
          soft: "#b6e63f",
        },
        ember: "#ff7a4d",
        cool: "#5ec8ff",
      },
      fontFamily: {
        sans: [
          "Inter var",
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "sans-serif",
        ],
        display: ["Space Grotesk", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      borderRadius: {
        xl2: "1.25rem",
      },
      boxShadow: {
        card: "0 1px 0 0 rgba(255,255,255,0.03) inset, 0 8px 24px -12px rgba(0,0,0,0.6)",
      },
    },
  },
  plugins: [],
};
