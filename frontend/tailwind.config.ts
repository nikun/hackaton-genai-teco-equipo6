import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f3f0ff',
          100: '#e9e5ff',
          200: '#d6ccff',
          300: '#b8a3ff',
          400: '#9470ff',
          500: '#7c3aed',
          600: '#3C01A0',
          700: '#2d0170',
          800: '#1e0047',
          900: '#0f0024',
        }
      }
    },
  },
  plugins: [],
}
export default config