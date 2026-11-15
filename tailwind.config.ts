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
        canvas: '#FAF9F5',
        surface: '#EFEBE3',
        ink: '#141816',
        slate: '#5A615D',
        obsidian: '#141816',
        pine: '#1A201D',
        ivory: '#FAF9F5',
        mist: '#6B726D',
        bronze: {
          DEFAULT: '#B6895B',
          light: '#D4B08A',
          dark: '#8E643B',
        },
      },
      fontFamily: {
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;
