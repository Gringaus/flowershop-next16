import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        cream: '#F7F3EC',
        paper: '#FCFAF5',
        moss: {
          DEFAULT: '#2F4A37',
          dark: '#22382A',
          light: '#3E5E48',
        },
        terra: {
          DEFAULT: '#C56B4E',
          dark: '#A8543B',
          light: '#E0917A',
        },
        ink: '#1C211D',
        sage: '#8FA68A',
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        body: ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 2px 8px rgba(28,33,29,0.06), 0 8px 24px rgba(28,33,29,0.05)',
        lift: '0 6px 16px rgba(28,33,29,0.10), 0 16px 40px rgba(28,33,29,0.08)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
    },
  },
  plugins: [],
};

export default config;
