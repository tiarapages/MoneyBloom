import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: "#FFF9F1",
        pink: {
          DEFAULT: "#DA74A3",
          light: "#EDA5C3",
          dark: "#B85580",
        },
        sage: {
          DEFAULT: "#C9CE67",
          light: "#DDE086",
          dark: "#A8AE46",
        },
        sun: {
          DEFAULT: "#F4D77A",
          light: "#FAE9AA",
          dark: "#D4B04A",
        },
        sky: {
          DEFAULT: "#BFD1F4",
          light: "#D8E5FA",
          dark: "#8DAEE8",
        },
        poppy: {
          DEFAULT: "#F88B53",
          light: "#FAAБ7B",
          dark: "#D46A2E",
        },
        plum: {
          DEFAULT: "#6D3A52",
          light: "#8D5A72",
          dark: "#4D2A3A",
        },
      },
      fontFamily: {
        poppins: ["Poppins", "sans-serif"],
        nunito: ["Nunito", "sans-serif"],
        sans: ["Nunito", "sans-serif"],
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.5rem",
        "3xl": "2rem",
        "4xl": "2.5rem",
      },
      boxShadow: {
        soft: "0 2px 15px -3px rgba(0, 0, 0, 0.07), 0 10px 20px -2px rgba(0, 0, 0, 0.04)",
        card: "0 4px 24px -4px rgba(109, 58, 82, 0.12)",
        bloom: "0 8px 32px -8px rgba(218, 116, 163, 0.25)",
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-in-out",
        "slide-up": "slideUp 0.3s ease-out",
        "bounce-gentle": "bounceGentle 2s infinite",
        float: "float 3s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        bounceGentle: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-5px)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px) rotate(0deg)" },
          "50%": { transform: "translateY(-10px) rotate(5deg)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
