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
        // IU logo indigo
        enamel: {
          DEFAULT: "#2E3192",
          deep: "#22256F",
          line: "#4347A8",
          soft: "#5A5EBD",
          muted: "#B0B2E2",
          frost: "#D6D7F1",
        },
        // Light IU-cyan timetable board
        board: {
          DEFAULT: "#E6F4FB",
          line: "#B5DEF0",
          head: "#2E3192",
          muted: "#4D6A94",
          button: "#2E3192",
        },
        signal: { DEFAULT: "#29ABE2", deep: "#1A86B8" },
        paper: { DEFAULT: "#F1F4FA", raised: "#F8F9FD" },
        ink: { DEFAULT: "#161A40", soft: "#4A4F7A", faint: "#5C6188" },
        hairline: { DEFAULT: "#DCE0EF", strong: "#B9BFDA" },
        soldout: { DEFAULT: "#C8312B", wash: "#FBECEB" },
        // Rooms off the main campus, about 2 km away
        library: { DEFAULT: "#9A5208", wash: "#FCEFDF" },
        institute: { DEFAULT: "#1B6B45", wash: "#E2F3EA" },
      },
      fontFamily: {
        sans: ["Nunito", ...defaultTheme.fontFamily.sans],
        cond: ["Nunito", ...defaultTheme.fontFamily.sans],
      },
      letterSpacing: { board: "0.08em", label: "0.12em" },
    },
  },
  plugins: [require("@tailwindcss/typography"), require("@tailwindcss/forms")],
};
