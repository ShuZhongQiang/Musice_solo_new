/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{vue,js,ts,jsx,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        neu: {
          bg: '#e0e5ec'
        },
        emerald: {
          active: '#10b981'
        }
      },
      boxShadow: {
        neu: '8px 8px 16px #bebebe, -8px -8px 16px #ffffff',
        'neu-inset': 'inset 4px 4px 8px #bebebe, inset -4px -4px 8px #ffffff',
        'neu-active': 'inset 2px 2px 5px #bebebe, inset -2px -2px 5px #ffffff'
      }
    }
  },
  plugins: []
}
