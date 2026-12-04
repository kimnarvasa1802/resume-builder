/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/app/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      // Design: ink, paper and a highlighter (see NOTES.md, "Design")
      colors: {
        ink: "#1C2541",
        desk: "#ECEFF4",
        paper: "#FFFFFF",
        highlight: "#FFE15C",
        redpen: "#B3261E",
        pencil: "#545E72",
        rule: "#D3D9E3",
      },
      fontFamily: {
        sans: ["var(--font-ui)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
      },
    },
  },
  corePlugins: {
    aspectRatio: false,
  },
  plugins: [
    require("tailwind-scrollbar")({ nocompatible: true }),
    require("@tailwindcss/aspect-ratio"),
  ],
};
