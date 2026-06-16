/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bone: "#F7F4ED",
        charcoal: "#22221F",
        slate: "#5B5B56",
        hairline: "#E2DED2",
        ember: "#E8590C",
        emberbg: "#FBE6D8",
        pine: "#2F6F4F",
        pinebg: "#E3EEE7",
      },
      fontFamily: {
        display: ["var(--font-space-grotesk)", "sans-serif"],
        body: ["var(--font-inter)", "sans-serif"],
      },
    },
  },
  plugins: [],
};
