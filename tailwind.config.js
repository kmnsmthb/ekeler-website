/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        // Self-hosted Inter (see main.tsx); the fallback is Arial resized to Inter's measurements, so text doesn't jump when Inter arrives.
        inter: ['"Inter Variable"', '"Inter Fallback"', 'Arial', 'sans-serif'],
      },
      colors: {
        orange: '#E88029',
        white: '#FFFFFF',
        dark: '#1B1D20',
      },
      keyframes: {
        'fade-in-up': {
          '0%': {
            opacity: '0',
            transform: 'translateY(20px)',
          },
          '100%': {
            opacity: '1',
            transform: 'translateY(0)',
          },
        },
        'marquee': {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        'fade-in-up': 'fade-in-up 1s ease-out',
        'marquee': 'marquee 35s linear infinite',
      },
    },
  },
  plugins: [],
}
