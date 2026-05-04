/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'ui-sans-serif', 'system-ui'],
      },
      colors: {
        ink: '#111827',
        mint: '#36d399',
        coral: '#fb7185',
        amber: '#fbbf24',
        ocean: '#22d3ee',
        violet: '#8b5cf6',
      },
      boxShadow: {
        glow: '0 24px 80px rgba(34, 211, 238, 0.22)',
        soft: '0 20px 60px rgba(17, 24, 39, 0.12)',
      },
    },
  },
  plugins: [],
};
