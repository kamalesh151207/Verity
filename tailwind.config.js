/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        kirana: {
          50: '#f0f5fa',
          100: '#e1ecf5',
          200: '#c2d9eb',
          300: '#94bcdd',
          400: '#5e9bc9',
          500: '#397fb5',
          600: '#276597',
          700: '#1e517b',
          800: '#1a4365', // Deep blue accent
          900: '#0f2942',
          950: '#091929',
        },
        credit: {
          DEFAULT: '#b91c1c', // Red for credit given / amount owed
          light: '#fef2f2',
          border: '#fca5a5'
        },
        repay: {
          DEFAULT: '#15803d', // Green for payment received
          light: '#f0fdf4',
          border: '#86efac'
        }
      },
      animation: {
        'pulse-subtle': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'mic-ripple': 'micRipple 1.8s ease-out infinite',
      },
      keyframes: {
        micRipple: {
          '0%': { transform: 'scale(1)', opacity: '0.8' },
          '100%': { transform: 'scale(1.5)', opacity: '0' },
        }
      }
    },
  },
  plugins: [],
}
