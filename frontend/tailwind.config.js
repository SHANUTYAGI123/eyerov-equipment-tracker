/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        marine: {
          950: '#080F1D',
          900: '#0D1728',
          850: '#111E32',
          800: '#17263B',
          700: '#1E3350',
        },
        cyan: {
          400: '#22D3EE',
          500: '#06B6D4',
          300: '#67E8F9',
        },
        electric: {
          400: '#38BDF8',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [],
};
