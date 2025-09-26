import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        mono: ["SUSE Mono", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
