/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      colors: {
        navy: {
          DEFAULT: '#101B2D',
          light: '#1A2942',
          lighter: '#243554',
          dark: '#0A121F',
        },
        brand: {
          blue: '#2563EB',
          'blue-hover': '#1D4ED8',
          green: '#20C997',
          'green-dark': '#17A57A',
          bg: '#F5F7FA',
          text: '#1E293B',
          muted: '#64748B',
          border: '#E2E8F0',
        },
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(16, 27, 45, 0.05), 0 1px 2px -1px rgba(16, 27, 45, 0.04)',
        'card-hover': '0 6px 16px -4px rgba(16, 27, 45, 0.08), 0 2px 6px -2px rgba(16, 27, 45, 0.04)',
      },
    },
  },
  plugins: [],
};
