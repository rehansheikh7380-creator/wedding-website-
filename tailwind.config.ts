import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ["var(--font-cormorant)", "Cormorant Garamond", "Georgia", "serif"],
        display: ["var(--font-playfair)", "Playfair Display", "Georgia", "serif"],
        script: ["var(--font-great-vibes)", "Great Vibes", "cursive"],
        sans: ["var(--font-plus-jakarta)", "Plus Jakarta Sans", "system-ui", "sans-serif"],
      },
      colors: {
        ivory: "#FCF9F5",
        champagne: "#F4EDE3",
        gold: {
          50: "#FBF7EC",
          100: "#F5EBCE",
          200: "#EAD49B",
          300: "#DCB969",
          400: "#C8A252",
          500: "#B0893C",
          600: "#8F6B2C",
          700: "#6F5122",
        },
        lavender: {
          50: "#F8F4FC",
          100: "#EFE6F8",
          200: "#E0CEF2",
          300: "#C9AAE6",
          400: "#A87BD1",
          500: "#7E52A8",
          700: "#4A2C5E",
          900: "#2E1A3D",
        },
        sage: {
          50: "#F3F7F4",
          100: "#E3ECE5",
          200: "#C7DACB",
          300: "#A1BFA9",
          400: "#739B7E",
          500: "#4F755A",
          700: "#2E4A3E",
          900: "#1C2F27",
        },
        peach: {
          50: "#FEF6F2",
          100: "#FCEAE0",
          200: "#F8D1BE",
          300: "#F0B092",
          400: "#DF8663",
          500: "#B85C45",
          700: "#6B2D38",
          900: "#421A22",
        },
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: "0.7", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.04)" },
        },
        eqBar: {
          "0%, 100%": { height: "25%" },
          "50%": { height: "100%" },
        },
      },
      animation: {
        float: "float 5s ease-in-out infinite",
        shimmer: "shimmer 3s linear infinite",
        "pulse-soft": "pulseSoft 3s ease-in-out infinite",
        eq1: "eqBar 0.8s ease-in-out infinite",
        eq2: "eqBar 0.65s ease-in-out 0.15s infinite",
        eq3: "eqBar 0.9s ease-in-out 0.3s infinite",
      },
    },
  },
  plugins: [],
};

export default config;
