/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['Playfair Display', 'Georgia', 'serif'],
      },
      colors: {
        navy: {
          900: '#0B132B',
          800: '#1C2541',
          700: '#2A395D',
        },
        denim: {
          950: '#0B132B',
          900: '#14213D',
          700: '#274472',
          500: '#3B6BA5',
          100: '#EAF1F8',
        },
        brass: {
          600: '#B07428',
          500: '#C88A3B',
          400: '#DFA24E',
          100: '#FBF3E4',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(11, 19, 43, 0.05), 0 6px 18px rgba(11, 19, 43, 0.06)',
        lift: '0 12px 28px rgba(11, 19, 43, 0.14)',
      },
    },
  },
  plugins: [],
};
