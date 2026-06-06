/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        volvo: {
          navy: '#002855',
          blue: '#1C6BBA',
          steel: '#4A6FA5',
          gold: '#C8962D',
          light: '#E8EEF5',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      }
    }
  },
  plugins: []
}
