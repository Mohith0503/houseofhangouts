import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#737373',
          light: '#909090',
          lighter: '#b0b0b0',
          dark: '#555555',
          50: '#f5f5f5',
          100: '#ebebeb',
          200: '#d4d4d4',
          300: '#b0b0b0',
          400: '#909090',
          500: '#737373',
          600: '#555555',
          700: '#3a3a3a',
          800: '#2a2a2a',
          900: '#000000',
        },
        warm: {
          cream: '#ffffff',
          sand: '#f0f0f0',
          stone: '#d4d4d4',
          pebble: '#b0b0b0',
        },
        ink: {
          DEFAULT: '#000000',
          muted: '#737373',
          light: '#a6a6a6',
          faint: '#c8c8c8',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-playfair)', 'Georgia', 'serif'],
        display: ['var(--font-dancing)', 'cursive'],
        hangouts: ['var(--font-hangyaboly)', 'sans-serif'],
        angella: ['var(--font-angella)', 'cursive'],
      },
      borderRadius: {
        '4xl': '2rem',
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.6s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}

export default config
