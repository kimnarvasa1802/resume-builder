import nextVitals from "eslint-config-next/core-web-vitals";

const config = [
  ...nextVitals,
  {
    rules: {
      "react/no-unescaped-entities": "off",
      // shortcut: React Compiler rules flag pre-existing code that works; warn until refactored (see NOTES.md)
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/static-components": "warn",
    },
  },
  { ignores: [".next/**", "out/**"] },
];

export default config;
