/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        whatsapp: {
          green: "#25d366",
          "green-dark": "#128c7e",
          "green-light": "#dcf8c6",
          background: "#f0f2f5",
          "chat-bg": "#efeae2",
          sidebar: "#ffffff",
        },
      },
    },
  },
  plugins: [],
};

