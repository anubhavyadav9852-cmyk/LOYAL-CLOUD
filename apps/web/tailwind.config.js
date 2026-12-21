/** @type {import('tailwindcss').Config} */
module.exports = {
  presets: [require("@loyallp/config/tailwind-preset")],
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
};
