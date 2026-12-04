/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/app/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      // Design: ink, paper and a highlighter (see NOTES.md, "Design")
      colors: {
        // Dark: an ink desk at night. "paper" is the dark sheet each section sits on;
        // the resume preview itself stays a real white page.
        ink: "#E8ECF4", // main text (chalk on ink)
        desk: "#0E1525", // page background
        paper: "#172038", // section sheets
        highlight: "#FFE15C", // main actions, matched keywords, current page
        onhighlight: "#1C2541", // text on highlighter yellow
        redpen: "#FF8A8A", // missing keywords and errors
        pencil: "#A6B0C6", // secondary text
        rule: "#2C3858", // borders and dividers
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
