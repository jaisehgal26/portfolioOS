import type { Config } from "tailwindcss";

/**
 * Warm, editorial, premium light-first theme.
 * Color tokens are RGB channel triplets in globals.css so Tailwind alpha
 * modifiers work (bg-accent/10, text-muted/70, …) and theme via .dark.
 */
const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx,mdx}",
    "./components/**/*.{ts,tsx,mdx}",
    "./data/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "rgb(var(--bg) / <alpha-value>)",
        surface: {
          DEFAULT: "rgb(var(--surface) / <alpha-value>)",
          2: "rgb(var(--surface-2) / <alpha-value>)",
        },
        line: {
          DEFAULT: "rgb(var(--line) / <alpha-value>)",
          strong: "rgb(var(--line-strong) / <alpha-value>)",
        },
        ink: "rgb(var(--ink) / <alpha-value>)",
        muted: "rgb(var(--muted) / <alpha-value>)",
        faint: "rgb(var(--faint) / <alpha-value>)",
        accent: "rgb(var(--accent) / <alpha-value>)",
        blue: "rgb(var(--blue) / <alpha-value>)",
        violet: "rgb(var(--violet) / <alpha-value>)",
        mint: "rgb(var(--mint) / <alpha-value>)",
        amber: "rgb(var(--amber) / <alpha-value>)",
        danger: "rgb(var(--danger) / <alpha-value>)",
      },
      // text-* uses the darker ink shades so coloured text passes WCAG AA.
      textColor: {
        accent: "rgb(var(--accent-ink) / <alpha-value>)",
        blue: "rgb(var(--blue-ink) / <alpha-value>)",
        violet: "rgb(var(--violet-ink) / <alpha-value>)",
        mint: "rgb(var(--mint-ink) / <alpha-value>)",
        amber: "rgb(var(--amber-ink) / <alpha-value>)",
        danger: "rgb(var(--danger-ink) / <alpha-value>)",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      fontSize: {
        "display-hero": ["4.5rem", { lineHeight: "0.95", letterSpacing: "-0.03em" }],
        "display-xl": ["3rem", { lineHeight: "1.05", letterSpacing: "-0.025em" }],
        "display-lg": ["2.25rem", { lineHeight: "1.1", letterSpacing: "-0.02em" }],
        "display-md": ["1.5rem", { lineHeight: "1.15", letterSpacing: "-0.015em" }],
        "display-sm": ["1.125rem", { lineHeight: "1.25", letterSpacing: "-0.01em" }],
      },
      letterSpacing: {
        label: "0.18em",
        "label-wide": "0.24em",
      },
      lineHeight: {
        prose: "1.7",
      },
      maxWidth: {
        content: "72rem",
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.75rem",
      },
      transitionTimingFunction: {
        spring: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        "float-slow": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-16px)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        "gradient-drift": {
          "0%, 100%": { transform: "translate3d(0,0,0) scale(1)" },
          "50%": { transform: "translate3d(2%, -2%, 0) scale(1.06)" },
        },
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "pulse-dot": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.35" },
        },
        "typing-dot": {
          "0%, 60%, 100%": { transform: "translateY(0)", opacity: "0.4" },
          "30%": { transform: "translateY(-3px)", opacity: "1" },
        },
        snowfall: {
          from: { transform: "translate3d(0, -10px, 0)" },
          to: { transform: "translate3d(var(--snow-drift), 100vh, 0)" },
        },
        "snow-bank": {
          from: { transform: "translateY(100%)" },
          to: { transform: "translateY(0)" },
        },
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        "float-slow": "float-slow 8s ease-in-out infinite",
        shimmer: "shimmer 1.8s ease-in-out infinite",
        "gradient-drift": "gradient-drift 18s ease-in-out infinite",
        "fade-in": "fade-in 0.6s ease forwards",
        "pulse-dot": "pulse-dot 1.6s ease-in-out infinite",
        "typing-dot": "typing-dot 1.2s ease-in-out infinite",
        snowfall: "snowfall 20s linear infinite",
        "snow-bank": "snow-bank 60s ease-out both",
      },
    },
  },
  plugins: [],
};

export default config;
