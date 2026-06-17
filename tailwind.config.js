/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        "bg-primary": "#0a0e1a",
        "bg-secondary": "#1a2238",
        "bg-card": "rgba(26, 34, 56, 0.7)",
        "accent-orange": "#FF8C42",
        "accent-gold": "#FFD166",
        "accent-red": "#EF476F",
        "accent-green": "#06D6A0",
        "accent-blue": "#4ECDC4",
        "text-primary": "#F1FAEE",
        "text-secondary": "#8892b0",
        "text-muted": "#5a6478",
        "border-glow": "rgba(255, 140, 66, 0.3)",
      },
      fontFamily: {
        display: ['"Orbitron"', '"Noto Sans SC"', "sans-serif"],
        mono: ['"JetBrains Mono"', '"SF Mono"', "monospace"],
        sans: ['"Noto Sans SC"', '"PingFang SC"', "sans-serif"],
      },
      animation: {
        "pulse-glow": "pulseGlow 2s ease-in-out infinite",
        float: "float 3s ease-in-out infinite",
        marquee: "marquee 20s linear infinite",
        fadeInUp: "fadeInUp 0.6s ease-out forwards",
        breath: "breath 3s ease-in-out infinite",
        "spin-slow": "spin 20s linear infinite",
      },
      keyframes: {
        pulseGlow: {
          "0%, 100%": {
            boxShadow:
              "0 0 10px rgba(255, 140, 66, 0.3), 0 0 20px rgba(255, 140, 66, 0.1)",
          },
          "50%": {
            boxShadow:
              "0 0 20px rgba(255, 140, 66, 0.6), 0 0 40px rgba(255, 140, 66, 0.2)",
          },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        marquee: {
          "0%": { transform: "translateY(0)" },
          "100%": { transform: "translateY(-50%)" },
        },
        fadeInUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        breath: {
          "0%, 100%": { opacity: "0.6" },
          "50%": { opacity: "1" },
        },
      },
      boxShadow: {
        "glow-orange": "0 0 15px rgba(255, 140, 66, 0.4)",
        "glow-gold": "0 0 15px rgba(255, 209, 102, 0.4)",
        "glow-green": "0 0 15px rgba(6, 214, 160, 0.4)",
        card: "0 4px 24px rgba(0, 0, 0, 0.4)",
      },
      backgroundImage: {
        "grid-pattern":
          "linear-gradient(rgba(255, 140, 66, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 140, 66, 0.05) 1px, transparent 1px)",
        "gradient-radial":
          "radial-gradient(ellipse at center, rgba(255, 140, 66, 0.1) 0%, transparent 70%)",
      },
    },
  },
  plugins: [],
};
