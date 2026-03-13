/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#EEF2F8',
          100: '#D5DFEE',
          200: '#ABBFDD',
          300: '#7D9EC9',
          400: '#4F7EB5',
          500: '#2D5F9A',
          600: '#1E3A5F',
          700: '#162D4A',
          800: '#0E2035',
          900: '#071221',
        },
        gold: {
          50:  '#FDF8EE',
          100: '#F9EDCC',
          200: '#F2D88F',
          300: '#E8BE50',
          400: '#D4A017',
          500: '#C4862A',
          600: '#A06B1A',
          700: '#7C5213',
          800: '#58390D',
          900: '#342106',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Georgia', 'serif'],
      },
      boxShadow: {
        card: '0 2px 12px rgba(0,0,0,0.08)',
        'card-hover': '0 8px 32px rgba(0,0,0,0.14)',
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.5s ease-out',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: { '0%': { opacity: '0', transform: 'translateY(20px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
      },
    },
  },
  plugins: [],
};
