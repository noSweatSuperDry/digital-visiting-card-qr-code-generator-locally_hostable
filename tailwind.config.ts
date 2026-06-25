import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#14213d",
        paper: "#f7f8f3",
        mint: "#2f9d75",
        clay: "#d46b4d",
        amberline: "#f4b942"
      },
      boxShadow: {
        soft: "0 20px 60px rgba(20, 33, 61, 0.12)"
      }
    }
  },
  plugins: []
};

export default config;
