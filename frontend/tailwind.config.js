/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg:      '#0d0d0d',
        surface: '#1a1a1a',
        card:    '#1f1f1f',
        border:  '#2a2a2a',
        accent:  '#f97316',
        success: '#22c55e',
        danger:  '#ef4444',
        warn:    '#eab308',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
