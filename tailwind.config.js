/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Space Grotesk', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      colors: {
        ink: {
          950: '#06080f',
          900: '#0a0e1a',
          800: '#101627',
          700: '#1a2236',
          600: '#283249',
          500: '#3a455e',
        },
        brand: {
          50: '#eefcf6',
          100: '#d6f7ea',
          200: '#aeeed4',
          300: '#76ddb6',
          400: '#38c497',
          500: '#15a87f',
          600: '#0b8567',
          700: '#0a6954',
          800: '#0b5444',
          900: '#0c4438',
        },
        sky: {
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
        },
        amber: {
          400: '#fbbf24',
          500: '#f59e0b',
        },
        rose: {
          400: '#fb7185',
          500: '#f43f5e',
        },
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(56,196,151,0.18), 0 8px 32px -8px rgba(56,196,151,0.25)',
        card: '0 1px 0 0 rgba(255,255,255,0.04) inset, 0 12px 40px -16px rgba(0,0,0,0.6)',
      },
      keyframes: {
        ping: {
          '0%': { transform: 'scale(1)', opacity: '0.7' },
          '80%,100%': { transform: 'scale(2.4)', opacity: '0' },
        },
        dash: {
          '0%': { strokeDashoffset: '24' },
          '100%': { strokeDashoffset: '0' },
        },
        floaty: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-4px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        ping: 'ping 2.2s cubic-bezier(0,0,0.2,1) infinite',
        dash: 'dash 1s linear infinite',
        floaty: 'floaty 4s ease-in-out infinite',
        shimmer: 'shimmer 2.4s linear infinite',
      },
    },
  },
  plugins: [],
};
