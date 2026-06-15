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
          DEFAULT: '#d4d4d4',
          light: '#e8e8e8',
          lighter: '#f0f0f0',
          dark: '#909090',
          50: '#1f1f1f',
          100: '#2a2a2a',
          200: '#3a3a3a',
          300: '#555555',
          400: '#909090',
          500: '#d4d4d4',
          600: '#e0e0e0',
          700: '#f0f0f0',
          800: '#f5f5f5',
          900: '#ffffff',
        },
        warm: {
          cream: '#0d0d0d',
          sand: '#141414',
          stone: '#262626',
          pebble: '#3a3a3a',
        },
        ink: {
          DEFAULT: '#f0f0f0',
          muted: '#909090',
          light: '#606060',
          faint: '#3a3a3a',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-playfair)', 'Georgia', 'serif'],
        display: ['var(--font-dancing)', 'cursive'],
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
