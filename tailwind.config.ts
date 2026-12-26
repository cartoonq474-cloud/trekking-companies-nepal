import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}", "./content/**/*.{md,mdx}"],
  theme: {
    extend: {
      colors: {
        slateBrand: "var(--tcn-slate-950)",
        slateDeep: "var(--tcn-slate-900)",
        tealBrand: "var(--tcn-teal-700)",
        tealHover: "var(--tcn-teal-800)",
        ochreData: "var(--tcn-ochre-600)",
        canvas: "var(--surface-canvas)",
        card: "var(--surface-card)",
        subtleBorder: "var(--border-subtle)",
        inkPrimary: "var(--ink-primary)",
        inkSecondary: "var(--ink-secondary)",
        inkMuted: "var(--ink-muted)",
      },
      fontFamily: {
        heading: ["var(--font-plus-jakarta)", "system-ui", "sans-serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "ui-monospace", "monospace"],
        serif: ["var(--font-source-serif)", "Georgia", "serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(15, 41, 66, 0.04), 0 1px 3px rgba(15, 41, 66, 0.06)",
        cardHover: "0 6px 18px rgba(15, 41, 66, 0.08)",
        tray: "0 -4px 20px rgba(15, 41, 66, 0.12)",
      },
    },
  },
  plugins: [],
};

export default config;
