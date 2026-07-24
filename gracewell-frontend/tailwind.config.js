/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // GraceWell Warm & Trustworthy Palette
        'gracewell-sage': '#8DAA91',
        'gracewell-terracotta': '#C76D52',
        'gracewell-cream': '#FDF8F1',
        // Additional complementary colors
        'gracewell-sage-light': '#A8BFA4',
        'gracewell-terracotta-light': '#D48A73',
        'gracewell-cream-dark': '#F5EDE6',
      },
      fontFamily: {
        'serif': ['Georgia', 'Cambria', 'Times New Roman', 'serif'],
        'sans': ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        'xl': '12px',
        '2xl': '16px',
      },
    },
  },
  plugins: [],
}