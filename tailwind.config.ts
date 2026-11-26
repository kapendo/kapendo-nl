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
        kapendo: {
          charcoal: "#111618",
          slate: "#1B2326",
          forest: "#1E3A2F",
          emerald: "#2A5C46",
          gold: "#C5A059",
          goldLight: "#D8BA7D",
          goldDark: "#9E7B38",
          cream: "#F8F7F4",
          stone: "#EAE7E0",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};
export default config;
