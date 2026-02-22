import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        body: ['DM Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        border: "rgba(34,211,238,0.1)",
        input: "#141e2d",
        ring: "#22d3ee",
        background: "#080c10",
        foreground: "#f1f5f9",
        primary: {
          DEFAULT: "#22d3ee",
          foreground: "#080c10",
          glow: "#06b6d4",
        },
        secondary: {
          DEFAULT: "#f59e0b",
          foreground: "#080c10",
        },
        destructive: {
          DEFAULT: "#ef4444",
          foreground: "#f1f5f9",
        },
        muted: {
          DEFAULT: "#141e2d",
          foreground: "#64748b",
        },
        accent: {
          DEFAULT: "#141e2d",
          foreground: "#f1f5f9",
        },
        popover: {
          DEFAULT: "#141e2d",
          foreground: "#f1f5f9",
        },
        card: {
          DEFAULT: "#0f1620",
          foreground: "#f1f5f9",
        },
        sidebar: {
          DEFAULT: "#080c10",
          foreground: "#f1f5f9",
          primary: "#22d3ee",
          "primary-foreground": "#080c10",
          accent: "#141e2d",
          "accent-foreground": "#f1f5f9",
          border: "rgba(34,211,238,0.1)",
          ring: "#22d3ee",
        },
        // AQI status colors
        aqi: {
          good: "#22c55e",
          moderate: "#eab308",
          sensitive: "#f97316",
          unhealthy: "#ef4444",
          veryUnhealthy: "#8b5cf6",
          hazardous: "#7c2d12",
        },
        surface: {
          DEFAULT: "#0f1620",
          elevated: "#141e2d",
          deep: "#080c10",
        },
        cyan: {
          DEFAULT: "#22d3ee",
          50: "#ecfeff",
          100: "#cffafe",
          200: "#a5f3fc",
          300: "#67e8f9",
          400: "#22d3ee",
          500: "#06b6d4",
          600: "#0891b2",
          700: "#0e7490",
          800: "#155e75",
          900: "#164e63",
        },
        amber: {
          DEFAULT: "#f59e0b",
          50: "#fffbeb",
          100: "#fef3c7",
          200: "#fde68a",
          300: "#fcd34d",
          400: "#fbbf24",
          500: "#f59e0b",
          600: "#d97706",
          700: "#b45309",
          800: "#92400e",
          900: "#78350f",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        card: "16px",
        input: "10px",
        btn: "8px",
      },
      boxShadow: {
        "glow-cyan": "0 0 20px rgba(34,211,238,0.2), 0 0 60px rgba(34,211,238,0.08)",
        "glow-amber": "0 0 20px rgba(245,158,11,0.2), 0 0 60px rgba(245,158,11,0.08)",
        "glow-red": "0 0 20px rgba(239,68,68,0.25), 0 0 60px rgba(239,68,68,0.1)",
        "glow-green": "0 0 20px rgba(34,197,94,0.2), 0 0 60px rgba(34,197,94,0.08)",
        "glow-purple": "0 0 20px rgba(139,92,246,0.2), 0 0 60px rgba(139,92,246,0.08)",
        "card": "0 4px 24px rgba(0,0,0,0.4)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "fadeUp": {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "slideRight": {
          "0%": { opacity: "0", transform: "translateX(30px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        "countUp": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "pulseGlow": {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: "0.5", transform: "scale(1.4)" },
        },
        "radarPulse": {
          "0%": { opacity: "0.8", transform: "scale(0.5)" },
          "100%": { opacity: "0", transform: "scale(2.5)" },
        },
        "gaugeSweep": {
          "0%": { strokeDashoffset: "283" },
          "100%": { strokeDashoffset: "0" },
        },
        "toastSlide": {
          "0%": { opacity: "0", transform: "translateX(100%)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-up": "fadeUp 0.5s ease forwards",
        "slide-right": "slideRight 0.4s ease forwards",
        "pulse-glow": "pulseGlow 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "radar-pulse": "radarPulse 3s ease-out infinite",
        "toast-slide": "toastSlide 0.3s ease forwards",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
