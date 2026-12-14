const defaultTheme = require("tailwindcss/defaultTheme");

/** @type {import("tailwindcss").Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Enamel station board in IU blue
        enamel: {
          DEFAULT: "#0A3A82",
          deep: "#072C63",
          line: "#2B5296",
          soft: "#3E64A6",
          muted: "#9FB4DA",
          frost: "#C9D6EE",
        },
        signal: { DEFAULT: "#F2C230", deep: "#B88A00" },
        paper: { DEFAULT: "#EEF2F7", raised: "#F6F8FB" },
        ink: { DEFAULT: "#0F1B33", soft: "#4A5A78", faint: "#5B6982" },
        hairline: { DEFAULT: "#DCE3EE", strong: "#B8C4D8" },
        soldout: { DEFAULT: "#C8312B", wash: "#FBECEB" },
      },
      fontFamily: {
        sans: ['"Be Vietnam Pro"', ...defaultTheme.fontFamily.sans],
        cond: ['"Barlow Semi Condensed"', ...defaultTheme.fontFamily.sans],
      },
      letterSpacing: { board: "0.08em", label: "0.12em" },
    },
  },
  plugins: [require("@tailwindcss/typography"), require("@tailwindcss/forms")],
};
