import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        space: {
          950: "#020810",
          900: "#050B18",
          800: "#0D1526",
          700: "#162035",
        },
        gold: {
          300: "#F5E6C8",
          400: "#E8CC80",
          500: "#C9A84C",
          700: "#8B6914",
        },
        cyan: {
          400: "#22D3EE",
          500: "#00D4FF",
        },
        purple: {
          400: "#A78BFA",
          500: "#8B5CF6",
          600: "#7C3AED",
        },
        star: {
          blue: "#93C5FD",
          white: "#F5F5F5",
          yellow: "#FDE68A",
          orange: "#FCA86B",
          red: "#FCA5A5",
        },
      },
      fontFamily: {
        heading: ["var(--font-cinzel)", "serif"],
        body: ["var(--font-libre)", "serif"],
        accent: ["var(--font-cormorant)", "serif"],
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out forwards',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'flash': 'flash 1.5s cubic-bezier(0.4, 0, 0.2, 1) forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        flash: {
          '0%': { opacity: '0' },
          '10%': { opacity: '1', backgroundColor: 'rgba(255, 255, 255, 1)' },
          '100%': { opacity: '0', backgroundColor: 'rgba(255, 255, 255, 0)' },
        }
      }
    },
  },
  plugins: [],
};
export default config;
