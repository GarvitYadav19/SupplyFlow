/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class', '[data-theme="dark"]'],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#0a0a0a',
        accent: '#6b62f2',
        glassBorder: 'rgba(255, 255, 255, 0.08)',
        glassBg: 'rgba(255, 255, 255, 0.03)',
        glassBgHover: 'rgba(255, 255, 255, 0.06)',
        secondaryText: '#b2b2b2',
      },
      fontFamily: {
        heading: ['Geist', 'sans-serif'],
        body: ['DM Sans', 'sans-serif'],
      },
      backgroundImage: {
        'premium-gradient': 'linear-gradient(135deg, #4867af, #9cafb8, #c49577)',
        'accent-gradient': 'linear-gradient(135deg, #6b62f2, #8b5cf6)',
      },
      boxShadow: {
        'premium': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        'accent-glow': '0 0 20px rgba(107, 98, 242, 0.15)',
      }
    },
  },
  plugins: [],
}
