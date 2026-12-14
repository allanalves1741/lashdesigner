/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#2F1D24',
        cream: '#FAF6F2',
        gold: '#C8A06B',
        rose: {
          50: '#FDF3F6',
          100: '#FAE4EB',
          200: '#F3C8D5',
          300: '#E9A3B8',
          400: '#DB7897',
          500: '#C8577B',
          600: '#B0466A',
          700: '#923857',
          800: '#753049',
          900: '#5E293D',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(47,29,36,0.04), 0 14px 30px -18px rgba(47,29,36,0.22)',
        lift: '0 8px 30px -10px rgba(47,29,36,0.25)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'slide-up': {
          '0%': { transform: 'translateY(100%)' },
          '100%': { transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-up': 'fade-up .28s ease-out both',
        'fade-in': 'fade-in .2s ease-out both',
        'slide-up': 'slide-up .3s cubic-bezier(.22,1,.36,1) both',
      },
    },
  },
  plugins: [],
}
