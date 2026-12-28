/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ground: "#f7f3f9",
        ink: "#2a1033",
        muted: "#654a70",
        line: "#e2d5e7",
        edge: "#8f7499",
        empty: "#eee6f1",
        shell: { DEFAULT: "#43154f", deep: "#2f0d38", text: "#e6d0ec" },
        gold: "#f0b417",
        error: "#b3261e",
        // One colour per points factor. See src/lib/factors.ts.
        age: "#5a1f6b",
        english: "#2464b4",
        work: "#c23a1f",
        education: "#187a4f",
        extra: { DEFAULT: "#f0b417", dark: "#855a00" },
        partner: "#b0378a",
        nomination: "#0b7285",
      },
      fontFamily: {
        sans: ["Archivo", "sans-serif"],
      },
      maxWidth: {
        page: "1440px",
      },
    },
  },
  plugins: [],
};
