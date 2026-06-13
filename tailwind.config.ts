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
          DEFAULT: '#C4622D',
          light: '#E8A87C',
          lighter: '#F5D5B8',
          dark: '#8B3A15',
          50: '#FDF2EC',
          100: '#FAE4D3',
          200: '#F4C4A0',
          300: '#EDA06B',
          400: '#E57D3C',
          500: '#C4622D',
          600: '#A3501E',
          700: '#7F3E14',
          800: '#5C2D0D',
          900: '#3A1C07',
        },
        warm: {
          cream: '#FAF6EF',
          sand: '#F0E8D8',
          stone: '#E5D9C3',
          pebble: '#D4C4AE',
        },
        ink: {
          DEFAULT: '#1C1C1C',
          muted: '#6B6456',
          light: '#9E9289',
          faint: '#C8BEB4',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-playfair)', 'Georgia', 'serif'],
        telugu: ['var(--font-noto-telugu)', 'sans-serif'],
      },
      borderRadius: {
        '4xl': '2rem',
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}

export default config
