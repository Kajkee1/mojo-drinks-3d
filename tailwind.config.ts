import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        alabaster: '#F7F4EE',
        stoneWarm: '#EFECE4',
        charcoal: '#18181B',
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        condensed: ['var(--font-condensed)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
