/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        brand: {
          DEFAULT: '#FA5104',
          dark: '#D94402',
          soft: '#FFF4ED',
        },
        ink: '#101F3C',
        muted: '#64748B',
        line: '#E5E7EB',
        canvas: '#F7F6F4',
        stage: '#1A1A2E',
      },
      boxShadow: {
        card: '0 1px 2px rgba(16, 31, 60, 0.04)',
      },
      keyframes: {
        'toast-in': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'toast-in': 'toast-in 160ms ease-out',
      },
    },
  },
  plugins: [],
};
